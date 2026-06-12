const THEMES = {
  space: {
    id: "space",
    title: "星际探索者",
    subtitle: "把好奇心送上更远的天空",
    icon: "🚀",
    keywords: ["宇航员", "航天", "火箭", "星星", "宇宙"],
    palette: ["#194f9c", "#52c8ff", "#ffe69a"],
    firstStep: "从观察天空、阅读一本航天故事、记录三个关于宇宙的问题开始。",
    skills: "这个梦想需要科学知识、健康体魄、团队合作和遇事冷静的本领。",
    difficultyAdvice: "探索一定会遇到困难。把大问题拆成一步一步的小实验，也可以向老师和伙伴求助。"
  },
  medical: {
    id: "medical",
    title: "生命守护者",
    subtitle: "用知识和温柔照顾每一份健康",
    icon: "✚",
    keywords: ["医生", "护士", "治病", "医院", "健康"],
    palette: ["#157d8f", "#76dfcf", "#fff2b8"],
    firstStep: "从观察生活中的健康习惯、阅读人体知识、记录新的发现开始。",
    skills: "医学知识、细心观察、耐心沟通和责任感，都会成为守护生命的重要本领。",
    difficultyAdvice: "学习医学会遇到不少困难。先做好眼前的一小步，不懂时认真求助，你会越来越有力量。"
  },
  education: {
    id: "education",
    title: "知识点灯人",
    subtitle: "让每一个问题都遇见耐心的回答",
    icon: "📖",
    keywords: ["老师", "教师", "教书", "学校"],
    palette: ["#d27436", "#ffd36e", "#fff7d2"],
    firstStep: "从给同学讲清一道题、整理一本阅读笔记、认真倾听别人的问题开始。",
    skills: "扎实知识、清楚表达、耐心倾听和尊重差异，是好老师的重要本领。",
    difficultyAdvice: "不是每次讲解都会马上被理解。换一种方法、请教有经验的人，再耐心试一步。"
  },
  art: {
    id: "art",
    title: "世界描绘者",
    subtitle: "把看见的美与心里的故事画出来",
    icon: "🎨",
    keywords: ["画家", "绘画", "设计", "摄影"],
    palette: ["#8c50bd", "#ff8fa3", "#ffd67b"],
    firstStep: "从每天画一个身边的小物件、观察光和颜色、保存自己的灵感开始。",
    skills: "敏锐观察、持续练习、勇敢表达和欣赏不同作品，会让你的画笔更自由。",
    difficultyAdvice: "作品不满意并不代表没有天分。留住草稿，看看哪里进步了，再大胆试一种新方法。"
  },
  science: {
    id: "science",
    title: "未来发现者",
    subtitle: "用问题打开世界，用实验寻找答案",
    icon: "⚛",
    keywords: ["科学家", "研究", "实验", "发明"],
    palette: ["#176f90", "#60d4ff", "#b8ffdd"],
    firstStep: "从写下一个真正好奇的问题、提出猜想、做一次安全的小实验开始。",
    skills: "好奇心、逻辑思考、认真记录和尊重证据，是科学探索的重要本领。",
    difficultyAdvice: "实验失败也是一条线索。检查记录、改变一个条件，再请老师一起分析下一步。"
  },
  engineering: {
    id: "engineering",
    title: "未来建造者",
    subtitle: "让聪明的想法变成有用的创造",
    icon: "⚙",
    keywords: ["工程师", "建筑", "机器人", "编程"],
    palette: ["#225ea8", "#58b7d7", "#ffd578"],
    firstStep: "从拆解一个简单物品的原理、画设计草图、用纸盒做小模型开始。",
    skills: "数学基础、动手能力、系统思考和团队协作，会帮助想法一步步落地。",
    difficultyAdvice: "设计很少一次成功。找到最小的问题，修改一个地方，测试后再继续下一步。"
  },
  sports: {
    id: "sports",
    title: "赛场追光者",
    subtitle: "让坚持、勇气与团队精神一起奔跑",
    icon: "🏅",
    keywords: ["运动员", "足球", "篮球", "跑步", "冠军"],
    palette: ["#e35b32", "#ffb436", "#fff0a8"],
    firstStep: "从规律作息、认真热身、每天练好一个基础动作开始。",
    skills: "健康体能、动作基础、自律训练和团队合作，比一时的输赢更加重要。",
    difficultyAdvice: "状态有起伏很正常。保护好身体，听取教练建议，把目标缩小到今天能完成的一步。"
  },
  music: {
    id: "music",
    title: "声音造梦者",
    subtitle: "让旋律替心里的故事飞得更远",
    icon: "♫",
    keywords: ["音乐家", "歌手", "唱歌", "乐器"],
    palette: ["#7550b5", "#e989d3", "#ffe083"],
    firstStep: "从认真听一首喜欢的音乐、每天练习一小段、记录自己的节奏开始。",
    skills: "听辨能力、节奏感、稳定练习和真诚表达，会让声音越来越有力量。",
    difficultyAdvice: "练习中卡住时，放慢速度、拆成短句，也可以请老师帮你找到更舒服的方法。"
  },
  general: {
    id: "general",
    title: "未来探索者",
    subtitle: "认真又善意的梦想，都值得被看见",
    icon: "★",
    keywords: [],
    palette: ["#286da8", "#6fd2ef", "#ffe282"],
    firstStep: "从写下三个你最想改变的事情、观察身边需要帮助的人、完成一个小行动开始。",
    skills: "好奇心、学习力、勇敢表达和与人合作，会帮助你找到属于自己的方向。",
    difficultyAdvice: "方向不清楚也没关系。把困难说出来，向信任的人求助，再完成眼前最小的一步。"
  }
};

