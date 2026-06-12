import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import {
  createDreamModel,
  getFollowUpReply,
  matchDreamTheme,
  validateDream
} from "../dream-engine.js";
import {
  buildDownloadName,
  getCanvasSize,
  splitTextByLength
} from "../dream-canvas.js";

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

test("returns themed replies for each follow-up question", () => {
  const model = createDreamModel({ name: "小雪", dream: "我想成为医生" });

  assert.match(getFollowUpReply(model, "first-step"), /观察|阅读|记录/);
  assert.match(getFollowUpReply(model, "skills"), /知识|耐心|责任/);
  assert.match(getFollowUpReply(model, "difficulty"), /困难|求助|一步/);
});

test("rejects an empty dream with a friendly message", () => {
  assert.deepEqual(validateDream("   "), {
    valid: false,
    message: "先写下你的梦想，我们才能一起把它画出来。"
  });
  assert.deepEqual(validateDream("我想成为科学家"), {
    valid: true,
    message: ""
  });
});

test("page contains every major experience region", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const requiredIds = [
    "dream-form",
    "dream-result",
    "dream-dialogue",
    "dream-gallery",
    "about",
    "dream-canvas",
    "generation-overlay"
  ];

  for (const id of requiredIds) {
    assert.match(html, new RegExp(`id=["']${id}["']`), `missing #${id}`);
  }

  assert.match(html, /role=["']alert["']/);
  assert.match(html, /aria-live=["']polite["']/);
});

test("styles include responsive, accessible, and reduced-motion rules", async () => {
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");

  assert.match(css, /dream-sky\.png/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\s*\(max-width:\s*768px\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /min-height:\s*44px/);
});

test("wraps long Chinese text into bounded rows", () => {
  const rows = splitTextByLength("我想成为一名帮助很多人的医生", 8);
  assert.deepEqual(rows, ["我想成为一名帮助", "很多人的医生"]);
});

test("builds a safe PNG filename", () => {
  assert.equal(buildDownloadName(" 小 雪 "), "小-雪的梦想长卷.png");
  assert.equal(buildDownloadName("勇敢/追梦人"), "勇敢-追梦人的梦想长卷.png");
});

test("uses the required dream scroll export size", () => {
  assert.deepEqual(getCanvasSize(), { width: 1600, height: 900 });
});

test("connects the interaction module and its dependencies", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const app = await readFile(new URL("../app.js", import.meta.url), "utf8");

  assert.match(html, /<script\s+type=["']module["']\s+src=["']\.\/app\.js["']/);
  assert.match(app, /from\s+["']\.\/dream-engine\.js["']/);
  assert.match(app, /from\s+["']\.\/dream-canvas\.js["']/);
});

test("interaction module includes generation, follow-up, download, and copy flows", async () => {
  const app = await readFile(new URL("../app.js", import.meta.url), "utf8");

  assert.match(app, /倾听你的梦想/);
  assert.match(app, /寻找梦想的颜色/);
  assert.match(app, /renderDreamCanvas/);
  assert.match(app, /getFollowUpReply/);
  assert.match(app, /downloadDreamCanvas/);
  assert.match(app, /navigator\.clipboard/);
});

test("local server binds to loopback and serves required asset types", async () => {
  const server = await readFile(new URL("../server.mjs", import.meta.url), "utf8");

  assert.match(server, /127\.0\.0\.1/);
  assert.match(server, /4173/);
  assert.match(server, /text\/html/);
  assert.match(server, /text\/css/);
  assert.match(server, /text\/javascript/);
  assert.match(server, /image\/png/);
  assert.match(server, /startsWith\(root\)/);
});
