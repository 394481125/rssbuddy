import type { Preferences } from "../shared/model";

export type Locale = Preferences["language"];
type Values = Record<string, string | number>;

const zhCN: Record<string, string> = {
  "Open RSSbuddy in Orca to connect to your library.": "请在 Orca 中打开 RSSbuddy，连接你的订阅库。",
  "RSSbuddy preview · sample content": "RSSbuddy 预览 · 示例内容",
  "Papers and feeds in one place": "论文与资讯订阅",
  "Add a journal, preprint feed or publication to start reading.": "添加期刊、预印本或其他 RSS 源，开始阅读。",
  Papers: "论文",
  "{count} paper": "{count} 篇论文",
  "{count} papers": "{count} 篇论文",
  "Reading mode": "阅读模式",
  "Detect automatically": "自动识别",
  "Research papers": "论文",
  "Regular articles": "普通文章",
  "Research feeds": "论文订阅",
  "No papers in this view": "当前没有论文",
  "Follow a research feed or change an RSS source to Research papers.": "关注论文源，或在来源设置中将阅读模式切换为「论文」。",
  "Save changes": "保存修改",
  "Open paper": "打开原文",
  "Open PDF": "打开 PDF",
  Authors: "作者",
  Keywords: "关键词",
  Journal: "期刊",
  Published: "发表日期",
  "Issue date": "刊期",
  Abstract: "摘要",
  Unavailable: "暂无",
  "Looking up paper metadata…": "正在补充论文信息…",
  "Retry metadata lookup": "重试补充论文信息",
  "IEEE Xplore is unavailable. Showing Crossref records for the same journal.": "当前无法访问 IEEE Xplore，已显示 Crossref 收录的同期刊论文。",
  "Set up title translation": "设置标题翻译",
  "Chinese title unavailable · Set up translation": "暂无中文标题 · 展开可设置翻译",
  "Chinese title unavailable in preview": "暂无中文标题 · 可在下方设置翻译",
  "Chinese title pending translation": "等待翻译为中文",
  "Title translation failed · Expand to retry": "标题翻译失败 · 展开可重试",
  "Preview title translation failed": "标题翻译失败 · 可在下方重试",
  "Original title": "原文标题",
  "Translate preview titles": "翻译预览中的标题",
  "Some titles could not be translated.": "部分标题未能翻译，请重试。",
  "Title translation is temporarily unavailable.": "标题翻译暂时不可用。",
  "Chinese titles": "中文标题",
  "Use Ollama or an OpenAI-compatible service. RSSbuddy sends only titles to that service.":
    "可使用 Ollama 或兼容 OpenAI 的服务。RSSbuddy 仅向该服务发送标题。",
  "Choose up to six titles to translate.": "每次最多翻译六个标题。",
  "Choose whether to translate paper titles.": "请选择是否翻译标题。",
  "This host cannot store translation API keys.": "当前环境无法保存翻译 API 密钥。",
  "Enter a valid translation API key.": "请输入有效的翻译 API 密钥。",
  "The translation response was too large.": "翻译响应过大。",
  "You already subscribe to this source.": "你已订阅此来源。",
  "Preview cancelled.": "已取消预览。",
  "This preview expired. Preview the feed again.": "此预览已过期，请重新预览订阅。",
  "This source no longer exists.": "此来源已不存在。",
  "Give this source a name.": "请输入来源名称。",
  "Choose a valid reading mode.": "请选择有效的阅读模式。",
  "This item is no longer in the feed.": "此条目已不在订阅中。",
  "Your saved list is full. Remove an item before saving another.": "收藏已满，请移除一条收藏后再试。",
  "Choose a valid refresh interval.": "请选择有效的刷新间隔。",
  "Choose a valid list style.": "请选择有效的列表样式。",
  "Choose a valid language.": "请选择有效的语言。",
  "This source could not update.": "无法刷新此来源。",
  "Changes could not be saved. Try the action again.": "无法保存更改，请重试。",
  "Enter a subreddit name, such as programming.": "请输入 Reddit 社区名称，例如 programming。",
  "Could not reach this source. Check your connection and try again.": "无法连接此来源，请检查网络后重试。",
  "Could not load this feed.": "无法加载此订阅。",
  "This source did not return a valid RSS or Atom feed.": "此来源未返回有效的 RSS 或 Atom 订阅。",
  "No RSS or Atom feed found. Use the feed URL rather than the website homepage.":
    "未找到 RSS 或 Atom 订阅，请输入订阅地址。",
  "Bilingual paper titles": "论文双语题目",
  "Translate missing titles": "翻译缺失的题目",
  "Use Ollama or an OpenAI-compatible service. RSSbuddy sends only paper titles to that service.": "可使用 Ollama 或 OpenAI 兼容服务。RSSbuddy 只向此服务发送论文题目。",
  "API base URL": "API 地址",
  Model: "模型",
  "API key (optional)": "API 密钥（可选）",
  "Remove stored key": "移除已存储的密钥",
  "Save translation settings": "保存翻译设置",
  "Translation settings saved.": "翻译设置已保存。",
  "Retry title translation": "重试标题翻译",
  "Machine-translated title": "机器翻译标题",
  "Paper title translation is temporarily unavailable.": "论文题目暂时无法翻译。",
  "Could not reach the translation service. Check the address and model.": "无法连接翻译服务，请检查地址和模型。",
  "The translation service returned an unreadable result.": "翻译服务返回了无法读取的结果。",
  "Enter the translation model name.": "请输入翻译模型名称。",
  "Use an HTTPS translation address or a local Ollama address.": "请输入 HTTPS 翻译服务地址或本机 Ollama 地址。",
  "This action could not be completed.": "无法完成此操作。",
  Undated: "日期未知",
  now: "刚刚",
  "just now": "刚刚",
  "Updated just now": "刚刚更新",
  "A LITTLE PERSPECTIVE": "换个角度看世界",
  "Refresh feeds": "刷新订阅",
  "Add a source": "添加来源",
  "Manage sources": "管理来源",
  "Refreshing your sources…": "正在刷新订阅来源…",
  "Your feeds, at your pace": "按自己的节奏阅读",
  "View sources": "查看来源",
  "Last successful update: {date}": "上次成功更新：{date}",
  "Opening your feeds…": "正在打开订阅…",
  "Your feeds are taking a moment": "订阅加载需要一点时间",
  "Try reconnecting to your library.": "请尝试重新连接订阅库。",
  "Try again": "重试",
  "Dismiss message": "关闭消息",
  "MAKE ROOM FOR CURIOSITY": "为好奇心留点空间",
  "Follow the stories and communities you care about. Save a good read for later, or ask an agent to help you make sense of it.":
    "关注你在意的报道和社区。收藏值得一读的内容，或请智能体帮你梳理脉络。",
  "Start with Hacker News": "从 Hacker News 开始",
  "Top stories from the community": "社区热门内容",
  "Follow an RSS feed": "关注 RSS 订阅",
  "Your favorite publications, together": "集中阅读喜爱的媒体",
  "Add a subreddit": "添加 subreddit",
  "A conversation worth following": "值得关注的讨论",
  "One quiet sidebar. Your subscriptions stay on this device.":
    "安静的一栏，订阅数据只保存在此设备上。",
  "Curated programming news": "精选编程资讯",
  "Engineering, infrastructure & security": "工程、基础设施与安全",
  "Official language news & releases": "官方语言动态与版本发布",
  "Developer tools & open source": "开发工具与开源",
  "Web standards & browser engineering": "Web 标准与浏览器工程",
  "Programming, careers & software teams": "编程、职业发展与软件团队",
  "Programming news & discussions": "编程资讯与讨论",
  "Web development & the tools behind it": "Web 开发与相关工具",
  "JavaScript news, libraries & projects": "JavaScript 资讯、库与项目",
  "TypeScript questions, tools & releases": "TypeScript 问题、工具与版本发布",
  "Rust language & ecosystem": "Rust 语言与生态",
  "Technology news & wider perspectives": "科技资讯与多元视角",
  "A few good feeds": "一些优质订阅",
  "Free developer feeds. Follow the ones you like.":
    "免费的开发者订阅，选择你喜欢的来关注。",
  "Good communities to explore": "值得探索的社区",
  "Programming and tech discussions. Follow hot stories.":
    "关注编程与科技讨论中的热门内容。",
  "Programming and tech discussions. Follow new stories.":
    "关注编程与科技讨论中的最新内容。",
  "Programming and tech discussions. Follow today’s top stories.":
    "关注编程与科技讨论中的今日最佳内容。",
  "Starter RSS feeds": "推荐 RSS 订阅",
  "Suggested subreddits": "推荐 subreddit",
  Following: "已关注",
  "Adding…": "正在添加…",
  Follow: "关注",
  "Feed filters": "订阅筛选",
  All: "全部",
  Saved: "已收藏",
  "Feed source": "订阅来源",
  "All sources": "全部来源",
  "Story order": "内容排序",
  "Source order": "来源顺序",
  Newest: "最新",
  "Find a story…": "搜索内容…",
  "Search headlines": "搜索标题",
  Unread: "未读",
  "Mark read": "标为已读",
  "Mark all items matching these filters read": "将当前筛选结果全部标为已读",
  "Your reading shelf": "你的收藏架",
  "No matching stories": "没有匹配的内容",
  "All caught up": "已经全部读完",
  "A moment between stories": "暂时没有新内容",
  "Save a headline and it will be waiting here, even after its feed moves on.":
    "收藏后，即使来源内容更新，它仍会留在这里。",
  "Try a different search or choose another source.": "换个关键词或选择其他来源。",
  "There are no unread stories in this view.": "当前视图没有未读内容。",
  "Refresh a source or add something new to follow.": "刷新来源，或添加新的关注内容。",
  "Show all stories": "显示全部内容",
  "News stories": "资讯列表",
  "More stories": "更多内容",
  "Saved story": "已收藏内容",
  "Publication date unavailable": "发布日期未知",
  "Publication date unavailable; first seen {date}": "发布日期未知；首次发现于 {date}",
  "By {author} · {date}": "作者：{author} · {date}",
  "Community thread": "社区讨论",
  "Story expanded.": "内容已展开。",
  "Story collapsed.": "内容已收起。",
  "Removed from saved reads.": "已从收藏中移除。",
  "Added to your reading shelf.": "已添加到收藏架。",
  "This story does not have a valid web link.": "此内容没有有效的网页链接。",
  "Link opening cancelled.": "已取消打开链接。",
  "Back to feeds": "返回订阅",
  "This feed shares the headline. Open the source for the full story, or ask an agent to explore it with you.":
    "此订阅只提供标题。请打开来源阅读全文，或请智能体帮你进一步了解。",
  "Open the discussion": "打开讨论",
  "Read the full story": "阅读全文",
  "Join the discussion": "参与讨论",
  "Close agent form": "关闭智能体表单",
  "Ask an agent": "询问智能体",
  "Save for later": "稍后阅读",
  "Mark unread": "标为未读",
  "Curate your corner.": "整理你的订阅角落。",
  "Keep the sources you love. Pause the ones you need a little less of.":
    "保留你喜爱的来源，暂时停用不常阅读的来源。",
  Paused: "已暂停",
  "Refreshing…": "正在刷新…",
  "Try later": "稍后重试",
  Refresh: "刷新",
  "Source name": "来源名称",
  "Save name": "保存名称",
  Remove: "移除",
  "Your next favorite source is waiting.": "下一个喜欢的来源正在等你。",
  "Make it yours": "个性化设置",
  "Auto refresh": "自动刷新",
  Manual: "手动",
  "Every 5 min": "每 5 分钟",
  "Every 10 min": "每 10 分钟",
  "Every 30 min": "每 30 分钟",
  "Every hour": "每小时",
  "Compact headlines": "紧凑标题",
  Language: "语言",
  English: "English",
  "Simplified Chinese": "简体中文",
  "Automatic refresh runs while you are focused in this panel. Saved stories stay available when a source is paused or removed.":
    "仅在此面板可见并获得焦点时自动刷新。来源暂停或移除后，已收藏内容仍会保留。",
  "Remove this source?": "移除此来源？",
  "Keep source": "保留来源",
  "Remove source": "移除来源",
  "Source removed. Saved stories kept.": "来源已移除，收藏内容已保留。",
  "FOLLOW A SOURCE": "关注来源",
  "Follow your curiosity.": "跟随你的好奇心。",
  "Follow a starter feed, or preview a source of your own.":
    "关注推荐订阅，或预览你自己的来源。",
  "RSS / Atom": "RSS / Atom",
  "Feed URL": "订阅地址",
  "Paste an RSS or Atom address from a publication you follow.":
    "粘贴你所关注媒体的 RSS 或 Atom 地址。",
  "Hacker News category": "Hacker News 分类",
  "Top stories": "热门内容",
  "New stories": "最新内容",
  "Best stories": "最佳内容",
  Subreddit: "Subreddit",
  Listing: "排序方式",
  Hot: "热门",
  New: "最新",
  "Top today": "今日最佳",
  "Public communities only. The discussion opens on Reddit.":
    "仅支持公开社区，讨论将在 Reddit 中打开。",
  "Preview source": "预览来源",
  "Finding a few good stories…": "正在查找一些优质内容…",
  "This feed is valid and currently has no entries.": "此订阅有效，但目前没有内容。",
  "Name in your sidebar": "侧边栏中的名称",
  "Follow this source": "关注此来源",
  "Added to your feeds.": "已添加到订阅。",
  "Choose another source": "选择其他来源",
  "A little more context.": "了解更多背景。",
  "Start a fresh conversation about this story.": "围绕此内容发起新对话。",
  "Your conversation is open": "对话已打开",
  "Your question was sent to a fresh {agent} chat in the selected workspace.":
    "你的问题已发送到所选工作区中的新 {agent} 对话。",
  "Your question was sent to a fresh {agent} terminal session in the selected workspace.":
    "你的问题已发送到所选工作区中的新 {agent} 终端会话。",
  "What would you like to know?": "你想了解什么？",
  "Why does this matter? What is the bigger picture?": "这为什么重要？更大的背景是什么？",
  "Explain the story": "解释这篇内容",
  "Why does it matter?": "它为什么重要？",
  "Check the claims": "核查关键说法",
  "Explain this story and give me the useful context.": "解释这篇内容，并提供有用的背景信息。",
  "Why does this story matter, and who is affected?": "这篇内容为什么重要？会影响谁？",
  "Check the key claims in this story against reliable sources.":
    "使用可靠来源核查这篇内容中的关键说法。",
  Workspace: "工作区",
  "Choose a workspace": "选择工作区",
  " · remote": " · 远程",
  " · paused": " · 已暂停",
  "Orca returned a partial workspace list. Choose a listed workspace.":
    "Orca 只返回了部分工作区，请从列表中选择。",
  "Loading your workspaces…": "正在加载工作区…",
  Agent: "智能体",
  "The selected agent must be set up in Orca. Opens a fresh conversation using its Chat or CLI setting.":
    "所选智能体必须已在 Orca 中配置。系统会按其聊天或 CLI 设置开启新对话。",
  "Starting your agent…": "正在启动智能体…",
  "Enter a question or choose one above.": "请输入问题或选择上方建议。",
  "Choose where to start the agent.": "请选择启动智能体的工作区。",
  "Your agent session has started.": "智能体会话已启动。",
  "Switch theme": "切换主题",
  "Preview width": "预览宽度",
  "This source needs a moment before another request.": "请稍候再请求此来源。",
  "This source needs a moment before another refresh.": "此来源需要稍等片刻才能再次刷新。",
  "Your sources are up to date.": "所有来源均为最新。",
  "Feed storage could not be read. Your saved data has been left untouched.":
    "无法读取订阅存储，你的数据未被改动。",
  "Feed storage has an unsupported format. Your data has been left untouched.":
    "订阅存储格式不受支持，你的数据未被改动。",
  "Feed storage is incomplete. Your saved data has been left untouched.":
    "订阅存储不完整，你的数据未被改动。",
  "Feed storage is full. Remove some saved items to continue.":
    "订阅存储已满，请先删除一些收藏再继续。",
  "The feed worker has closed.": "订阅服务已关闭。",
  "Refresh changes could not be saved.": "刷新结果未能保存。",
  "Choose a feed type.": "请选择订阅类型。",
  "Choose a Hacker News category.": "请选择 Hacker News 分类。",
  "Choose a Reddit listing.": "请选择 Reddit 列表。",
  "Choose RSS, Hacker News, or Reddit.": "请选择 RSS、Hacker News 或 Reddit。",
  "Enter a valid HTTP or HTTPS URL.": "请输入有效的 HTTP 或 HTTPS 地址。",
  "Use an HTTP or HTTPS URL without embedded credentials.": "请使用不含账号密码的 HTTP 或 HTTPS 地址。",
  "This URL is too long.": "此地址过长。",
  "Choose a source.": "请选择来源。",
  "Invalid source state.": "来源状态无效。",
  "You can subscribe to up to 50 sources.": "最多可订阅 50 个来源。",
  "Invalid item action.": "条目操作无效。",
  "Invalid saved-item action.": "收藏操作无效。",
  "Invalid receipt": "回执无效",
  "Unknown feed filter.": "未知的订阅筛选条件。",
  "This feed redirects too many times.": "此订阅重定向次数过多。",
  "This source refused access. Cached items are still available.":
    "此来源拒绝了访问，仍可查看已缓存内容。",
  "This feed could not be found. Check the source address.": "找不到此订阅，请检查来源地址。",
  "This source is asking us to slow down. Try again later.": "此来源要求降低请求频率，请稍后再试。",
  "This source took too long to respond.": "此来源响应超时。",
  "Refresh cancelled.": "刷新已取消。",
  "This feed is larger than the 2 MiB reading limit.": "此订阅超过 2 MiB 读取上限。",
  "This feed contains unsupported XML entity declarations.": "此订阅包含不支持的 XML 实体声明。",
  "This feed is nested too deeply.": "此订阅嵌套层级过深。",
  "Hacker News returned an unreadable story list.": "Hacker News 返回了无法读取的内容列表。",
  "Hacker News returned an unexpected story list.": "Hacker News 返回了异常的内容列表。",
  "Hacker News stories could not be loaded. Cached items are still available.":
    "无法加载 Hacker News 内容，仍可查看已缓存条目。",
  "Choose an enabled Hacker News source.": "请选择已启用的 Hacker News 来源。",
  "Agent launching is unavailable in this host.": "当前环境无法启动智能体。",
  "Choose a workspace, an agent, and a question.": "请选择工作区、智能体并填写问题。",
  "This launch request has changed. Open Ask an agent again.":
    "启动请求已变更，请重新打开「询问智能体」。",
  "A launch was already attempted. Check the workspace for its agent before starting another session.":
    "已尝试过启动，请先在工作区确认智能体，再开启新会话。",
  "This workspace is no longer available. Choose another one.": "此工作区已不可用，请另选一个。",
  "This launch was already requested.": "此启动已请求过。",
  "No confirmed prompt-delivery receipt.": "未确认问题已送达。",
  "Could not confirm the agent launch. Check the selected workspace before starting another session.":
    "无法确认智能体已启动，请先检查所选工作区再开启新会话。",
  "Could not confirm Orca’s launch receipt. Check the workspace before starting another conversation.":
    "无法确认 Orca 的启动回执，请先检查工作区再开启新对话。",
  "Orca’s CLI could not be found. Restore the CLI that ships with Orca.":
    "找不到 Orca CLI，请恢复 Orca 自带的 CLI。",
  "Orca’s CLI is unavailable. Restore the CLI that ships with Orca.":
    "Orca CLI 不可用，请恢复 Orca 自带的 CLI。",
  "Orca could not start the agent.": "Orca 未能启动智能体。",
  "Orca returned no confirmed conversation. Check the workspace before starting another.":
    "Orca 未返回已确认的对话，请先检查工作区再开启新对话。",
  "Orca opened a conversation but did not confirm delivery of your question. Check its tab before starting another.":
    "Orca 已打开对话，但未确认问题已送达；请先查看该标签页再开启新对话。",
  "Agent launching has not been approved for RSSbuddy.": "RSSbuddy 尚未获得启动智能体的授权。",
  "This Orca version cannot launch agents from plugins.": "此 Orca 版本不支持从插件启动智能体。",
  "Could not confirm the agent launch. Check the selected workspace before starting another conversation.":
    "无法确认智能体已启动，请先检查所选工作区再开启新对话。",
  "This story’s image changed.": "此内容的图片已变更。",
  "Paper metadata is temporarily unavailable.": "论文元数据暂时不可用。",
  "Crossref returned an unreadable result.": "Crossref 返回了无法读取的结果。",
  "PubMed returned an unreadable result.": "PubMed 返回了无法读取的结果。",
  "Crossref returned an unreadable journal listing.": "Crossref 返回了无法读取的期刊列表。",
};

