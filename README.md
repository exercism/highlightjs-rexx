# highlightjs-rexx &middot; [![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/exercism/highlightjs-rexx/blob/main/LICENSE) [![npm version](https://img.shields.io/npm/v/@exercism/highlightjs-rexx.svg?style=flat)](https://www.npmjs.com/package/@exercism/highlightjs-rexx)

This repository contains a highlightjs plugin for the [Rexx language](https://regina-rexx.sourceforge.io/).
It registers the language as `rexx`, with the alias `regina`.

The grammar follows the Rexx standard (ANSI X3.274) and the manual for Regina Rexx 3.9.7, which is the source of the list of built-in functions.
Rexx has no reserved words, so a word such as `to`, `with` or `value` is highlighted as a keyword in the instructions that use it, and as a plain name everywhere else.
The grammar uses no regex lookbehind, so it works in every browser that highlight.js supports.

## Installation

To install the package, run:

```shell
npm install @exercism/highlightjs-rexx
```

Then register the language:

```javascript
import hljs from "highlight.js";
import hljsDefineRexx from "@exercism/highlightjs-rexx";

hljs.registerLanguage("rexx", hljsDefineRexx);
```

## Tests

To run the tests, run:

```shell
bun test
```

The tests in `test/markup/` compare the HTML for each `.txt` file with its `.expected` file.
Some of them are example solutions from the [Rexx track](https://github.com/exercism/rexx).

To render every example solution in a checkout of the Rexx track, run:

```shell
bin/render-examples ../rexx
```

It prints each token as `«scope|text»`, so mis-highlighting is easy to spot.

## Publishing

To publish a new version, change the version in `package.json` in a PR, merge the PR, and then push a matching `v*` tag (for example `v1.0.1`).
The `Publish` workflow then tests the package and publishes it to npm.

## Local development

First, install the dependencies:

```shell
bun install
```

Then run:

```shell
bun dev
```

This will start a [Vite dev server](https://vite.dev/) that contains some Rexx code and some highlighted text.
