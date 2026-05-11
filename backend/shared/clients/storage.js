class InMemoryStore {
  constructor() {
    this.documents = new Map();
    this.alerts = new Map();
    this.entityIndex = new Map();
  }

  upsertDocument(document) {
    this.documents.set(document.id, document);
    for (const entity of document.entities || []) {
      const key = entity.value.toLowerCase();
      if (!this.entityIndex.has(key)) {
        this.entityIndex.set(key, new Set());
      }
      this.entityIndex.get(key).add(document.id);
    }
    return document;
  }

  searchDocuments({ query = "", severity = null } = {}) {
    let items = Array.from(this.documents.values());
    if (query) {
      const needle = query.toLowerCase();
      items = items.filter((item) =>
        item.title.toLowerCase().includes(needle) ||
        item.content.toLowerCase().includes(needle) ||
        item.tags.some((tag) => tag.toLowerCase().includes(needle))
      );
    }
    if (severity) {
      items = items.filter((item) => item.severity === severity);
    }
    return items.sort((a, b) => new Date(b.collected_at) - new Date(a.collected_at));
  }

  entityDocuments(entity) {
    const ids = this.entityIndex.get(entity.toLowerCase()) || new Set();
    return Array.from(ids)
      .map((id) => this.documents.get(id))
      .filter(Boolean);
  }
}

export const store = new InMemoryStore();
