import { assert, mockHost, mountWorker, test } from "orca/testing";
import * as main from "../worker/main.mjs";
import { FeedService } from "../.orca/tests/core.mjs";
import { demoTransport } from "../build/scripts/demo-data.mjs";
test("Ask an agent uses the normal Orca launcher once with story context", async () => {
  const data = new Map<string, unknown>();
  const storage = {
    get: async (k: string) => data.get(k) ?? null,
    set: async (k: string, v: unknown) => {
      data.set(k, v);
    },
    delete: async (k: string) => {
      data.delete(k);
    },
  };
  const service = new FeedService({ storage, transport: demoTransport() });
  const preview = await service.preview({
    kind: "rss",
    url: "https://example.org/host-test.xml",
  });
  await service.add({ token: preview.token });
  const item = (await service.snapshot()).items[0];
  await service.dispose();
  const host = mockHost({
    capabilities: ["storage:own", "workspace:read", "agent:launch"],
    storage: Object.fromEntries(data) as any,
    results: {
      "workspace.list": {
        workspaces: [
          {
            id: "workspace-1",
            kind: "folder",
            name: "News",
            path: "/news",
            branch: null,
            hostId: null,
          },
        ],
        truncated: false,
      },
      "agent.launch": { terminalId: "fresh-terminal" },
    },
  });
  const launches: { file: string; args: string[] }[] = [];
  const receipt = {
    kind: "chat",
    handle: "agent-fresh",
    sessionId: "codex-fresh",
    delivery: "journaled",
    detail: "Started a fresh chat.",
  };
  const launcher = main.createOrcaLauncher({
    cli: "/mock/orca",
    run: async (file: string, args: string[]) => {
      launches.push({ file, args });
      return {
        stdout: JSON.stringify({
          ok: true,
          result: {
            outcome: {
              kind: "structured",
              handle: "agent-fresh",
              sessionId: "codex-fresh",
            },
            prompt: {
              delivery: "submit",
              outcome: "journaled",
              messageId: "message-1",
            },
            receipt: { detail: "Started a fresh chat." },
          },
        }),
      };
    },
  });
  const worker = await mountWorker(
    { default: main.createActivate(launcher), deactivate: main.deactivate },
    { host },
  );
  const input = {
    id: item.id,
    question: "Explain the context.",
    agent: "codex",
    workspaceId: "workspace-1",
    requestId: "11111111-1111-4111-8111-111111111111",
  };
  assert.deepEqual(await worker.request("news.ask", input), receipt);
  assert.deepEqual(await worker.request("news.ask", input), receipt);
  assert.equal(host.callsOf("agent.launch").length, 0);
  assert.equal(launches.length, 1);
  assert.equal(launches[0].file, "/mock/orca");
  assert.ok(launches[0].args.includes("--focus"));
  assert.ok(launches[0].args.includes("id:workspace-1"));
  assert.ok(
    launches[0].args[launches[0].args.indexOf("--prompt") + 1].includes(
      "Explain the context.",
    ),
  );
  assert.deepEqual(worker.refusals, []);
  await worker.deactivate();
});
test("the real worker bridge activates with the manifest grants", async () => {
  const host = mockHost({
    capabilities: ["storage:own", "workspace:read", "agent:launch"],
    results: {
      "workspace.list": { workspaces: [], truncated: false },
      "workspace.readContext": null,
    },
  });
  const worker = await mountWorker(main, { host });
  const snapshot = await worker.request("feeds.snapshot");
  assert.equal((snapshot as { total: number }).total, 0);
  const options = await worker.request("news.workspaces");
  assert.deepEqual(options, {
    workspaces: [],
    suggestedId: null,
    truncated: false,
  });
  assert.deepEqual(worker.refusals, []);
  await worker.deactivate();
});

type BridgeItem = {
  id: string;
  paper?: { doi?: string; keywords?: string[] };
};
const bridgeFeed = () =>
  '<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:prism="http://prismstandard.org/namespaces/basic/2.0/"><channel><title>Bridge fixture</title>' +
  '<item><title>Reliable measurements from sparse observations</title>' +
  '<dc:creator>Mei Lin</dc:creator><link>https://example.org/bridge/paper</link>' +
  '<prism:doi>10.1234/bridge</prism:doi>' +
  '<abstract>The marker appears only in the abstract.</abstract></item>' +
  '<item><title>The hidden latency budget</title>' +
  '<link>https://example.org/bridge/article</link>' +
  '<description>An ordinary article.</description></item>' +
  '</channel></rss>';
