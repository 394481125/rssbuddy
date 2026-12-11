import assert from "node:assert/strict";
import test from "node:test";
import { FeedError, FeedService, normalizeDraft, parseFeed } from "../.orca/tests/core.mjs";

const ieee = "https://ieeexplore.ieee.org/rss/TOC42.XML";
const ordinary = "https://example.org/feed";
const arxiv = "https://rss.arxiv.org/rss/cs.AI";
const now = Date.UTC(2026, 11, 11);
const signal = new AbortController().signal;
const rss = (items) => '<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:prism="http://prismstandard.org/namespaces/basic/2.0/"><channel><title>Fixture</title>' +
  items + "</channel></rss>";
const result = (url, text) => ({ status: 200, url, text });
const source = (url, readingMode) => ({
  ...normalizeDraft({ kind: "rss", url, readingMode }),
  id: "source",
  createdAt: now,
  version: 1,
  enabled: true,
});
const library = (transport, data = new Map(), secrets) => new FeedService({
  now: () => now,
  storage: {
    get: async (key) => data.get(key),
    set: async (key, value) => { data.set(key, value); },
    delete: async (key) => { data.delete(key); },
  },
  transport,
  secrets,
});

test("scholarly RSS preserves bilingual titles, authors, DOI, tags and structured abstract", () => {
  const xml = rss('<item><guid isPermaLink="false">p42</guid>' +
    '<title xml:lang="en">A study of materials</title><dc:title xml:lang="zh-CN">材料研究</dc:title>' +
    '<dc:creator>Ana Pérez</dc:creator><dc:creator>Li Ming</dc:creator>' +
    '<category>Materials</category><dc:subject>Microscopy</dc:subject>' +
    '<prism:doi>10.1234/ABC</prism:doi><prism:publicationName>Example Journal</prism:publicationName>' +
    '<enclosure url="/papers/p42.pdf" type="application/pdf" length="1200"/>' +
    '<abstract><![CDATA[<p>First paragraph.</p><p>Second paragraph.</p>]]></abstract></item>');
  const item = parseFeed(xml, source(ordinary), ordinary, now).items[0];
  assert.equal(item.title, "A study of materials");
  assert.equal(item.paper.titleZh, "材料研究");
  assert.equal(item.paper.titleEn, "A study of materials");
  assert.deepEqual(item.paper.authors, ["Ana Pérez", "Li Ming"]);
  assert.deepEqual(item.paper.keywords, ["Microscopy", "Materials"]);
  assert.equal(item.paper.doi, "10.1234/abc");
  assert.equal(item.url, "https://doi.org/10.1234/abc");
  assert.equal(item.paper.pdfUrl, "https://example.org/papers/p42.pdf");
  assert.match(item.paper.abstract, /First paragraph\.\s+Second paragraph\./);
});

test("arXiv announcement prefixes are stripped and ordinary RSS still renders as articles", async () => {
  const entry = '<item><title>A preprint</title><link>https://arxiv.org/abs/2612.13797</link>' +
    '<description>arXiv:2612.13797v1 Announce Type: new&#10;Abstract: A full abstract.</description>' +
    '<dc:creator>First Author, Second Author</dc:creator><category>cs.AI</category></item>';
  const item = parseFeed(rss(entry), source(arxiv), arxiv, now).items[0];
  assert.equal(item.paper.abstract, "A full abstract.");
  assert.equal(item.paper.pdfUrl, "https://arxiv.org/pdf/2612.13797");
  assert.deepEqual(item.paper.keywords, ["cs.AI"]);
  const arxivService = library(async (url) => {
    if (url === arxiv) throw new FeedError("Timed out", "timeout");
    assert.equal(url, "https://export.arxiv.org/rss/cs.AI");
    return result(url, rss(entry));
  });
  try {
    const preview = await arxivService.preview({ kind: "rss", url: arxiv });
    assert.equal(preview.source.url, arxiv);
    assert.equal(preview.items[0].paper.abstract, "A full abstract.");
  } finally {
    await arxivService.dispose();
  }
  const generic = rss("<item><title>A blog update</title><description>Regular post.</description></item>");
  const service = library(async (url) => result(url, generic));
  try {
    const draft = await service.preview({ kind: "rss", url: ordinary });
    const { source: saved } = await service.add({ token: draft.token });
    assert.equal((await service.snapshot({ filter: "papers" })).total, 0);
    await service.update({ id: saved.id, readingMode: "paper" });
    assert.equal((await service.snapshot({ filter: "papers" })).items[0].paper.abstract, "Regular post.");
    await service.update({ id: saved.id, readingMode: "article" });
    assert.equal((await service.snapshot()).items[0].paper, undefined);
  } finally {
    await service.dispose();
  }
});

