const BASE_URL = "http://localhost:8000";

async function request(path, options = {}) {
  const { token, ...rest } = options;
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...rest
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }
  return response.json();
}

export const api = {
  login: () =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "admin@example.com", password: "admin123!" })
    }),
  runSamplePipeline: () => request("/pipeline/sample", { method: "POST" }),
  dashboard: (token) => request("/dashboard", { token }),
  search: (token) => request("/search", { token }),
  entities: (token) => request("/entities", { token }),
  alerts: (token) => request("/alerts", { token })
};
