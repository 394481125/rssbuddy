import sharp from "sharp";
import { writeFile, mkdir } from "node:fs/promises";
import { at, RELEASE } from "./paths.mjs";
import {
  svg,
  backdrop,
  brand,
  mark,
  text,
  capture,
  footer,
  exportArt,
} from "./artwork.mjs";
const icon = svg(mark(0, 0, 512), 512, 512);
await writeFile(at("assets/icon.svg"), icon);
await exportArt("icon", icon);
const cover = svg(
  backdrop() +
    brand() +
    text(91, 398, "RSSbuddy", 132, "#effcf2", { "font-weight": 700, "letter-spacing": -6 }) +
    text(96, 500, "Papers and feeds", 56, "#d1f0dd") +
    text(96, 572, "in one reading list", 56, "#d1f0dd") +
    text(96, 683, "RSS, Atom and research journals in Orca.", 26, "#a8ceb9") +
    (await capture("feeds-dark-440.png", 984, 108, 440)) +
    footer("RSSbuddy for Orca"),
);
await exportArt("cover", cover);
await mkdir(RELEASE, { recursive: true });
await sharp(at("assets/cover.png"))
  .resize(1200, 750)
  .png({ compressionLevel: 9 })
  .toFile(RELEASE + "/social.png");
console.log("Generated release social.png (1200 × 750).");
