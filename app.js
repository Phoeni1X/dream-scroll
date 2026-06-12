import {
  CAREER_PRESETS,
  createDreamModel,
  getFollowUpReply,
  validateDream
} from "./dream-engine.js";
import {
  downloadDreamCanvas,
  renderDreamCanvas
} from "./dream-canvas.js";

const form = document.querySelector("#dream-form");
const nameInput = document.querySelector("#child-name");
const dreamInput = document.querySelector("#dream-input");
const helpTargetInput = document.querySelector("#help-target");
const errorMessage = document.querySelector("#dream-error");
const characterCount = document.querySelector("#character-count");
const generateButton = document.querySelector("#generate-button");
const careerTags = [...document.querySelectorAll(".career-tag")];
const generationOverlay = document.querySelector("#generation-overlay");
const generationStatus = document.querySelector("#generation-status");
const generationSteps = [...document.querySelectorAll("#generation-steps li")];
const cancelGenerationButton = document.querySelector("#cancel-generation");
const resultSection = document.querySelector("#dream-result");
const dialogueSection = document.querySelector("#dream-dialogue");
const dreamCanvas = document.querySelector("#dream-canvas");
const themeIcon = document.querySelector("#theme-icon");
const themeName = document.querySelector("#theme-name");
const assistantReply = document.querySelector("#assistant-reply");
const chatWindow = document.querySelector("#chat-window");
const questionButtons = [...document.querySelectorAll("[data-question]")];
const downloadButton = document.querySelector("#download-button");
const shareButton = document.querySelector("#share-button");
const restartButton = document.querySelector("#restart-button");
const toast = document.querySelector("#toast");

const generationStages = [
  "倾听你的梦想",
  "寻找梦想的颜色",
  "把勇气画进天空",
  "展开属于你的长卷"
];

let activeModel = null;
let generationRun = 0;
let toastTimer = 0;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function sleep(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function scrollToElement(element) {
  element.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start"
  });
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

function updateCharacterCount() {
  characterCount.textContent = String(Array.from(dreamInput.value).length);
}

function selectCareerTag(selectedButton) {
  for (const button of careerTags) {
    const selected = button === selectedButton;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
}

function clearCareerSelection() {
  for (const button of careerTags) {
    button.classList.remove("is-selected");
    button.setAttribute("aria-pressed", "false");
  }
}

function resetGenerationSteps() {
  generationSteps.forEach((step, index) => {
    step.classList.toggle("is-active", index === 0);
    step.classList.remove("is-complete");
  });
  generationStatus.textContent = generationStages[0];
}

function setGenerationStage(stageIndex) {
  generationStatus.textContent = generationStages[stageIndex];
  generationSteps.forEach((step, index) => {
    step.classList.toggle("is-active", index === stageIndex);
    step.classList.toggle("is-complete", index < stageIndex);
  });
}

function setGenerating(isGenerating) {
  generationOverlay.hidden = !isGenerating;
  generateButton.disabled = isGenerating;
  generateButton.setAttribute("aria-busy", String(isGenerating));
  if (isGenerating) resetGenerationSteps();
}

function clearConversation() {
  chatWindow.querySelectorAll(".user-message, .follow-up-message").forEach((message) => {
    message.remove();
  });
}

function appendChatMessage(text, type, extraClass = "") {
  const message = document.createElement("div");
  message.className = `chat-message ${type}-message ${extraClass}`.trim();
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  message.append(paragraph);
  chatWindow.append(message);
  return message;
}

function questionLabel(questionId) {
  const labels = {
    "first-step": "我现在可以做什么？",
    skills: "这个梦想需要哪些本领？",
    difficulty: "遇到困难怎么办？"
  };
  return labels[questionId] ?? "我还想问一个问题";
}

async function runGeneration(model) {
  const runId = ++generationRun;
  const stageDelay = prefersReducedMotion() ? 130 : 1050;
  setGenerating(true);

  for (let index = 0; index < generationStages.length; index += 1) {
    if (runId !== generationRun) return false;
    setGenerationStage(index);
    await sleep(stageDelay);
  }

  if (runId !== generationRun) return false;
  await renderDreamCanvas(dreamCanvas, model);
  if (runId !== generationRun) return false;

  setGenerating(false);
  return true;
}

function showDreamResult(model) {
  activeModel = model;
  themeIcon.textContent = model.theme.icon;
  themeName.textContent = model.theme.title;
  assistantReply.textContent = model.encouragement;
  clearConversation();
  resultSection.hidden = false;
  dialogueSection.hidden = false;
  questionButtons.forEach((button) => {
    button.disabled = false;
  });
  scrollToElement(resultSection);
}

careerTags.forEach((button) => {
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => {
    const preset = CAREER_PRESETS[Number(button.dataset.presetIndex)];
    if (!preset) return;

    dreamInput.value = preset.value;
    selectCareerTag(button);
    errorMessage.textContent = "";
    updateCharacterCount();
    dreamInput.focus();
  });
});

