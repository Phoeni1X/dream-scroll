# 梦想长卷网页 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个无需联网和 API Key 的梦想长卷网页，让孩子输入梦想、观看模拟 AI 生成、获得职业相关鼓励，并下载 1600 × 900 PNG。

**Architecture:** 使用无构建工具的静态 HTML/CSS/ES Modules。`dream-engine.js` 负责纯数据逻辑并通过 Node 内置测试器验证，`dream-canvas.js` 负责 Canvas 绘制与 PNG 导出，`app.js` 负责 DOM 状态和交互编排。

**Tech Stack:** HTML5、CSS3、JavaScript ES Modules、Canvas 2D、Node.js `node:test`、本地静态 HTTP 服务。

---

## 文件结构

- Create: `index.html` - 页面语义结构、表单、结果区、对话区、画廊和活动说明。
- Create: `styles.css` - 天空主题、响应式布局、动效、焦点和减少动态效果规则。
- Create: `dream-engine.js` - 主题匹配、输入归一化、画卷模型和对话回复。
- Create: `dream-canvas.js` - 背景加载、画卷绘制、预览和 PNG 下载。
- Create: `app.js` - 表单、标签、生成进度、结果展示、追问和复制交互。
- Create: `server.mjs` - 无依赖本地静态服务器，用于浏览器验收与课堂运行。
- Create: `tests/dream-engine.test.mjs` - 纯逻辑自动化测试。
- Modify: `docs/superpowers/plans/2026-06-11-dream-scroll-implementation.md` - 执行过程中更新任务状态。

### Task 1: 梦想分类与文案引擎

**Files:**
- Create: `tests/dream-engine.test.mjs`
- Create: `dream-engine.js`

- [x] **Step 1: 写主题匹配失败测试**

测试医生、太空、多主题最早关键词和通用主题：

```js
import test from "node:test";
import assert from "node:assert/strict";
import { matchDreamTheme } from "../dream-engine.js";

test("matches a medical dream", () => {
  assert.equal(matchDreamTheme("我想成为医生帮助病人").id, "medical");
});

test("matches a space dream", () => {
  assert.equal(matchDreamTheme("我要坐火箭探索宇宙").id, "space");
});

test("uses the earliest keyword when themes overlap", () => {
  assert.equal(matchDreamTheme("我想先当画家，再研究机器人").id, "art");
});

test("falls back to explorer for an unknown dream", () => {
  assert.equal(matchDreamTheme("我想让家乡变得更美好").id, "general");
});
```

- [x] **Step 2: 运行测试并确认失败**

Run: `node --test tests/dream-engine.test.mjs`

Expected: FAIL，提示无法找到 `dream-engine.js`。

- [x] **Step 3: 实现最小主题匹配**

在 `dream-engine.js` 中定义八类主题和通用主题，并导出：

```js
export function matchDreamTheme(text) {
  const normalized = String(text ?? "").trim().toLowerCase();
  let winner = THEMES.general;
  let winnerIndex = Number.POSITIVE_INFINITY;

  for (const theme of THEME_LIST) {
    for (const keyword of theme.keywords) {
      const index = normalized.indexOf(keyword);
      if (index !== -1 && index < winnerIndex) {
        winner = theme;
        winnerIndex = index;
      }
    }
  }
  return winner;
}
```

- [x] **Step 4: 运行主题测试并确认通过**

Run: `node --test tests/dream-engine.test.mjs`

Expected: 4 tests PASS。

- [x] **Step 5: 写画卷模型与回复失败测试**

补充测试：

```js
import { createDreamModel, getFollowUpReply } from "../dream-engine.js";

test("creates a personalized model and defaults an empty name", () => {
  const model = createDreamModel({
    name: "",
    dream: "我想成为老师",
    helpTarget: "山区的小朋友",
    date: new Date("2026-06-11T00:00:00+08:00")
  });
  assert.equal(model.displayName, "勇敢的追梦人");
  assert.equal(model.theme.id, "education");
  assert.match(model.encouragement, /山区的小朋友/);
  assert.equal(model.dateLabel, "2026年6月11日");
});

test("returns a themed skill reply", () => {
  const model = createDreamModel({ name: "小雪", dream: "我想成为医生" });
  assert.match(getFollowUpReply(model, "skills"), /观察|知识|耐心/);
});
```

