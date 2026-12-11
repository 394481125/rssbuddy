import sharp from "sharp";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { at } from "./paths.mjs";
export const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
export const tag = (name, attrs, body = "") =>
  "<" +
  name +
  " " +
  Object.entries(attrs)
    .map(([k, v]) => k + '="' + escape(v) + '"')
    .join(" ") +
  ">" +
  body +
  "</" +
  name +
  ">";
export const text = (x, y, label, size = 24, fill = "#f9efdf", attrs = {}) =>
  tag("text", { x, y, "font-size": size, fill, ...attrs }, escape(label));
export const mark = (x, y, size) =>
  tag(
    "g",
    { transform: "translate(" + x + " " + y + ") scale(" + size / 256 + ")" },
    '<rect width="256" height="256" rx="60" fill="#133b36"/><path d="M62 50h87l40 40v116H62z" fill="#e8f8e9"/><path d="M149 50v40h40" fill="#8cd7ad"/><path d="M88 109a69 69 0 0 1 69 69m-69-39a39 39 0 0 1 39 39" fill="none" stroke="#17634e" stroke-width="11" stroke-linecap="round"/><circle cx="90" cy="176" r="9" fill="#17634e"/>',
  );
const defs =
  '<defs><radialGradient id="glow"><stop stop-color="#398667" stop-opacity=".55"/><stop offset="1" stop-color="#102c2a" stop-opacity="0"/></radialGradient><linearGradient id="background" x2="1" y2="1"><stop stop-color="#102c2a"/><stop offset="1" stop-color="#18413a"/></linearGradient></defs>';
export const svg = (body, width = 1600, height = 1000) =>
  tag(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      "xmlns:xlink": "http://www.w3.org/1999/xlink",
      width,
      height,
      viewBox: "0 0 " + width + " " + height,
      "font-family": "Helvetica Neue, Helvetica, Arial, sans-serif",
    },
    defs + body,
  );
export function backdrop(light = false) {
  const dots = Array.from({ length: 21 }, (_, row) =>
    Array.from({ length: 33 }, (_, col) =>
      tag("circle", {
        cx: col * 50,
        cy: row * 50,
        r: 1,
        fill: light ? "#65778a" : "#bed0e0",
        opacity: 0.1,
      }),
    ).join(""),
  ).join("");
  return (
    tag("rect", {
      width: 1600,
      height: 1000,
      fill: light ? "#eef2f6" : "url(#background)",
    }) +
    tag("ellipse", {
      cx: 1170,
      cy: 490,
      rx: 760,
      ry: 720,
      fill: "url(#glow)",
      opacity: light ? 0.18 : 1,
    }) +
    dots +
    tag(
      "g",
      {
        fill: "none",
        stroke: light ? "#b5c4d2" : "#83a4c1",
        "stroke-opacity": 0.13,
      },
      [250, 400, 550, 700]
        .map((r) => tag("circle", { cx: 1190, cy: 490, r }))
        .join(""),
    )
  );
}
export const brand = (light = false) =>
  mark(96, 76, 58) +
  text(174, 116, "RSSbuddy", 23, light ? "#344f66" : "#b4e6cc", {
    "font-weight": 600,
    "letter-spacing": 2,
  });
export const footer = (label, light = false) =>
  tag("path", { d: "M96 912H1504", stroke: light ? "#ccd6df" : "#345169" }) +
  text(96, 951, label, 19, light ? "#53677c" : "#a9bccd") +
  text(
    1504,
    951,
    "INDEPENDENT COMMUNITY PLUGIN",
    13,
    light ? "#53677c" : "#a9bccd",
    { "text-anchor": "end", "letter-spacing": 1.5 },
  );
export async function capture(file, x, y, width) {
  const raw = await readFile(at("build/assets/captures/" + file));
  const meta = await sharp(raw).metadata();
  const height = Math.round((width * meta.height) / meta.width),
    id = "clip-" + x + "-" + y;
  return (
    tag(
      "defs",
      {},
      tag("clipPath", { id }, tag("rect", { x, y, width, height, rx: 16 })),
    ) +
    tag("rect", {
      x: x - 5,
      y: y - 5,
      width: width + 10,
      height: height + 10,
      rx: 21,
      fill: "#181a1b",
      stroke: "#498b73",
      "stroke-opacity": 0.5,
    }) +
    tag("rect", {
      x: x + 12,
      y: y + 16,
      width,
      height,
      rx: 16,
      fill: "#000",
      opacity: 0.16,
    }) +
    tag("image", {
      x,
      y,
      width,
      height,
      "clip-path": "url(#" + id + ")",
      "xlink:href": "data:image/png;base64," + raw.toString("base64"),
    })
  );
}
export async function exportArt(file, source) {
  await mkdir(at("build/assets/artwork"), { recursive: true });
  await mkdir(at("assets"), { recursive: true });
  await writeFile(at("build/assets/artwork/" + file + ".svg"), source);
  await sharp(Buffer.from(source))
    .png({ compressionLevel: 9, palette: true, colours: 256, dither: 0 })
    .toFile(at("assets/" + file + ".png"));
  console.log("Generated " + file + ".png");
}
