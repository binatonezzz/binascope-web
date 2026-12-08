import { WebhooksManager } from "@/components/webhooks-manager";

export const metadata = { title: "Webhooks" };

export default function WebhooksPage() {
  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold text-white">Webhooks</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/60">
          Subscribe to indexed events. When the indexer sees a matching event it POSTs the decoded
          payload to your URL and records each delivery attempt below.
        </p>
      </section>
      <WebhooksManager />
    </div>
  );
}