- [x] **Step 6: 运行新增测试并确认失败**

Run: `node --test tests/dream-engine.test.mjs`

Expected: FAIL，提示 `createDreamModel` 或 `getFollowUpReply` 未导出。

- [x] **Step 7: 实现模型与三类追问回复**

实现 `createDreamModel(input)`、`getFollowUpReply(model, questionId)` 和 `validateDream(text)`。主题对象包含 `title`、`subtitle`、`palette`、`skills`、`firstStep`、`difficultyAdvice`。

- [x] **Step 8: 运行完整逻辑测试**

Run: `node --test tests/dream-engine.test.mjs`

Expected: 6 tests PASS，0 failures。

### Task 2: 页面语义结构

**Files:**
- Create: `index.html`

- [x] **Step 1: 添加结构检查失败测试**

在测试中读取 `index.html`，断言存在 `dream-form`、`dream-result`、`dream-dialogue`、`dream-gallery`、`about` 和 `dream-canvas`。

- [x] **Step 2: 运行测试并确认失败**

Run: `node --test tests/dream-engine.test.mjs`

Expected: FAIL，提示 `index.html` 不存在。

- [x] **Step 3: 创建完整 HTML**

创建：

```html
<form id="dream-form">
  <input id="child-name" name="name" autocomplete="off">
  <textarea id="dream-input" name="dream" required></textarea>
  <div id="career-tags" role="group" aria-label="梦想职业快捷选择"></div>
  <input id="help-target" name="helpTarget" autocomplete="off">
  <p id="dream-error" role="alert"></p>
  <button id="generate-button" type="submit">生成我的梦想长卷</button>
</form>
```

并补齐导航、首屏、四阶段进度、Canvas 结果、操作按钮、三个追问按钮、匿名画廊和活动说明。

- [x] **Step 4: 运行结构测试**

Run: `node --test tests/dream-engine.test.mjs`

Expected: 所有测试 PASS。

### Task 3: 天空主题与响应式设计

**Files:**
- Create: `styles.css`

- [x] **Step 1: 添加样式契约失败测试**

读取 `styles.css`，断言包含：

```js
assert.match(css, /prefers-reduced-motion/);
assert.match(css, /@media\s*\(max-width:\s*768px\)/);
assert.match(css, /:focus-visible/);
assert.match(css, /dream-sky\.png/);
```

- [x] **Step 2: 运行测试并确认失败**

Run: `node --test tests/dream-engine.test.mjs`

Expected: FAIL，提示 `styles.css` 不存在。

- [x] **Step 3: 实现完整视觉样式**

实现全局设计令牌、固定导航、天空首屏、玻璃卡片、横向职业长卷、创作双栏、生成覆盖层、结果画卷、聊天气泡、画廊、移动单列和触控尺寸。连续动画必须在减少动态效果模式下关闭。

- [x] **Step 4: 运行样式契约测试**

Run: `node --test tests/dream-engine.test.mjs`

Expected: 所有测试 PASS。

### Task 4: Canvas 梦想长卷

**Files:**
- Create: `dream-canvas.js`
- Modify: `tests/dream-engine.test.mjs`

- [x] **Step 1: 写纯绘制辅助函数失败测试**

测试自动换行与下载文件名：

```js
import { buildDownloadName, splitTextByLength } from "../dream-canvas.js";

test("wraps long Chinese text into bounded rows", () => {
  const rows = splitTextByLength("我想成为一名帮助很多人的医生", 8);
  assert.deepEqual(rows, ["我想成为一名帮助", "很多人的医生"]);
});

test("builds a safe PNG filename", () => {
  assert.equal(buildDownloadName("小 雪"), "小-雪的梦想长卷.png");
});
```

- [x] **Step 2: 运行测试并确认失败**

