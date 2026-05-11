import express from "express";

import { store } from "../../shared/clients/storage.js";
import { createEntityView } from "../../shared/models/entities.js";

const app = express();

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/correlate", (_req, res) => {
  const relations = new Map();
  const mentionCounts = new Map();
  const riskScores = new Map();
  const entityTypes = new Map();

  for (const document of store.documents.values()) {
    const values = (document.entities || []).map((entity) => entity.value);
    for (const entity of document.entities || []) {
      mentionCounts.set(entity.value, (mentionCounts.get(entity.value) || 0) + 1);
      riskScores.set(entity.value, Math.max(riskScores.get(entity.value) || 0, document.risk_score));
      entityTypes.set(entity.value, entity.type);
      if (!relations.has(entity.value)) {
        relations.set(entity.value, new Set());
      }
      for (const related of values) {
        if (related !== entity.value) {
          relations.get(entity.value).add(related);
        }
      }
    }
  }

  const entities = Array.from(mentionCounts.keys())
    .sort()
    .map((value) =>
      createEntityView({
        entity: value,
        type: entityTypes.get(value) || "unknown",
        mentions: mentionCounts.get(value) || 0,
        related_entities: Array.from(relations.get(value) || []).sort(),
        risk_score: riskScores.get(value) || 0
      })
    );

  res.json({ entities });
});

const port = process.env.PORT || 8005;
app.listen(port, () => {
  console.log(`correlation-engine listening on ${port}`);
});
