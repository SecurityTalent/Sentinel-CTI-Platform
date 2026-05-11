import express from "express";
import { v4 as uuidv4 } from "uuid";

import { getSettings } from "../../shared/config/settings.js";
import { store } from "../../shared/clients/storage.js";
import { createThreatDocument, SourceType } from "../../shared/models/entities.js";

const app = express();
const settings = getSettings();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/webhook/telegram", (req, res) => {
  const secret = req.header("x-webhook-secret");
  if (secret !== settings.telegramWebhookSecret) {
    res.status(401).json({ detail: "invalid webhook secret" });
    return;
  }

  const { channel_name, message_id, text, tags = [] } = req.body;
  const document = createThreatDocument({
    id: uuidv4(),
    source_type: SourceType.telegram,
    source_name: channel_name,
    title: `Telegram message ${message_id}`,
    content: text,
    tags
  });

  res.json(store.upsertDocument(document));
});

const port = process.env.PORT || 8002;
app.listen(port, () => {
  console.log(`telegram-collector listening on ${port}`);
});
