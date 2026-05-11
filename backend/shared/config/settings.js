import dotenv from "dotenv";

dotenv.config();

export function getSettings() {
  return {
    appName: process.env.APP_NAME || "Sentinel CTI Platform",
    environment: process.env.ENVIRONMENT || "development",
    openaiApiKey: process.env.OPENAI_API_KEY || "",
    openaiModel: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    mongoUrl: process.env.MONGO_URL || "mongodb://mongodb:27017",
    elasticsearchUrl: process.env.ELASTICSEARCH_URL || "http://elasticsearch:9200",
    redisUrl: process.env.REDIS_URL || "redis://redis:6379/0",
    neo4jUri: process.env.NEO4J_URI || "bolt://neo4j:7687",
    neo4jUsername: process.env.NEO4J_USERNAME || "neo4j",
    neo4jPassword: process.env.NEO4J_PASSWORD || "change_me",
    jwtSecret: process.env.JWT_SECRET || "change_me",
    smtpHost: process.env.SMTP_HOST || "",
    smtpPort: Number(process.env.SMTP_PORT || 587),
    smtpUsername: process.env.SMTP_USERNAME || "",
    smtpPassword: process.env.SMTP_PASSWORD || "",
    alertFrom: process.env.ALERT_FROM || "alerts@example.com",
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || "",
    telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET || "change_me"
  };
}
