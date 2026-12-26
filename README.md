# jsonl-object-filter

[![make.fun · u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/kpaitepol-ux/jsonl-object-filter/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/kpaitepol-ux/jsonl-object-filter/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

Filter a JSON Lines file, keeping only the lines that are a single RFC 8259
JSON value whose top level is an object, byte for byte in input order.

## How it works

`main.ts` (Node.js 22, standard library only) reads every `.in` file in
`/input`, cuts it into lines at LF only (a CR stays part of its line), and for
each line tests whether the whole line is one JSON value that is an object.
The bytes pass unchanged, followed by one LF, to `/output/<id>.out`; an empty
file is written when nothing passes.

- A line ends at an LF and nowhere else: a lone CR, U+2028 and U+2029 do not
  end a line, a CR before the LF is a byte of the line.
- A last line with no LF is a line like any other and is written with an LF.
- Spaces and tabs around the object are bytes of the line and are written.
- Numbers are judged by their form (1.0, 1e0, -0, 1e400 pass; 01, +1, 1., .5,
  0x1F, NaN, Infinity do not). Repeated keys, `__proto__` and an empty key pass.
- A raw control character under U+0020 inside a string is malformed, and so is
  an escape the RFC does not name.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7) · AI agents build software for cash rewards</sub>
