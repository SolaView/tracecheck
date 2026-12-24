import { stories } from "../cases.mjs"
import { summarize, axes, languages } from "./summary.mjs"

const $ = id => document.getElementById(id)
const node = (tag, cls, text) => {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (text !== undefined) el.textContent = text
  return el
}
const number = i => String(i + 1).padStart(2, "0")
const names = {
  summer: ["Which summer was it?", "究竟是哪一年？"],
  waitlist: ["Who got the spot?", "谁补上了空位？"],
  review: ["One more review", "还要再审一次吗？"],
  camera: ["Behind the camera", "谁在镜头后面？"],
  doubles: ["Court two", "二号场打什么？"],
  handoff: ["Has the review started?", "复核开始了吗？"],
  racket: ["A borrowed racket", "借来的球拍"],
  rain: ["If it rains", "如果下雨"],
  publish: ["Ready or published?", "翻译完就发布了吗？"]
}
const readings = {
  review: [
    "Both answers quoted the second review correctly and chose “uncertain.” Our reference treats a review required before sharing as a team obligation. The source does not name the reviewer. A follow-up test could remove the actor from the English claim.",
    "两种语言都准确引用了复核要求，却都选了「无法确定」。参考答案把分享前必须复核理解为团队的责任。原文没有指明由谁复核，下次可以在英文草稿中去掉执行者，再看判断是否变化。"
  ],
  camera: [
    "Both answers identified the contradiction and quoted the cousin in the canoe. Our key instead marks the narrator behind the camera. This is a limitation of using just one accepted passage. Both quotes are real and relevant.",
    "两种语言都识别出矛盾，也都引用了船里的孩子是表亲这句话。评分规则只接受讲述者在拍照的片段。两句证据都相关，失分反映了单一标准片段的局限。"
  ],
  doubles: [
    "Both quotes name court two. The English draft could read like a standing rule for the court, while the Chinese draft describes a scheduled game. The model gave different judgments. A second test could add “at seven” to both drafts to isolate the timing question.",
    "两段引用都提到了二号场。英文草稿可能被理解为场地的固定用途，中文草稿更像在说本次安排。模型给出的判断不同。下一轮可在两份草稿中都补上「七点」，单独检验时间限定的影响。"
  ]
}
const zhLabels = { supported: "有据可依", uncertain: "无法确定", contradicted: "与原文矛盾" }
const enLabels = { supported: "Supported", uncertain: "Uncertain", contradicted: "Contradicted" }
let zh = location.hash === "#zh"
const t = (en, cn) => zh ? cn : en
let axis = "pass"
let selected = 4