dreamInput.addEventListener("input", () => {
  updateCharacterCount();
  errorMessage.textContent = "";
  const matchingPreset = CAREER_PRESETS.findIndex((preset) => preset.value === dreamInput.value);
  if (matchingPreset === -1) {
    clearCareerSelection();
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const validation = validateDream(dreamInput.value);
  errorMessage.textContent = validation.message;

  if (!validation.valid) {
    dreamInput.focus();
    return;
  }

  resultSection.hidden = true;
  dialogueSection.hidden = true;
  const model = createDreamModel({
    name: nameInput.value,
    dream: dreamInput.value,
    helpTarget: helpTargetInput.value
  });

  try {
    const completed = await runGeneration(model);
    if (completed) showDreamResult(model);
  } catch (error) {
    setGenerating(false);
    console.error(error);
    showToast("画卷展开时遇到了一点问题，请再试一次。");
  }
});

cancelGenerationButton.addEventListener("click", () => {
  generationRun += 1;
  setGenerating(false);
  dreamInput.focus();
});

questionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!activeModel) return;
    const questionId = button.dataset.question;
    appendChatMessage(questionLabel(questionId), "user");
    const reply = getFollowUpReply(activeModel, questionId);
    const replyElement = appendChatMessage(reply, "assistant", "follow-up-message");
    button.disabled = true;
    replyElement.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "nearest"
    });
  });
});

downloadButton.addEventListener("click", async () => {
  if (!activeModel) return;
  downloadButton.disabled = true;

  try {
    const filename = await downloadDreamCanvas(dreamCanvas, activeModel.displayName);
    showToast(`已生成 ${filename}`);
  } catch (error) {
    console.error(error);
    showToast("自动下载没有成功，请在画卷上长按或右键保存图片。");
  } finally {
    downloadButton.disabled = false;
  }
});

async function copyShareText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("copy command failed");
}

shareButton.addEventListener("click", async () => {
  if (!activeModel) return;
  const shareText = [
    `${activeModel.displayName}的梦想长卷`,
    activeModel.dream,
    activeModel.encouragement,
    "认真说出的梦想，都值得被温柔回应。"
  ].join("\n");

  try {
    await copyShareText(shareText);
    showToast("鼓励文字已复制，可以分享给同学啦。");
  } catch (error) {
    console.error(error);
    showToast("复制没有成功，可以直接把画卷展示给同学看。");
  }
});

restartButton.addEventListener("click", () => {
  activeModel = null;
  resultSection.hidden = true;
  dialogueSection.hidden = true;
  errorMessage.textContent = "";
  scrollToElement(document.querySelector("#create"));
  window.setTimeout(() => dreamInput.focus(), prefersReducedMotion() ? 0 : 420);
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    scrollToElement(target);
    history.replaceState(null, "", link.getAttribute("href"));
  });
});

updateCharacterCount();