let locale: Locale = "zh-CN";

export function setLocale(next: Locale) {
  locale = next;
  if (typeof document !== "undefined") {
    document.documentElement.lang = next;
    document.title = "RSSbuddy";
  }
}

export function getLocale(): Locale {
  return locale;
}

export function localeTag(): string {
  return locale === "zh-CN" ? "zh-CN" : "en";
}

function interpolate(message: string, values: Values) {
  return message.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
}

function pattern(next: Locale, text: string): string | undefined {
  let match: RegExpMatchArray | null;
  if ((match = text.match(/^(\d+) unread$/))) return `${match[1]} 条未读`;
  if ((match = text.match(/^(\d+) stories$/))) return `${match[1]} 篇内容`;
  if ((match = text.match(/^(\d+) saved reads$/))) return `${match[1]} 篇已收藏`;
  if ((match = text.match(/^(\d+) items marked read\.$/)))
    return `已将 ${match[1]} 项标为已读。`;
  if ((match = text.match(/^(\d+) sources?$/))) return `${match[1]} 个来源`;
  if ((match = text.match(/^(\d+) sources? could not update$/)))
    return `${match[1]} 个来源无法更新`;
  if ((match = text.match(/^Updated (.+) ago$/)))
    return `${translate(next, match[1])}前更新`;
  if ((match = text.match(/^(\d+)m$/))) return `${match[1]} 分钟`;
  if ((match = text.match(/^(\d+)h$/))) return `${match[1]} 小时`;
  if ((match = text.match(/^(\d+)d$/))) return `${match[1]} 天`;
  if ((match = text.match(/^Following (.+)\.$/))) return `已关注 ${match[1]}。`;
  if ((match = text.match(/^Following (.+)$/))) return `已关注 ${match[1]}`;
  if ((match = text.match(/^Follow (.+)$/))) return `关注 ${match[1]}`;
  if ((match = text.match(/^Enable (.+)$/))) return `启用 ${match[1]}`;
  if ((match = text.match(/^Edit (.+)$/))) return `编辑 ${match[1]}`;
  if ((match = text.match(/^(\d+) points on Hacker News$/)))
    return `Hacker News 上的 ${match[1]} 分`;
  if ((match = text.match(/^The translation service returned HTTP (\d+)\.$/)))
    return `翻译服务返回 HTTP ${match[1]}。`;
  if ((match = text.match(/^The source returned HTTP (\d+)\.$/)))
    return `来源返回 HTTP ${match[1]}。`;
  if ((match = text.match(/^(\d+) stories could not update\. Refresh to try again\.$/)))
    return `有 ${match[1]} 篇内容无法更新，请刷新后重试。`;
  if ((match = text.match(/^Publication date unavailable; first seen (.+)$/)))
    return `发布日期未知；首次发现于 ${match[1]}`;
  if ((match = text.match(/^(\d+) stor(?:y|ies) found\.?$/)))
    return `找到 ${match[1]} 篇内容${text.endsWith(".") ? "。" : ""}`;
  if ((match = text.match(/^Ask about (.+)$/))) return `询问有关“${match[1]}”的内容`;
  if ((match = text.match(/^Ask (.+)$/))) return `询问 ${match[1]}`;
  if (
    (match = text.match(
      /^You’ll stop following (.+)\. Your saved stories will stay on your reading shelf\.$/,
    ))
  )
    return `你将停止关注 ${match[1]}。已收藏内容仍会保留在收藏架中。`;
  if ((match = text.match(/^(.+) · paused$/))) return `${match[1]} · 已暂停`;
  if ((match = text.match(/^(.+) · remote$/))) return `${match[1]} · 远程`;
  return undefined;
}

export function translate(
  next: Locale,
  text: string,
  values: Values = {},
): string {
  if (next !== "zh-CN") return interpolate(text, values);
  return interpolate(zhCN[text] ?? pattern(next, text) ?? text, values);
}

export function t(text: string, values: Values = {}): string {
  return translate(locale, text, values);
}

export function formatDate(
  value: number | Date,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(localeTag(), options).format(value);
}

export function formatDateTime(value: number | Date): string {
  return new Intl.DateTimeFormat(localeTag(), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}
