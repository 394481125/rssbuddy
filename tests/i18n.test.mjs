import test from "node:test";
import assert from "node:assert/strict";
import { translate } from "../.orca/tests/i18n.mjs";

test("panel translations cover static, interpolated, and fallback copy", () => {
  assert.equal(translate("zh-CN", "Refresh feeds"), "刷新订阅");
  assert.equal(translate("zh-CN", "12 unread"), "12 条未读");
  assert.equal(
    translate("zh-CN", "Last successful update: {date}", {
      date: "2026/11/9 10:00",
    }),
    "上次成功更新：2026/11/9 10:00",
  );
  assert.equal(translate("zh-CN", "Untrusted feed title"), "Untrusted feed title");
  assert.equal(translate("en", "Refresh feeds"), "Refresh feeds");
});

test("Chinese copy covers common errors and dynamic status codes", () => {
  assert.equal(
    translate(
      "zh-CN",
      "Feed storage could not be read. Your saved data has been left untouched.",
    ),
    "无法读取订阅存储，你的数据未被改动。",
  );
  assert.equal(
    translate("zh-CN", "Enter a valid HTTP or HTTPS URL."),
    "请输入有效的 HTTP 或 HTTPS 地址。",
  );
  assert.equal(
    translate("zh-CN", "The source returned HTTP 503."),
    "来源返回 HTTP 503。",
  );
  assert.equal(
    translate("zh-CN", "2 stories could not update. Refresh to try again."),
    "有 2 篇内容无法更新，请刷新后重试。",
  );
  assert.equal(
    translate(
      "zh-CN",
      "Orca’s CLI is unavailable. Restore the CLI that ships with Orca.",
    ),
    "Orca CLI 不可用，请恢复 Orca 自带的 CLI。",
  );
  assert.equal(
    translate("zh-CN", "Paper metadata is temporarily unavailable."),
    "论文元数据暂时不可用。",
  );
  assert.equal(
    translate("zh-CN", "The translation service returned HTTP 502."),
    "翻译服务返回 HTTP 502。",
  );
  assert.equal(
    translate("en", "Paper metadata is temporarily unavailable."),
    "Paper metadata is temporarily unavailable.",
  );
});
