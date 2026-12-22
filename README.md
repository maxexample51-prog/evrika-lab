# Evrika Lab

**Can an observation discarded during one task help solve another?**

[Open letter to the Voyager team](OPEN_LETTER.md) · [Research design](RESEARCH.md) · [Русская версия](README.ru.md) · [All 96 decisions](results/P01.csv)

Consider an AI assistant that rejects a draft because it fails a task. The draft also contains a counterexample to a rule in the instructions. How could a later user looking for a regression test find that counterexample and verify where it came from?

Evrika Lab is an independent, AI-assisted prototype for saving and retrieving such observations. Each card pairs an outcome with a side observation and its source. Version 0.1 runs offline on a small synthetic Russian-language collection.

## Try it in a minute

Download [index.html](index.html) using the download button on the file page. Open the saved file in a JavaScript-enabled browser. The app requires no server, accounts or API keys.

1. Keep the sample question about a counterexample in a rejected answer.
2. Select **Только итог** (outcome only). Then choose **Итог и наблюдение отдельно** (separate scoring). Card 10 now surfaces.
3. Open **Эксперимент** (experiment) to inspect the failures. Query 20 asks about reproducibility and returns an unrelated patent note.
4. **Картотека** (cards) lets you add observations and export a local backup. Keep private exports out of version control.

## What the pilot measured

16 constructed cards, 20 answerable queries and 4 deliberately unanswerable queries. Each cell below is a count. Only the first result is scored.

| Search condition | Correct source / 20 | Wrong source / 20 | Abstained / 20 | False matches / 4 unrelated |
|---|---:|---:|---:|---:|
| Title and outcome | 9 | 1 | 10 | 1 |
| Add observation to the same text | 17 | 0 | 3 | 1 |
| Score observation separately | 17 | 1 | 2 | 1 |
| Assign observations to the wrong cards | 8 | 10 | 2 | 1 |

**Why the tie matters.** Simply keeping the extra text matched separate scoring on correct answers and produced one fewer wrong answer. This example gives us no reason to prefer a more complex memory system yet.

The queries and cards were written together. Some answers appear only in the added text. This is a demonstration of lexical retrieval with character trigrams. No language model participated in retrieval, and no new discovery or downstream improvement has been established.

## Reproduce

Run from the repository root with Node.js 22 or 24. No package installation is necessary.

```sh
node build.js
node --test engine.test.js app.test.js
```

The build regenerates the standalone page and results from [the corpus](data.js) and [retrieval code](engine.js). The tests include simulated browser interactions. A separate [browser check](browser_check.py) requires Python, Playwright and its Chromium installation. The initial build environment lacked a working Chromium executable, so browser rendering remains unverified.

## What comes next

A second study would collect naturally occurring observations, freeze them before independent question writing and evaluate downstream task success under matched budgets. [Read the study plan](RESEARCH.md) or inspect the [original protocol in Russian](PROTOCOL.md).

Project by [@maxexample51-prog](https://github.com/maxexample51-prog). The human contributor proposed investigating the reuse of incidental knowledge and directed the project. AI assistance was used for implementation, example construction, tests and drafting. This project has no institutional affiliation or endorsement.
