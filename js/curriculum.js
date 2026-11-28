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

    // ================= 第二关：定语从句（完整主从句） =================
    // Set 5：that 指物（智能机器人与科技工具）
    {
      id: "a-1-1",
      levelId: "attributive",
      group: 5,
      topic: "tech",
      chinese: "这是一台帮助人们的机器人。",
      english: "This is a robot that helps people.",
      phonology: "that /ðət/ 轻读衔接前后两句，helps 保留三单 /s/",
      mergePair: ["This is a robot.", "It helps people."],
      ccq: "先行词 a robot 是单数还是复数？单数，所以从句动词用 helps。",
      isMilestone: false,
      hint: "关系词 that 替代第二句的 It，不能再写成 that it helps。",
      highlights: [
        { phrase: "a robot", role: "antecedent" },
        { phrase: "that", role: "relative" },
      ],
      chunks: [
        { text: "This is", ipa: "/ðɪs ɪz/", zh: "这是", pos: "主系", role: null },
        { text: "a robot", ipa: "/ə ˈrəʊbɒt/", zh: "一台机器人", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "指代 robot", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "helps", ipa: "/helps/", zh: "帮助（三单）", pos: "从句谓语", role: "verb", tag: "三单" },
        { text: "people.", ipa: "/ˈpiːpl/", zh: "人们", pos: "宾语", role: null },
      ],
    },
    {
      id: "a-1-2",
      levelId: "attributive",
      group: 5,
      topic: "tech",
      chinese: "智能手机是一种改变我们生活的工具。",
      english: "A smartphone is a tool that changes our lives.",
      phonology: "changes our 自然连读，lives 结尾读浊辅音 /vz/",
      mergePair: ["A smartphone is a tool.", "It changes our lives."],
      ccq: "从句为什么用 changes 而不是 change？因为先行词 a tool 是单数。",
      isMilestone: false,
      hint: "主语 + is + 先行词 a tool + that + 三单动词 changes our lives。",
      highlights: [
        { phrase: "a tool", role: "antecedent" },
        { phrase: "that", role: "relative" },
      ],
      chunks: [
        { text: "A smartphone is", ipa: "/ə ˈsmɑːtfəʊn ɪz/", zh: "智能手机是", pos: "主系", role: null },
        { text: "a tool", ipa: "/ə tuːl/", zh: "一种工具", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "指代 tool", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "changes", ipa: "/ˈtʃeɪndʒɪz/", zh: "改变（三单）", pos: "从句谓语", role: "verb", tag: "三单" },
        { text: "our lives.", ipa: "/ˈaʊər laɪvz/", zh: "我们的生活", pos: "宾语", role: null },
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
        { text: "that", ipa: "/ðət/", zh: "代替 It", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "helps elderly people", ipa: "/helps ˈeldəli ˈpiːpl/", zh: "帮助老人", pos: "从句谓语", role: "verb", tag: "三单" },
        { text: "at home.", ipa: "/ət həʊm/", zh: "在家", pos: "地点", role: null },
      ],
    },

    // Set 6：who 指人（发明家与匠人）
    {
      id: "a-2-1",
      levelId: "attributive",
      group: 6,
      topic: "tech",
      chinese: "蔡伦是一位改进了造纸的发明家。",
      english: "Cai Lun was an inventor who improved paper.",
      phonology: "inventor 后不停顿，直接引出 who",
      mergePair: ["Cai Lun was an inventor.", "He improved paper."],
      ccq: "inventor 指人，关系词选 who；发生在古代，动词用过去式 improved。",
      isMilestone: false,
      hint: "先行词 an inventor 是人，用 who 替代第二句主语 He。",
      highlights: [
        { phrase: "an inventor", role: "antecedent" },
        { phrase: "who", role: "relative" },
      ],
      chunks: [
        { text: "Cai Lun was", ipa: "/kaɪ lʊn wəz/", zh: "蔡伦是", pos: "主系", role: null },
        { text: "an inventor", ipa: "/ən ɪnˈventər/", zh: "一位发明家", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "who", ipa: "/huː/", zh: "指人", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "improved", ipa: "/ɪmˈpruːvd/", zh: "改进了", pos: "过去式", role: "verb", tag: "谓语" },
        { text: "paper.", ipa: "/ˈpeɪpər/", zh: "造纸", pos: "宾语", role: null },
      ],
    },
    {
      id: "a-2-2",
      levelId: "attributive",
      group: 6,
      topic: "culture",
      chinese: "我敬佩那些守护传统技艺的匠人。",
      english: "I admire artisans who protect traditional skills.",
      phonology: "artisans /ˈɑːtɪzænz/ 为复数，从句动词 protect 用原形",
      mergePair: ["I admire artisans.", "They protect traditional skills."],
      ccq: "这里 protect 为什么不加 s？因为先行词 artisans 是复数。",
      isMilestone: false,
      hint: "who 替代复数代词 They，从句谓语动词用复数形式 protect。",
      highlights: [
        { phrase: "artisans", role: "antecedent" },
        { phrase: "who", role: "relative" },
      ],
      chunks: [
        { text: "I admire", ipa: "/aɪ ədˈmaɪər/", zh: "我敬佩", pos: "主谓", role: null },
        { text: "artisans", ipa: "/ˈɑːtɪzænz/", zh: "匠人们", pos: "复数先行词", role: "antecedent", tag: "先行词" },
        { text: "who", ipa: "/huː/", zh: "代替 They", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "protect", ipa: "/prəˈtekt/", zh: "保护", pos: "复数谓语", role: "verb", tag: "谓语" },
        { text: "traditional skills.", ipa: "/trəˈdɪʃənl skɪlz/", zh: "传统技艺", pos: "宾语", role: null },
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
        { text: "a Chinese inventor", ipa: "/ə tʃaɪˈniːz ɪnˈventər/", zh: "中国发明家", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "who", ipa: "/huː/", zh: "代替 He", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "improved papermaking.", ipa: "/ɪmˈpruːvd ˈpeɪpəmeɪkɪŋ/", zh: "改进了造纸术", pos: "定语从句", role: "verb", tag: "从句" },
      ],
    },

    // Set 7：which 指物（传统艺术）
    {
      id: "a-3-1",
      levelId: "attributive",
      group: 7,
      topic: "culture",
      chinese: "剪纸是一种带来好运的艺术。",
      english: "Paper cutting is an art which brings good luck.",
      phonology: "brings 结尾读浊辅音 /z/，与 good 自然过渡",
      mergePair: ["Paper cutting is an art.", "It brings good luck."],
      ccq: "art 以元音开头用 an，which 替代 It 后动词为什么用 brings？先行词为单数。",
      isMilestone: false,
      hint: "先行词 an art 为单数事物，which 引导从句动词用三单 brings。",
      highlights: [
        { phrase: "an art", role: "antecedent" },
        { phrase: "which", role: "relative" },
      ],
      chunks: [
        { text: "Paper cutting is", ipa: "/ˈpeɪpər ˈkʌtɪŋ ɪz/", zh: "剪纸是", pos: "主系", role: null },
        { text: "an art", ipa: "/ən ɑːt/", zh: "一种艺术", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "which", ipa: "/wɪtʃ/", zh: "指代 art", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "brings", ipa: "/brɪŋz/", zh: "带来（三单）", pos: "从句谓语", role: "verb", tag: "三单" },
        { text: "good luck.", ipa: "/ɡʊd lʌk/", zh: "好运", pos: "宾语", role: null },
      ],
    },
    {
      id: "a-3-2",
      levelId: "attributive",
      group: 7,
      topic: "culture",
      chinese: "京剧是一种讲述古老故事的戏剧。",
      english: "Peking Opera is a play which tells ancient stories.",
      phonology: "tells ancient 连读，ancient 重音在第一音节",
      mergePair: ["Peking Opera is a play.", "It tells ancient stories."],
      ccq: "这里能用 who 吗？不能，a play 是事物，用 which 或 that。",
      isMilestone: false,
      hint: "Peking Opera 为专有名词首字母大写，先行词 a play 用 which 修饰。",
      highlights: [
        { phrase: "a play", role: "antecedent" },
        { phrase: "which", role: "relative" },
      ],
      chunks: [
        { text: "Peking Opera is", ipa: "/piːˈkɪŋ ˈɒprə ɪz/", zh: "京剧是", pos: "主系", role: null },
        { text: "a play", ipa: "/ə pleɪ/", zh: "一种戏剧", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "which", ipa: "/wɪtʃ/", zh: "代替 It", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "tells", ipa: "/telz/", zh: "讲述（三单）", pos: "从句谓语", role: "verb", tag: "三单" },
        { text: "ancient stories.", ipa: "/ˈeɪnʃənt ˈstɔːriz/", zh: "古老故事", pos: "宾语", role: null },
      ],
    },
    {
      id: "a-3-3",
      levelId: "attributive",
      group: 7,
      topic: "culture",
      chinese: "剪纸是一种象征好运的民间艺术。",
      english: "Paper cutting is a folk art which stands for good luck.",
      phonology: "which 从句读作一个完整意群，folk 中的 l 不发音",
      mergePair: ["Paper cutting is a folk art.", "It stands for good luck."],
      ccq: "which 在从句中替代了 It，后面动词记得与先行词保持三单 stands。",
      isMilestone: true,
      hint: "关系词 which 指代前面的事物先行词 a folk art，stand for 意为「象征」。",
      highlights: [
        { phrase: "a folk art", role: "antecedent" },
        { phrase: "which", role: "relative" },
      ],
      chunks: [
        { text: "Paper cutting is", ipa: "/ˈpeɪpər ˈkʌtɪŋ ɪz/", zh: "剪纸是", pos: "主系", role: null },
        { text: "a folk art", ipa: "/ə fəʊk ɑːt/", zh: "一种民间艺术", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "which", ipa: "/wɪtʃ/", zh: "代替 It", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "stands for good luck.", ipa: "/stændz fər ɡʊd lʌk/", zh: "象征好运", pos: "从句谓宾", role: "verb", tag: "三单" },
      ],
    },

    // Set 8：whose 所属关系（人物发明与茶文化）
    {
      id: "a-4-1",
      levelId: "attributive",
      group: 8,
      topic: "tech",
      chinese: "她是一位发明帮助了许多人的科学家。",
      english: "She is a scientist whose invention helps many people.",
      phonology: "whose /huːz/ 后紧接名词 invention",
      mergePair: ["She is a scientist.", "Her invention helps many people."],
      ccq: "为什么这里不用 who 而用 whose？因为原句是 Her invention（她的发明）。",
      isMilestone: false,
      hint: "whose 表示所属关系「……的」，后面必须直接加名词 invention。",
      highlights: [
        { phrase: "a scientist", role: "antecedent" },
        { phrase: "whose", role: "relative" },
      ],
      chunks: [
        { text: "She is", ipa: "/ʃi ɪz/", zh: "她是", pos: "主系", role: null },
        { text: "a scientist", ipa: "/ə ˈsaɪəntɪst/", zh: "一位科学家", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "whose", ipa: "/huːz/", zh: "她的（代替 Her）", pos: "关系限定词", role: "relative", tag: "关系词" },
        { text: "invention", ipa: "/ɪnˈvenʃn/", zh: "发明", pos: "所属名词", role: null },
        { text: "helps many people.", ipa: "/helps ˈmeni ˈpiːpl/", zh: "帮助许多人", pos: "从句谓宾", role: "verb", tag: "三单" },
      ],
    },
    {
      id: "a-4-2",
      levelId: "attributive",
      group: 8,
      topic: "culture",
      chinese: "这是一家茶香清甜的茶馆。",
      english: "This is a teahouse whose tea smells sweet.",
      phonology: "whose tea 连贯读出，smells 作感官系动词用三单",
      mergePair: ["This is a teahouse.", "Its tea smells sweet."],
      ccq: "whose 能指代物品（茶馆）的所属关系吗？可以，人或物都用 whose。",
      isMilestone: false,
      hint: "原句的 Its tea 合并为 whose tea，从句主语 tea 不可数接 smells。",
      highlights: [
        { phrase: "a teahouse", role: "antecedent" },
        { phrase: "whose", role: "relative" },
      ],
      chunks: [
        { text: "This is", ipa: "/ðɪs ɪz/", zh: "这是", pos: "主系", role: null },
        { text: "a teahouse", ipa: "/ə ˈtiːhaʊs/", zh: "一家茶馆", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "whose", ipa: "/huːz/", zh: "它的（代替 Its）", pos: "关系限定词", role: "relative", tag: "关系词" },
        { text: "tea", ipa: "/tiː/", zh: "茶", pos: "所属名词", role: null },
        { text: "smells sweet.", ipa: "/smelz swiːt/", zh: "闻起来清甜", pos: "系表", role: "verb", tag: "三单" },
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
        { text: "whose", ipa: "/huːz/", zh: "代替 Its", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "culture inspires the world.", ipa: "/ˈkʌltʃər ɪnˈspaɪəz .../", zh: "文化启发世界", pos: "定语从句", role: "verb", tag: "从句" },
      ],
    },

    // ================= 第三关：综合句型（完整主从句 + 被动语态） =================
    // Set 9：四大发明与指南针
    {
      id: "b-1-1",
      levelId: "boss",
      group: 9,
      topic: "tech",
      chinese: "这是一项在中国发明的伟大工具。",
      english: "This is a great tool which was invented in China.",
      phonology: "which was 轻快过渡，重音在 invented",
      mergePair: ["This is a great tool.", "It was invented in China."],
      ccq: "工具能自己发明自己吗？不能，所以从句内部用被动 was invented。",
      isMilestone: false,
      hint: "先说完整主干 This is a great tool，再接定语从句 which was invented in China。",
      highlights: [
        { phrase: "a great tool", role: "antecedent" },
        { phrase: "which", role: "relative" },
        { phrase: "was invented", role: "passive" },
      ],
      chunks: [
        { text: "This is", ipa: "/ðɪs ɪz/", zh: "这是", pos: "主系", role: null },
        { text: "a great tool", ipa: "/ə ɡreɪt tuːl/", zh: "一项伟大工具", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "which", ipa: "/wɪtʃ/", zh: "指物", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "was invented", ipa: "/wəz ɪnˈventɪd/", zh: "被发明", pos: "过去被动", role: "passive", tag: "被动" },
        { text: "in China.", ipa: "/ɪn ˈtʃaɪnə/", zh: "在中国", pos: "地点", role: null },
      ],
    },
    {
      id: "b-1-2",
      levelId: "boss",
      group: 9,
      topic: "tech",
      chinese: "造纸术是一项在古代被发明的技术。",
      english: "Papermaking is a skill that was invented in ancient times.",
      phonology: "invented in 连读，times 读浊音结尾 /z/",
      mergePair: ["Papermaking is a skill.", "It was invented in ancient times."],
      ccq: "主句用 is（现存技艺），为什么从句用 was invented？发明发生在古代。",
      isMilestone: false,
      hint: "主从句时态可以不同：客观定义用 is，过去发明动作在从句中用 was invented。",
      highlights: [
        { phrase: "a skill", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "was invented", role: "passive" },
      ],
      chunks: [
        { text: "Papermaking is", ipa: "/ˈpeɪpəmeɪkɪŋ ɪz/", zh: "造纸术是", pos: "主系", role: null },
        { text: "a skill", ipa: "/ə skɪl/", zh: "一项技术", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "指物", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "was invented", ipa: "/wəz ɪnˈventɪd/", zh: "被发明", pos: "过去被动", role: "passive", tag: "被动" },
        { text: "in ancient times.", ipa: "/ɪn ˈeɪnʃənt taɪmz/", zh: "在古代", pos: "时间", role: null },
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
      mergePair: ["The compass guided sailors across the sea.", "It was invented in China."],
      ccq: "主句谓语 guided 的主语是谁？The compass（中间插入了定语从句）。",
      isMilestone: true,
      hint: "主语从句中嵌入被动定语从句：[The compass] (which was invented in China) guided sailors across the sea.",
      highlights: [
        { phrase: "The compass", role: "antecedent" },
        { phrase: "which", role: "relative" },
        { phrase: "was invented", role: "passive" },
      ],
      chunks: [
        { text: "The compass", ipa: "/ðə ˈkʌmpəs/", zh: "指南针", pos: "主语", role: "antecedent", tag: "先行词" },
        { text: "which", ipa: "/wɪtʃ/", zh: "指物", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "was invented", ipa: "/wəz ɪnˈventɪd/", zh: "被发明", pos: "过去被动", role: "passive", tag: "被动" },
        { text: "in China", ipa: "/ɪn ˈtʃaɪnə/", zh: "在中国", pos: "地点", role: null },
        { text: "guided sailors", ipa: "/ˈɡaɪdɪd ˈseɪləz/", zh: "指引水手", pos: "主句谓语", role: "verb", tag: "主句谓语" },
        { text: "across the sea.", ipa: "/əˈkrɒs ðə siː/", zh: "越过大海", pos: "状语", role: null },
      ],
    },

    // Set 10：杭州丝绸与孔明灯
    {
      id: "b-2-1",
      levelId: "boss",
      group: 10,
      topic: "culture",
      chinese: "这是一种在杭州织就的丝绸。",
      english: "This is the silk that is woven in Hangzhou.",
      phonology: "woven /ˈwəʊvn/ 为 weave 的过去分词",
      mergePair: ["This is the silk.", "It is woven in Hangzhou."],
      ccq: "silk 不可数，从句中的 be 动词用 is 还是 are？用 is。",
      isMilestone: false,
      hint: "不规则变化：weave - wove - woven（编织），主干加定语从句构成完整句。",
      highlights: [
        { phrase: "the silk", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "is woven", role: "passive" },
      ],
      chunks: [
        { text: "This is", ipa: "/ðɪs ɪz/", zh: "这是", pos: "主系", role: null },
        { text: "the silk", ipa: "/ðə sɪlk/", zh: "丝绸", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "指物", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "is woven", ipa: "/ɪz ˈwəʊvn/", zh: "被编织", pos: "不规则被动", role: "passive", tag: "被动" },
        { text: "in Hangzhou.", ipa: "/ɪn ˈhɑːŋdʒəʊ/", zh: "在杭州", pos: "地点", role: null },
      ],
    },
    {
      id: "b-2-2",
      levelId: "boss",
      group: 10,
      topic: "culture",
      chinese: "孔明灯是一种由竹子和纸制成的灯笼。",
      english: "A sky lantern is a lantern which is made of bamboo and paper.",
      phonology: "made of 自然连读，lantern 重音在第一音节",
      mergePair: ["A sky lantern is a lantern.", "It is made of bamboo and paper."],
      ccq: "先行词 a lantern 是单数，从句被动动词用什么？is made of。",
      isMilestone: false,
      hint: "关系词 which 替代单数 a lantern，因此从句用 is made of。",
      highlights: [
        { phrase: "a lantern", role: "antecedent" },
        { phrase: "which", role: "relative" },
        { phrase: "is made of", role: "passive" },
      ],
      chunks: [
        { text: "A sky lantern is", ipa: "/ə skaɪ ˈlæntən ɪz/", zh: "孔明灯是", pos: "主系", role: null },
        { text: "a lantern", ipa: "/ə ˈlæntən/", zh: "一种灯笼", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "which", ipa: "/wɪtʃ/", zh: "指物", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "is made of", ipa: "/ɪz meɪd əv/", zh: "由……制成", pos: "现在被动", role: "passive", tag: "被动" },
        { text: "bamboo and paper.", ipa: "/ˌbæmˈbuː ənd ˈpeɪpər/", zh: "竹子和纸", pos: "材料", role: null },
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
      mergePair: ["The silk is prized around the world.", "It is woven in Hangzhou."],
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
        { text: "The silk", ipa: "/ðə sɪlk/", zh: "丝绸", pos: "主语", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "is woven", ipa: "/ɪz ˈwəʊvn/", zh: "被织就", pos: "从句被动", role: "passive", tag: "被动" },
        { text: "in Hangzhou", ipa: "/ɪn ˈhɑːŋdʒəʊ/", zh: "在杭州", pos: "地点", role: null },
        { text: "is prized", ipa: "/ɪz praɪzd/", zh: "备受珍视", pos: "主句被动", role: "passive", tag: "主句被动" },
        { text: "around the world.", ipa: "/əˈraʊnd ðə wɜːld/", zh: "全世界", pos: "状语", role: null },
      ],
    },

    // Set 11：中国高铁与人工智能
    {
      id: "b-3-1",
      levelId: "boss",
      group: 11,
      topic: "tech",
      chinese: "这是一列由中国工程师建造的列车。",
      english: "This is a train that was built by Chinese engineers.",
      phonology: "built /bɪlt/ 结尾 /t/ 与 by 形成轻微停顿",
      mergePair: ["This is a train.", "It was built by Chinese engineers."],
      ccq: "build 的过去分词是什么？built（注意结尾是 t 不是 d）。",
      isMilestone: false,
      hint: "This is a train 作主句，that was built by Chinese engineers 作定语从句。",
      highlights: [
        { phrase: "a train", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "was built", role: "passive" },
      ],
      chunks: [
        { text: "This is", ipa: "/ðɪs ɪz/", zh: "这是", pos: "主系", role: null },
        { text: "a train", ipa: "/ə treɪn/", zh: "一列火车", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "was built", ipa: "/wəz bɪlt/", zh: "被建造", pos: "不规则被动", role: "passive", tag: "被动" },
        { text: "by Chinese engineers.", ipa: "/baɪ tʃaɪˈniːz ˌendʒɪˈnɪəz/", zh: "由中国工程师", pos: "施动者", role: null },
      ],
    },
    {
      id: "b-3-2",
      levelId: "boss",
      group: 11,
      topic: "tech",
      chinese: "人工智能是一种在日常生活中被广泛使用的技术。",
      english: "AI is a technology which is widely used in daily life.",
      phonology: "副词 widely 插在 is 与 used 之间，重读 daily life",
      mergePair: ["AI is a technology.", "It is widely used in daily life."],
      ccq: "副词 widely 放在被动结构里的哪个位置？放在 be 动词 is 和过去分词 used 中间。",
      isMilestone: false,
      hint: "先行词 a technology + which + is widely used + in daily life。",
      highlights: [
        { phrase: "a technology", role: "antecedent" },
        { phrase: "which", role: "relative" },
        { phrase: "is widely used", role: "passive" },
      ],
      chunks: [
        { text: "AI is", ipa: "/ˌeɪˈaɪ ɪz/", zh: "人工智能是", pos: "主系", role: null },
        { text: "a technology", ipa: "/ə tekˈnɒlədʒi/", zh: "一种技术", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "which", ipa: "/wɪtʃ/", zh: "指物", pos: "关系词", role: "relative", tag: "关系词" },
        { text: "is widely used", ipa: "/ɪz ˈwaɪdli juːzd/", zh: "被广泛使用", pos: "现在被动", role: "passive", tag: "被动" },
        { text: "in daily life.", ipa: "/ɪn ˈdeɪli laɪf/", zh: "在日常生活中", pos: "状语", role: null },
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
      mergePair: ["The high-speed train connects cities in hours.", "It was built by Chinese engineers."],
      ccq: "为什么 connects 要加 s？因为它真正的主语是前面的单数 train，不是 engineers。",
      isMilestone: true,
      hint: "警惕就近原则干扰：主句谓语 connects 呼应的是先行词 train。",
      highlights: [
        { phrase: "The high-speed train", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "was built", role: "passive" },
      ],
      chunks: [
        { text: "The high-speed train", ipa: "/ðə haɪ spiːd treɪn/", zh: "高铁列车", pos: "单数主语", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "was built", ipa: "/wəz bɪlt/", zh: "被建造", pos: "过去被动", role: "passive", tag: "被动" },
        { text: "by Chinese engineers", ipa: "/baɪ tʃaɪˈniːz ˌendʒɪˈnɪəz/", zh: "由中国工程师", pos: "施动者", role: null },
        { text: "connects cities", ipa: "/kəˈnekts ˈsɪtiz/", zh: "连通城市", pos: "主句三单", role: "verb", tag: "主句谓语" },
        { text: "in hours.", ipa: "/ɪn ˈaʊəz/", zh: "几小时内", pos: "时间", role: null },
      ],
    },

    // Set 12：手绘瓷器与剪纸传承
    {
      id: "b-4-1",
      levelId: "boss",
      group: 12,
      topic: "culture",
      chinese: "这是手工绘制的瓷器。",
      english: "This is the porcelain that is painted by hand.",
      phonology: "porcelain /ˈpɔːsəlɪn/ 重音在第一音节，painted 双音节收尾",
      mergePair: ["This is the porcelain.", "It is painted by hand."],
      ccq: "porcelain 不可数，从句里的被动动词用 is painted。",
      isMilestone: false,
      hint: "This is the porcelain 作主干，that is painted by hand 修饰瓷器。",
      highlights: [
        { phrase: "the porcelain", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "is painted", role: "passive" },
      ],
      chunks: [
        { text: "This is", ipa: "/ðɪs ɪz/", zh: "这是", pos: "主系", role: null },
        { text: "the porcelain", ipa: "/ðə ˈpɔːsəlɪn/", zh: "瓷器", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "is painted", ipa: "/ɪz ˈpeɪntɪd/", zh: "被绘制", pos: "现在被动", role: "passive", tag: "被动" },
        { text: "by hand.", ipa: "/baɪ hænd/", zh: "手工", pos: "方式", role: null },
      ],
    },
    {
      id: "b-4-2",
      levelId: "boss",
      group: 12,
      topic: "culture",
      chinese: "剪纸是一种应该被保护的传统艺术。",
      english: "Paper cutting is a traditional art that should be protected.",
      phonology: "should be /ʃʊd bi/ 轻读，重音落在 traditional 和 protected",
      mergePair: ["Paper cutting is a traditional art.", "It should be protected."],
      ccq: "情态动词 should 后面接什么形式？be + 过去分词 protected。",
      isMilestone: false,
      hint: "定语从句内含情态被动：that + should be + 过去分词 protected。",
      highlights: [
        { phrase: "a traditional art", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "should be protected", role: "passive" },
      ],
      chunks: [
        { text: "Paper cutting is", ipa: "/ˈpeɪpər ˈkʌtɪŋ ɪz/", zh: "剪纸是", pos: "主系", role: null },
        { text: "a traditional art", ipa: "/ə trəˈdɪʃənl ɑːt/", zh: "一种传统艺术", pos: "先行词", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "should be protected.", ipa: "/ʃʊd bi prəˈtektɪd/", zh: "应该被保护", pos: "情态被动", role: "passive", tag: "被动" },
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
      mergePair: ["The porcelain carries centuries of wisdom.", "It is painted by hand."],
      ccq: "为什么是 carries？因为主语 The porcelain 是不可数单数名词。",
      isMilestone: true,
      hint: "carry 的第三人称单数变化为 carries（变 y 为 i 加 es）。",
      highlights: [
        { phrase: "The porcelain", role: "antecedent" },
        { phrase: "that", role: "relative" },
        { phrase: "is painted", role: "passive" },
      ],
      chunks: [
        { text: "The porcelain", ipa: "/ðə ˈpɔːsəlɪn/", zh: "瓷器", pos: "主语", role: "antecedent", tag: "先行词" },
        { text: "that", ipa: "/ðət/", zh: "关系词", role: "relative", tag: "关系词" },
        { text: "is painted", ipa: "/ɪz ˈpeɪntɪd/", zh: "被绘制", pos: "从句被动", role: "passive", tag: "被动" },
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
      title: "传统文化",
      description:
        "为校园英文文化展撰写展品说明卡（茶、瓷器、剪纸、丝绸、孔明灯或京剧），写 1 至 2 句，组合定语从句与被动语态。",
      frames: [
        {
          label: "句型 1",
          text: "Paper cutting is a folk art which is made by hand.",
        },
        {
          label: "句型 2",
          text: "The porcelain that is painted by hand is loved by people around the world.",
        },
      ],
      example:
        "Chinese tea is a traditional drink that is grown in the mountains and loved worldwide.",
    },
    {
      id: "w-tech",
      topic: "tech",
      title: "科技发明",
      description:
        "为科技节挑选一项改变生活的发明（造纸术、指南针、高铁、智能手机或 AI 机器人），撰写 1 至 2 句英文介绍。",
      frames: [
        {
          label: "句型 1",
          text: "This is a smart tool that is widely used in daily life.",
        },
        {
          label: "句型 2",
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
