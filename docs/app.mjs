import { stories, cases, labels } from "./cases.mjs"

const $ = id => document.getElementById(id)
const themes = [["#a53d17", "#ffdfa9"], ["#266137", "#cbe8ad"], ["#414d92", "#d9dcff"]]
const copy = {
  en: {
    title: "Did the draft <i>stay true?</i>", language: "中文", unit: "Story",
    question: "How does the draft compare with the source?",
    options: ["Supported", "Uncertain", "Contradicted"],
    yes: "You got it", no: "Take a closer look", next: "Next story →", end: "See results →",
    note: "Fictional examples · Reviewed on your device · No API calls",
    learn: "Grok 4.7 report →", run: "Evaluate Grok ↗", again: "Play again",
    score: n => n + " of 9 matched the guide.",
    recap: "A date, a place on a team, an approval. Small edits can change what someone remembers or decides. Try the other language to see what survives translation."
  },
  zh: {
    title: "这份草稿<i>忠于原意吗？</i>", language: "English", unit: "故事",
    question: "对照原文，你怎样判断草稿里的说法？",
    options: ["有据可依", "无法确定", "与原文矛盾"],
    yes: "判断正确", no: "再看一眼原文", next: "下一个 →", end: "查看结果 →",
    note: "虚构示例 · 仅在你的设备上运行 · 不调用 API",
    learn: "Grok 4.7 评测报告 →", run: "用 Grok 评测 ↗", again: "再试一次",
    score: n => "9 个故事中，你答对了 " + n + " 个。",
    recap: "一个年份、一个名额、一次审批。改动几个字，就可能改变一个人记住的事、做出的决定。换一种语言，看看哪些细节还在。"
  }
}

let lang = location.hash === "#zh" ? "zh" : "en"
let index = 0
const guesses = []

function show() {
  const ui = copy[lang]
  const list = cases.filter(row => row.lang === lang)
  const row = list[index]
  document.documentElement.lang = lang
  $("title").innerHTML = ui.title
  $("language").textContent = ui.language
  $("learn").href = lang === "zh" ? "./report/#zh" : "./report/"
  $("language").lang = lang === "en" ? "zh" : "en"
  for (const id of ["note", "learn", "question", "again", "run"]) $(id).textContent = ui[id]
  $("count").textContent = ui.unit + " 0" + Math.min(index + 1, list.length) + " / 09"
  $("steps").replaceChildren(...list.map((_, i) => {
    const step = document.createElement("b")
    step.className = i < index ? "done" : i === index ? "current" : ""
    return step
  }))
  $("scene").hidden = !row
  $("finish").hidden = Boolean(row)
  if (!row) {
    $("score").textContent = ui.score(list.filter((item, i) => guesses[i] === item.label).length)
    $("recap").textContent = ui.recap
    return
  }
  const story = stories[row.story]
  const [chapter, sourceType, claimType] = story[lang]
  const [accent, tint] = themes[row.story]
  document.body.style.setProperty("--accent", accent)
  document.body.style.setProperty("--tint", tint)
  $("poster").style.setProperty("--place", row.story * 50 + "%")
  $("product").textContent = story.name
  $("chapter").textContent = chapter
  $("sourceType").textContent = sourceType
  $("claimType").textContent = claimType
  $("source").textContent = row.source
  $("claim").textContent = row.claim
  const guess = guesses[index]
  $("feedback").hidden = !guess
  $("choice").hidden = Boolean(guess)
  if (guess) {
    const [before, after] = row.source.split(row.evidence)
    const mark = document.createElement("mark")
    mark.textContent = row.evidence
    $("source").replaceChildren(before, mark, after)
    $("verdict").textContent = (guess === row.label ? ui.yes : ui.no) + " · " + ui.options[labels.indexOf(row.label)]
    $("reason").textContent = row.reason
    $("next").textContent = index === list.length - 1 ? ui.end : ui.next
  } else {
    $("buttons").replaceChildren(...labels.map((label, i) => {
      const button = document.createElement("button")
      button.textContent = ui.options[i]
      button.onclick = () => {
        guesses[index] = label
        show()
        $("next").focus({ preventScroll: true })
      }
      return button
    }))
  }
}

function advance() {
  $("scene").classList.remove("enter")
  show()
  void $("scene").offsetWidth
  $("scene").classList.add("enter")
  const target = $("finish").hidden ? $("buttons").firstChild : $("again")
  target.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

$("next").onclick = () => { index++; advance() }
$("again").onclick = () => { index = 0; guesses.length = 0; advance() }
$("language").onclick = () => {
  lang = lang === "en" ? "zh" : "en"
  history.replaceState(null, "", lang === "zh" ? "#zh" : "#en")
  show()
}
show()
$("scene").classList.add("enter")
