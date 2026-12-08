import { API_BASE, network } from "@/lib/config";

export const metadata = { title: "Docs" };

export default function DocsPage() {
  const curlContracts = `curl "${API_BASE}/contracts"`;
  const curlEvents = `curl "${API_BASE}/events?contractId=${network.contracts.counter}&limit=10"`;
  const curlEvent = `curl "${API_BASE}/events/<event-id>"`;
  const challenge = `curl -X POST "${API_BASE}/auth/challenge" \\
  -H "content-type: application/json" \\
  -d '{"account":"G..."}'`;
  const verify = `curl -X POST "${API_BASE}/auth/verify" \\
  -H "content-type: application/json" \\
  -d '{"account":"G...","transaction":"<signed-challenge-xdr>"}'`;
  const webhookCreate = `curl -X POST "${API_BASE}/webhooks" \\
  -H "authorization: Bearer $TOKEN" \\
  -H "content-type: application/json" \\
  -d '{"contractId":"${network.contracts.counter}","eventName":"increment","url":"https://example.com/hook"}'`;

  const sdkUsage = `import { Contract, rpc, Networks, TransactionBuilder } from "@stellar/stellar-sdk";

const server = new rpc.Server("${network.rpcUrl}");
const contract = new Contract("${network.contracts.counter}");

// 1. Simulate, 2. assemble, 3. sign (wallet), 4. send, 5. poll getTransaction
const account = await server.getAccount(publicKey);
const tx = new TransactionBuilder(account, {
  fee: "100",
  networkPassphrase: Networks.TESTNET,
})
  .addOperation(contract.call("increment"))
  .setTimeout(30)
  .build();

const prepared = await server.prepareTransaction(tx);
const signedXdr = await signWithWallet(prepared.toXDR());
const sent = await server.sendTransaction(
  TransactionBuilder.fromXDR(signedXdr, Networks.TESTNET),
);

let status = await server.getTransaction(sent.hash);
while (status.status === rpc.Api.GetTransactionStatus.NOT_FOUND) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  status = await server.getTransaction(sent.hash);
}`;

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold text-white">Documentation</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/60">
          Query the SorobanScope indexer directly, or drive Soroban contracts from your own code.
          The web app talks to the same REST API documented here.
        </p>
        <p className="mt-2 text-xs text-white/40">
          API base URL: <span className="font-mono text-white/70">{API_BASE}</span> · network{" "}
          <span className="font-mono text-white/70">{network.label}</span> · RPC{" "}
          <span className="font-mono text-white/70">{network.rpcUrl}</span>
        </p>
      </section>

      <Section title="REST API">
        <CodeBlock label="List registered contracts">{curlContracts}</CodeBlock>
        <CodeBlock label="List decoded events for a contract">{curlEvents}</CodeBlock>
        <CodeBlock label="Fetch a single event (raw + decoded)">{curlEvent}</CodeBlock>
      </Section>

      <Section title="Authenticated endpoints (SEP-10)">
        <p className="text-sm text-white/60">
          Request a challenge transaction, sign it with the connected wallet, then exchange it for a
          bearer token used by the webhook endpoints.
        </p>
        <CodeBlock label="1. Request a challenge">{challenge}</CodeBlock>
        <CodeBlock label="2. Verify the signed challenge">{verify}</CodeBlock>
        <CodeBlock label="3. Create a webhook">{webhookCreate}</CodeBlock>
      </Section>

      <Section title="Stellar SDK usage">
        <p className="text-sm text-white/60">
          The classic client-side flow: simulate → assemble → sign → send → poll{" "}
          <span className="font-mono">getTransaction</span>.
        </p>
        <CodeBlock label="TypeScript">{sdkUsage}</CodeBlock>
      </Section>

      <Section title="Deployed contracts">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-white/40">
              <tr>
                <th className="py-2 pr-4">Contract</th>
                <th className="py-2">Id</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)] font-mono text-xs">
              {Object.entries({
                registry: network.contracts.registry,
                counter: network.contracts.counter,
                "token-events": network.contracts.tokenEvents,
                "test SAC token": network.contracts.testSacToken,
              }).map(([name, id]) => (
                <tr key={name}>
                  <td className="py-2 pr-4 font-sans text-white/80">{name}</td>
                  <td className="py-2 break-all text-white/60">{id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      {children}
    </section>
  );
}

function CodeBlock({ label, children }: { label: string; children: string }) {
  return (
    <figure className="space-y-1">
      <figcaption className="text-xs font-medium text-white/50">{label}</figcaption>
      <pre className="overflow-x-auto rounded-lg border border-[var(--color-border-subtle)] bg-black/30 p-4 text-xs leading-relaxed text-emerald-200">
        {children}
      </pre>
    </figure>
  );
}
