import { FeedError, type Item, type Paper } from "../shared/model";
import { optionalUrl, plainText } from "./feed-utils";
import type { Transport } from "./index";
import { DomUtils, parseDocument } from "htmlparser2";
import { setTimeout as delay } from "node:timers/promises";

export const ieeeMedicalFeed = "https://ieeexplore.ieee.org/rss/TOC42.XML";
export const ieeeMedicalJournal = "IEEE Transactions on Medical Imaging";
export const ieeeFallbackNotice =
  "IEEE Xplore is unavailable. Showing Crossref records for the same journal.";
const crossref = "https://api.crossref.org/";
const pubmed = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/";
let nextPubMedRequest = 0;

export function isIeeeMedicalFeed(raw: string) {
  const url = new URL(raw);
  return url.hostname === "ieeexplore.ieee.org" &&
    url.pathname.toLowerCase() === "/rss/toc42.xml";
}

export function alternateArxivFeed(raw: string): string | undefined {
  const url = new URL(raw);
  if (!["arxiv.org", "rss.arxiv.org", "export.arxiv.org"].includes(url.hostname) ||
    url.port || !/^\/rss\/[a-z0-9.+-]+$/i.test(url.pathname)) return;
  url.protocol = "https:";
  url.hostname = url.hostname === "export.arxiv.org" ? "rss.arxiv.org" : "export.arxiv.org";
  return url.href;
}

export function doiFrom(value: unknown): string | undefined {
  let text = plainText(value, 500).replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i, "");
  try { text = decodeURIComponent(text); } catch {}
  return /^10\.\d{4,9}\/[^\s"<>?#]{1,300}$/i.test(text)
    ? text.toLowerCase()
    : undefined;
}

export const doiLink = (doi: string) =>
  "https://doi.org/" + doi.split("/").map(encodeURIComponent).join("/");

export const listOf = <T>(value: T | T[] | undefined | null): T[] =>
  value == null ? [] : Array.isArray(value) ? value : [value];

function abstractText(value: unknown) {
  const content = typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)["#text"] : value;
  return plainText(
    typeof content === "string"
      ? content.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/(<\/?)jats:/gi, "$1")
      : content, 6000,
  ).replace(/^abstract\s*:?\s*\n+/i, "") || undefined;
}

export function terms(values: unknown[], limit: number, length = 140) {
  const result = new Map<string, string>();
  for (const value of values) {
    const name = plainText(value, length);
    if (name) result.set(name.toLowerCase(), name);
    if (result.size >= limit) break;
  }
  return [...result.values()];
}

