# An open letter to the OpenAI Voyager team

Dear Voyager team,

When an agent abandons an approach, what useful evidence disappears with it? A rejected answer might contain the counterexample that another agent needs to write a test a week later. I am interested in how to preserve that evidence with enough context to verify it.

I am an independent researcher working on [Evrika Lab](README.md). My first prototype asks a deliberately small question. Can a later search recover the right source if an earlier task kept a note about an unexpected finding?

In a constructed set of 20 answerable queries, outcome-only retrieval found 9 designated sources. Keeping the observations raised that count to 17. Separate indexing and ordinary text concatenation tied, and separate scoring produced one more wrong answer. The [full results](results/P01.csv) include four additional questions with no valid source. These examples were created alongside the questions and only test retrieval.

My next question is whether a source-linked observation can help an agent solve a new, independently graded task at a fixed token and time budget. I would compare ordinary task logs with structured side observations and measure both gains and errors caused by misleading notes. The [study plan](RESEARCH.md) describes the controls.

Do you consider independent researchers without an institutional affiliation for Voyager? If so, what evidence of reproducible work would you find most useful when evaluating this proposal?

Thank you for considering the question.

[@maxexample51-prog](https://github.com/maxexample51-prog)