test("ScienceDirect citation snippets populate papers and resolve DOI by exact publisher ID", async () => {
  const url = "https://rss.sciencedirect.com/publication/science/13618415";
  const pii = "S1361841526004913";
  const link = "https://www.sciencedirect.com/science/article/pii/" + pii + "?dgcid=rss_sd_all";
  const doi = "10.1016/j.media.2026.104422";
  const xml = rss("<item><title>A methods paper</title><link>" + link + "</link>" +
    "<description><![CDATA[<p>Publication date: March 2027</p>" +
    "<p>Source: Medical Image Analysis, Volume 117</p>" +
    "<p>Author(s): Mei Lin, Alex Rivera</p>]]></description></item>");
  const calls = [];
  const transport = async (address) => {
    if (address === url) return result(address, xml);
    calls.push(address);
    const lookup = new URL(address);
    assert.equal(lookup.host, "api.crossref.org");
    assert.equal(lookup.searchParams.get("filter"), "alternative-id:" + pii);
    const match = {
      DOI: doi, "alternative-id": [pii], abstract: "<jats:p>A real abstract.</jats:p>",
      subject: ["Imaging"],
    };
    return result(address, JSON.stringify({
      message: { items: [{ ...match, DOI: "10.1016/wrong", "alternative-id": ["S0000000000000000"] }, match] },
    }));
  };
  const data = new Map();
  const service = library(transport, data);
  try {
    const preview = await service.preview({ kind: "rss", url });
    const { source: subscription } = await service.add({ token: preview.token });
    const initial = (await service.snapshot({ filter: "papers" })).items[0];
    assert.equal(initial.url, link);
    assert.equal(initial.summary, "");
    assert.equal(initial.paper.abstract, undefined);
    assert.equal(initial.paper.journal, "Medical Image Analysis");
    assert.equal(initial.paper.issueDate, "March 2027");
    assert.deepEqual(initial.paper.authors, ["Mei Lin", "Alex Rivera"]);
    await service.setRead({ id: initial.id, read: true });
    await service.setSaved({ id: initial.id, saved: true });
    await service.paperDetails({ id: initial.id }, signal);
    await service.paperDetails({ id: initial.id }, signal);
    assert.equal(calls.length, 1);
    const updated = (await service.snapshot({ filter: "papers", query: doi })).items[0];
    assert.equal(updated.paper.abstract, "A real abstract.");
    assert.deepEqual(updated.paper.keywords, ["Imaging"]);
    await service.refresh({ sourceId: subscription.id, force: true });
    await service.waitForIdle();
    const recovered = library(transport, data);
    try {
      const saved = (await recovered.snapshot({ filter: "saved" })).items[0];
      assert.equal(saved.id, initial.id);
      assert.equal(saved.read, true);
      assert.equal(saved.paper.doi, doi);
    } finally {
      await recovered.dispose();
    }
  } finally {
    await service.dispose();
  }
});

