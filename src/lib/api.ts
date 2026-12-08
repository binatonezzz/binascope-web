/**
 * Typed client for the SorobanScope REST API.
 *
 * Every response is validated with zod so the UI can rely on the shape of the
 * data it renders (and surface contract drift as a readable error instead of a
 * runtime `undefined`). Responses that are only loosely specified upstream (the
 * decoded `topics`/`data` payloads) are intentionally typed as `unknown`.
 */
import { z } from "zod";
import { API_BASE, DEFAULT_PAGE_SIZE } from "@/lib/config";

/* -------------------------------------------------------------------------- */
/* Schemas                                                                     */
/* -------------------------------------------------------------------------- */

export const HealthSchema = z.object({
  status: z.string(),
  database: z.string(),
  uptimeSeconds: z.number(),
  timestamp: z.string(),
});
export type Health = z.infer<typeof HealthSchema>;

export const ContractStatsSchema = z.object({
  eventCount: z.number(),
  latestLedger: z.number().nullable(),
  eventNames: z.array(z.object({ eventName: z.string(), count: z.number() })),
});
export type ContractStats = z.infer<typeof ContractStatsSchema>;

export const ContractSchema = z.object({
  id: z.string(),
  contractId: z.string(),
  name: z.string(),
  sourceUrl: z.string(),
  wasmHash: z.string(),
  owner: z.string(),
  registeredAtLedger: z.number(),
  updatedAtLedger: z.number(),
  active: z.boolean(),
  entryId: z.number(),
  /** Only present on the contract detail response. */
  stats: ContractStatsSchema.optional(),
});
export type Contract = z.infer<typeof ContractSchema>;

export const EventSchema = z.object({
  id: z.string(),
  contractId: z.string(),
  ledger: z.number(),
  ledgerClosedAt: z.string(),
  txHash: z.string(),
  inSuccessfulContractCall: z.boolean(),
  type: z.string(),
  eventName: z.string(),
  topics: z.unknown(),
  data: z.unknown(),
  rawTopics: z.array(z.string()),
  rawValue: z.string(),
  decoded: z.boolean(),
});
export type Event = z.infer<typeof EventSchema>;

export const WebhookSchema = z.object({
  id: z.string(),
  contractId: z.string(),
  eventName: z.string().nullable(),
  url: z.string(),
  active: z.boolean(),
  createdAt: z.string(),
  secret: z.string().optional(),
});
export type Webhook = z.infer<typeof WebhookSchema>;

export const DeliveryStatusSchema = z.enum(["pending", "success", "failed"]);
export type DeliveryStatus = z.infer<typeof DeliveryStatusSchema>;

export const DeliverySchema = z.object({
  id: z.string(),
  webhookId: z.string(),
  eventId: z.string(),
  status: DeliveryStatusSchema,
  attempts: z.number(),
  responseStatus: z.number().nullable(),
  error: z.string().nullable(),
  createdAt: z.string(),
  deliveredAt: z.string().nullable(),
});
export type Delivery = z.infer<typeof DeliverySchema>;

export const ChallengeSchema = z.object({
  transaction: z.string(),
  networkPassphrase: z.string().optional(),
  expiresAt: z.string().optional(),
});
export type Challenge = z.infer<typeof ChallengeSchema>;

export const VerifySchema = z.object({
  token: z.string(),
  account: z.string(),
});
export type AuthSession = z.infer<typeof VerifySchema>;

const pageSchema = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    data: z.array(item),
    nextCursor: z.string().nullable(),
    hasMore: z.boolean(),
  });

export const EventPageSchema = pageSchema(EventSchema);

export interface Page<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

/* -------------------------------------------------------------------------- */
/* Error type                                                                  */
/* -------------------------------------------------------------------------- */

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

/* -------------------------------------------------------------------------- */
/* Low-level request helper                                                    */
/* -------------------------------------------------------------------------- */

