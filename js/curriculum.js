/**
 * 句型工坊课程总装模块：汇总初一至初三全部专题并提供统一查询接口
 */
(function () {
  const reg = window.CURRICULUM_REGISTRY || {
    grades: [],
    ERROR_TAXONOMY: {},
    topics: [],
    items: [],
    hingeChecks: [],
    writingPrompts: [],
  };

  const topics = reg.topics.slice();
  const items = reg.items.slice();
  const hingeChecks = reg.hingeChecks.slice();
  const writingPrompts = reg.writingPrompts.slice();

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
        "around the world",
        "in daily life",
      ],
    },
  ];

  function getGrade(gradeId) {
    return reg.grades.find((g) => g.id === gradeId) || reg.grades[0] || { id: "grade9", title: "初三" };
  }

  function getGradeTopics(gradeId) {
    return topics
      .filter((t) => t.gradeId === gradeId)
      .slice()
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  function getTopic(topicId) {
    return topics.find((t) => t.id === topicId) || null;
  }

  function getLevelItems(topicId) {
    return items.filter((item) => item.levelId === topicId);
  }

  function getTopicHinge(topicId) {
    return hingeChecks.find((h) => h.afterLevel === topicId) || null;
  }

  function getTopicWritingPrompt(topicId) {
    return (
      writingPrompts.find((p) => p.topicId === topicId) ||
      writingPrompts.find((p) => p.id === topicId) ||
      writingPrompts[0] ||
      null
    );
  }

  window.CURRICULUM = {
    grades: reg.grades,
    topics,
    levels: topics,
    items,
    hingeChecks,
    ERROR_TAXONOMY: reg.ERROR_TAXONOMY,
    writingPrompts,
    writingWordBank,
    getGrade,
    getGradeTopics,
    getTopic,
    getLevelItems,
    getTopicHinge,
    getTopicWritingPrompt,
  };
})();
