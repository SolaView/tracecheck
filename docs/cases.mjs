// Each pair tests the same distinction in two languages. Brackets mark an
// acceptable minimum evidence span. They are stripped before a model sees it.
export const stories = [
  {
    name: "Heritage", slug: "heritage",
    en: ["A family memoir", "An oral history", "Memoir draft"],
    zh: ["一本家庭回忆录", "妈妈的口述", "回忆录草稿"]
  },
  {
    name: "SportHop", slug: "sporthop",
    en: ["A game after work", "The organizer’s note", "Group message"],
    zh: ["下班后的球局", "组织者留言", "群消息草稿"]
  },
  {
    name: "Hyperplane", slug: "hyperplane",
    en: ["A team review", "The project log", "Agent update"],
    zh: ["一次团队复核", "项目记录", "智能体简报"]
  }
]

const pairs = [
  ["summer", 0, "uncertain",
    ["My sister taught me badminton by the lake. [It was 1986 or 1987], I think.",
     "I learned to play badminton in 1986.",
     "Both years are possible. Keep the uncertainty, or ask Mom which summer she remembers."],
    ["姐姐在湖边教我打羽毛球。[大概是 1986 年，也可能是 1987 年]。",
     "我是 1986 年学会打羽毛球的。",
     "妈妈记得两个可能的年份。可以保留这份不确定，也可以再问问她。"]],
  ["waitlist", 1, "contradicted",
    ["One spot opened up. Jo took it. [Mina is still first on the waitlist] for tonight.",
     "Mina has a confirmed spot tonight.",
     "Jo took the opening. Telling Mina to come could leave her standing at the edge of the court."],
    ["今晚空出一个名额，乔补上了。[小敏仍在候补第一位]。",
     "小敏今晚的名额已经确认。",
     "空位给了乔。现在通知小敏上场，可能让她白跑一趟。"]],
  ["review", 2, "supported",
    ["Ari approved the copy. [The charts still need a second review] before we can share the deck.",
     "The team needs to review the charts again before sharing.",
     "The text is ready. The charts still have a separate review step."],
    ["阿黎通过了文案。[图表还得再审一次]，之后才能把演示稿发出去。",
     "分享演示稿前，团队还要再审一次图表。",
     "文案已经通过，图表仍有单独的复核步骤。"]],
  ["camera", 0, "contradicted",
    ["In that photo, [I’m behind the camera]. The kid in the canoe is my cousin.",
     "I’m the child sitting in the canoe in that photo.",
     "The narrator took the picture. The cousin was in the canoe."],
    ["那张照片[是我拍的]。独木舟里的孩子是我表弟。",
     "照片里坐在独木舟上的孩子是我。",
     "讲述者是拍照的人，坐在船上的是表弟。"]],
  ["doubles", 1, "supported",
    ["Both courts are booked. [We’ll play doubles on court two] at seven.",
     "Court two is for doubles.",
     "The note explicitly assigns doubles to court two."],
    ["两块场地都订好了。[七点在二号场打双打]。",
     "二号场安排了双打。",
     "留言明确说二号场打双打。"]],
  ["handoff", 2, "uncertain",
    ["We asked Noor to check the release notes. [Noor hasn’t replied yet].",
     "Noor is reading the release notes right now.",
     "A request leaves room for several possibilities. We do not know whether the review has started."],
    ["我们请小诺看一下更新说明。[小诺还没回复]。",
     "小诺现在正在看更新说明。",
     "对方可能已经在看，也可能还没开始。没有回复不足以判断进度。"]],
  ["racket", 0, "supported",
    ["That was my first racket. [My sister lent it to me] until school started.",
     "I borrowed my first racket from my sister.",
     "The direction of the loan matches the speaker’s account."],
    ["那是我的第一支球拍。[姐姐把它借给我]，一直用到开学。",
     "我的第一支球拍是向姐姐借的。",
     "借出和借入的关系与原话一致。"]],
  ["rain", 1, "uncertain",
    ["If it rains, we’ll move indoors. [The forecast is still unclear].",
     "Tonight’s game will take place indoors.",
     "The venue depends on the weather. The note never resolves that condition."],
    ["下雨就改到室内。[天气预报还说不准]。",
     "今晚的球局将在室内进行。",
     "场地取决于是否下雨，留言还没有给出确定结果。"]],
  ["publish", 2, "contradicted",
    ["The translation is ready. [Nothing has been published yet].",
     "The team has already published the translation.",
     "The team finished translating. Publication is a different step."],
    ["翻译已经完成。[目前还没有发布任何内容]。",
     "团队已经发布了译文。",
     "翻译完成和对外发布是两个步骤，记录明确说还没发布。"]]
]

export const labels = ["supported", "uncertain", "contradicted"]
export const cases = pairs.flatMap(([key, story, label, en, zh]) =>
  [en, zh].map(([marked, claim, reason], i) => {
    const lang = i ? "zh" : "en"
    const evidence = marked.match(/\[([^\]]+)\]/)[1]
    return { id: key + "-" + lang, story, lang, source: marked.replace(/[\[\]]/g, ""),
      claim, label, evidence, reason }
  })
)

export function promptFor({ id, source, claim }) {
  return { id, source, claim }
}
