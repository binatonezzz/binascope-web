"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createWebhook, deleteWebhook, getDeliveries, getWebhooks, type CreateWebhookInput, type Webhook } from "@/lib/api";
import { useAuth } from "@/lib/use-auth";
import { useWallet } from "@/lib/wallet";
import { Card, EmptyState, ErrorState, LoadingState } from "@/components/states";
import { TransactionStatus, type TxStatus } from "@/components/tx-status";
import { formatTimestamp, truncateMiddle } from "@/lib/format";

const EMPTY: CreateWebhookInput = { contract_id: "", event_name: "", url: "", secret: "" };

export function WebhooksManager() {
  const { address } = useWallet();
  const auth = useAuth();

  return (
    <div className="space-y-6">
      <Card title="Authentication">
        {!address ? (
          <p className="text-sm text-white/60">
            Connect a wallet to create and manage webhooks. Webhooks are tied to the account that
            signs the SEP-10 challenge.
          </p>
        ) : auth.token ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-white/70">
              Signed in as{" "}
              <span className="font-mono text-xs">{truncateMiddle(auth.account ?? address, 8, 8)}</span>
            </p>
            <button
              type="button"
              onClick={auth.logout}
              className="rounded-md border border-[var(--color-border-subtle)] px-3 py-1.5 text-xs font-medium hover:bg-white/5"
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void auth.login()}
              disabled={auth.isAuthenticating}
              className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-accent-strong)] disabled:opacity-60"
            >
              {auth.isAuthenticating ? "Waiting for signature…" : "Sign in with wallet"}
            </button>
            <span className="text-xs text-white/50">
              Signs a SEP-10 challenge to obtain an API token.
            </span>
          </div>
        )}
        {auth.error ? (
          <p role="alert" className="mt-3 text-sm text-red-300">
            {auth.error}
          </p>
        ) : null}
      </Card>

      {auth.token ? <AuthenticatedView token={auth.token} /> : null}
    </div>
  );
}

