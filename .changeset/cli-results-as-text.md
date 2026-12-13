---
"@ai-hero/cookout": patch
---

In a terminal, `whoami`, `channel`, `message`, `thread`, the inbox verbs and `runner redeliver` print their results as text: lists as tables, one thing as `Label: value` lines, a thread's messages in order, and a change as one line with its ID. Piped, redirected, run by an agent or with `--json`, they print the same JSON as before.
