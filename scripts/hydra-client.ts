import dotenv from "dotenv";

dotenv.config();

export type SecurityEvent = {
  source: string;
  sourceType: string;
  category: string;
  action: string;
  outcome?: string;
  severity?: "informational" | "low" | "medium" | "high" | "critical";
  host?: Record<string, unknown>;
  user?: Record<string, unknown>;
  network?: Record<string, unknown>;
  process?: Record<string, unknown>;
  rawEvent: Record<string, unknown>;
  metadata?: Record<string, unknown>;
};

const baseUrl = (process.env.HYDRA_API_URL ?? "http://localhost:3000").replace(/\/$/, "");
let token = process.env.HYDRA_TOKEN?.trim() ?? "";
let authenticated = false;

async function parse(response: Response) {
  const body = await response.json().catch(() => ({})) as Record<string, any>;
  if (response.status === 401) {
    throw new Error("Credenciais recusadas. Confira HYDRA_EMAIL e HYDRA_PASSWORD no arquivo .env");
  }
  if (!response.ok) throw new Error(`${response.status} ${body.error?.message ?? body.message ?? response.statusText}`);
  return body;
}

export async function authenticate(): Promise<string> {
  if (authenticated && token) return token;
  const email = process.env.HYDRA_EMAIL?.trim().toLowerCase();
  const password = process.env.HYDRA_PASSWORD;
  if ((!email || !password) && token && token !== "seu_jwt_token_aqui") return token;
  if (!email || !password) throw new Error("Configure HYDRA_EMAIL e HYDRA_PASSWORD no arquivo .env");
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }),
  });
  const body = await parse(response);
  if (typeof body.data !== "string") throw new Error("Resposta de autenticação inválida");
  token = body.data;
  authenticated = true;
  return token;
}

export async function api(path: string, init: RequestInit = {}) {
  const jwt = await authenticate();
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { "content-type": "application/json", authorization: `Bearer ${jwt}`, ...init.headers },
    });
    if (response.status !== 429) return parse(response);
    const retryAfter = Number(response.headers.get("retry-after"));
    const delayMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1000 * (attempt + 1);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  throw new Error("429 Limite de requisições excedido após novas tentativas");
}

export async function ingest(event: SecurityEvent) {
  return api("/events", { method: "POST", body: JSON.stringify({ timestamp: new Date().toISOString(), ...event }) });
}

export async function healthcheck() {
  const response = await fetch(`${baseUrl}/ready`);
  if (!response.ok) throw new Error(`HYDRA indisponível: HTTP ${response.status}`);
  return response.json();
}
