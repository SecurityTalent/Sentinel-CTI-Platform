export const Severity = {
  low: "low",
  medium: "medium",
  high: "high",
  critical: "critical"
};

export const SourceType = {
  feed: "feed",
  web: "web",
  telegram: "telegram",
  paste: "paste",
  fileImport: "file_import",
  internal: "internal"
};

export function createExtractedEntity({ type, value, confidence = 0.8 }) {
  return { type, value, confidence };
}

export function createThreatDocument(overrides = {}) {
  return {
    id: overrides.id || "",
    source_type: overrides.source_type || SourceType.internal,
    source_name: overrides.source_name || "",
    title: overrides.title || "",
    content: overrides.content || "",
    url: overrides.url || null,
    language: overrides.language || null,
    tags: overrides.tags || [],
    entities: overrides.entities || [],
    severity: overrides.severity || Severity.low,
    risk_score: overrides.risk_score || 0,
    summary: overrides.summary || null,
    relevant: overrides.relevant ?? true,
    collected_at: overrides.collected_at || new Date().toISOString(),
    analyzed_at: overrides.analyzed_at || null
  };
}

export function createAlertRule(overrides = {}) {
  return {
    id: overrides.id || "",
    name: overrides.name || "",
    query: overrides.query || "",
    channels: overrides.channels || [],
    enabled: overrides.enabled ?? true
  };
}

export function createEntityView(overrides = {}) {
  return {
    entity: overrides.entity || "",
    type: overrides.type || "unknown",
    mentions: overrides.mentions || 0,
    related_entities: overrides.related_entities || [],
    risk_score: overrides.risk_score || 0
  };
}
