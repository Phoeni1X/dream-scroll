const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const artifactDir = path.join(root, "artifacts");
fs.mkdirSync(artifactDir, { recursive: true });

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
  });

  const consoleErrors = [];
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
    acceptDownloads: true,
    permissions: ["clipboard-read", "clipboard-write"]
  });
  const page = await context.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  await page.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });
  assert.match(await page.title(), /梦想长卷/);
  assert.match(await page.locator("body").innerText(), /在这里，\s*看见未来的自己/);
  assert.equal((await page.locator("body").innerText()).includes("姊︽兂"), false);

  await page.locator("#generate-button").click();
  await page.locator("#dream-error").waitFor({ state: "visible" });
  assert.match(await page.locator("#dream-error").innerText(), /先写下你的梦想/);

  const themeCases = [
    ["我想成为宇航员，坐火箭探索宇宙。", "星际探索者"],
    ["我想成为老师，把知识带给更多孩子。", "知识点灯人"],
    ["我想成为画家，画下家乡的春天。", "世界描绘者"],
    ["我想让家乡的每个人都生活得更幸福。", "未来探索者"]
  ];

  for (const [dream, expectedTheme] of themeCases) {
    await page.locator("#dream-input").fill(dream);
    await page.locator("#generate-button").click();
    await page.locator("#dream-result").waitFor({ state: "visible", timeout: 8000 });
    assert.equal(await page.locator("#theme-name").innerText(), expectedTheme);
    await page.locator("#restart-button").click();
    await page.locator("#dream-result").waitFor({ state: "hidden" });
  }

  await page.locator("#child-name").fill("小雪");
  await page.locator("#help-target").fill("生病的小朋友");
  await page.locator("#dream-input").fill("我想成为一名医生，帮助生病的人恢复健康。");
  await page.locator("#generate-button").click();
  await page.locator("#dream-result").waitFor({ state: "visible", timeout: 8000 });

  const canvasState = await page.locator("#dream-canvas").evaluate((canvas) => ({
    width: canvas.width,
    height: canvas.height,
    dataLength: canvas.toDataURL("image/png").length
  }));
  assert.deepEqual(
    { width: canvasState.width, height: canvasState.height },
    { width: 1600, height: 900 }
  );
  assert.ok(canvasState.dataLength > 100000);
  assert.equal(await page.locator("#theme-name").innerText(), "生命守护者");

  await page.locator('[data-question="skills"]').click();
  assert.match(await page.locator("#chat-window").innerText(), /医学知识|耐心沟通/);

  await page.locator("#share-button").click();
  await page.locator("#toast").waitFor({ state: "visible" });
  assert.match(await page.locator("#toast").innerText(), /已复制/);

  const downloadPromise = page.waitForEvent("download");
  await page.locator("#download-button").click();
  const download = await downloadPromise;
  assert.equal(download.suggestedFilename(), "小雪的梦想长卷.png");
  const downloadPath = path.join(artifactDir, "小雪的梦想长卷.png");
  await download.saveAs(downloadPath);
  const downloadedBytes = fs.statSync(downloadPath).size;
  assert.ok(downloadedBytes > 100000);

  await page.screenshot({
    path: path.join(artifactDir, "dream-scroll-desktop.png"),
    fullPage: true
  });

  const mobileContext = await browser.newContext({
    viewport: { width: 375, height: 812 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce"
  });
  const mobilePage = await mobileContext.newPage();
  const mobileErrors = [];
  mobilePage.on("console", (message) => {
    if (message.type() === "error") mobileErrors.push(message.text());
  });
  mobilePage.on("pageerror", (error) => mobileErrors.push(error.message));
  await mobilePage.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });

  const mobileLayout = await mobilePage.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    buttonHeight: document.querySelector("#generate-button").getBoundingClientRect().height
  }));
  assert.ok(mobileLayout.scrollWidth <= mobileLayout.innerWidth);
  assert.ok(mobileLayout.buttonHeight >= 44);
  assert.deepEqual(mobileErrors, []);

  await mobilePage.screenshot({
    path: path.join(artifactDir, "dream-scroll-mobile.png"),
    fullPage: true
  });

  assert.deepEqual(consoleErrors, []);

  console.log(JSON.stringify({
    desktopScreenshot: path.join(artifactDir, "dream-scroll-desktop.png"),
    mobileScreenshot: path.join(artifactDir, "dream-scroll-mobile.png"),
    downloadedFile: downloadPath,
    downloadedBytes,
    canvasDataLength: canvasState.dataLength
  }, null, 2));

  const closeWithTimeout = (closeAction) => Promise.race([
    closeAction(),
    new Promise((resolve) => setTimeout(resolve, 3000))
  ]);
  await closeWithTimeout(() => mobileContext.close());
  await closeWithTimeout(() => context.close());
  await closeWithTimeout(() => browser.close());
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
