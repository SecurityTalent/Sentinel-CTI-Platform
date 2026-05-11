import express from "express";
import { v4 as uuidv4 } from "uuid";

import { store } from "../../shared/clients/storage.js";
import { createThreatDocument, SourceType } from "../../shared/models/entities.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/ingest/feed", (req, res) => {
  const { source_name, title, content, url = null, tags = [] } = req.body;
  const document = createThreatDocument({
    id: uuidv4(),
    source_type: SourceType.feed,
    source_name,
    title,
    content,
    url,
    tags
  });
  res.json(store.upsertDocument(document));
});

app.post("/ingest/sample", (_req, res) => {
  const samples = [
    createThreatDocument({
      id: uuidv4(),
      source_type: SourceType.web,
      source_name: "sample-rss",
      title: "Credential stuffing discussion targeting retail logins",
      content: "Forum users mention a combo list affecting retail.example and repeated login failures.",
      tags: ["credential", "retail", "combo-list"]
    }),
    createThreatDocument({
      id: uuidv4(),
      source_type: SourceType.paste,
      source_name: "sample-import",
      title: "Possible employee email exposure",
      content: "A paste contains john.doe@example.com with a password-like token and domain mentions.",
      tags: ["exposure", "email"]
    })
  ];

  res.json(samples.map((item) => store.upsertDocument(item)));
});

const port = process.env.PORT || 8001;
app.listen(port, () => {
  console.log(`ingestion-service listening on ${port}`);
});
