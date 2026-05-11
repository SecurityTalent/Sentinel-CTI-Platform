import express from "express";

import { createExtractedEntity } from "../../shared/models/entities.js";

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const DOMAIN_RE = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}\b/gi;
const IP_RE = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
const PASSWORD_HINT_RE = /\b(?:password|passwd|pwd|combo|stealer)\b/i;

const app = express();
app.use(express.json());

function uniqueMatches(regex, text) {
  return Array.from(new Set(text.match(regex) || [])).sort();
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/parse", (req, res) => {
  const content = req.body.content || "";
  const entities = [];

  for (const email of uniqueMatches(EMAIL_RE, content)) {
    entities.push(createExtractedEntity({ type: "email", value: email, confidence: 0.98 }));
  }
  for (const domain of uniqueMatches(DOMAIN_RE, content)) {
    entities.push(createExtractedEntity({ type: "domain", value: domain, confidence: 0.9 }));
  }
  for (const ipAddress of uniqueMatches(IP_RE, content)) {
    entities.push(createExtractedEntity({ type: "ip", value: ipAddress, confidence: 0.88 }));
  }

  res.json({
    entities,
    contains_credential_indicators: PASSWORD_HINT_RE.test(content)
  });
});

const port = process.env.PORT || 8003;
app.listen(port, () => {
  console.log(`parser-service listening on ${port}`);
});