test("IEEE fallback matches PubMed by exact DOI and preserves paper identity when IEEE recovers", async () => {
  const doi = "10.1109/tmi.2026.1234567";
  const originalUrl = "https://ieeexplore.ieee.org/document/1234567/";
  const record = { DOI: doi, title: ["A journal paper"], author: [{ given: "Ana", family: "Liu" }],
    "container-title": ["IEEE Transactions on Medical Imaging"], published: { "date-parts": [[2026, 12, 11]] },
    resource: { primary: { URL: originalUrl } } };
  let blocked = true;
  const transport = async (url) => {
    if (url === ieee) {
      if (blocked) throw new FeedError("HTTP 418", "source_unavailable");
      return result(url, rss('<item><title>A journal paper</title><guid isPermaLink="false">different-guid</guid>' +
        '<link>' + originalUrl + '</link></item>'));
    }
    if (url.includes("/journals/"))
      return result(url, JSON.stringify({ message: { items: [record] } }));
    if (url.includes("api.crossref.org/works/"))
      return result(url, JSON.stringify({ message: record }));
    if (url.includes("/esearch.fcgi"))
      return result(url, JSON.stringify({ esearchresult: { idlist: ["123", "124"] } }));
    if (url.includes("/efetch.fcgi")) {
      const article = (id, abstract) => '<PubmedArticle><MedlineCitation><Article><Abstract><AbstractText Label="BACKGROUND">' +
        abstract + '</AbstractText></Abstract></Article><KeywordList><Keyword>Segmentation</Keyword></KeywordList></MedlineCitation>' +
        '<PubmedData><ArticleIdList><ArticleId IdType="doi">' + id + '</ArticleId></ArticleIdList></PubmedData></PubmedArticle>';
      return result(url, '<PubmedArticleSet>' + article("10.1109/another", "Wrong paper") +
        article(doi, "The <i>matching</i> abstract.") + '</PubmedArticleSet>');
    }
    throw new Error("Unexpected URL " + url);
  };
  const service = library(transport);
  try {
    const preview = await service.preview({ kind: "rss", url: ieee });
    assert.match(preview.notice, /Crossref/);
    await service.add({ token: preview.token });
    const id = preview.items[0].id;
    await service.setSaved({ id, saved: true });
    await service.paperDetails({ id }, signal);
    const paper = (await service.snapshot({ filter: "papers", query: "segmentation" })).items[0].paper;
    assert.equal(paper.abstract, "BACKGROUND: The matching abstract.");
    assert.deepEqual(paper.authors, ["Ana Liu"]);
    assert.equal((await service.snapshot({ filter: "saved" })).items[0].paper.abstract, paper.abstract);
    blocked = false;
    await service.refresh({ force: true });
    await service.waitForIdle();
    const refreshed = (await service.snapshot()).items[0];
    assert.equal(refreshed.id, id);
    assert.equal(refreshed.saved, true);
    assert.equal(refreshed.paper.abstract, paper.abstract);
  } finally {
    await service.dispose();
  }
});

test("configured title translation sends only original titles, stores encrypted keys separately and survives restart", async (t) => {
  const data = new Map(), privateKeys = new Map();
  const secrets = {
    get: async (key) => privateKeys.get(key) ?? null,
    set: async (key, value) => { privateKeys.set(key, value); },
    delete: async (key) => { privateKeys.delete(key); },
  };
  const transport = async (url) => result(url, rss(
    '<item><title>Reliable computational methods</title><dc:creator>Fixture Author</dc:creator><abstract>Fixture abstract</abstract></item>',
  ));
  const service = library(transport, data, secrets);
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://translate.example.org/v1/chat/completions");
    assert.equal(options.headers.Authorization, "Bearer fixture-key");
    const request = JSON.parse(options.body);
    assert.deepEqual(JSON.parse(request.messages[1].content), [
      { title: "Reliable computational methods", target: "zh" },
    ]);
    return Response.json({ choices: [{ message: { content: '["可靠的计算方法"]' } }] });
  });
  try {
    const preview = await service.preview({ kind: "rss", url: ordinary });
    await service.add({ token: preview.token });
    const id = preview.items[0].id;
    await service.translatePapers({ ids: [id] }, signal);
    assert.equal(globalThis.fetch.mock.calls.length, 0);
    await service.configureTranslation({ enabled: true, endpoint: "https://translate.example.org/v1/",
      model: "translation-model", key: "fixture-key" });
    await service.translatePapers({ ids: [id] }, signal);
    await service.translatePapers({ ids: [id] }, signal);
    assert.equal(globalThis.fetch.mock.calls.length, 1);
    assert.ok(!JSON.stringify([...data.values()]).includes("fixture-key"));
    const reopened = library(transport, data, secrets);
    try {
      const view = await reopened.snapshot({ filter: "papers", query: "计算方法" });
      assert.equal(view.items[0].paper.translatedTitle, "可靠的计算方法");
    } finally {
      await reopened.dispose();
    }
  } finally {
    await service.dispose();
  }
});

