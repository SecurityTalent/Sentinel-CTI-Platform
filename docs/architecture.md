# Architecture

## Folder structure

```text
.
|-- .env.example
|-- README.md
|-- docker-compose.yml
|-- docs/
|   `-- architecture.md
|-- backend/
|   |-- Dockerfile.service
|   |-- package.json
|   |-- shared/
|   |   |-- clients/
|   |   |   |-- security.js
|   |   |   `-- storage.js
|   |   |-- config/
|   |   |   `-- settings.js
|   |   `-- models/
|   |       `-- entities.js
|   |-- ingestion-service/
|   |   `-- app/main.js
|   |-- telegram-collector/
|   |   `-- app/main.js
|   |-- parser-service/
|   |   `-- app/main.js
|   |-- ai-analysis-service/
|   |   `-- app/main.js
|   |-- correlation-engine/
|   |   `-- app/main.js
|   `-- api-gateway/
|       `-- app/main.js
`-- frontend/
    |-- Dockerfile
    |-- index.html
    |-- package.json
    |-- postcss.config.js
    |-- tailwind.config.js
    |-- vite.config.js
    `-- src/
        |-- App.jsx
        |-- styles.css
        |-- components/
        `-- lib/
```

## Module breakdown

### `ingestion-service`

- Accepts sanctioned feed items and sample datasets.
- Intended extension points:
  - RSS and trusted feed polling
  - owned-asset monitoring
  - file imports from breach-notification vendors or internal investigations
- Explicitly not implemented:
  - Tor crawling
  - anti-bot bypass
  - proxy rotation
  - scraping leak dumps or credential marketplaces

### `telegram-collector`

- Supports webhook-style ingestion from an authorized bot workflow.
- Safe path for production:
  - ingest messages from channels you own or are explicitly authorized to monitor
  - import moderator exports for retrospective analysis

### `parser-service`

- Extracts emails, domains, and IPs.
- Flags credential-related phrases for elevated scoring.
- Natural place to add:
  - combo-list parsers
  - stealer-log detectors for user-provided datasets
  - brand/domain impersonation heuristics

### `ai-analysis-service`

- Uses OpenAI when configured from Node.js.
- Falls back to deterministic heuristics.
- Responsibilities:
  - summarize content
  - relevance classification
  - severity scoring
  - future multilingual translation

### `correlation-engine`

- Builds a basic in-memory relationship graph.
- Production evolution:
  - persist entity relationships in Neo4j
  - compute repeated exposure and reuse patterns
  - support path queries for related infrastructure

### `api-gateway`

- Exposes analyst endpoints:
  - `/search`
  - `/alerts`
  - `/entities`
  - `/dashboard`
- Includes simple bearer-token auth bootstrap suitable for replacement with:
  - OIDC
  - SSO
  - fine-grained RBAC

### `frontend`

- React/Tailwind dashboard for search, entity tracking, and alerts.
- Preloads sample pipeline data to demonstrate the full path.

## Data flow

1. Ingestion service accepts a sanctioned source item.
2. API pipeline submits the content to the parser service.
3. Parser extracts entities and flags credential indicators.
4. AI analysis classifies, summarizes, and scores the item.
5. Correlation engine projects relationships between entities.
6. API gateway serves analyst views and alert rules.

## Production hardening

- Replace in-memory storage with:
  - MongoDB collections for raw documents
  - Elasticsearch indexing for search
  - Redis queues for decoupled processing
  - Neo4j for graph correlation
- Add:
  - structured logging
  - tracing with OpenTelemetry
  - background workers
  - dead-letter queues
  - rate limiting
  - audit logging
  - secrets management

## Scaling strategy

### Application layer

- Scale ingestion, parsing, and AI analysis horizontally behind queues.
- Separate synchronous analyst APIs from asynchronous processing workers.
- Cache high-frequency entity lookups in Redis.

### Data layer

- Use MongoDB sharding for high-volume raw ingest.
- Use Elasticsearch index lifecycle management for retention and hot-warm tiers.
- Partition Redis queues by source or tenant.
- Use Neo4j read replicas for query-heavy graph analysis.

### AI layer

- Route lightweight classification to a cheaper model.
- Reserve larger models for high-value summaries and multilingual cases.
- Add batch inference jobs for backlog reprocessing.

## Security model

- Enforce RBAC on analyst and admin endpoints.
- Encrypt secrets outside the repo.
- Apply source allowlists and legal review to every connector.
- Store only data your organization is authorized to process.
