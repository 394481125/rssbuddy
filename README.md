<div align="center">

<img src="assets/icon.png" width="96" height="96" alt="RSSbuddy 图标">

# RSSbuddy for Orca

在 Orca 右侧栏同时读科研论文和 RSS：论文与普通文章共用一个列表，中文标题优先，展开即可看到原文标题、摘要与 DOI。

[![release](https://img.shields.io/github/v/release/394481125/rssbuddy?label=release&color=3ddc84)](https://github.com/394481125/rssbuddy/releases)
[![license](https://img.shields.io/github/license/394481125/rssbuddy?color=blue)](LICENSE)
[![orca](https://img.shields.io/badge/Orca-%E2%89%A5%201.4.253-4c8bf5)](https://orca.so)
[![node](https://img.shields.io/badge/node-%E2%89%A5%2022-339933)](https://nodejs.org)

[安装](#安装) · [功能](#功能) · [论文订阅](#论文订阅) · [中文标题与翻译](#中文标题与翻译) · [开发](#开发) · [English](#english)

</div>

![RSSbuddy 在 Orca 侧边栏中显示的阅读列表](assets/cover.png)

RSSbuddy 是 [Orca](https://orca.so) 的订阅面板插件，支持 RSS 2.0、RSS 1.0/RDF、Atom、Hacker News 和公开的 Reddit 社区。它在普通阅读列表之外增加了论文视图：期刊与预印本的条目可以和日常 RSS 混在同一个列表里，按来源或内容类型筛选，并按需补全学术元数据。

## 安装

1. 从 [Releases](https://github.com/394481125/rssbuddy/releases) 下载 `rssbuddy-0.3.0.zip`。
2. 在 Orca 打开 **设置 → 插件**，安装本地插件包并选择该 zip；或把解压后的目录加入 **开发目录**。
3. 首次加载时批准插件声明的权限（见 [权限](#权限)）。
4. 从右侧栏打开 **RSSbuddy**，点 **+** 添加 RSS / Atom 地址，预览后关注。

阅读模式可选 **自动识别**、**论文** 或 **普通文章**；已添加的来源可在管理页面随时修改。更新同一个目录或同一个安装来源时，既有的订阅、已读和收藏会继续保留。

## 功能

| | |
| --- | --- |
| **论文视图** | 按论文 / 普通文章分类筛选，也可只看某个来源；卡片显示已有的中文标题、作者、关键词和摘要预览 |
| **学术元数据** | 展开时按 DOI 从 Crossref、PubMed 补全缺失字段；仍缺失的显示「暂无」 |
| **IEEE TMI** | 内置 `https://ieeexplore.ieee.org/rss/TOC42.XML` 快捷入口；源暂时不可达时展示 Crossref 收录的同刊记录并标明来源 |
| **arXiv / ScienceDirect** | arXiv 预印本直接可读；ScienceDirect 期刊源会解析作者、期刊与刊期，只有文章编号时先用编号匹配 DOI 再补元数据 |
| **普通订阅** | RSS 2.0、RSS 1.0/RDF、Atom、Hacker News、公开 Reddit 社区，保留未读、收藏、单源过滤与手动刷新 |
| **中文界面** | 新安装默认简体中文，语言切换即时生效并持久化；日期、占位符、无障碍文案一并本地化 |
| **中文标题** | 订阅自带的中文标题优先；缺少时可接本地 Ollama 或 OpenAI 兼容服务翻译并缓存 |
| **搜索** | 匹配标题、译名、作者、关键词、期刊、DOI 和摘要 |
| **收藏快照** | 收藏时保存文章快照，源站改动或下架后仍可回看；保留中文标题与原文 |
| **阅读体验** | 卡片内联展开、紧凑列表、图片懒加载、灯 / 暗色外观、`↑` `↓` 移动焦点、`S` 收藏、`Esc` 收起 |
| **智能体会话** | 就某篇文章在 Orca 中发起 Codex / Claude / Gemini 会话，问题可确认送达并支持重试 |
| **错误可见** | 单个来源失败时保留缓存并在顶部提示「1 个来源无法更新」，恢复后自动清除 |

<table>
  <tr>
    <td><img src="assets/screenshot-reading.png" alt="RSSbuddy 列表与展开的文章" width="100%"></td>
    <td><img src="assets/screenshot-agent.png" alt="RSSbuddy 的智能体提问表单" width="100%"></td>
  </tr>
  <tr>
    <td align="center">混合列表与内联展开</td>
    <td align="center">就文章内容向智能体提问</td>
  </tr>
</table>

## 论文订阅

- 添加订阅时可用 **IEEE TMI** 与 **arXiv · cs.AI** 的快捷入口，也可以粘贴任意期刊或预印本的 RSS / Atom 地址。
- 打开 **论文** 标签即可只看研究内容。展开论文后能看到原文标题、作者、关键词、摘要、期刊、日期、DOI，以及可用的 PDF 链接。
- IEEE Xplore 与 Crossref 两个列表的收录范围和更新时间并不相同；回退列表的条目都会标注来源，请按需核对。
- 元数据请求失败不会影响阅读，卡片会显示已缓存的字段并标注缺失项。

## 中文标题与翻译

在中文界面下，文章、论文、搜索结果、收藏和来源预览都优先显示订阅提供的中文标题或已有译文；展开条目可以看到原文标题，搜索同样匹配原文。

需要翻译缺失标题时，在 **管理来源 → 中文标题** 启用 **翻译缺失的题目**，然后二选一：

- **本地 Ollama**：`http://127.0.0.1:11434/v1`，填写已下载的模型名称。
- **OpenAI 兼容服务**：填写 HTTPS API 基础地址与模型名；API 密钥保存在 Orca 的加密存储里。

保存设置后，RSSbuddy 会在后台翻译视野附近的标题并缓存成功的结果；来源预览里也可以手动点 **翻译预览中的标题**。缺配置、等待中、失败时卡片显示中文状态，展开可查看原文标题或重试入口。机器翻译的标题带有读屏可感知的「机器翻译标题」标识，订阅自带的中文标题不会被标记。

## 权限

RSSbuddy 以 `trusted-worker` 方式运行，权限范围在 `orca-plugin.json` 中声明：

| 权限 | 用途 |
| --- | --- |
| `trusted-worker` | 在独立的 Node.js 进程中抓取订阅、解析 XML、缓存元数据 |
| `storage:own` | 把订阅、已读、收藏与偏好保存在插件自己的存储目录 |
| `secrets:own` | 保存翻译服务的 API 密钥（Orca 加密存储） |
| `workspace:read` | 读取工作区信息，用于发起智能体会话 |
| `agent:launch` | 在 Orca 中启动或恢复智能体会话 |

订阅内容、已读状态和译文都留在本机，不上传第三方。配置翻译服务后，**只发送待翻译的标题**，不发送摘要、作者或正文；未配置翻译时插件不发出任何第三方请求。

## 开发

```bash
npm ci --prefix build     # 构建依赖（esbuild、sharp）
npm run typecheck         # TypeScript 类型检查
npm test                  # 构建 + 50 项 Node 单元测试
npm run preview           # 用隔离的示例数据预览面板
npm run package           # 校验并打包到 ../rssbuddy-release
orca plugin validate . --json
orca plugin test . --json
```

- 可编辑源码在 `build/src/`，`npm run build` 生成 Orca 直接加载的 `panel/` 与 `worker/`。
- `FEEDS_PREVIEW_PAPERS=1 npm run preview` 会载入论文示例数据，便于检查论文卡片与筛选。
- 近期改动与版本差异见 [CHANGELOG.md](CHANGELOG.md)，兼容性说明见 [COMPATIBILITY.md](COMPATIBILITY.md)。

```
build/src/          TypeScript 源码（panel / worker / shared）
build/scripts/      构建、预览、截图、打包与发布校验脚本
panel/              构建产物：面板 HTML / CSS / JS 与字体
worker/             构建产物：后台 worker
assets/             图标、封面与商店截图
tests/              Node 测试与 fixtures
orca-plugin.json    插件清单
```

## 致谢与许可

RSSbuddy 基于 [Feeds for Orca](https://github.com/faisalmuhammad/orca-news-feeds) 修改，保留其 MIT 授权与署名；插件 ID 沿用 `news-feeds` 以兼容既有本地数据。界面使用 [Geist](https://vercel.com/font)（SIL Open Font License）。详见 [LICENSE](LICENSE) 与 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

---

## English

RSSbuddy is an Orca plugin panel that reads research papers and everyday RSS in one list. It understands RSS 2.0, RSS 1.0/RDF, Atom, Hacker News and public Reddit feeds, classifies journal and preprint entries as papers, and fills missing scholarly metadata from Crossref and PubMed when you expand an entry. With a Chinese UI it prefers feed-provided Chinese titles, can translate missing titles through a local Ollama or any OpenAI-compatible endpoint, and caches successful translations; only titles are sent, never abstracts or full text.

**Install:** download `rssbuddy-0.3.0.zip` from Releases, add it under Orca's *Settings → Plugins*, approve the declared permissions, then open **RSSbuddy** in the sidebar and add a feed. Requires Orca ≥ 1.4.253 and Node ≥ 22 for development.

**Develop:** `npm ci --prefix build && npm run typecheck && npm test && npm run preview`. Sources live in `build/src/`; `npm run build` writes the `panel/` and `worker/` directories Orca loads.

MIT licensed, derived from [Feeds for Orca](https://github.com/faisalmuhammad/orca-news-feeds).