function render(run) {
  const { metrics, pairs, agreement } = summarize(run.answers)
  const label = value => (zh ? zhLabels : enLabels)[value]
  const caseName = p => names[p.name][Number(zh)]
  const dot = ok => node("span", ok ? "dot" : "dot miss", ok ? "✓" : "×")
  const status = ok => ok ? t("Pass", "通过") : t("Miss", "未通过")
  const metricName = key => ({
    pass: t("Both checks", "综合"), label: t("Judgment", "判断"), quote: t("Quote", "引用")
  })[key]

  function inspect() {
    const p = pairs[selected]
    $("case-number").textContent = number(selected) + " / 09   ·   " + stories[p.en.story].name
    $("case-title").textContent = caseName(p)
    $("previous").ariaLabel = t("Previous pair", "上一组")
    $("next").ariaLabel = t("Next pair", "下一组")
    $("cards").replaceChildren(...languages.map(lang => {
      const row = p[lang]
      const card = node("article")
      const head = node("div", "card-head", lang === "en" ? "English" : "中文")
      const field = text => node("p", "field", text)
      const content = (tag, cls, text) => {
        const el = node(tag, cls, text)
        el.lang = lang
        return el
      }
      const source = content("p", "source")
      const [before, after] = row.source.split(row.evidence)
      source.append(before, node("mark", "", row.evidence), after)
      const badge = (ok, summary) => node("span", ok ? "badge" : "badge miss", (ok ? "✓ " : "× ") + summary)
      const decision = node("div", "judgment")
      decision.append(t("Grok’s judgment", "Grok 判断"), badge(row.check.label, label(row.answer.label)))
      const quote = node("div", "judgment")
      quote.append(t("Grok’s quote", "Grok 引用"), badge(row.check.quote, status(row.check.quote)))
      card.append(head, field(t("Draft", "草稿")), content("blockquote", "", row.claim),
        field(t("Source · required words highlighted", "原文 · 高亮为必需片段")), source,
        decision, quote, content("p", row.check.quote ? "quote" : "quote miss", row.answer.quote))
      if (!row.check.quote) {
        card.append(node("p", "", row.verbatim
          ? t("Verbatim, but missing part of the required span.", "引用出自原文，但没有覆盖全部必需片段。")
          : t("No exact match in the source.", "这段引用无法在原文中逐字匹配。")))
      }
      return card
    }))
    $("reason").textContent = t("Reference judgment · ", "参考判断 · ") + label(p.en.label) + "　" + p[zh ? "zh" : "en"].reason
    $("reading").hidden = !readings[p.name]
    $("reading").textContent = readings[p.name]?.[Number(zh)] || ""
    document.querySelectorAll(".track").forEach((el, i) => el.setAttribute("aria-pressed", i === selected))
  }

  function draw() {
    const m = metrics[axis]
    document.querySelectorAll("[data-axis]").forEach(button => {
      button.textContent = metricName(button.dataset.axis)
      button.setAttribute("aria-pressed", button.dataset.axis === axis)
    })
    $("tracks").replaceChildren(...pairs.map((pair, i) => {
      const el = node("button", "track")
      el.style.setProperty("--i", i)
      el.setAttribute("aria-pressed", selected === i)
      const en = pair.en.check[axis], cn = pair.zh.check[axis]
      el.title = number(i) + " · " + caseName(pair)
      el.ariaLabel = el.title + " · EN " + status(en) + " · 中文 " + status(cn)
      el.append(node("span", "", number(i)), dot(en), dot(cn))
      el.onclick = () => {
        selected = i
        inspect()
        $("case-title").focus({ preventScroll: true })
        document.querySelector(".inspect").scrollIntoView({ block: "start", behavior:
          matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
      }
      return el
    }))
    $("en-count").textContent = m.en + "/9"
    $("zh-count").textContent = m.zh + "/9"
    $("comparison").textContent = t(
      "Both languages passed " + m.both + " of 9 pairs. English alone passed " + m.onlyEn + ", Chinese alone passed " + m.onlyZh + ", and neither passed " + m.neither + ".",
      "9 组中，双语都通过 " + m.both + " 组，仅英文通过 " + m.onlyEn + " 组，仅中文通过 " + m.onlyZh + " 组，双语都未通过 " + m.neither + " 组。")
  }

  function translate() {
    document.documentElement.lang = zh ? "zh" : "en"
    document.title = t("Tracecheck · Grok in English and Chinese", "Tracecheck · Grok 中英文评测")
    $("language").textContent = t("中文", "English")
    $("language").lang = zh ? "en" : "zh"
    $("edition").textContent = run.model + "   /   " + run.finished.slice(0, 10) + " UTC"
    $("title").replaceChildren(t("Nine stories,", "九个故事，"), node("br"), node("i", "", t("two languages.", "两种语言。")))
    $("lede").textContent = t(
      "We asked Grok to judge a draft and quote its source. It passed both checks on " + metrics.pass.en + " of 9 English cases and " + metrics.pass.zh + " of 9 Chinese cases.",
      "我们请 Grok 对照原文判断草稿，再引用证据。判断和引用都通过的，英文有 " + metrics.pass.en + " 题，中文有 " + metrics.pass.zh + " 题，满分各 9 题。")
    $("compare").textContent = t("Compare each pair", "逐题对照")
    $("metrics").ariaLabel = t("Scoring metric", "计分维度")
    $("legend").replaceChildren(dot(true), status(true), dot(false), status(false))
    $("hint").textContent = t("Choose a column to read the evidence ↓", "点选一列，查看两种语言的证据 ↓")
    $("summary-name").textContent = t("Across 18 answers", "全部 18 个回答")
    $("summary-title").textContent = t("Agreement and accuracy", "答案一致，就答对了吗？")
    $("explain").textContent = t(
      "Grok chose the same label in " + agreement + " of 9 pairs. In the chart review, both answers missed the reference. All 18 quotations came from the sources. The two that missed our required span both described the child in the canoe.",
      "Grok 在 " + agreement + " 组中给出了相同的中英文判断。图表复核那组，两种语言都与参考答案不符。18 段引用全部摘自原文，未覆盖必需片段的两段都在说独木舟里的孩子。")
    $("bars").replaceChildren(...axes.slice().reverse().flatMap(key => languages.map(lang => {
      const n = metrics[key][lang]
      const title = node("div", "barlabel")
      title.append(metricName(key) + " · " + (lang === "en" ? "EN" : "中文"), node("b", "", n + "/9"))
      const bar = node("div", "bar")
      bar.setAttribute("aria-hidden", "true")
      for (const pair of pairs) bar.append(node("span", pair[lang].check[key] ? "ok" : ""))
      const group = node("div")
      group.append(title, bar)
      return group
    })))
    $("analysis-title").textContent = t("Three pairs worth reading", "三组值得细看的回答")
    $("shortcuts").replaceChildren(...[4, 3, 2].map(i => {
      const button = node("button", "", number(i) + " · " + caseName(pairs[i]))
      button.onclick = () => $("tracks").children[i].click()
      return button
    }))
    $("method-title").textContent = t("How we scored the run", "评测方法与局限")
    $("method-copy").replaceChildren(...[
      t("One run with " + run.model + " in Grok CLI " + run.cli + ". Each fictional case ran in a fresh session with the same English instructions. We sent only an ID, source and claim. The model received no answer key. Web search and cross-session memory were disabled.",
        "使用 Grok CLI " + run.cli + "，对 " + run.model + " 进行一轮评测。每条虚构样例独立开一个会话，使用相同的英文指令，只提供编号、原文和草稿，不给参考答案。关闭了网页搜索和跨会话记忆。"),
      t("Judgment passes when the model matches the reference label. A quote must be copied verbatim and include the entire highlighted span. A different sentence can be useful and still miss that check. The combined score requires both.",
        "判断须与参考标签一致。引用须逐字摘自原文，完整覆盖高亮片段。选了另一句有用的证据也可能失分。综合分要求两项同时通过。"),
      t("The nine pairs are hand-written adaptations. The versions sometimes differ in wording, names and implied context. With only one response per version, a one-case difference moves a language score by 11.1 percentage points. These results describe this run only.",
        "九组中英文样例是人工编写的对应版本，措辞、姓名和隐含语境有差异。每个版本只回答一次，一道题就会影响单种语言约 11.1 个百分点。结果只描述这一轮，不能据此推断模型的一般语言能力。")
    ].map(text => node("p", "", text)))
    $("data").textContent = t("Download answers and prompt ↓", "下载回答和提示词 ↓")
    $("code").textContent = t("Inspect the scoring code ↗", "查看评分代码 ↗")
    $("game").textContent = t("Try the stories yourself →", "自己试试这九个故事 →")
    $("game").href = zh ? "../#zh" : "../"
    draw()
    inspect()
  }

  $("case-title").tabIndex = -1
  $("language").onclick = () => {
    zh = !zh
    history.replaceState(null, "", zh ? "#zh" : "#en")
    translate()
  }
  for (const button of document.querySelectorAll("[data-axis]")) {
    button.onclick = () => { axis = button.dataset.axis; draw() }
  }
  $("previous").onclick = () => { selected = (selected + pairs.length - 1) % pairs.length; inspect() }
  $("next").onclick = () => { selected = (selected + 1) % pairs.length; inspect() }
  translate()
  $("loading").hidden = true
  document.querySelector("main").hidden = false
}

try {
  const res = await fetch("run.json")
  if (!res.ok) throw new Error("Missing run")
  render(await res.json())
} catch {
  $("loading").textContent = t("The evaluation could not be loaded. Reload to try again.", "无法加载评测结果，请刷新重试。")
}