export function scienceDirectPii(url: string | null) {
  return url?.match(/^https?:\/\/(?:www\.)?sciencedirect\.com\/science\/article\/(?:abs\/)?pii\/([a-z][a-z0-9]{15,19})(?=$|[/?#])/i)?.[1].toUpperCase();
}

function scienceDirectCitation(text: string) {
  const source = text.match(/^Source:\s*([^\n]+)/im)?.[1];
  const authors = text.match(/^Author\(s\):\s*([^\n]+)/im)?.[1];
  const issueDate = text.match(/^Publication date:\s*([^\n]+)/im)?.[1].trim();
  const isCitation = !!source && !!(authors || issueDate);
  return {
    isCitation,
    journal: source?.split(/,\s*(?:Volume|Issue|Pages?)\b/i)[0].trim(),
    issueDate,
    authors: terms(authors?.split(",") ?? [], 60, 180),
    abstract: text.match(/^Abstract:\s*([\s\S]+)/im)?.[1].trim(),
  };
}

export function paperExcerpt(summary: string, paper?: Paper) {
  return paper?.pii && scienceDirectCitation(summary).isCitation ? "" : summary;
}

export function mergePaper(preferred: Paper, other?: Paper): Paper {
  if (!other) return preferred;
  return {
    titleZh: preferred.titleZh || other.titleZh,
    titleEn: preferred.titleEn || other.titleEn,
    translatedTitle: preferred.translatedTitle || other.translatedTitle,
    authors: preferred.authors.length ? preferred.authors : other.authors,
    keywords: preferred.keywords.length ? preferred.keywords : other.keywords,
    abstract: preferred.abstract || other.abstract,
    journal: preferred.journal || other.journal,
    issueDate: preferred.issueDate || other.issueDate,
    doi: preferred.doi || other.doi,
    pii: preferred.pii || other.pii,
    pdfUrl: preferred.pdfUrl || other.pdfUrl,
    checkedAt: Math.max(preferred.checkedAt ?? 0, other.checkedAt ?? 0) || undefined,
    manual: preferred.manual,
  };
}

export function paperKey(item: { url: string | null; paper?: Paper }): string | undefined {
  const ieee = item.url?.match(/^https?:\/\/ieeexplore\.ieee\.org\/document\/(\d+)(?:[/?#]|$)/i);
  return ieee ? "ieee:" + ieee[1] : item.paper?.pii ?? item.paper?.doi;
}

export function extractPaper(
  entry: Record<string, any>,
  options: { base: string; sourceUrl: string; url: string | null; author: string; summary: string; force: boolean },
): Paper | undefined {
  const { base, sourceUrl, url, author, summary, force } = options;
  const arxivLink = url?.match(/^https?:\/\/(?:www\.|export\.)?arxiv\.org\/abs\/([a-z0-9./-]+)(?:$|[?#])/i);
  const pii = scienceDirectPii(url);
  const doi = [entry.doi, ...listOf(entry.identifier), entry.guid, entry.id, url]
    .map(doiFrom).find(Boolean);
  const journal = plainText(entry.publicationName ?? entry.journal ?? entry.journal_title ?? entry.journal_ref, 200);
  const explicitAbstract = abstractText(entry.abstract ?? entry.abstractText);
  const scholarly = doi || pii || arxivLink || journal || explicitAbstract ||
    isIeeeMedicalFeed(sourceUrl) ||
    /^https?:\/\/ieeexplore\.ieee\.org\/document\//i.test(url ?? "");
  if (!force && !scholarly) return;

  const authors = terms(listOf(entry.creator ?? entry.author).map((value) => value?.name ?? value), 60, 180);
  const category = [...listOf(entry.subject), ...listOf(entry.category)].map((value) => value?.["@term"] ?? value);
  const supplied = listOf(entry.keywords?.keyword ?? entry.keywords ?? entry.keyword)
    .flatMap((value) => plainText(value, 1600).split(/[;,，；]/));
  const keywords = terms([...supplied, ...category], 24);
  const arxivAbstract = arxivLink &&
    plainText(entry.description ?? entry.summary, 6400).match(/\bAbstract:\s*([\s\S]+)/i)?.[1];
  const description = plainText(entry.summary ?? entry.description, 6000) || summary;
  const citation = pii ? scienceDirectCitation(description) : undefined;
  const titled = (lang: string) => listOf(entry.title).find((value) =>
    typeof value?.["@lang"] === "string" && value["@lang"].toLowerCase().split("-")[0] === lang);
  const pdf = [...listOf(entry.link), ...listOf(entry.enclosure)]
    .find((link) => link?.["@type"] === "application/pdf");
  return {
    titleZh: plainText(entry.titleZh ?? entry["title-zh"] ?? entry.title_zh ?? titled("zh"), 500) || undefined,
    titleEn: plainText(entry.titleEn ?? entry["title-en"] ?? entry.title_en ?? titled("en"), 500) || undefined,
    authors: authors.length ? authors : citation?.authors.length ? citation.authors : terms([author], 1),
    keywords,
    abstract: explicitAbstract || (arxivAbstract && arxivAbstract.slice(0, 6000)) ||
      (citation?.isCitation ? citation.abstract : description) || undefined,
    journal: journal || citation?.journal ||
      (arxivLink ? "arXiv" : isIeeeMedicalFeed(sourceUrl) ? ieeeMedicalJournal : undefined),
    issueDate: citation?.issueDate,
    doi,
    pii,
    ...(scholarly ? {} : { manual: true }),
    pdfUrl: optionalUrl(entry.pdfUrl ?? entry.pdf_url ?? pdf?.["@href"] ?? pdf?.["@url"], base) ??
      (arxivLink ? "https://arxiv.org/pdf/" + arxivLink[1] : undefined),
  };
}

export function crossrefPaper(record: Record<string, any>): Paper {
  const authors = terms(listOf(record.author).map((a) => a?.name || [a?.given, a?.family].filter(Boolean).join(" ")), 60, 180);
  return {
    authors,
    keywords: terms(listOf(record.subject), 24),
    abstract: abstractText(record.abstract),
    journal: plainText(listOf(record["container-title"])[0], 200) || undefined,
    doi: doiFrom(record.DOI),
  };
}

export async function ieeeMedicalRecords(transport: Transport, signal?: AbortSignal) {
  const query = new URLSearchParams({
    filter: "type:journal-article",
    sort: "published",
    order: "desc",
    rows: "40",
    select: "DOI,title,author,abstract,subject,container-title,published,resource",
  });
  const response = await transport(crossref + "journals/0278-0062/works?" + query, { signal });
  const records = JSON.parse(response.text)?.message?.items;
  if (!Array.isArray(records)) throw new FeedError("Crossref returned an unreadable journal listing.");
  return records.flatMap((record) => {
    if (!record || typeof record !== "object") return [];
    const paper = crossrefPaper(record);
    const title = plainText(listOf(record.title)[0], 500);
    if (!title || !paper.doi) return [];
    const url = optionalUrl(record.resource?.primary?.URL, crossref) || doiLink(paper.doi);
    const parts = record.published?.["date-parts"]?.[0];
    const publishedAt = Array.isArray(parts) && Number.isInteger(parts[0])
      ? Date.UTC(parts[0], (parts[1] ?? 1) - 1, parts[2] ?? 1) : null;
    return [{ title, url, paper, publishedAt }];
  });
}

export async function lookupPaper(
  current: Paper,
  transport: Transport,
  signal: AbortSignal,
): Promise<Paper> {
  let metadata: Paper = { authors: [], keywords: [], doi: current.doi };
  let verified = false;
  try {
    const record = await crossrefRecord(current, transport, signal);
    if (record) {
      metadata = crossrefPaper(record);
      verified = true;
    } else if (!current.doi && current.pii) {
      return { ...metadata, checkedAt: Date.now() };
    }
  } catch {
    signal.throwIfAborted();
  }
  if (metadata.doi && ((!current.abstract && !metadata.abstract) ||
    (!current.authors.length && !metadata.authors.length) ||
    (!current.keywords.length && !metadata.keywords.length))) {
    try {
      const result = await pubMedPaper(metadata.doi, transport, signal);
      verified = true;
      if (result) metadata = mergePaper(metadata, result);
    } catch {
      signal.throwIfAborted();
      // Retry incomplete records after a temporary provider error.
      if (verified) return metadata;
    }
  }
  if (!verified) throw new FeedError("Paper metadata is temporarily unavailable.");
  return { ...metadata, checkedAt: Date.now() };
}

async function crossrefRecord(current: Paper, transport: Transport, signal: AbortSignal) {
  if (current.doi) {
    const encodedDoi = current.doi.split("/").map(encodeURIComponent).join("/");
    const response = await transport(crossref + "works/" + encodedDoi, { signal });
    const record = JSON.parse(response.text)?.message;
    return doiFrom(record?.DOI) === current.doi ? record : undefined;
  }
  if (!current.pii || !/^[A-Z][A-Z0-9]{15,19}$/.test(current.pii)) return;
  const query = new URLSearchParams({ filter: "alternative-id:" + current.pii, rows: "5" });
  const response = await transport(crossref + "works?" + query, { signal });
  const records: unknown = JSON.parse(response.text)?.message?.items;
  if (!Array.isArray(records)) throw new FeedError("Crossref returned an unreadable result.");
  const matches = records.filter((record) => doiFrom(record?.DOI) &&
    listOf(record["alternative-id"]).some((id) => typeof id === "string" && id.toUpperCase() === current.pii));
  if (matches.length === 1) return matches[0];
}

async function pubMedRequest(path: string, query: URLSearchParams, transport: Transport, signal: AbortSignal) {
  const now = Date.now();
  const start = Math.max(now, nextPubMedRequest);
  nextPubMedRequest = start + 420;
  if (start > now) await delay(start - now, undefined, { signal });
  return transport(pubmed + path + "?" + query, { signal });
}

async function pubMedPaper(doi: string, transport: Transport, signal: AbortSignal): Promise<Paper | undefined> {
  const search = await pubMedRequest("esearch.fcgi", new URLSearchParams({
    db: "pubmed", retmode: "json", retmax: "5", term: doi + "[AID]", tool: "rssbuddy",
  }), transport, signal);
  const ids: unknown = JSON.parse(search.text)?.esearchresult?.idlist;
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string" || !/^\d+$/.test(id)))
    throw new FeedError("PubMed returned an unreadable result.");
  if (!ids.length) return;
  const reply = await pubMedRequest("efetch.fcgi", new URLSearchParams({
    db: "pubmed", retmode: "xml", id: ids.slice(0, 5).join(","), tool: "rssbuddy",
  }), transport, signal);
  const doc = parseDocument(reply.text, { xmlMode: true });
  for (const record of DomUtils.getElementsByTagName("PubmedArticle", doc.children)) {
    const elements = (tag: string) => DomUtils.getElementsByTagName(tag, record.children);
    const text = (tag: string, context = record) => DomUtils.textContent(
      DomUtils.getElementsByTagName(tag, context.children, true, 1),
    );
    if (!elements("ArticleId").some((id) => id.attribs.IdType === "doi" && doiFrom(DomUtils.textContent(id)) === doi))
      continue;
    const article = elements("Article")[0];
    if (!article) continue;
    const abstract = DomUtils.getElementsByTagName("AbstractText", article.children)
      .map((section) => [section.attribs.Label, DomUtils.textContent(section)].filter(Boolean).join(": "))
      .join("\n");
    const authors = DomUtils.getElementsByTagName("Author", article.children)
      .map((node) => text("CollectiveName", node) ||
        [text("ForeName", node) || text("Initials", node), text("LastName", node)].filter(Boolean).join(" "));
    return {
      authors: terms(authors, 60, 180),
      keywords: terms(elements("Keyword").map((node) => DomUtils.textContent(node)), 24),
      abstract: plainText(abstract, 6000) || undefined,
      journal: plainText(text("Title", elements("Journal")[0]), 200) || undefined,
    };
  }
}
