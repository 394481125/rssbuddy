import { Parser } from "htmlparser2";
import { FeedError } from "../shared/model";

export function validUrl(raw: unknown, base?: string): string {
  if (typeof raw !== "string" || !raw.trim() || raw.length > 4096)
    throw new FeedError("Enter a valid HTTP or HTTPS URL.", "invalid_params");
  let url: URL;
  try {
    url = new URL(raw.trim(), base);
  } catch {
    throw new FeedError("Enter a valid HTTP or HTTPS URL.", "invalid_params");
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password
  )
    throw new FeedError(
      "Use an HTTP or HTTPS URL without embedded credentials.",
      "invalid_params",
    );
  url.hash = "";
  if (url.href.length > 4096)
    throw new FeedError("This URL is too long.", "invalid_params");
  return url.href;
}
export function optionalUrl(raw: unknown, base: string): string | null {
  try {
    const url = validUrl(raw, base);
    return url.length <= 2048 ? url : null;
  } catch {
    return null;
  }
}
export function plainText(value: unknown, max = 2000): string {
  const raw =
    typeof value === "object" && value !== null
      ? (value as Record<string, unknown>)["#text"]
      : value;
  if (typeof raw !== "string" && typeof raw !== "number") return "";
  let text = "",
    hidden = 0;
  const parser = new Parser(
    {
      onopentag(name) {
        if (["script", "style", "iframe"].includes(name)) hidden++;
        if (
          ["p", "br", "div", "li", "h1", "h2", "h3"].includes(name) &&
          !hidden
        )
          text += "\n";
      },
      ontext(t) {
        if (!hidden && text.length < max * 2) text += t;
      },
      onclosetag(name) {
        if (["script", "style", "iframe"].includes(name))
          hidden = Math.max(0, hidden - 1);
        if (["p", "div", "li"].includes(name) && !hidden) text += "\n";
      },
    },
    { decodeEntities: true },
  );
  parser.write(String(raw).slice(0, 32768));
  parser.end();
  return text
    .replace(/[\t ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}
