/**
 * 句型工坊课程注册核心与全初中 GrammarAnalyzer 诊断引擎
 * 对标：《义务教育英语课程标准（2022 年版）》初一～初三核心必考语法
 */
(function () {
  const grades = [
    { id: "grade7", title: "初一" },
    { id: "grade8", title: "初二" },
    { id: "grade9", title: "初三" },
  ];

  const ERROR_TAXONOMY = {
    missing_be: {
      label: "缺 be 动词",
      action: "讲评建议：追问学生「主语能否自己发出动作」，被动与进行时均不可漏掉 be。",
    },
    participle_form: {
      label: "过去分词变形",
      action: "讲评建议：集中复盘不规则过去分词（built / woven / grown / bought / broken）。",
    },
    be_agreement: {
      label: "be 单复数与时态",
      action: "讲评建议：圈出主语单复数与时间线索，区分 am / is / are / was / were。",
    },
    relative_pronoun: {
      label: "关系词选择",
      action: "讲评建议：先划出先行词，区分人（who）、物（which / that）与所属（whose）。",
    },
    redundant_pronoun: {
      label: "多写代词",
      action: "讲评建议：对比合句过程，指出关系词已替代原句 it / he / they。",
    },
    agreement_or_order: {
      label: "语序或主谓一致",
      action: "讲评建议：提醒修饰后置或回到中心主语判断动词单复数。",
    },
    verb_tense: {
      label: "时态与助动词",
      action: "讲评建议：圈出时间标志词，强调 do/does/did 后动词必须还原原形。",
    },
    there_be: {
      label: "There be 句型",
      action: "讲评建议：纠偏「There have」中式直译，强化并列主语就近原则。",
    },
    article_pronoun: {
      label: "冠词名词与代词",
      action: "讲评建议：按首音素选 a/an（如 a useful / an hour），区分形物代与名物代。",
    },
    comparison_form: {
      label: "比较级与最高级",
      action: "讲评建议：杜绝 more faster 双重比较，落实 one of the + 最高级 + 复数。",
    },
    non_finite: {
      label: "非谓语动词",
      action: "讲评建议：对比 enjoy/finish + V-ing 与 want/decide + to do、make sb. do。",
    },
    clause_structure: {
      label: "从句语序与连词",
      action: "讲评建议：强化宾语从句陈述语序、主将从现及 although/but 不连用规则。",
    },
  };

  window.CURRICULUM_REGISTRY = {
    grades,
    ERROR_TAXONOMY,
    topics: [],
    items: [],
    hingeChecks: [],
    writingPrompts: [],
    registerGradePack(pack) {
      if (!pack) return;
      if (Array.isArray(pack.topics)) this.topics.push(...pack.topics);
      if (Array.isArray(pack.items)) this.items.push(...pack.items);
      if (Array.isArray(pack.hingeChecks)) this.hingeChecks.push(...pack.hingeChecks);
      if (Array.isArray(pack.writingPrompts)) this.writingPrompts.push(...pack.writingPrompts);
    },
  };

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
    "lived",
    "studied",
    "visited",
    "learned",
    "finished",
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

  function checkTopicWriting(clean, hasPassive, hasAttributive, topicId) {
    const l1 = [];
    let checks = [];
    let coaching = "写 1 句包含目标语法结构的完整英文";
    let passed = false;

    const words = clean.split(/\s+/).filter(Boolean).length;

    switch (topicId) {
      case "g7-present": {
        if (/\b(?:am|is|are)\s+(?:like|go|play|watch|read|walk|study|work)\b/i.test(clean)) {
          l1.push("实义动词作谓语时，前面不需要再加 am / is / are");
        }
        if (/\bdoes(?:n't|\s+not)\s+[a-z]+(?:s|es)\b/i.test(clean)) {
          l1.push("does not 后面的实义动词必须还原为原形");
        }
        const okVerb =
          /\b(?:he|she|it|my\s+[a-z]+|our\s+[a-z]+)\s+(?:always|often|usually|never)?\s*[a-z]+(?:s|es)\b/i.test(clean) ||
          /\bdoes(?:\s+not|n't)\s+[a-z]+\b/i.test(clean) ||
          /\b(?:am|is|are)\s+[a-z]+\b/i.test(clean);
        checks = [{ label: "一般现在时谓语", pass: okVerb }];
        if (l1.length) coaching = l1[0];
        else if (okVerb && words >= 5) {
          coaching = "达标：主谓一致与一般现在时准确";
          passed = true;
        } else {
          coaching = "用三单动词或 doesn't + 动词原形写出完整句";
        }
        break;
      }

      case "g7-there-be": {
        if (/\bthere\s+(?:have|has)\b/i.test(clean)) {
          l1.push("英文表示「某处有某物」要用 There is / are，不能用 There have");
        }
        const okThere = /\bthere\s+(?:is|are|will\s+be)\b/i.test(clean);
        const okPrep = /\b(?:in|on|under|near|between|behind|next\s+to|across\s+from)\b/i.test(clean);
        checks = [
          { label: "There be", pass: okThere },
          { label: "方位介词", pass: okPrep },
        ];
        if (l1.length) coaching = l1[0];
        else if (okThere && okPrep && words >= 6) {
          coaching = "达标：There be 与方位介词搭配清晰";
          passed = true;
        } else if (!okThere) coaching = "请用 There is / There are 开头表达存在";
        else coaching = "再加入 in / on / next to / between 等方位介词";
        break;
      }

      case "g7-prog-past": {
        if (/\bdid(?:n't|\s+not)\s+(?:went|saw|bought|ate|took|wrote|made|came)\b/i.test(clean)) {
          l1.push("did not 后面动词需还原原形，如 didn't go");
        }
        const okTense =
          /\b(?:am|is|are)\s+[a-z]+ing\b/i.test(clean) ||
          /\b(?:went|saw|took|bought|wrote|made|did|was|were|[a-z]+ed)\b/i.test(clean);
        checks = [{ label: "进行时/过去式", pass: okTense }];
        if (l1.length) coaching = l1[0];
        else if (okTense && words >= 5) {
          coaching = "达标：时态形式与句意完整";
          passed = true;
        } else coaching = "使用 be + V-ing 或明确过去式动词写完整句";
        break;
      }

      case "g7-noun-art": {
        if (/\ban\s+(?:useful|university|uniform|european)\b/i.test(clean)) {
          l1.push("useful / university 以辅音音素 /j/ 开头，前面用 a 不用 an");
        }
        if (/\b(?:informations|advices|newses|knowledges|sheeps)\b/i.test(clean)) {
          l1.push("information / advice / news 不可数，sheep 单复同形，不加 s");
        }
        const okArt = /\b(?:a|an|the)\s+[a-z]+/i.test(clean);
        const okPron = /\b(?:mine|yours|his|hers|ours|theirs|us|them|him|her)\b/i.test(clean);
        checks = [
          { label: "冠词", pass: okArt },
          { label: "代词", pass: okPron },
        ];
        if (l1.length) coaching = l1[0];
        else if (okArt && okPron && words >= 5) {
          coaching = "达标：冠词与代词搭配准确";
          passed = true;
        } else coaching = "请在句中使用 a/an/the 及 mine/ours/us 等代词";
        break;
      }

      case "g8-comparison": {
        if (/\bmore\s+[a-z]+er\b/i.test(clean) || /\bmore\s+(?:better|worse|faster|bigger|taller)\b/i.test(clean)) {
          l1.push("不能同时使用 more 和 -er（如不可写 more faster）");
        }
        const okComp =
          /\b(?:[a-z]+er|more\s+[a-z]+|better|worse)\s+than\b/i.test(clean) ||
          /\bas\s+[a-z]+\s+as\b/i.test(clean) ||
          /\bthe\s+(?:most\s+[a-z]+|[a-z]+est|best|worst)\b/i.test(clean);
        checks = [{ label: "比较/最高级", pass: okComp }];
        if (l1.length) coaching = l1[0];
        else if (okComp && words >= 6) {
          coaching = "达标：比较结构准确完整";
          passed = true;
        } else coaching = "请使用 -er/more ... than、as ... as 或 the + 最高级";
        break;
      }

      case "g8-future-if": {
        if (/\b(?:if|unless|as\s+soon\s+as)\b[^,;.?!]*\bwill\b/i.test(clean)) {
          l1.push("遵循「主将从现」：if / unless 从句中不用 will，改用一般现在时");
        }
        const okMain = /\b(?:will|is\s+going\s+to|are\s+going\s+to|am\s+going\s+to)\b/i.test(clean);
        const okClause = /\b(?:if|unless|as\s+soon\s+as|when)\b/i.test(clean);
        checks = [
          { label: "将来时主句", pass: okMain },
          { label: "条件/时间从句", pass: okClause },
        ];
        if (l1.length) coaching = l1[0];
        else if (okMain && okClause && words >= 6) {
          coaching = "达标：主将从现结构清晰准确";
          passed = true;
        } else coaching = "主句用 will / be going to，从句用 if / as soon as + 一般现在时";
        break;
      }

      case "g8-nonfinite": {
        if (/\b(?:enjoy|finish|practice|mind|keep)\s+to\s+[a-z]+/i.test(clean)) {
          l1.push("enjoy / finish / practice / mind 后必须接 V-ing，不接 to do");
        }
        if (/\b(?:make|let)\s+[a-z]+\s+to\s+[a-z]+/i.test(clean)) {
          l1.push("make / let sb. 后面接不带 to 的动词原形");
        }
        const okNonFin =
          /\bto\s+[a-z]{2,}\b/i.test(clean) ||
          /\b(?:enjoy|finish|practice|mind|keep|suggest)\s+[a-z]+ing\b/i.test(clean);
        checks = [{ label: "不定式/动名词", pass: okNonFin }];
        if (l1.length) coaching = l1[0];
        else if (okNonFin && words >= 5) {
          coaching = "达标：非谓语动词搭配准确";
          passed = true;
        } else coaching = "使用 decide/want to do 或 enjoy/practice + V-ing";
        break;
      }

      case "g8-perfect": {
        if (/\bsince\s+\d+\s+(?:year|years|month|months|day|days|week|weeks)\b/i.test(clean)) {
          l1.push("时间段前面要用 for，since 后接过去时间点（如 since 2022）");
        }
        const okPerf = new RegExp(
          "\\b(?:have|has|'ve|'s)\\s+(?:(?:already|never|ever|just)\\s+)?([a-z]+ed|" +
            IRREGULAR_PARTICIPLES.join("|") +
            ")\\b",
          "i"
        ).test(clean);
        const okMarker = /\b(?:for|since|already|yet|ever|never)\b/i.test(clean);
        checks = [
          { label: "have/has + V-pp", pass: okPerf },
          { label: "完成时标志", pass: okMarker },
        ];
        if (l1.length) coaching = l1[0];
        else if (okPerf && okMarker && words >= 6) {
          coaching = "达标：现在完成时与时间标记配合准确";
          passed = true;
        } else if (!okPerf) coaching = "请使用 have / has + 动词过去分词";
        else coaching = "加入 for + 时间段 / since + 时间点 / already / never";
        break;
      }

      case "g8-pastprog-conj": {
        if (/\b(?:although|though)\b[^.?!]*,\s*but\b/i.test(clean)) {
          l1.push("英文中 although / though 与 but 不能在同一句连用，删去其一");
        }
        if (/\bbecause\b[^.?!]*,\s*so\b/i.test(clean)) {
          l1.push("英文中 because 与 so 不能同时使用");
        }
        const okProgOrConj =
          /\b(?:was|were)\s+[a-z]+ing\b/i.test(clean) ||
          /\b(?:when|while|although|though|because)\b/i.test(clean);
        checks = [{ label: "过去进行/连词", pass: okProgOrConj }];
        if (l1.length) coaching = l1[0];
        else if (okProgOrConj && words >= 6) {
          coaching = "达标：连词逻辑与时态完整";
          passed = true;
        } else coaching = "使用 was/were + V-ing 或 while / although / because 连接两句";
        break;
      }

      case "g9-object-clause": {
        if (
          /\b(?:know|knew|wonder|wondered|ask|asked|tell|told|remember)\s+(?:(?:me|us|him|her|them)\s+)?(?:where|what|when|how|who|why)\s+(?:is|are|was|were|do|does|did|will|can)\b/i.test(
            clean
          )
        ) {
          l1.push("宾语从句须用「陈述语序」：引导词后直接跟主语，再跟谓语");
        }
        const okObj =
          /\b(?:know|knew|think|thought|believe|hope|wonder|wondered|ask|asked|tell|told|say|said|remember)\s+(?:(?:me|us|him|her|them)\s+)?(?:that|if|whether|what|where|when|how|who|why)\b/i.test(
            clean
          );
        checks = [{ label: "宾语从句", pass: okObj }];
        if (l1.length) coaching = l1[0];
        else if (okObj && words >= 6) {
          coaching = "达标：宾语从句语序正确";
          passed = true;
        } else coaching = "用 I know / I wonder + that / if / 疑问词 + 陈述语序";
        break;
      }

      case "g9-adverbial": {
        if (/\b(?:although|though)\b[^.?!]*,\s*but\b/i.test(clean)) {
          l1.push("even though / although 与 but 不能同时出现");
        }
        if (/\bso\s+(?:a|an)\s+/i.test(clean)) {
          l1.push("修饰可数单数名词短语时要用 such a/an ... that，不用 so a/an");
        }
        const okAdv =
          /\b(?:so|such)\b[^.?!]*\bthat\b/i.test(clean) ||
          /\bnot\b[^.?!]*\buntil\b/i.test(clean) ||
          /\bso\s+that\b/i.test(clean) ||
          /\beven\s+though\b/i.test(clean);
        checks = [{ label: "状语从句连词", pass: okAdv }];
        if (l1.length) coaching = l1[0];
        else if (okAdv && words >= 6) {
          coaching = "达标：状语从句逻辑连接完整";
          passed = true;
        } else coaching = "使用 so/such ... that、so that、not ... until 或 even though";
        break;
      }

      case "g9-exclam-modal": {
        if (/\bwhat\s+(?:a|an)\s+(?:[a-z]+\s+)?(?:weather|news|advice|information|fun|music|work)\b/i.test(clean)) {
          l1.push("weather / news / advice 为不可数名词，What 后不加 a/an");
        }
        const okExOrModal =
          /^(?:what|how)\b/i.test(clean) || /\b(?:must|might|may|can't)\s+(?:be|have)\b/i.test(clean);
        checks = [{ label: "感叹句/情态推测", pass: okExOrModal }];
        if (l1.length) coaching = l1[0];
        else if (okExOrModal && words >= 4) {
          coaching = "达标：感叹句或情态动词推测准确";
          passed = true;
        } else coaching = "用 What/How 感叹句，或 must/might/can't + be 表推测";
        break;
      }

      case "passive": {
        if (BASE_VERB_AFTER_BE_RE.test(clean)) {
          l1.push("被动语态中 be 后面需要用动词过去分词，而不是动词原形");
        }
        checks = [{ label: "被动语态", pass: hasPassive }];
        if (l1.length) coaching = l1[0];
        else if (hasPassive && words >= 5) {
          coaching = "达标：被动语态结构准确完整";
          passed = true;
        } else coaching = "使用 is/are/was/were/should be + 过去分词";
        break;
      }

      case "attributive": {
        if (REDUNDANT_PRONOUN_RE.test(clean)) {
          l1.push("定语从句中关系词已替代原词，请去掉多余的代词（如 it / he / they）");
        }
        if (THING_WITH_WHO_RE.test(clean)) {
          l1.push("先行词是事物，关系词请改用 which 或 that（who 用于指人）");
        }
        checks = [{ label: "定语从句", pass: hasAttributive }];
        if (l1.length) coaching = l1[0];
        else if (hasAttributive && words >= 6) {
          coaching = "达标：先行词与关系词定语从句完整";
          passed = true;
        } else coaching = "先写先行词，再用 that / which / who / whose 引导从句";
        break;
      }

      default: {
        // boss 综合双核或通用
        if (REDUNDANT_PRONOUN_RE.test(clean)) {
          l1.push("定语从句中关系词已替代原词，请去掉多余的代词（如 it / he / they）");
        }
        if (BASE_VERB_AFTER_BE_RE.test(clean)) {
          l1.push("被动语态中 be 后面需要用动词过去分词，而不是动词原形");
        }
        if (THING_WITH_WHO_RE.test(clean)) {
          l1.push("先行词是事物，关系词请改用 which 或 that（who 用于指人）");
        }
        checks = [
          { label: "定语从句", pass: hasAttributive },
          { label: "被动语态", pass: hasPassive },
        ];
        if (l1.length) coaching = l1[0];
        else if (hasAttributive && hasPassive && words >= 7) {
          coaching = "达标：完整融合定语从句与被动语态";
          passed = true;
        } else if (hasAttributive && !hasPassive) {
          coaching = "已用定语从句，再将动词改为 be + 过去分词";
        } else if (!hasAttributive && hasPassive) {
          coaching = "已用被动语态，再加入 that / which / who / whose 从句";
        } else {
          coaching = "先写核心名词，再用关系词 + be 过去分词说明";
        }
        break;
      }
    }

    return { checks, l1, coaching, passed };
  }

  function analyzeSentence(text, topicId) {
    const clean = (text || "").trim();
    if (!clean) {
      return {
        hasPassive: false,
        hasAttributive: false,
        matchedPassive: [],
        matchedRelative: [],
        topicChecks: [],
        l1Warnings: [],
        wordCount: 0,
        hasPlaceholder: false,
        coachingText: "写 1 句包含本专题语法的完整英文",
        coachingPass: false,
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

    const wordCount = clean.split(/\s+/).filter(Boolean).length;
    const hasPlaceholder = /___|\[[^\]]+\]/.test(clean);
    const hasPassive = passiveMatches.length > 0;
    const hasAttributive = relativeMatches.length > 0;

    const evaluated = checkTopicWriting(clean, hasPassive, hasAttributive, topicId || "boss");

    let coachingText = evaluated.coaching;
    let coachingPass = evaluated.passed;
    if (hasPlaceholder) {
      coachingText = "请把 ___ 替换为具体英文词汇";
      coachingPass = false;
    }

    return {
      hasPassive,
      hasAttributive,
      matchedPassive: [...new Set(passiveMatches)],
      matchedRelative: [...new Set(relativeMatches)],
      topicChecks: evaluated.checks,
      l1Warnings: evaluated.l1,
      wordCount,
      hasPlaceholder,
      coachingText,
      coachingPass,
    };
  }

  function normToken(t) {
    return String(t || "")
      .trim()
      .toLowerCase()
      .replace(/^[.,!?;:"'()]+|[.,!?;:"'()]+$/g, "");
  }

  const RELATIVE_SET = new Set(["that", "which", "who", "whose"]);
  const BE_SET = new Set(["am", "is", "are", "was", "were", "be", "been"]);
  const ARTICLE_PRONOUN_SET = new Set([
    "a",
    "an",
    "the",
    "my",
    "mine",
    "our",
    "ours",
    "their",
    "theirs",
    "his",
    "her",
    "hers",
    "us",
    "we",
    "they",
    "me",
    "sheep",
    "news",
    "information",
    "advice",
  ]);
  const BASE_TO_PARTICIPLE = new Set([
    "invent",
    "make",
    "pick",
    "grow",
    "use",
    "pass",
    "weave",
    "build",
    "paint",
    "protect",
    "prize",
    "passing",
    "send",
    "write",
    "buy",
  ]);

  function diagnoseAttemptError(item, expectedTokens, userTokens) {
    const exp = (expectedTokens || []).map(normToken);
    const usr = (userTokens || []).map(normToken);
    const topicId = (item && item.levelId) || "";

    for (let i = 0; i < Math.max(exp.length, usr.length); i++) {
      const e = exp[i] || "";
      const u = usr[i] || "";
      if (e === u) continue;

      if (u && ["it", "he", "she", "they"].includes(u) && !exp.includes(u) && topicId !== "g7-noun-art") {
        return { code: "redundant_pronoun", message: "关系词已替代原词，不需要再加代词" };
      }

      if (RELATIVE_SET.has(e) && ["attributive", "boss"].includes(topicId)) {
        return {
          code: "relative_pronoun",
          message:
            e === "who"
              ? "前面是人，关系词用 who"
              : e === "whose"
                ? "表示「……的」加名词，用 whose"
                : "前面是事物，关系词用 that 或 which",
        };
      }

      if (topicId === "g7-there-be") {
        if (BE_SET.has(e) || ["have", "has"].includes(u)) {
          return { code: "there_be", message: "There be 表示存在，按紧邻主语选 is / are" };
        }
      }

      if (topicId === "g7-noun-art" && (ARTICLE_PRONOUN_SET.has(e) || ARTICLE_PRONOUN_SET.has(u))) {
        return {
          code: "article_pronoun",
          message:
            e === "a" || e === "an"
              ? "按单词首音素选择 a / an（如 a useful / an hour）"
              : "区分名词单复数或物主代词（如 mine / ours）",
        };
      }

      if (topicId === "g8-comparison") {
        return {
          code: "comparison_form",
          message: "核对比较级 -er/more、最高级 the ...-est 或 as...as 结构",
        };
      }

      if (topicId === "g8-nonfinite") {
        return {
          code: "non_finite",
          message: "核对动词搭配：to do、V-ing 或使役动词后省 to 原形",
        };
      }

      if (topicId === "g9-object-clause" || topicId === "g9-adverbial" || topicId === "g8-future-if" || topicId === "g8-pastprog-conj") {
        if (
          topicId === "g8-future-if" &&
          u === "will" &&
          e !== "will"
        ) {
          return { code: "clause_structure", message: "主将从现：条件或时间从句用一般现在时，不用 will" };
        }
        return {
          code: "clause_structure",
          message: (item && item.ccq) || "注意从句连接词或陈述句语序",
        };
      }

      if (BE_SET.has(e)) {
        if (BE_SET.has(u)) {
          return {
            code: "be_agreement",
            message: "注意主语单复数与时态，核对 be 动词形式",
          };
        }
        return {
          code: "missing_be",
          message: topicId === "g7-prog-past" ? "现在进行时需保留 be 动词" : "不能漏掉 be 动词",
        };
      }

      if (
        ["passive", "boss", "g8-perfect"].includes(topicId) &&
        (BASE_TO_PARTICIPLE.has(u) || (u && e.endsWith("ed") && e.startsWith(u)))
      ) {
        return { code: "participle_form", message: "需要动词过去分词（be + V-pp / have + V-pp）" };
      }

      if (["g7-present", "g7-prog-past", "g8-perfect"].includes(topicId)) {
        return {
          code: "verb_tense",
          message: (item && item.ccq) || "核对时态与助动词后动词形式",
        };
      }

      if (u && (e === u + "s" || e === u + "es" || u === e + "s")) {
        return { code: "agreement_or_order", message: "注意主语单复数，核对动词三单" };
      }
    }

    if (usr.length < exp.length) {
      const missingBe = exp.some((tok) => BE_SET.has(tok) && !usr.includes(tok));
      if (missingBe) {
        return { code: "missing_be", message: "句子还不完整，留意是否漏掉 be 动词" };
      }
      return { code: "agreement_or_order", message: "还有词未填入，请补全空位" };
    }

    return {
      code: "agreement_or_order",
      message: (item && item.ccq) || "检查主语后的动词或从句语序",
    };
  }

  window.GrammarAnalyzer = {
    analyze: analyzeSentence,
    diagnoseAttemptError,
  };
})();