Run: `node --test tests/dream-engine.test.mjs`

Expected: FAIL，提示无法找到 `dream-canvas.js`。

- [x] **Step 3: 实现绘制与导出**

导出：

```js
export function splitTextByLength(text, maxChars) {}
export function buildDownloadName(name) {}
export async function renderDreamCanvas(canvas, model, imageUrl) {}
export function downloadDreamCanvas(canvas, name) {}
```

绘制尺寸固定为 1600 × 900；背景图片失败时绘制渐变；根据主题绘制火箭、医疗十字、书本、调色板、原子、齿轮、奖牌、音符或星光符号；梦想正文自动换行。

- [x] **Step 4: 运行 Canvas 辅助测试**

Run: `node --test tests/dream-engine.test.mjs`

Expected: 所有测试 PASS。

### Task 5: 完整交互编排

**Files:**
- Create: `app.js`
- Modify: `index.html`

- [x] **Step 1: 添加模块连接失败测试**

读取 `index.html`，断言存在 `<script type="module" src="./app.js">`；读取 `app.js`，断言导入 `dream-engine.js` 和 `dream-canvas.js`。

- [x] **Step 2: 运行测试并确认失败**

Run: `node --test tests/dream-engine.test.mjs`

Expected: FAIL，提示 `app.js` 不存在或模块未连接。

- [x] **Step 3: 实现交互状态**

`app.js` 完成：

- 快捷标签向文本框填入自然语言梦想。
- 空输入聚焦并显示错误。
- 四阶段进度依次更新，减少动态效果时缩短等待。
- 生成完成后调用 `renderDreamCanvas`，显示结果和第一条回复。
- 三个追问按钮调用 `getFollowUpReply`。
- 重新生成返回表单并保留输入。
- 下载按钮调用 `downloadDreamCanvas`。
- 分享按钮写入剪贴板，失败时选择文本并提示手动复制。
- 导航与首屏按钮平滑滚动，减少动态效果时直接跳转。

- [x] **Step 4: 运行全部自动化测试**

Run: `node --test tests/dream-engine.test.mjs`

Expected: 所有测试 PASS，0 failures。

### Task 6: 静态检查与浏览器验收

**Files:**
- Create: `server.mjs`
- Modify only when verification exposes a defect: `index.html`, `styles.css`, `dream-engine.js`, `dream-canvas.js`, `app.js`

- [x] **Step 1: 创建无依赖静态服务器**

`server.mjs` 使用 `node:http` 和 `node:fs/promises`，仅允许读取项目根目录内文件，监听 `127.0.0.1:4173`，为 HTML、CSS、JS 和 PNG 返回正确 MIME 类型。

- [x] **Step 2: 运行 JavaScript 语法检查**

Run:

```powershell
node --check dream-engine.js
node --check dream-canvas.js
node --check app.js
```

Expected: 三条命令均退出码 0。

- [x] **Step 3: 启动本地静态服务器**

Run: `node server.mjs`

Expected: 页面在本地 URL 可访问，静态资源返回 200。

- [x] **Step 4: 桌面浏览器验收**

在 1440px 宽度验证：

- 医生、宇航员、教师、画家和通用梦想主题。
- 空输入错误。
- 四阶段进度。
- 三个追问。
- 重新生成。
- 下载 PNG 尺寸为 1600 × 900。
- 控制台无错误。

- [x] **Step 5: 响应式验收**

在 768px 与 375px 宽度验证：无横向溢出、输入可见、主按钮可操作、结果 Canvas 按比例缩放、导航可用。

- [x] **Step 6: 最终完整验证**

Run:

```powershell
node --test tests/dream-engine.test.mjs
node --check dream-engine.js
node --check dream-canvas.js
node --check app.js
node --check server.mjs
```

Expected: 自动化测试 0 failures，四个语法检查全部退出码 0。

## 执行说明

当前目录不是 Git 仓库，因此计划中的常规逐任务提交步骤不适用。执行时仍按任务边界更新本计划的复选框，并在每个任务完成后运行对应验证命令。