const THEME_LIST = Object.values(THEMES).filter((theme) => theme.id !== "general");

export const CAREER_PRESETS = [
  { label: "宇航员", value: "我想成为一名宇航员，探索浩瀚的宇宙。" },
  { label: "医生", value: "我想成为一名医生，帮助生病的人恢复健康。" },
  { label: "教师", value: "我想成为一名教师，把知识和勇气带给更多孩子。" },
  { label: "画家", value: "我想成为一名画家，把家乡的美画给世界看。" },
  { label: "科学家", value: "我想成为一名科学家，用实验发现新的答案。" },
  { label: "运动员", value: "我想成为一名运动员，在赛场上勇敢拼搏。" },
  { label: "工程师", value: "我想成为一名工程师，创造帮助大家的新工具。" },
  { label: "音乐家", value: "我想成为一名音乐家，用旋律讲述温暖的故事。" }
];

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

export function validateDream(text) {
  if (!String(text ?? "").trim()) {
    return {
      valid: false,
      message: "先写下你的梦想，我们才能一起把它画出来。"
    };
  }

  return { valid: true, message: "" };
}

export function createDreamModel(input = {}) {
  const dream = String(input.dream ?? "").trim();
  const displayName = String(input.name ?? "").trim() || "勇敢的追梦人";
  const helpTarget = String(input.helpTarget ?? "").trim();
  const theme = matchDreamTheme(dream);
  const date = input.date instanceof Date ? input.date : new Date();
  const dateLabel = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  const purpose = helpTarget
    ? `你还想帮助${helpTarget}，这让梦想有了温暖而清晰的方向。`
    : "当你愿意认真学习、持续练习，这个梦想就已经开始向你走来。";

  return {
    displayName,
    dream,
    helpTarget,
    theme,
    dateLabel,
    encouragement: `${displayName}，你的梦想是成为${theme.title}。${purpose}`
  };
}

export function getFollowUpReply(model, questionId) {
  const theme = model?.theme ?? THEMES.general;
  const replies = {
    "first-step": theme.firstStep,
    skills: theme.skills,
    difficulty: theme.difficultyAdvice
  };

  return replies[questionId] ?? "把你的问题告诉老师或伙伴，我们可以一起把下一步想得更清楚。";
}
