import cors from "cors";
import express from "express";
import { v4 as uuidv4 } from "uuid";

import { createAccessToken, hashPassword, verifyPassword } from "../../shared/clients/security.js";
import { store } from "../../shared/clients/storage.js";
import { createAlertRule, createEntityView, Severity } from "../../shared/models/entities.js";

const app = express();
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

const users = new Map();

async function seedUsers() {
  users.set("admin@example.com", {
    passwordHash: await hashPassword("admin123!"),
    role: "admin"
  });
}

function getBearerToken(req) {
  const authorization = req.header("authorization");
  if (!authorization || !authorization.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  return authorization.split(" ", 2)[1];
}

function requireAuth(req, res, next) {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ detail: "missing bearer token" });
    return;
  }
  req.subject = token;
  next();
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = users.get(email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    res.status(401).json({ detail: "invalid credentials" });
    return;
  }
  res.json({ access_token: createAccessToken(email), token_type: "bearer" });
});

app.get("/search", requireAuth, (req, res) => {
  const q = req.query.q || "";
  const severity = req.query.severity || null;
  const items = store.searchDocuments({ query: q, severity });
  res.json({ total: items.length, items });
});

app.get("/entities", requireAuth, (_req, res) => {
  const entities = Array.from(store.entityIndex.entries())
    .map(([entity, ids]) => {
      const documents = Array.from(ids)
        .map((id) => store.documents.get(id))
        .filter(Boolean);
      return createEntityView({
        entity,
        type: documents[0]?.entities?.[0]?.type || "unknown",
        mentions: documents.length,
        related_entities: [],
        risk_score: documents.reduce((max, doc) => Math.max(max, doc.risk_score || 0), 0)
      });
    })
    .sort((a, b) => b.risk_score - a.risk_score);
  res.json(entities);
});

app.get("/dashboard", requireAuth, (_req, res) => {
  const documents = Array.from(store.documents.values());
  const topTags = new Map();
  for (const document of documents) {
    for (const tag of document.tags) {
      topTags.set(tag, (topTags.get(tag) || 0) + 1);
    }
  }

  res.json({
    total_documents: documents.length,
    critical_count: documents.filter((doc) => doc.severity === Severity.critical).length,
    top_tags: Array.from(topTags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag]) => tag)
  });
});

app.get("/alerts", requireAuth, (_req, res) => {
  res.json(Array.from(store.alerts.values()));
});

app.post("/alerts", requireAuth, (req, res) => {
  const { name, query, channels } = req.body;
  const rule = createAlertRule({
    id: uuidv4(),
    name,
    query,
    channels
  });
  store.alerts.set(rule.id, rule);
  res.json(rule);
});

app.post("/pipeline/sample", async (_req, res) => {
  try {
    const ingestionResponse = await fetch("http://ingestion-service:8001/ingest/sample", { method: "POST" });
    if (!ingestionResponse.ok) {
      throw new Error(`ingestion failed: ${ingestionResponse.status}`);
    }

    const documents = await ingestionResponse.json();
    for (const document of documents) {
      const parseResponse = await fetch("http://parser-service:8003/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: document.content })
      });
      if (!parseResponse.ok) {
        throw new Error(`parser failed: ${parseResponse.status}`);
      }
      const parsed = await parseResponse.json();
      document.entities = parsed.entities;

      const analyzeResponse = await fetch("http://ai-analysis-service:8004/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: document.title,
          content: document.content,
          entities: document.entities
        })
      });
      if (!analyzeResponse.ok) {
        throw new Error(`analysis failed: ${analyzeResponse.status}`);
      }
      const analysis = await analyzeResponse.json();
      document.summary = analysis.summary;
      document.relevant = analysis.relevant;
      document.severity = analysis.severity;
      document.risk_score = analysis.risk_score;
      document.analyzed_at = analysis.analyzed_at || new Date().toISOString();
      store.upsertDocument(document);
    }

    res.json(Array.from(store.documents.values()));
  } catch (error) {
    res.status(502).json({ detail: "sample pipeline failed", error: error.message });
  }
});

const port = process.env.PORT || 8000;
seedUsers().then(() => {
  app.listen(port, () => {
    console.log(`api-gateway listening on ${port}`);
  });
});
