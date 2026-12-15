# Quiz artifact spec

Interactive practice quiz published as a claude.ai Artifact. Engine: `assets/quiz-template.html` (reference builds: Taller de Construcción de Software M3–M4, mixed types; M1–M2, 120 questions in exam style).

## Reuse the engine

Copy the template and replace only the data and branding:
- `<title>` and `.brand` text (subject + modules).
- `STORE_KEY`: unique per subject, e.g. `"<materia-slug>-quiz-v1"` (localStorage; per browser, does not sync between devices).
- `TOPICS`: one key per reading, `{ n: "M3·L1", name: "<reading title>" }`.
- `Q`, `CHEATS`, `TRAPS`.

Do not touch the engine (progress bar, modes Todas / Sin responder / Solo erradas / Casos, retry wrong, hint, results, keyboard shortcuts) unless the user asks.

## Question shape

Exam style: match the real Siglo 21 closed-choice parcial (reference: a Daypo "primer parcial" test of 54 questions: 78% single choice with 5 options, 15% multi-select, 7% V/F; no completion, ordering, or matching).

`{ id, t, type, q, hint, why, scn? }` plus per type:

| type | fields | notes |
|---|---|---|
| `mc` | `opts` (exactly 5), `a:0` | single correct answer; correct option first, the engine shuffles; labeled UNA CORRECTA |
| `multi` | `opts` (exactly 5), `a:[0,1,…]` | 2–4 correct options listed first; stem ends with `(N correctas)` where N = `a.length`; labeled VARIAS CORRECTAS; scored right only when exactly the correct set is marked |
| `tf` | `a` (0 = Verdadero, 1 = Falso) | declarative statement; a false one takes a real fact and swaps ONE term |

Legacy types (`fill`, `fix`, `order`, `match`, `out`) still work in the engine but are not used unless the user asks for them.

Per reading: 15 questions = 11 `mc` + 2 `multi` + 2 `tf`.

Example:
```js
{ id:"m2l3-anot-id", t:"m2l3", type:"mc",
  q:"¿Qué anotación marca el campo que funciona como clave primaria de una entidad?",
  opts:["@Id","@Column","@GeneratedValue","@Table","@Entity"], a:0,
  hint:"Pensá en la identidad de la fila.",
  why:"<code>@Id</code> marca la clave primaria. <code>@GeneratedValue</code> solo indica cómo se genera su valor." },
{ id:"m2l1-pojo-multi", t:"m2l1", type:"multi",
  q:"Indique las características de un POJO según la lectura: (3 correctas)",
  opts:["…","…","…","…","…"], a:[0,1,2], hint:"…", why:"…" },
```
Text fields may use `<code>` and `<b>`; write a literal `<` as `&lt;`. The last item before `];` needs a trailing comma when appending.

## Content rules

- Stems: direct questions ("¿Qué es…?", "¿Cómo se denomina…?", "¿Qué método…?"), imperatives ("Indique…", "Identifique…", "Seleccione…", always for `multi`), or short context + question ("Si un desarrollador necesita…, ¿qué…?", "En una aplicación Spring Boot, ¿…?"). Neutral exam register (usted) in stems and options.
- Options: mostly 1–4 words (terms, annotations, methods, file types, tags, layer names); full short sentences only for `multi` and definition items. Distractors are same-family neighbours (JAR/WAR/EAR, DDL/DML/DCL, doGet/doPost/init), at most one off-category option. Never "Todas/Ninguna de las anteriores". Exactly one defensible answer for `mc`, exactly N for `multi`.
- At most 1–2 short code snippets per reading, inside the stem as `<code>`.
- Test concepts, never details of the readings' worked examples (example app names, its folders, its output, what its code lacks). The user confirmed examples are not examined.
- Add 2–3 scenario questions per reading with `scn: true` (CASO badge, Casos filter): one or two sentences about an unnamed store, municipality, startup, team, or a person with a first name, then the question. Never use the readings' own case names.
- Every fact comes from the summary or `fuentes-markdown/`; grep counts, authors, and years.
- `hint` nudges without giving the answer; `why` explains the right answer and why the most tempting distractor is wrong. Both in Rioplatense Spanish (voseo).
- `CHEATS[topic]`: `{ mnemo, items: [...], table?: [[header…], [row…]] }` with one mnemonic per reading.
- `TRAPS`: contradictions inside the material (from the letra chica); they may appear in the exam.

## Validate and publish

1. `node assets/validate-quiz.js <quiz.html>` must print `SYNTAX_OK` and `BANK_OK` (it enforces 5 options on `mc`/`multi`, the `(N correctas)` count, no duplicate options, and no "todas/ninguna de las anteriores"). The template's sample bank is the old mixed style and fails these checks until `Q` is replaced.
2. Save the HTML in the subject folder as `Quiz - <Materia> - <Módulos>.html` (the scratchpad is wiped between sessions), then publish it with the Artifact tool (icon `quiz`).
3. To update later, read the artifact URL first and republish to the same URL.
