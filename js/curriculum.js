/**
 * 句型工坊课程与 CELTA 语法诊断模块
 * 级别对标：CEFR A2+ / B1（中国初中八至九年级）
 * 教学框架：PPP + CELTA M-F-P（意义-形式-语音）+ 中国学生母语负迁移诊断
 * 主题双线：科技发明 (tech) × 中国传统文化 (culture)
 */
(function () {
  const levels = [
    {
      id: "passive",
      order: 1,
      shortTitle: "一",
      title: "被动语态",
      subtitle: "be + 过去分词",
      goal: "建立「动作承受者作主语」的语序直觉",
      badge: "be + V-pp",
    },
    {
      id: "attributive",
      order: 2,
      shortTitle: "二",
      title: "定语从句",
      subtitle: "先行词后置修饰",
      goal: "突破中文定语前置习惯，用关系词合并两句",
      badge: "that / which / who / whose",
    },
    {
      id: "boss",
      order: 3,
      shortTitle: "三",
      title: "综合句型",
      subtitle: "定语从句嵌套被动",
      goal: "在科技与文化真实语境中产出完整长难句",
      badge: "先行词 + 关系词 + be V-pp",
    },
    {
      id: "writing",
      order: 4,
      shortTitle: "四",
      title: "展签写作",
      subtitle: "博物馆与科技展签创作",
      goal: "为展品撰写至少两句英文介绍，综合运用两类句型",
      badge: "自由产出",
    },
  ];

  const items = [
    // ================= 第一关：被动语态 =================
    // Set 1：一般过去时被动（造纸术）
    {
      id: "p-1-1",
      levelId: "passive",
      group: 1,
      topic: "tech",
      chinese: "被发明（过去单数）",
      english: "was invented",
      phonology: "was 弱读 /wəz/，重音落在 -vent-",
      activeCue: "People invented paper in China.",
      ccq: "纸能自己发明自己吗？不能，所以主语受动作支配，用 was invented。",
      isMilestone: false,
      hint: "单数或不可数名词作主语 + 过去时间，被动形式为 was + 过去分词。",
      highlights: [{ phrase: "was invented", role: "passive" }],
      chunks: [
        { text: "was", ipa: "/wəz/", zh: "过去助动词", pos: "be", role: "passive", tag: "助动词" },
        { text: "invented", ipa: "/ɪnˈventɪd/", zh: "被发明", pos: "过去分词", role: "passive", tag: "过去分词" },
      ],
    },
    {
      id: "p-1-2",
      levelId: "passive",
      group: 1,
      topic: "tech",
      chinese: "纸张是在中国发明的",
      english: "Paper was invented in China",
      phonology: "invented in 连读，弱读介词 in",
      activeCue: "People invented paper in China.",
      ccq: "paper 是不可数名词，be 动词用单数还是复数？单数 was。",
      isMilestone: false,
      hint: "paper 不可数，作主语时助动词用 was。",
      highlights: [{ phrase: "was invented", role: "passive" }],
      chunks: [
        { text: "Paper", ipa: "/ˈpeɪpər/", zh: "纸张", pos: "名词", role: "antecedent", tag: "主语" },
        { text: "was invented", ipa: "/wəz ɪnˈventɪd/", zh: "被发明", pos: "过去被动", role: "passive", tag: "被动谓语" },
        { text: "in China", ipa: "/ɪn ˈtʃaɪnə/", zh: "在中国", pos: "地点状语", role: null },
      ],
    },
    {
      id: "p-1-3",
      levelId: "passive",
      group: 1,
      topic: "tech",
      chinese: "纸张发明于两千多年前的中国。",
      english: "Paper was invented in China over 2,000 years ago.",
      phonology: "重音依次落在 Paper · -vented · China · 2,000",
      activeCue: "People invented paper in China over 2,000 years ago.",
      ccq: "句子里没提「谁发明的」，这正是被动语态最自然的用法。",
      isMilestone: true,
      hint: "时间状语 over 2,000 years ago 放在句末，表明动作发生在过去。",
      highlights: [{ phrase: "was invented", role: "passive" }],
      chunks: [
        { text: "Paper", ipa: "/ˈpeɪpər/", zh: "纸张", pos: "不可数名词", role: "antecedent", tag: "主语" },
        { text: "was invented", ipa: "/wəz ɪnˈventɪd/", zh: "被发明", pos: "过去被动", role: "passive", tag: "被动谓语" },
        { text: "in China", ipa: "/ɪn ˈtʃaɪnə/", zh: "在中国", pos: "地点", role: null },
        { text: "over 2,000 years ago.", ipa: "/ˈəʊvər ... əˈɡəʊ/", zh: "两千多年前", pos: "时间状语", role: null },
      ],
    },

    // Set 2：一般现在时被动（孔明灯）
    {
      id: "p-2-1",
      levelId: "passive",
      group: 2,
      topic: "culture",
      chinese: "由……制成（看得出材料）",
      english: "are made of",
      phonology: "made of 自然连读 /meɪd əv/",
      activeCue: "People make sky lanterns from bamboo and paper.",
      ccq: "看孔明灯能直接看出竹子和纸吗？能，所以用 be made of。",
      isMilestone: false,
      hint: "make 的过去分词为不规则变化 made；能看出原材料用 be made of。",
      highlights: [{ phrase: "are made of", role: "passive" }],
      chunks: [
        { text: "are", ipa: "/ɑːr/", zh: "现在复数", pos: "be", role: "passive", tag: "助动词" },
        { text: "made of", ipa: "/meɪd əv/", zh: "由……制成", pos: "被动短语", role: "passive", tag: "被动搭配" },
      ],
    },
    {
      id: "p-2-2",
      levelId: "passive",
      group: 2,
      topic: "culture",
      chinese: "孔明灯由竹子制成",
      english: "Sky lanterns are made of bamboo",
      phonology: "lanterns 是复数，are 轻读 /ər/",
      activeCue: "People make sky lanterns from bamboo.",
      ccq: "主语 sky lanterns 是复数，描述客观事实用一般现在时被动 are。",
      isMilestone: false,
      hint: "注意复数名词 lanterns 后面接 are。",
      highlights: [{ phrase: "are made of", role: "passive" }],
      chunks: [
        { text: "Sky lanterns", ipa: "/skaɪ ˈlæntənz/", zh: "孔明灯", pos: "复数名词", role: "antecedent", tag: "主语" },
        { text: "are made of", ipa: "/ɑːr meɪd əv/", zh: "由……制成", pos: "现在被动", role: "passive", tag: "被动谓语" },
        { text: "bamboo", ipa: "/ˌbæmˈbuː/", zh: "竹子", pos: "原材料", role: null },
      ],
    },
    {
      id: "p-2-3",
      levelId: "passive",
      group: 2,
      topic: "culture",
      chinese: "孔明灯由竹子和纸制成。",
      english: "Sky lanterns are made of bamboo and paper.",
      phonology: "bamboo and 连读，句末降调",
      activeCue: "People make sky lanterns from bamboo and paper.",
      ccq: "现在人们仍然这样做孔明灯，所以用一般现在时 are made of。",
      isMilestone: true,
      hint: "固定搭配：be made of + 原材料 A and B。",
      highlights: [{ phrase: "are made of", role: "passive" }],
      chunks: [
        { text: "Sky lanterns", ipa: "/skaɪ ˈlæntənz/", zh: "孔明灯", pos: "复数名词", role: "antecedent", tag: "主语" },
        { text: "are made of", ipa: "/ər meɪd əv/", zh: "由……制成", pos: "现在被动", role: "passive", tag: "被动谓语" },
        { text: "bamboo and paper.", ipa: "/ˌbæmˈbuː ənd ˈpeɪpər/", zh: "竹子和纸", pos: "并列材料", role: null },
      ],
    },

    // Set 3：不规则过去分词（中国茶）
    {
      id: "p-3-1",
      levelId: "passive",
      group: 3,
      topic: "culture",
      chinese: "生长于山区（被种植）",
      english: "is grown in the mountains",
      phonology: "grown /ɡrəʊn/ 长双元音，in the 轻读",
      activeCue: "Farmers grow tea in the mountains.",
      ccq: "grow 的过去分词是什么？不规则变化 grown，不是 growed。",
      isMilestone: false,
      hint: "grow - grew - grown；不可数主语接 is grown。",
      highlights: [{ phrase: "is grown", role: "passive" }],
      chunks: [
        { text: "is grown", ipa: "/ɪz ɡrəʊn/", zh: "被种植", pos: "不规则被动", role: "passive", tag: "被动谓语" },
        { text: "in the mountains", ipa: "/ɪn ðə ˈmaʊntɪnz/", zh: "在山区", pos: "地点状语", role: null },
      ],
    },
    {
      id: "p-3-2",
      levelId: "passive",
      group: 3,
      topic: "culture",
      chinese: "中国茶由手工采摘",
      english: "Chinese tea is picked by hand",
      phonology: "picked /pɪkt/ 结尾清辅音与 by 失去爆破",
      activeCue: "Workers pick Chinese tea by hand.",
      ccq: "「手工」在英文里固定怎么说？by hand（不加冠词）。",
      isMilestone: false,
      hint: "介词短语 by hand 表示方式，意为「手工」。",
      highlights: [{ phrase: "is picked", role: "passive" }],
      chunks: [
        { text: "Chinese tea", ipa: "/tʃaɪˈniːz tiː/", zh: "中国茶", pos: "不可数名词", role: "antecedent", tag: "主语" },
        { text: "is picked", ipa: "/ɪz pɪkt/", zh: "被采摘", pos: "现在被动", role: "passive", tag: "被动谓语" },
        { text: "by hand", ipa: "/baɪ hænd/", zh: "手工", pos: "方式短语", role: null },
      ],
    },
    {
      id: "p-3-3",
      levelId: "passive",
      group: 3,
      topic: "culture",
      chinese: "中国茶生长在山区，并且由手工采摘。",
      english: "Chinese tea is grown in the mountains and picked by hand.",
      phonology: "并列被动省略第二个 is，保持节奏轻快",
      activeCue: "Farmers grow Chinese tea in the mountains and pick it by hand.",
      ccq: "and 后面为什么可以直接写 picked？因为共用前面的助动词 is。",
      isMilestone: true,
      hint: "同一主语有两个被动动作时，第二个可省略重复的 be 动词。",
      highlights: [
        { phrase: "is grown", role: "passive" },
        { phrase: "picked", role: "passive" },
      ],
      chunks: [
        { text: "Chinese tea", ipa: "/tʃaɪˈniːz tiː/", zh: "中国茶", pos: "主语", role: "antecedent", tag: "主语" },
        { text: "is grown", ipa: "/ɪz ɡrəʊn/", zh: "被种植", pos: "现在被动", role: "passive", tag: "被动一" },
        { text: "in the mountains", ipa: "/ɪn ðə ˈmaʊntɪnz/", zh: "在山区", pos: "地点", role: null },
        { text: "and picked", ipa: "/ənd pɪkt/", zh: "并被采摘", pos: "省略 is", role: "passive", tag: "被动二" },
        { text: "by hand.", ipa: "/baɪ hænd/", zh: "手工", pos: "方式", role: null },
      ],
    },

    // Set 4：将来时与情态动词被动（AI 与传承）
    {
      id: "p-4-1",
      levelId: "passive",
      group: 4,
      topic: "tech",
      chinese: "将会被广泛使用",
      english: "will be widely used",
      phonology: "副词 widely 插在 be 和 used 中间",
      activeCue: "People will widely use AI tools.",
      ccq: "will 后面能直接接 used 吗？不能，必须保留原型 be。",
      isMilestone: false,
      hint: "一般将来时被动：will be (+ 副词) + 过去分词。",
      highlights: [{ phrase: "will be widely used", role: "passive" }],
      chunks: [
        { text: "will be", ipa: "/wɪl bi/", zh: "将会被", pos: "将来助动词", role: "passive", tag: "将来被动" },
        { text: "widely", ipa: "/ˈwaɪdli/", zh: "广泛地", pos: "副词", role: null },
        { text: "used", ipa: "/juːzd/", zh: "使用", pos: "过去分词", role: "passive", tag: "过去分词" },
      ],
    },
    {
      id: "p-4-2",
      levelId: "passive",
      group: 4,
      topic: "tech",
      chinese: "人工智能工具将在学校里被广泛使用。",
      english: "AI tools will be widely used in schools.",
      phonology: "重音落在 AI tools · widely · used · schools",
      activeCue: "Teachers and students will widely use AI tools in schools.",
      ccq: "动作发生在将来，主语是物（AI tools），用 will be used。",
      isMilestone: true,
      hint: "主语 AI tools + will be + 副词 widely + 过去分词 used + 地点状语。",
      highlights: [{ phrase: "will be widely used", role: "passive" }],
      chunks: [
        { text: "AI tools", ipa: "/ˌeɪˈaɪ tuːlz/", zh: "人工智能工具", pos: "复数名词", role: "antecedent", tag: "主语" },
        { text: "will be widely used", ipa: "/wɪl bi ˈwaɪdli juːzd/", zh: "将被广泛使用", pos: "将来被动", role: "passive", tag: "被动谓语" },
        { text: "in schools.", ipa: "/ɪn skuːlz/", zh: "在学校里", pos: "地点状语", role: null },
      ],
    },
    {
      id: "p-4-3",
      levelId: "passive",
      group: 4,
      topic: "culture",
      chinese: "传统技艺应该传承给年轻人。",
      english: "Traditional skills should be passed down to young people.",
      phonology: "should be /ʃʊd bi/ 轻读，重音在 passed down",
      activeCue: "We should pass traditional skills down to young people.",
      ccq: "情态动词 should 后面接什么形式？be + 过去分词 passed。",
      isMilestone: true,
      hint: "pass down 意为「传承」，含情态动词被动为 should be passed down。",
      highlights: [{ phrase: "should be passed", role: "passive" }],
      chunks: [
        { text: "Traditional skills", ipa: "/trəˈdɪʃənl skɪlz/", zh: "传统技艺", pos: "主语", role: "antecedent", tag: "主语" },
        { text: "should be passed", ipa: "/ʃʊd bi pɑːst/", zh: "应该被传递", pos: "情态被动", role: "passive", tag: "被动谓语" },
        { text: "down", ipa: "/daʊn/", zh: "向下传承", pos: "副词", role: null },
        { text: "to young people.", ipa: "/tu jʌŋ ˈpiːpl/", zh: "给年轻人", pos: "对象", role: null },
      ],
    },

    // ================= 第二关：定语从句 =================
    // Set 5：that 指物（智能助老机器人）
    {
      id: "a-1-1",
      levelId: "attributive",
      group: 5,
      topic: "tech",
      chinese: "一台智能机器人",
      english: "a smart robot",
      phonology: "smart 的 /t/ 与 robot 衔接略作停顿",
      ccq: "在中文里修饰语放在名词前面，英文定语从句要放在名词后面。",
      isMilestone: false,
      hint: "先确定被修饰的核心名词（先行词）：a smart robot。",
      highlights: [{ phrase: "a smart robot", role: "antecedent" }],
      chunks: [
        { text: "a", ipa: "/ə/", zh: "一台", pos: "冠词", role: null },
        { text: "smart robot", ipa: "/smɑːt ˈrəʊbɒt/", zh: "智能机器人", pos: "先行词", role: "antecedent", tag: "先行词" },
      ],
    },
    {
      id: "a-1-2",
      levelId: "attributive",
      group: 5,
      topic: "tech",
      chinese: "在家帮助老人的（从句）",
      english: "that helps elderly people at home",
      phonology: "关系词 that 弱读为 /ðət/",
      ccq: "先行词 a smart robot 是单数，从句动词 help 要用什么形式？helps。",
      isMilestone: false,
      hint: "关系代词 that 在从句中作主语，单数先行词决定动词用第三人称单数 helps。",
      highlights: [{ phrase: "that", role: "relative" }],
      chunks: [
        { text: "that", ipa: "/ðət/", zh: "指代前文事物", pos: "关系代词", role: "relative", tag: "关系词" },
        { text: "helps", ipa: "/helps/", zh: "帮助（三单）", pos: "从句谓语", role: "verb", tag: "三单" },
        { text: "elderly people", ipa: "/ˈeldəli ˈpiːpl/", zh: "老年人", pos: "宾语", role: null },
        { text: "at home", ipa: "/æt həʊm/", zh: "在家", pos: "地点", role: null },
      ],
    },
    {
      id: "a-1-3",
      levelId: "attributive",
      group: 5,
      topic: "tech",
      chinese: "这是一台能在家帮助老人的智能机器人。",
      english: "This is a smart robot that helps elderly people at home.",
      phonology: "that /ðət/ 轻读衔接前后两段",
      mergePair: ["This is a smart robot.", "It helps elderly people at home."],
      ccq: "合并后，原句里的 it 还要保留吗？不要，that 已经替代了 it。",
      isMilestone: true,
      hint: "中文母语常见误区：切勿写成 that it helps，关系词已充当从句主语。",
      highlights: [
        { phrase: "a smart robot", role: "antecedent" },
        { phrase: "that", role: "relative" },
      ],
      chunks: [
        { text: "This is", ipa: "/ðɪs ɪz/", zh: "这是", pos: "主系", role: null },
        { text: "a smart robot", ipa: "/ə smɑːt ˈrəʊbɒt/", zh: "一台智能机器人", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "代替 it", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "helps elderly people", ipa: "/helps .../", zh: "帮助老人", pos: "从句核心", role: null },
        { text: "at home.", ipa: "/ət həʊm/", zh: "在家", pos: "地点", role: null },
      ],
    },

    // Set 6：who 指人（发明家蔡伦）
    {
      id: "a-2-1",
      levelId: "attributive",
      group: 6,
      topic: "tech",
      chinese: "一位中国发明家",
      english: "a Chinese inventor",
      phonology: "Chinese 重音在第二音节 /tʃaɪˈniːz/",
      ccq: "inventor 指的是人还是物？人，所以后面关系词选 who 或 that。",
      isMilestone: false,
      hint: "注意 inventor 以 -or 结尾，表示「发明家」。",
      highlights: [{ phrase: "a Chinese inventor", role: "antecedent" }],
      chunks: [
        { text: "a Chinese", ipa: "/ə tʃaɪˈniːz/", zh: "一位中国的", pos: "定语", role: null },
        { text: "inventor", ipa: "/ɪnˈventər/", zh: "发明家（人）", pos: "先行词", role: "antecedent", tag: "先行词·人" },
      ],
    },
    {
      id: "a-2-2",
      levelId: "attributive",
      group: 6,
      topic: "tech",
      chinese: "改进了造纸术的（从句）",
      english: "who improved papermaking",
      phonology: "who /huː/ 轻读带出过去式 improved",
      ccq: "故事发生在古代，从句里的动作 improve 用过去式 improved。",
      isMilestone: false,
      hint: "先行词是人时，优先使用 who 引导定语从句。",
      highlights: [{ phrase: "who", role: "relative" }],
      chunks: [
        { text: "who", ipa: "/huː/", zh: "指代前文的人", pos: "关系代词", role: "relative", tag: "关系词·人" },
        { text: "improved", ipa: "/ɪmˈpruːvd/", zh: "改进了", pos: "过去式", role: "verb", tag: "谓语" },
        { text: "papermaking", ipa: "/ˈpeɪpəmeɪkɪŋ/", zh: "造纸术", pos: "宾语", role: null },
      ],
    },
    {
      id: "a-2-3",
      levelId: "attributive",
      group: 6,
      topic: "tech",
      chinese: "蔡伦是一位改进了造纸术的中国发明家。",
      english: "Cai Lun was a Chinese inventor who improved papermaking.",
      phonology: "inventor 后不停顿，直接带出 who",
      mergePair: ["Cai Lun was a Chinese inventor.", "He improved papermaking."],
      ccq: "who 代替了第二句的哪个词？代替了 He。",
      isMilestone: true,
      hint: "英文先说主干 Cai Lun was a Chinese inventor，再用 who 从句补充说明。",
      highlights: [
        { phrase: "a Chinese inventor", role: "antecedent" },
        { phrase: "who", role: "relative" },
      ],
      chunks: [
        { text: "Cai Lun was", ipa: "/kaɪ lʊn wəz/", zh: "蔡伦是", pos: "主系", role: null },
        { text: "a Chinese inventor", ipa: "/ə tʃaɪˈniːz ɪnˈventər/", zh: "中国发明家", pos: "先行词", role: "antecedent", tag: "先行词·人" },
        { text: "who", ipa: "/huː/", zh: "代替 He", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "improved papermaking.", ipa: "/ɪmˈpruːvd .../", zh: "改进了造纸术", pos: "定语从句", role: null },
      ],
    },

    // Set 7：which 指物（剪纸）
    {
      id: "a-3-1",
      levelId: "attributive",
      group: 7,
      topic: "culture",
      chinese: "一种民间艺术",
      english: "a folk art",
      phonology: "folk /fəʊk/ 中的 l 不发音",
      ccq: "folk art 是单数还是复数？单数概念。",
      isMilestone: false,
      hint: "先行词是单数事物，后续从句谓语动词需保持三单一致。",
      highlights: [{ phrase: "a folk art", role: "antecedent" }],
      chunks: [
        { text: "a", ipa: "/ə/", zh: "一种", pos: "冠词", role: null },
        { text: "folk art", ipa: "/fəʊk ɑːt/", zh: "民间艺术", pos: "单数先行词", role: "antecedent", tag: "先行词·物" },
      ],
    },
    {
      id: "a-3-2",
      levelId: "attributive",
      group: 7,
      topic: "culture",
      chinese: "象征好运的（从句）",
      english: "which stands for good luck",
      phonology: "stands for 连读，good 的 /d/ 弱化",
      ccq: "stand for 意为「代表/象征」，这里为什么要加 s？因为修饰单数 a folk art。",
      isMilestone: false,
      hint: "短语 stand for 表示「象征、代表」。",
      highlights: [{ phrase: "which", role: "relative" }],
      chunks: [
        { text: "which", ipa: "/wɪtʃ/", zh: "指代前文事物", pos: "关系代词", role: "relative", tag: "关系词·物" },
        { text: "stands for", ipa: "/stændz fɔːr/", zh: "象征/代表", pos: "三单动词", role: "verb", tag: "主谓一致" },
        { text: "good luck", ipa: "/ɡʊd lʌk/", zh: "好运", pos: "宾语", role: null },
      ],
    },
    {
      id: "a-3-3",
      levelId: "attributive",
      group: 7,
      topic: "culture",
      chinese: "剪纸是一种象征好运的民间艺术。",
      english: "Paper cutting is a folk art which stands for good luck.",
      phonology: "which 从句读作一个完整意群",
      mergePair: ["Paper cutting is a folk art.", "It stands for good luck."],
      ccq: "which 在从句中替代了 It，后面动词记得与先行词保持三单 stands。",
      isMilestone: true,
      hint: "关系词 which 指代前面的事物先行词 a folk art。",
      highlights: [
        { phrase: "a folk art", role: "antecedent" },
        { phrase: "which", role: "relative" },
      ],
      chunks: [
        { text: "Paper cutting is", ipa: "/ˈpeɪpər ˈkʌtɪŋ ɪz/", zh: "剪纸是", pos: "主系", role: null },
        { text: "a folk art", ipa: "/ə fəʊk ɑːt/", zh: "一种民间艺术", pos: "先行词", role: "antecedent", tag: "先行词·物" },
        { text: "which", ipa: "/wɪtʃ/", zh: "代替 It", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "stands for good luck.", ipa: "/stændz fər ɡʊd lʌk/", zh: "象征好运", pos: "从句核心", role: null },
      ],
    },

    // Set 8：whose 所属关系（中国文化）
    {
      id: "a-4-1",
      levelId: "attributive",
      group: 8,
      topic: "culture",
      chinese: "一个古老的国家",
      english: "an ancient country",
      phonology: "an ancient 连读 /ən ˈeɪnʃənt/",
      ccq: "为什么前面用 an 而不是 a？ancient 以元音音素 /eɪ/ 开头。",
      isMilestone: false,
      hint: "名词短语 an ancient country 将作为先行词。",
      highlights: [{ phrase: "an ancient country", role: "antecedent" }],
      chunks: [
        { text: "an ancient", ipa: "/ən ˈeɪnʃənt/", zh: "一个古老的", pos: "形容词", role: null },
        { text: "country", ipa: "/ˈkʌntri/", zh: "国家", pos: "先行词", role: "antecedent", tag: "先行词" },
      ],
    },
    {
      id: "a-4-2",
      levelId: "attributive",
      group: 8,
      topic: "culture",
      chinese: "其文化启发世界的（从句）",
      english: "whose culture inspires the world",
      phonology: "whose /huːz/ 后紧接名词 culture",
      ccq: "whose 后面必须接什么词性？必须直接接名词（如 culture）。",
      isMilestone: false,
      hint: "whose 表示所属关系「……的」，不可用 which 或 that 替换。",
      highlights: [{ phrase: "whose", role: "relative" }],
      chunks: [
        { text: "whose", ipa: "/huːz/", zh: "它的（所属）", pos: "关系限定词", role: "relative", tag: "所属关系词" },
        { text: "culture", ipa: "/ˈkʌltʃər/", zh: "文化", pos: "名词", role: "antecedent", tag: "所属名词" },
        { text: "inspires the world", ipa: "/ɪnˈspaɪəz ðə wɜːld/", zh: "启发世界", pos: "谓宾", role: null },
      ],
    },
    {
      id: "a-4-3",
      levelId: "attributive",
      group: 8,
      topic: "culture",
      chinese: "中国是一个文化启发世界的古老国家。",
      english: "China is an ancient country whose culture inspires the world.",
      phonology: "重音在 China · ancient · culture · inspires · world",
      mergePair: ["China is an ancient country.", "Its culture inspires the world."],
      ccq: "原句的 Its 在合体时变成了哪个词？变成了 whose。",
      isMilestone: true,
      hint: "第二句的形容词性物主代词 Its 对应关系限定词 whose。",
      highlights: [
        { phrase: "an ancient country", role: "antecedent" },
        { phrase: "whose", role: "relative" },
      ],
      chunks: [
        { text: "China is", ipa: "/ˈtʃaɪnə ɪz/", zh: "中国是", pos: "主系", role: null },
        { text: "an ancient country", ipa: "/ən ˈeɪnʃənt ˈkʌntri/", zh: "古老国家", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "whose", ipa: "/huːz/", zh: "代替 Its", pos: "关系词", role: "relative", tag: "所属关系词" },
        { text: "culture inspires the world.", ipa: "/ˈkʌltʃər .../", zh: "文化启发世界", pos: "定语从句", role: null },
      ],
    },

    // ================= 第三关：综合句型（定语从句 + 被动语态） =================
    // Set 9：指南针
    {
      id: "b-1-1",
      levelId: "boss",
      group: 9,
      topic: "tech",
      chinese: "在中国发明的（被动定语从句）",
      english: "which was invented in China",
      phonology: "which was 轻快过渡，重音在 invented",
      ccq: "指南针是「自己发明」还是「被发明」？被发明，所以从句内部用被动。",
      isMilestone: false,
      hint: "公式：关系词 which + 过去被动 was invented。",
      highlights: [
        { phrase: "which", role: "relative" },
        { phrase: "was invented", role: "passive" },
      ],
      chunks: [
        { text: "which", ipa: "/wɪtʃ/", zh: "指物", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "was invented", ipa: "/wəz ɪnˈventɪd/", zh: "被发明", pos: "过去被动", role: "passive", tag: "被动谓语" },
        { text: "in China", ipa: "/ɪn ˈtʃaɪnə/", zh: "在中国", pos: "地点", role: null },
      ],
    },
    {
      id: "b-1-2",
      levelId: "boss",
      group: 9,
      topic: "tech",
      chinese: "在中国发明的指南针",
      english: "The compass which was invented in China",
      phonology: "整个名词短语构成主句的大主语",
      ccq: "这句话还没有主句谓语动词，它整体只是主语部分。",
      isMilestone: false,
      hint: "把定语从句贴在主语 The compass 之后，后面再接主句谓语。",
      highlights: [
        { phrase: "The compass", role: "antecedent" },
        { phrase: "which", role: "relative" },
        { phrase: "was invented", role: "passive" },
      ],
      chunks: [
        { text: "The compass", ipa: "/ðə ˈkʌmpəs/", zh: "指南针", pos: "先行词", role: "antecedent", tag: "主语·先行词" },
        { text: "which", ipa: "/wɪtʃ/", zh: "关系代词", role: "relative", tag: "关系词" },
        { text: "was invented", ipa: "/wəz ɪnˈventɪd/", zh: "被发明", pos: "过去被动", role: "passive", tag: "被动谓语" },
        { text: "in China", ipa: "/ɪn ˈtʃaɪnə/", zh: "在中国", pos: "地点", role: null },
      ],
    },
    {
      id: "b-1-3",
      levelId: "boss",
      group: 9,
      topic: "tech",
      chinese: "中国发明的指南针曾指引水手远航。",
      english: "The compass which was invented in China guided sailors across the sea.",
      phonology: "在 China 后微顿，再读主句谓语 guided",
      ccq: "主句谓语 guided 的主语是谁？The compass（整个短语）。",
      isMilestone: true,
      hint: "骨架：[The compass] (which was invented in China) + guided sailors across the sea.",
      highlights: [
        { phrase: "The compass", role: "antecedent" },
        { phrase: "which", role: "relative" },
        { phrase: "was invented", role: "passive" },
      ],
      chunks: [
        { text: "The compass", ipa: "/ðə ˈkʌmpəs/", zh: "指南针", pos: "主语", role: "antecedent", tag: "主语·先行词" },
        { text: "which", ipa: "/wɪtʃ/", zh: "指物", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "was invented", ipa: "/wəz ɪnˈventɪd/", zh: "被发明", pos: "过去被动", role: "passive", tag: "从句被动" },
        { text: "in China", ipa: "/ɪn ˈtʃaɪnə/", zh: "在中国", pos: "地点", role: null },
        { text: "guided sailors", ipa: "/ˈɡaɪdɪd ˈseɪləz/", zh: "指引水手", pos: "主句谓语", role: "verb", tag: "主句谓语" },
        { text: "across the sea.", ipa: "/əˈkrɒs ðə siː/", zh: "越过大海", pos: "状语", role: null },
      ],
    },

    // Set 10：杭州丝绸
    {
      id: "b-2-1",
      levelId: "boss",
      group: 10,
      topic: "culture",
      chinese: "在杭州织就的（被动定语从句）",
      english: "that is woven in Hangzhou",
      phonology: "woven /ˈwəʊvn/ 为 weave 的过去分词",
      ccq: "silk 不可数，从句中的 be 动词用 is 还是 are？用 is。",
      isMilestone: false,
      hint: "不规则变化：weave - wove - woven（编织）。",
      highlights: [
        { phrase: "that", role: "relative" },
        { phrase: "is woven", role: "passive" },
      ],
      chunks: [
        { text: "that", ipa: "/ðət/", zh: "指物", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "is woven", ipa: "/ɪz ˈwəʊvn/", zh: "被编织", pos: "不规则被动", role: "passive", tag: "被动谓语" },
        { text: "in Hangzhou", ipa: "/ɪn .../", zh: "在杭州", pos: "地点", role: null },
      ],
    },
    {
      id: "b-2-2",
      levelId: "boss",
      group: 10,
      topic: "culture",
      chinese: "在杭州织就的丝绸",
      english: "The silk that is woven in Hangzhou",
      phonology: "that /ðət/ 弱读，重音在 silk 和 woven",
      ccq: "先放中心词 The silk，再放修饰它的从句。",
      isMilestone: false,
      hint: "先行词 The silk + 定语从句 that is woven in Hangzhou。",
      highlights: [
        { phrase: "The silk", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "is woven", role: "passive" },
      ],
      chunks: [
        { text: "The silk", ipa: "/ðə sɪlk/", zh: "丝绸", pos: "不可数主语", role: "antecedent", tag: "主语·先行词" },
        { text: "that", ipa: "/ðət/", zh: "指代丝绸", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "is woven", ipa: "/ɪz ˈwəʊvn/", zh: "被织就", pos: "现在被动", role: "passive", tag: "被动谓语" },
        { text: "in Hangzhou", ipa: "/ɪn .../", zh: "在杭州", pos: "地点", role: null },
      ],
    },
    {
      id: "b-2-3",
      levelId: "boss",
      group: 10,
      topic: "culture",
      chinese: "杭州织就的丝绸备受全世界珍视。",
      english: "The silk that is woven in Hangzhou is prized around the world.",
      phonology: "Hangzhou 后略顿，引出主句被动 is prized",
      ccq: "这句有几个被动语态？两个：从句 is woven 与主句 is prized。",
      isMilestone: true,
      hint: "主句谓语 is prized around the world 同样使用一般现在时被动。",
      highlights: [
        { phrase: "The silk", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "is woven", role: "passive" },
        { phrase: "is prized", role: "passive" },
      ],
      chunks: [
        { text: "The silk", ipa: "/ðə sɪlk/", zh: "丝绸", pos: "主语", role: "antecedent", tag: "主语·先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "is woven", ipa: "/ɪz ˈwəʊvn/", zh: "被织就", pos: "从句被动", role: "passive", tag: "被动一" },
        { text: "in Hangzhou", ipa: "/ɪn .../", zh: "在杭州", pos: "地点", role: null },
        { text: "is prized", ipa: "/ɪz praɪzd/", zh: "备受珍视", pos: "主句被动", role: "passive", tag: "被动二" },
        { text: "around the world.", ipa: "/əˈraʊnd ðə wɜːld/", zh: "全世界", pos: "状语", role: null },
      ],
    },

    // Set 11：中国高铁
    {
      id: "b-3-1",
      levelId: "boss",
      group: 11,
      topic: "tech",
      chinese: "由中国工程师建造的",
      english: "that was built by Chinese engineers",
      phonology: "built /bɪlt/ 结尾 /t/ 与 by 形成轻微停顿",
      ccq: "build 的过去分词是什么？built（注意结尾是 t 不是 d）。",
      isMilestone: false,
      hint: "不规则变化：build - built - built。",
      highlights: [
        { phrase: "that", role: "relative" },
        { phrase: "was built", role: "passive" },
      ],
      chunks: [
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "was built", ipa: "/wəz bɪlt/", zh: "被建造", pos: "不规则被动", role: "passive", tag: "被动谓语" },
        { text: "by Chinese engineers", ipa: "/baɪ ... ˌendʒɪˈnɪəz/", zh: "由中国工程师", pos: "施动者", role: null },
      ],
    },
    {
      id: "b-3-2",
      levelId: "boss",
      group: 11,
      topic: "tech",
      chinese: "由中国工程师建造的高铁",
      english: "The high-speed train that was built by Chinese engineers",
      phonology: "high-speed 连字符作定语修饰 train",
      ccq: "从句修饰单数名词 train，主句谓语稍后也必须用三单。",
      isMilestone: false,
      hint: "主语为单数 The high-speed train。",
      highlights: [
        { phrase: "The high-speed train", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "was built", role: "passive" },
      ],
      chunks: [
        { text: "The high-speed train", ipa: "/ðə haɪ spiːd treɪn/", zh: "高铁列车", pos: "单数先行词", role: "antecedent", tag: "主语·先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "was built", ipa: "/wəz bɪlt/", zh: "被建造", pos: "过去被动", role: "passive", tag: "被动谓语" },
        { text: "by Chinese engineers", ipa: "/baɪ .../", zh: "由中国工程师", pos: "施动者", role: null },
      ],
    },
    {
      id: "b-3-3",
      levelId: "boss",
      group: 11,
      topic: "tech",
      chinese: "由中国工程师建造的高铁几小时内就能连通城市。",
      english: "The high-speed train that was built by Chinese engineers connects cities in hours.",
      phonology: "engineers 后稍顿，主句动词 connects 清晰重读",
      ccq: "为什么 connects 要加 s？因为它真正的主语是前面的单数 train，不是 engineers。",
      isMilestone: true,
      hint: "警惕就近原则干扰：主句谓语 connects 呼应的是先行词 train。",
      highlights: [
        { phrase: "The high-speed train", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "was built", role: "passive" },
      ],
      chunks: [
        { text: "The high-speed train", ipa: "/ðə haɪ spiːd treɪn/", zh: "高铁列车", pos: "单数主语", role: "antecedent", tag: "主语·先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "was built", ipa: "/wəz bɪlt/", zh: "被建造", pos: "过去被动", role: "passive", tag: "从句被动" },
        { text: "by Chinese engineers", ipa: "/baɪ .../", zh: "由中国工程师", pos: "施动者", role: null },
        { text: "connects cities", ipa: "/kəˈnekts ˈsɪtiz/", zh: "连通城市", pos: "主句三单", role: "verb", tag: "主句谓语" },
        { text: "in hours.", ipa: "/ɪn ˈaʊəz/", zh: "几小时内", pos: "时间", role: null },
      ],
    },

    // Set 12：手绘瓷器
    {
      id: "b-4-1",
      levelId: "boss",
      group: 12,
      topic: "culture",
      chinese: "手工绘制的",
      english: "that is painted by hand",
      phonology: "painted /ˈpeɪntɪd/ 双音节清晰收尾",
      ccq: "瓷器被人绘制，所以从句用被动 is painted。",
      isMilestone: false,
      hint: "by hand 置于过去分词 painted 之后表示方式。",
      highlights: [
        { phrase: "that", role: "relative" },
        { phrase: "is painted", role: "passive" },
      ],
      chunks: [
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "is painted", ipa: "/ɪz ˈpeɪntɪd/", zh: "被绘制", pos: "现在被动", role: "passive", tag: "被动谓语" },
        { text: "by hand", ipa: "/baɪ hænd/", zh: "手工", pos: "方式", role: null },
      ],
    },
    {
      id: "b-4-2",
      levelId: "boss",
      group: 12,
      topic: "culture",
      chinese: "手工绘制的瓷器",
      english: "The porcelain that is painted by hand",
      phonology: "porcelain /ˈpɔːsəlɪn/ 重音在第一音节",
      ccq: "porcelain 为不可数名词，从句和主句谓语都用单数。",
      isMilestone: false,
      hint: "先行词 The porcelain + 定语从句 that is painted by hand。",
      highlights: [
        { phrase: "The porcelain", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "is painted", role: "passive" },
      ],
      chunks: [
        { text: "The porcelain", ipa: "/ðə ˈpɔːsəlɪn/", zh: "瓷器", pos: "不可数主语", role: "antecedent", tag: "主语·先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "is painted", ipa: "/ɪz ˈpeɪntɪd/", zh: "被绘制", pos: "现在被动", role: "passive", tag: "被动谓语" },
        { text: "by hand", ipa: "/baɪ hænd/", zh: "手工", pos: "方式", role: null },
      ],
    },
    {
      id: "b-4-3",
      levelId: "boss",
      group: 12,
      topic: "culture",
      chinese: "手工绘制的瓷器承载着数百年智慧。",
      english: "The porcelain that is painted by hand carries centuries of wisdom.",
      phonology: "carries /ˈkæriz/ 与 centuries 保持流畅节奏",
      ccq: "为什么是 carries？因为主语 The porcelain 是不可数单数名词。",
      isMilestone: true,
      hint: "carry 的第三人称单数变化为 carries（变 y 为 i 加 es）。",
      highlights: [
        { phrase: "The porcelain", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "is painted", role: "passive" },
      ],
      chunks: [
        { text: "The porcelain", ipa: "/ðə ˈpɔːsəlɪn/", zh: "瓷器", pos: "不可数主语", role: "antecedent", tag: "主语·先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "is painted", ipa: "/ɪz ˈpeɪntɪd/", zh: "被绘制", pos: "现在被动", role: "passive", tag: "从句被动" },
        { text: "by hand", ipa: "/baɪ hænd/", zh: "手工", pos: "方式", role: null },
        { text: "carries", ipa: "/ˈkæriz/", zh: "承载（三单）", pos: "主句谓语", role: "verb", tag: "主句谓语" },
        { text: "centuries of wisdom.", ipa: "/ˈsentʃəriz əv ˈwɪzdəm/", zh: "数百年智慧", pos: "宾语", role: null },
      ],
    },
  ];

  const writingPrompts = [
    {
      id: "w-culture",
      topic: "culture",
      title: "中国传统文化展签",
      description:
        "为校园英文文化展撰写展品说明卡（茶、瓷器、剪纸、丝绸、孔明灯或京剧），写 1 至 2 句，组合定语从句与被动语态。",
      frames: [
        {
          label: "基础骨架",
          text: "Paper cutting is a folk art which is made by hand.",
        },
        {
          label: "进阶句型",
          text: "The porcelain that is painted by hand is loved by people around the world.",
        },
      ],
      example:
        "Chinese tea is a traditional drink that is grown in the mountains and loved worldwide.",
    },
    {
      id: "w-tech",
      topic: "tech",
      title: "科技发明展签",
      description:
        "为科技节挑选一项改变生活的发明（造纸术、指南针、高铁、智能手机或 AI 机器人），撰写 1 至 2 句英文介绍。",
      frames: [
        {
          label: "基础骨架",
          text: "This is a smart tool that is widely used in daily life.",
        },
        {
          label: "进阶句型",
          text: "The compass which was invented in China helped people travel safely.",
        },
      ],
      example:
        "The high-speed train that was built by Chinese engineers is used by millions of people every day.",
    },
  ];

  const writingWordBank = [
    {
      group: "关系词",
      role: "relative",
      chips: ["that", "which", "who", "whose"],
    },
    {
      group: "被动结构",
      role: "passive",
      chips: [
        "is made of",
        "is painted by hand",
        "is woven in",
        "is grown in",
        "was invented in",
        "was built by",
        "is widely used",
        "should be protected",
      ],
    },
    {
      group: "主题词块",
      role: "topic",
      chips: [
        "paper cutting",
        "sky lantern",
        "porcelain",
        "Chinese tea",
        "high-speed train",
        "smart robot",
        "great inventor",
        "around the world",
        "in daily life",
      ],
    },
  ];

  const IRREGULAR_PARTICIPLES = [
    "made",
    "done",
    "written",
    "spoken",
    "built",
    "known",
    "seen",
    "taken",
    "given",
    "broken",
    "chosen",
    "drawn",
    "driven",
    "eaten",
    "found",
    "grown",
    "held",
    "kept",
    "laid",
    "led",
    "left",
    "lent",
    "lost",
    "met",
    "paid",
    "put",
    "read",
    "ridden",
    "rung",
    "run",
    "said",
    "sold",
    "sent",
    "set",
    "shown",
    "sung",
    "spent",
    "spread",
    "stolen",
    "taught",
    "told",
    "thought",
    "thrown",
    "understood",
    "worn",
    "won",
    "born",
    "hung",
    "bought",
    "brought",
    "caught",
    "cut",
    "heard",
    "hurt",
    "let",
    "shut",
    "woven",
  ];

  const PASSIVE_REGEX = new RegExp(
    "\\b(?:am|is|are|was|were|be|been|will\\s+be|can\\s+be|should\\s+be|must\\s+be|may\\s+be)\\s+(?:(?:widely|often|usually|always|also|first|mainly|mostly|well|easily|carefully|originally|hand|deeply)\\s+)?([a-z]+ed|" +
      IRREGULAR_PARTICIPLES.join("|") +
      ")\\b",
    "gi"
  );

  const RELATIVE_REGEX =
    /\b(?:[a-z]+(?:\s+[a-z]+){0,2})\s+(that|which|who|whose|where|when)\s+(?:[a-z]+)/gi;

  const REDUNDANT_PRONOUN_RE = /\b(that|which|who)\s+(it|he|she|they)\b/i;
  const BASE_VERB_AFTER_BE_RE =
    /\b(?:am|is|are|was|were|be|will\s+be|should\s+be|can\s+be|must\s+be)\s+(make|invent|build|write|speak|use|grow|weave|design|protect|create|know|love|paint|take|give|find|see|pick|prize|pass)\b/i;
  const THING_WITH_WHO_RE =
    /\b(robot|paper|tea|silk|train|phone|smartphone|art|compass|porcelain|lantern|lanterns|machine|car|tool|tools|skills)\s+who\b/i;

  function analyzeSentence(text) {
    const clean = (text || "").trim();
    if (!clean) {
      return {
        hasPassive: false,
        hasAttributive: false,
        matchedPassive: [],
        matchedRelative: [],
        l1Warnings: [],
        wordCount: 0,
      };
    }

    const passiveMatches = [];
    let m;
    PASSIVE_REGEX.lastIndex = 0;
    while ((m = PASSIVE_REGEX.exec(clean)) !== null) {
      passiveMatches.push(m[0]);
    }

    const relativeMatches = [];
    RELATIVE_REGEX.lastIndex = 0;
    while ((m = RELATIVE_REGEX.exec(clean)) !== null) {
      const pronoun = m[1].toLowerCase();
      const prefix = clean.slice(0, m.index).trim();
      if (prefix.length > 0 || !["who", "which", "whose", "where", "when"].includes(pronoun)) {
        relativeMatches.push(pronoun);
      }
    }

    const midPronounRegex = /[a-z0-9,]\s+(which|who|whose|that)\s+[a-z]/gi;
    while ((m = midPronounRegex.exec(clean)) !== null) {
      const p = m[1].toLowerCase();
      if (!relativeMatches.includes(p)) {
        relativeMatches.push(p);
      }
    }

    const l1Warnings = [];
    if (REDUNDANT_PRONOUN_RE.test(clean)) {
      l1Warnings.push("定语从句中关系词已替代原词，请去掉多余的代词（如 it / he / they）");
    }
    if (BASE_VERB_AFTER_BE_RE.test(clean)) {
      l1Warnings.push("被动语态中 be 后面需要用动词过去分词，而不是动词原形");
    }
    if (THING_WITH_WHO_RE.test(clean)) {
      l1Warnings.push("先行词是事物，关系词请改用 which 或 that（who 用于指人）");
    }

    const wordCount = clean.split(/\s+/).filter(Boolean).length;

    return {
      hasPassive: passiveMatches.length > 0,
      hasAttributive: relativeMatches.length > 0,
      matchedPassive: [...new Set(passiveMatches)],
      matchedRelative: [...new Set(relativeMatches)],
      l1Warnings,
      wordCount,
    };
  }

  window.CURRICULUM = {
    levels,
    items,
    writingPrompts,
    writingWordBank,
    getLevelItems(levelId) {
      return items.filter((item) => item.levelId === levelId);
    },
  };

  window.GrammarAnalyzer = {
    analyze: analyzeSentence,
  };
})();