interface RequestOptions {
  method?: string;
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
}

async function request<T>(path: string, schema: z.ZodType<T>, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token, signal } = options;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (cause) {
    throw new ApiError(
      `Could not reach the SorobanScope API at ${API_BASE}.`,
      0,
      cause instanceof Error ? cause.message : cause,
    );
  }

  const text = await response.text();
  const payload: unknown = text ? safeJsonParse(text) : undefined;

  if (!response.ok) {
    throw new ApiError(errorMessage(response.status, payload), response.status, payload);
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiError(
      `Unexpected response shape from ${method} ${path}.`,
      response.status,
      parsed.error.flatten(),
    );
  }
  return parsed.data;
}

function errorMessage(status: number, payload: unknown): string {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["error", "message", "detail"]) {
      const value = record[key];
      if (typeof value === "string" && value) return value;
    }
  }
  return `Request failed with status ${status}.`;
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

/* -------------------------------------------------------------------------- */
/* Endpoints                                                                   */
/* -------------------------------------------------------------------------- */

export function getHealth(signal?: AbortSignal): Promise<Health> {
  return request("/health", HealthSchema, { signal });
}

/**
 * List every registered contract. The API reconciles the whole registry on each
 * indexer refresh and returns it in one response, so this is not paginated.
 */
export function getContracts(signal?: AbortSignal): Promise<Contract[]> {
  return request("/contracts", z.array(ContractSchema), { signal });
}

export function getContract(contractId: string, signal?: AbortSignal): Promise<Contract> {
  return request(`/contracts/${encodeURIComponent(contractId)}`, ContractSchema, { signal });
}

export interface EventQuery {
  contractId?: string;
  eventName?: string;
  ledgerFrom?: number;
  ledgerTo?: number;
  topic?: string;
  order?: "asc" | "desc";
  cursor?: string | null;
  limit?: number;
}

export function getEvents(
  { cursor, limit = DEFAULT_PAGE_SIZE, ...filters }: EventQuery = {},
  signal?: AbortSignal,
): Promise<Page<Event>> {
  return request(
    `/events${buildQuery({ ...filters, cursor: cursor ?? undefined, limit })}`,
    EventPageSchema,
    { signal },
  );
}

export function getEvent(id: string, signal?: AbortSignal): Promise<Event> {
  return request(`/events/${encodeURIComponent(id)}`, EventSchema, { signal });
}

export function getWebhooks(token: string, signal?: AbortSignal): Promise<Webhook[]> {
  return request("/webhooks", z.array(WebhookSchema), { token, signal });
}

export interface CreateWebhookInput {
  contractId: string;
  /** Omit to receive every event for the contract. */
  eventName?: string;
  url: string;
}

export function createWebhook(
  token: string,
  input: CreateWebhookInput,
  signal?: AbortSignal,
): Promise<Webhook> {
  return request("/webhooks", WebhookSchema, { method: "POST", body: input, token, signal });
}

export function deleteWebhook(token: string, id: string, signal?: AbortSignal): Promise<void> {
  return request(`/webhooks/${encodeURIComponent(id)}`, z.unknown().transform(() => undefined), {
    method: "DELETE",
    token,
    signal,
  });
}

export function getDeliveries(
  token: string,
  webhookId: string,
  signal?: AbortSignal,
): Promise<Delivery[]> {
  return request(`/webhooks/${encodeURIComponent(webhookId)}/deliveries`, z.array(DeliverySchema), {
    token,
    signal,
  });
}

export function authChallenge(account: string, signal?: AbortSignal): Promise<Challenge> {
  return request("/auth/challenge", ChallengeSchema, {
    method: "POST",
    body: { account },
    signal,
  });
}

export function authVerify(
  account: string,
  transaction: string,
  signal?: AbortSignal,
): Promise<AuthSession> {
  return request("/auth/verify", VerifySchema, {
    method: "POST",
    body: { account, transaction },
    signal,
  });
}