function bridgeStorage(data = new Map<string, unknown>()) {
  return {
    get: async (key: string) => data.get(key) ?? null,
    set: async (key: string, value: unknown) => {
      data.set(key, value);
    },
    delete: async (key: string) => {
      data.delete(key);
    },
  };
}
async function seededBridge() {
  const data = new Map<string, unknown>();
  const service = new FeedService({
    storage: bridgeStorage(data),
    transport: async (url: string) => ({
      url,
      status: 200,
      text: bridgeFeed(),
    }),
  });
  const preview = await service.preview({
    kind: "rss",
    url: "https://example.org/bridge.xml",
  });
  await service.add({ token: preview.token });
  const snapshot = (await service.snapshot()) as { items: BridgeItem[] };
  await service.dispose();
  return { data, snapshot };
}
test("empty worker successes answer null while real errors still propagate", async () => {
  const host = mockHost({ capabilities: ["storage:own"] });
  const worker = await mountWorker(main, { host });
  assert.equal(
    await worker.request("papers.translation.update", { enabled: false }),
    null,
  );
  assert.equal(await worker.request("papers.translate", { ids: [] }), null);
  await assert.rejects(
    worker.request("papers.translate", {
      ids: Array.from({ length: 7 }, (_, index) => "item-" + index),
    }),
    /Choose up to six titles/,
  );
  await assert.rejects(
    worker.request("papers.translation.update", { enabled: "yes" } as never),
    /Choose whether/,
  );
  await worker.deactivate();
});
test("worker bridge translates papers and articles, survives remount, and repeats without refetching", async () => {
  const { data } = await seededBridge();
  const host = mockHost({
    capabilities: ["storage:own"],
    storage: Object.fromEntries(data),
  });
  const sent: string[] = [];
  let fail = true;
  const original = globalThis.fetch;
  globalThis.fetch = async (_url, options) => {
    if (fail) return new Response(null, { status: 503 });
    const request = JSON.parse(String(options?.body));
    const titles = (
      JSON.parse(request.messages[1].content) as { title: string }[]
    ).map((entry) => entry.title);
    sent.push(...titles);
    return Response.json({
      choices: [
        {
          message: {
            content: JSON.stringify(titles.map(() => "可靠的中文标题")),
          },
        },
      ],
    });
  };
  try {
    const worker = await mountWorker(main, { host });
    const snapshot = (await worker.request("feeds.snapshot")) as {
      items: BridgeItem[];
    };
    const paper = snapshot.items.find((item) => item.paper);
    const article = snapshot.items.find((item) => !item.paper);
    assert.ok(paper && article);
    assert.equal(
      await worker.request("papers.translation.update", {
        enabled: true,
        endpoint: "http://127.0.0.1:4491/v1",
        model: "fake-v1",
      }),
      null,
    );
    await assert.rejects(
      worker.request("papers.translate", { ids: [paper!.id] }),
      /HTTP 503/,
    );
    fail = false;
    assert.equal(
      await worker.request("papers.translate", {
        ids: [paper!.id, article!.id],
      }),
      null,
    );
    const translated = (await worker.request("feeds.snapshot", {
      query: "可靠的中文标题",
    })) as { items: BridgeItem[] };
    assert.equal(translated.items.length, 2);
    assert.deepEqual(
      sent.slice().sort(),
      [
        "Reliable measurements from sparse observations",
        "The hidden latency budget",
      ].sort(),
    );
    assert.equal(
      await worker.request("papers.translate", { ids: [paper!.id] }),
      null,
    );
    assert.equal(sent.length, 2);
    await worker.deactivate();
    const reopened = await mountWorker(main, {
      host: mockHost({
        capabilities: ["storage:own"],
        storage: host.data().storage,
      }),
    });
    const persisted = (await reopened.request("feeds.snapshot", {
      query: "可靠的中文标题",
    })) as { items: BridgeItem[] };
    assert.equal(persisted.items.length, 2);
    await reopened.deactivate();
  } finally {
    globalThis.fetch = original;
  }
});
test("worker bridge metadata lookup applies values and answers null", async () => {
  const { data, snapshot } = await seededBridge();
  const paper = snapshot.items.find((item) => item.paper);
  assert.ok(paper?.paper?.doi);
  const host = mockHost({
    capabilities: ["storage:own"],
    storage: Object.fromEntries(data),
  });
  const original = globalThis.fetch;
  globalThis.fetch = async (url) => {
    assert.ok(String(url).startsWith("https://api.crossref.org/works/"));
    return Response.json({
      message: {
        DOI: "10.1234/bridge",
        title: ["Reliable measurements from sparse observations"],
        author: [{ given: "Mei", family: "Lin" }],
        subject: ["Sparse sensing"],
        abstract: "A complete abstract.",
        "container-title": ["Journal of Example Research"],
      },
    });
  };
  try {
    const worker = await mountWorker(main, { host });
    assert.equal(await worker.request("papers.details", { id: paper!.id }), null);
    const after = (await worker.request("feeds.snapshot", {
      query: "Sparse sensing",
    })) as { items: BridgeItem[] };
    assert.equal(after.items.length, 1);
    await worker.deactivate();
  } finally {
    globalThis.fetch = original;
  }
});
