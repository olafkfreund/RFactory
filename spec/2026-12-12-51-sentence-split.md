---
status: approved
issue: 51
intent: intent/2026-12-12-51-sentence-split.md
---

# Spec: Count quoted sentences in spoken answers

## Design

In `web/call.js`, extend the lookbehind in `firstSentences()` to accept zero or more closing characters after a period, question mark or exclamation mark. Accept straight single and double quotes, right curly quotes (’ and ”), and closing brackets (`)`, `]`, `}`). Split only on the following whitespace so nested closers stay with the sentence. Keep the existing limits of three sentences in `spoken()` and two per provider when comparing answers.

## Alternatives rejected

A tokenizer adds sentence-boundary rules beyond the reported case. A second splitter inside `spoken()` would duplicate the counting logic.

## Risks

A closing bracket mid-sentence could cause early truncation if the pattern allowed a closer alone to end a sentence. Require terminal punctuation before the closers.

## Verification

- O1: Extend the existing lookup speech-cap test in `web/test/call.test.js` with four-sentence inputs and exact expected speech. Cover the reported ASCII quote, closing brackets, nested closers, and a mid-sentence bracket. Retain its full page-text assertion and existing plain punctuation and markdown cases.