test("ordinary Atom title translations survive a 200 refresh and expire when the original changes", async (t) => {
  let title = "An original article";
  let locale = "";
  let nowMs = now;
  let fail = true;
  const data = new Map();
  const service = new FeedService({
    now: () => nowMs,
    storage: {
      get: async (key) => data.get(key),
      set: async (key, value) => { data.set(key, value); },
      delete: async (key) => { data.delete(key); },
    },
    transport: async (url) => result(url,
      '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="zh-CN"><title>Fixture</title>' +
      '<entry><id>stable</id><title' + locale + '>' + title + '</title></entry>' +
      '<entry><id>native</id><title>中文原标题</title></entry>' +
      '<entry><id>bilingual</id><title xml:lang="en">Bilingual article</title>' +
      '<title xml:lang="zh-CN">订阅提供的标题</title></entry></feed>'),
  });
  const translate = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.deepEqual(JSON.parse(JSON.parse(options.body).messages[1].content), [{ title, target: "zh" }]);
    return fail ? new Response(null, { status: 503 })
      : Response.json({ choices: [{ message: { content: '["一篇原创文章"]' } }] });
  });
  try {
    const preview = await service.preview({ kind: "rss", url: ordinary });
    const ids = preview.items.map((item) => item.id);
    assert.equal(preview.items[1].title, "中文原标题");
    assert.equal(preview.items[2].titleZh, "订阅提供的标题");
    await service.translatePapers({ ids, previewToken: preview.token }, signal);
    assert.equal(translate.mock.callCount(), 0);
    await service.configureTranslation({ enabled: true, endpoint: "https://translate.example.org/v1", model: "fixture" });
    await assert.rejects(service.translatePapers({ ids, previewToken: preview.token }, signal), /HTTP 503/);
    fail = false;
    const translated = await service.translatePapers({ ids, previewToken: preview.token }, signal);
    assert.equal(translated.items[0].translatedTitle, "一篇原创文章");
    await service.add({ token: preview.token });
    await service.setSaved({ id: ids[0], saved: true });
    nowMs += 60000;
    await service.refresh({ force: true });
    await service.waitForIdle();
    const original = await service.snapshot({ query: "An original article" });
    assert.equal(original.items[0].translatedTitle, "一篇原创文章");
    assert.equal((await service.snapshot({ filter: "saved", query: "一篇原创文章" })).items[0].id, ids[0]);
    await service.translatePapers({ ids }, signal);
    assert.equal(translate.mock.callCount(), 2);
    title = "A revised article";
    nowMs += 60000;
    await service.refresh({ force: true });
    await service.waitForIdle();
    const revised = (await service.snapshot({ query: title })).items[0];
    assert.equal(revised.id, ids[0]);
    assert.equal(revised.translatedTitle, undefined);
    // Explicit Japanese metadata applies even when the title contains only kanji.
    title = "日本経済新聞";
    locale = ' xml:lang="ja"';
    nowMs += 60000;
    await service.refresh({ force: true });
    await service.waitForIdle();
    await service.translatePapers({ ids }, signal);
    assert.equal(translate.mock.callCount(), 3);
  } finally {
    await service.dispose();
  }
});
