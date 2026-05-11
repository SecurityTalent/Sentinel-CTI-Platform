# Sentinel CTI Platform

Sentinel is a production-oriented Cyber Threat Intelligence Platform scaffold designed for compliant threat monitoring, enrichment, correlation, and analyst workflows.

This repository intentionally excludes offensive or evasive collection features such as Tor crawling, anti-bot bypass, proxy rotation, credential-dump harvesting, and unauthorized access to third-party systems. Instead, it provides safe ingestion patterns for sanctioned feeds, file imports, owned channels, and public sources that you are authorized to monitor.

## Services

- `ingestion-service`: compliant feed ingestion and sample import pipeline
- `telegram-collector`: bot-driven or export-driven Telegram ingestion for owned/authorized channels
- `parser-service`: IOC and credential-pattern extraction
- `ai-analysis-service`: LLM-assisted classification, summarization, translation, and severity scoring
- `correlation-engine`: entity correlation and graph projection
- `api-gateway`: analyst-facing API for dashboard/search/alerts/entities
- `frontend`: React/Tailwind analyst dashboard

## Stack

- Node.js 20, Express, OpenAI SDK
- MongoDB for raw findings
- Elasticsearch for search
- Redis for queues/cache
- Neo4j for entity graph
- React, Vite, Tailwind CSS
- Docker Compose for local orchestration

## Quick start

1. Copy `.env.example` to `.env`.
2. Review `docs/architecture.md`.
3. Install frontend/backend dependencies if you want to run outside Docker:

```bash
cd backend && npm install
cd ../frontend && npm install
```

4. Start the stack:

```bash
docker compose up --build
```

5. Open:
   - API base: `http://localhost:8000`
   - Frontend: `http://localhost:5173`

## Safe scope

This platform is suitable for:

- ingesting sanctioned OSINT feeds
- processing user-provided exports and files
- monitoring assets you own or are authorized to defend
- generating analyst alerts and risk scores

## Repository layout

See `docs/architecture.md` for the full folder structure and scaling strategy.