function AuthenticatedView({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<CreateWebhookInput>(EMPTY);
  const [validationError, setValidationError] = useState<string | null>(null);

  const webhooksQuery = useQuery({
    queryKey: ["webhooks"],
    queryFn: ({ signal }) => getWebhooks(token, signal),
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateWebhookInput) => createWebhook(token, payload),
    onSuccess: () => {
      setForm(EMPTY);
      void queryClient.invalidateQueries({ queryKey: ["webhooks"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteWebhook(token, id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["webhooks"] }),
  });

  function submit() {
    if (!/^C[A-Z2-7]{55}$/.test(form.contract_id)) {
      setValidationError("Enter a valid contract id (C…).");
      return;
    }
    if (!/^https?:\/\//.test(form.url)) {
      setValidationError("Enter a valid http(s) delivery URL.");
      return;
    }
    setValidationError(null);
    createMutation.mutate({
      contract_id: form.contract_id,
      url: form.url,
      ...(form.event_name ? { event_name: form.event_name } : {}),
      ...(form.secret ? { secret: form.secret } : {}),
    });
  }

  const webhooks = webhooksQuery.data ?? [];

  return (
    <>
      <Card title="Create a webhook">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Contract id" htmlFor="wh-contract">
            <input
              id="wh-contract"
              className="input font-mono text-xs"
              value={form.contract_id}
              onChange={(event) => setForm({ ...form, contract_id: event.target.value })}
              placeholder="C…"
              spellCheck={false}
            />
          </Field>
          <Field label="Event name (optional)" htmlFor="wh-event">
            <input
              id="wh-event"
              className="input"
              value={form.event_name}
              onChange={(event) => setForm({ ...form, event_name: event.target.value })}
              placeholder="transfer"
            />
          </Field>
          <Field label="Delivery URL" htmlFor="wh-url">
            <input
              id="wh-url"
              className="input"
              value={form.url}
              onChange={(event) => setForm({ ...form, url: event.target.value })}
              placeholder="https://example.com/webhook"
            />
          </Field>
          <Field label="Signing secret (optional)" htmlFor="wh-secret">
            <input
              id="wh-secret"
              className="input"
              value={form.secret}
              onChange={(event) => setForm({ ...form, secret: event.target.value })}
              placeholder="shared secret"
            />
          </Field>
        </div>
        {validationError ? (
          <p role="alert" className="mt-3 text-sm text-red-300">
            {validationError}
          </p>
        ) : null}
        <div className="mt-4">
          <button
            type="button"
            onClick={submit}
            disabled={createMutation.isPending}
            className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-accent-strong)] disabled:opacity-60"
          >
            {createMutation.isPending ? "Creating…" : "Create webhook"}
          </button>
        </div>
        {createMutation.isError ? (
          <p role="alert" className="mt-3 text-sm text-red-300">
            {createMutation.error instanceof Error
              ? createMutation.error.message
              : "Failed to create webhook."}
          </p>
        ) : null}
      </Card>

      <Card title="Your webhooks">
        {webhooksQuery.isLoading ? (
          <LoadingState label="Loading webhooks…" />
        ) : webhooksQuery.isError ? (
          <ErrorState
            message={
              webhooksQuery.error instanceof Error
                ? webhooksQuery.error.message
                : "Failed to load webhooks."
            }
            onRetry={() => void webhooksQuery.refetch()}
          />
        ) : webhooks.length === 0 ? (
          <EmptyState
            title="No webhooks yet"
            description="Create one above to receive HTTP callbacks when matching events are indexed."
          />
        ) : (
          <ul className="space-y-3" data-testid="webhook-list">
            {webhooks.map((webhook) => (
              <WebhookItem
                key={webhook.id}
                webhook={webhook}
                token={token}
                onDelete={() => deleteMutation.mutate(webhook.id)}
                deleting={deleteMutation.isPending && deleteMutation.variables === webhook.id}
              />
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function WebhookItem({
  webhook,
  token,
  onDelete,
  deleting,
}: {
  webhook: Webhook;
  token: string;
  onDelete: () => void;
  deleting: boolean;
}) {
  const [showDeliveries, setShowDeliveries] = useState(false);

  return (
    <li className="rounded-lg border border-[var(--color-border-subtle)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-all font-mono text-xs text-white/80">{webhook.contractId}</p>
          <p className="mt-1 text-sm text-white/70">
            {webhook.eventName ? (
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">{webhook.eventName}</span>
            ) : (
              <span className="text-xs text-white/50">all events</span>
            )}
            {" → "}
            <span className="break-all">{webhook.url}</span>
          </p>
          <p className="mt-1 text-xs text-white/40">created {formatTimestamp(webhook.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDeliveries((value) => !value)}
            className="rounded-md border border-[var(--color-border-subtle)] px-3 py-1.5 text-xs hover:bg-white/5"
          >
            {showDeliveries ? "Hide deliveries" : "Deliveries"}
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className="rounded-md border border-red-400/40 px-3 py-1.5 text-xs text-red-200 hover:bg-red-500/10 disabled:opacity-60"
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
      {showDeliveries ? <Deliveries token={token} webhookId={webhook.id} /> : null}
    </li>
  );
}

function Deliveries({ token, webhookId }: { token: string; webhookId: string }) {
  const deliveriesQuery = useQuery({
    queryKey: ["deliveries", webhookId],
    queryFn: ({ signal }) => getDeliveries(token, webhookId, signal),
  });

  if (deliveriesQuery.isLoading) return <div className="mt-3"><LoadingState label="Loading deliveries…" /></div>;
  if (deliveriesQuery.isError)
    return (
      <div className="mt-3">
        <ErrorState
          message={
            deliveriesQuery.error instanceof Error
              ? deliveriesQuery.error.message
              : "Failed to load deliveries."
          }
          onRetry={() => void deliveriesQuery.refetch()}
        />
      </div>
    );

  const deliveries = deliveriesQuery.data ?? [];
  if (deliveries.length === 0)
    return (
      <div className="mt-3">
        <EmptyState title="No deliveries yet" />
      </div>
    );

  const statusMap: Record<string, TxStatus> = {
    pending: "pending",
    success: "success",
    failed: "failure",
  };

  return (
    <ul className="mt-3 space-y-2 border-t border-[var(--color-border-subtle)] pt-3" data-testid="delivery-list">
      {deliveries.map((delivery) => (
        <li key={delivery.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <TransactionStatus
            status={statusMap[delivery.status] ?? "pending"}
            error={delivery.error}
          />
          <span className="text-white/50">
            attempts {delivery.attempts}
            {delivery.responseStatus ? ` · HTTP ${delivery.responseStatus}` : ""}
            {delivery.deliveredAt ? ` · ${formatTimestamp(delivery.deliveredAt)}` : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-xs font-medium text-white/60">
        {label}
      </label>
      {children}
    </div>
  );
}
