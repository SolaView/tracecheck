# Tracecheck

**Does the draft say more than its source?** A bilingual evaluation for checking claims and the words that support them.

[**Try nine stories in your browser →**](https://solaview.github.io/tracecheck/)　 ·　 [中文版](https://solaview.github.io/tracecheck/#zh)　 ·　 [Run with Grok](#run-with-grok)

[![Three settings from SolaView. An oral history, a game after work and a team reviewing a draft.](docs/stories.jpg)](https://solaview.github.io/tracecheck/)

A mother remembers two possible summers. A player is first on the waitlist. A reviewer approves the text but still needs to check the charts. Can a model tell which details belong in the next draft?

<a href="https://solaview.github.io/tracecheck/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/trace-still.svg">
    <img alt="The source gives two possible years. A draft picks one. The evidence leaves that date uncertain." src="docs/trace.svg" width="100%">
  </picture>
</a>

## Grok 4.7 in English and Chinese

<a href="https://solaview.github.io/tracecheck/report/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/report/overview-still.svg">
    <img alt="Grok 4.7 passed both checks on six English and seven Chinese cases out of nine per language." src="docs/report/overview.svg" width="100%">
  </picture>
</a>

In a single run on 24 December 2026 UTC, Grok passed **13 of 18** cases. It chose the same label in eight of nine pairs. The one split was a court booking. Does “Court two is for doubles” mean a permanent rule or tonight’s plan?

| Check | English | Chinese | Total |
| --- | ---: | ---: | ---: |
| Reference judgment | 7/9 | 8/9 | 15/18 |
| Verbatim quote with the required span | 8/9 | 8/9 | 16/18 |
| Both | 6/9 | 7/9 | 13/18 |

Both quote misses were genuine excerpts. In both languages, Grok cited the cousin in the canoe while our reference marked the person taking the photo. One required passage can exclude useful evidence. These nine pairs describe this run and cannot establish a general language advantage.

[**Explore the report →**](https://solaview.github.io/tracecheck/report/) · [中文报告](https://solaview.github.io/tracecheck/report/#zh) · [View the answers](https://github.com/SolaView/tracecheck/blob/main/docs/report/run.json)

### Recheck the published scores

The run used Grok CLI 1.0.116, model `grok-4.7`, one fresh single-turn session per case and the [original cases and scoring rules](https://github.com/SolaView/tracecheck/tree/4d198dbd08e0c89bb1bc5888bf4fcef613a1f801). The same English instructions and JSON schema applied in both languages. Cross-session memory, subagents and web search were disabled. [Run data](docs/report/run.json) includes the instructions, schema, labels and exact returned quotes. Each model input was the corresponding JSON object from `node cli.mjs --list`.

To reproduce the **scoring** offline from the repository root, run these commands. No model calls are made.

```sh
node -e 'console.log(JSON.stringify(require("./docs/report/run.json").answers))' > answers.json
node cli.mjs --score answers.json
node --test
```

## What you can test

Each [fictional scenario](docs/cases.mjs) has an English and a Chinese version, a claim, a reference judgment and a short evidence span. Nine pairs give 18 cases. Every setting has one example of each label per language.

| Setting | A distinction to check | Inspired by |
| --- | --- | --- |
| Family memoir | A possible date vs. a certain one | [Heritage](https://www.solaview.ca/products/heritage/) |
| Community sports | Being first in line vs. holding a spot | [SportHop](https://www.solaview.ca/products/sporthop/) |
| Team review | Approval of one part vs. permission to publish | [Hyperplane](https://www.solaview.ca/products/hyperplane/) |

The browser compares your choices with the reference labels. It highlights the evidence locally. No account, model calls or API keys are needed. This is an independent experiment by [SolaView](https://www.solaview.ca/). All stories are invented for the exercise.

## Run locally

Use Node.js 22 or later. There are no packages to install.

```sh
git clone https://github.com/SolaView/tracecheck.git
cd tracecheck
node --test
node cli.mjs --list
```

To view the site locally, serve the `docs` directory with any static server. For example, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open [localhost](http://127.0.0.1:8000/).

## Run with Grok

Set `XAI_API_KEY` in your local environment using the [Grok API quickstart](https://docs.x.ai/developers/quickstart). Keep it out of source control and the browser. These commands make **billable API requests**. Start with one case.

```sh
node cli.mjs --grok summer-en
# Optional full run, one request per case
node cli.mjs --grok all
```

The [adapter](evaluate.mjs) sends only the case ID, source and claim with fixed instructions and a [structured output schema](https://docs.x.ai/developers/model-capabilities/text/structured-outputs). The default model is `grok-4.7`. Set `XAI_MODEL` to select another compatible model. The run prints the model name, responses and per-case checks. This optional API runner uses the Responses API. The published report used the Grok CLI. Its recorded answers are fixed, and fresh runs may vary.

## Score any model offline

Use `node cli.mjs --list` to export prompts without the answer key. Ask your model for one of the following labels and a verbatim sentence from the source in its original language.

- **supported** · The source establishes the claim.
- **contradicted** · The source rules it out.
- **uncertain** · Neither conclusion follows.

Save a JSON array as `answers.json`. This example answers one case.

```json
[
  {"id":"summer-en","label":"uncertain","quote":"It was 1986 or 1987, I think."}
]
```

Run `node cli.mjs --score answers.json`. The example passes 1 of 18. Missing answers count as misses. Unknown or duplicate IDs stop the run. A full Grok run also returns an `answers` array in this format.

**Scoring.** A pass requires both a matching label and a verbatim substring of the source that contains the whole marked evidence span. The report lists label and quote counts separately. A quote can include surrounding text, even the full source. A valid paraphrase can fail the exact match. The score measures a narrow regression check, with no claim about general accuracy or the relative difficulty of the two languages.

## Contribute a case

Open an issue with an invented source, a single claim, your proposed label and the shortest passage that explains it. Include both languages if you can. Please leave out real recordings, names of real participants and internal project notes.

## License

The code, examples and documentation use the [MIT License](LICENSE). The SolaView name, product names, logo and artwork, including `docs/mark.svg`, `docs/stories.jpg` the `docs/trace*.svg` illustrations and the `docs/report/overview*.svg` graphics, are excluded from that grant.
