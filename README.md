# highlightjs-rexx &middot; [![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/exercism/highlightjs-rexx/blob/main/LICENSE) [![npm version](https://img.shields.io/npm/v/@exercism/highlightjs-rexx.svg?style=flat)](https://www.npmjs.com/package/@exercism/highlightjs-rexx)

This package adds Rexx support to [highlight.js](https://highlightjs.org/).
It is written for [Exercism's Rexx track](https://github.com/exercism/rexx), and follows [Regina Rexx](https://regina-rexx.sourceforge.io/), the interpreter used by the track.

The list of built-in functions comes from the Regina 3.9.7 manual.
Rexx has no reserved words.
The grammar highlights a word such as `to`, `with` or `value` as a keyword inside an instruction that includes it, and as a plain name everywhere else.
The package also registers the alias `regina`.
The grammar uses no regex lookbehind, so it works in every browser that highlight.js supports.

## Installation

To install the package, run:

```shell
npm install @exercism/highlightjs-rexx
```

Then register the language and highlight some code:

```javascript
import hljs from "highlight.js";
import hljsDefineRexx from "@exercism/highlightjs-rexx";

hljs.registerLanguage("rexx", hljsDefineRexx);

const html = hljs.highlight("say 'Hello, World!'", { language: "rexx" }).value;
```

## Tests

To run the tests, run:

```shell
bun test
```

The tests in `test/markup/` compare the HTML for each `.txt` file with its `.expected` file.
Some of the `.txt` files are example solutions from the [Rexx track](https://github.com/exercism/rexx).

To render every example solution in a checkout of the Rexx track, run:

```shell
bin/render-examples ../rexx
```

The script prints each token as `«scope|text»`, so you can spot wrong highlighting.

## Publishing

To publish a new version, set `version` in `package.json`, and merge it in a PR.
Once the PR is merged, push a tag made of `v` followed by that version, for example `v1.0.1`.
The tag starts the Publish workflow, which builds and tests the package and publishes it to npm.
If the tag differs from `version`, the workflow stops before it publishes.

## Local development

First, install the dependencies:

```shell
bun install
```

Then run:

```shell
bun dev
```

This starts a [Vite dev server](https://vite.dev/), which shows some Rexx code with highlighting.
