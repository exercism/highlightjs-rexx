/*
Language: Rexx
Description: Rexx, a procedural scripting language, as implemented by the Regina interpreter
Category: scripting
Author: Exercism
Website: https://regina-rexx.sourceforge.io/
*/

import { type HLJSApi, type Language, type Mode } from "highlight.js";

// The "Regina Built-in Functions" section of the Regina 3.9.7 manual
const BUILT_INS = [
  "abbrev",
  "abs",
  "address",
  "arg",
  "b2c",
  "b2x",
  "beep",
  "bitand",
  "bitchg",
  "bitclr",
  "bitcomp",
  "bitor",
  "bitset",
  "bittst",
  "bitxor",
  "buftype",
  "c2b",
  "c2d",
  "c2x",
  "cd",
  "center",
  "centre",
  "changestr",
  "charin",
  "charout",
  "chars",
  "chdir",
  "close",
  "compare",
  "compress",
  "condition",
  "copies",
  "countstr",
  "crypt",
  "d2c",
  "d2x",
  "datatype",
  "date",
  "delstr",
  "delword",
  "desbuf",
  "digits",
  "directory",
  "dropbuf",
  "eof",
  "errortext",
  "exists",
  "export",
  "filespec",
  "find",
  "fork",
  "form",
  "format",
  "freespace",
  "fuzz",
  "getcaller",
  "getcallstack",
  "getenv",
  "getpid",
  "getspace",
  "gettid",
  "hash",
  "import",
  "index",
  "insert",
  "justify",
  "lastpos",
  "left",
  "length",
  "linein",
  "lineout",
  "lines",
  "lower",
  "makebuf",
  "max",
  "min",
  "open",
  "overlay",
  "poolid",
  "popen",
  "pos",
  "putenv",
  "qualify",
  "queued",
  "random",
  "randu",
  "readch",
  "readln",
  "reverse",
  "right",
  "rxfuncadd",
  "rxfuncdrop",
  "rxfuncerrmsg",
  "rxfuncquery",
  "rxqueue",
  "seek",
  "show",
  "sign",
  "sleep",
  "sourceline",
  "space",
  "state",
  "storage",
  "stream",
  "strip",
  "substr",
  "subword",
  "symbol",
  "time",
  "trace",
  "translate",
  "trim",
  "trunc",
  "uname",
  "unixerror",
  "upper",
  "userid",
  "value",
  "verify",
  "word",
  "wordindex",
  "wordlength",
  "wordpos",
  "words",
  "writech",
  "writeln",
  "x2b",
  "x2c",
  "x2d",
  "xrange",
];

// The interpreter sets these itself.
const SPECIAL_VARIABLES = [
  "rc",
  "result",
  "sigl",
  ".dirsep",
  ".endofline",
  ".file",
  ".line",
  ".mn",
  ".rc",
  ".result",
  ".rs",
  ".sigl",
];

const CONDITIONS = "(?:error|failure|halt|lostdigits|notready|novalue|syntax)";

// "x.1", "is_end!" and "3rd?" are all single symbols.
const SYMBOL_CHAR = "[\\w.!?#@$]";
const SYMBOL_END = `(?!${SYMBOL_CHAR})`;
const FUNCTION_NAME = `[a-z_!?#@$]${SYMBOL_CHAR}*`;
const BUILT_IN = `(?:${BUILT_INS.join("|")})`;

const BLANKS = /[ \t]+/;

// Matches "=" and the shortcuts such as "+=" and "||=". The lookahead leaves
// "==" to be read as a comparison.
const ASSIGN = "[ \\t]*(?:\\|\\||&&|\\/\\/|[-+*\\/%|&])?=(?!=)";

// Rexx has no reserved words, so "end = 5" assigns to a variable called "end".
const NOT_ASSIGNED = `(?!${ASSIGN})`;

const words = (...list: string[]) => `(?:${list.join("|")})${SYMBOL_END}`;

const instruction = (...list: string[]) => `${words(...list)}${NOT_ASSIGNED}`;

export default function (hljs: HLJSApi): Language {
  // Comments can be nested.
  const BLOCK_COMMENT: Mode = hljs.COMMENT(/\/\*/, /\*\//, {
    contains: ["self"],
  });

  const LINE_COMMENT: Mode = hljs.COMMENT(/--/, /$/);

  const COMMENTS = [BLOCK_COMMENT, LINE_COMMENT];

  // A comma at the end of a line joins the next line to the same clause, so
  // this consumes the line break that would otherwise end the clause.
  const CONTINUATION: Mode = {
    begin: /,(?=(?:[ \t]|\/\*(?:[^*]|\*(?!\/))*\*\/)*(?:--.*)?\r?\n)/,
    end: /\n/,
    contains: COMMENTS,
    relevance: 0,
  };

  // A trailing x or b marks a hexadecimal or binary string, such as "0A"x.
  const stringWith = (quote: string): Mode => ({
    scope: "string",
    begin: quote,
    end: `${quote}(?:[xb]${SYMBOL_END})?|$`,
    contains: [{ scope: "char.escape", match: quote + quote, relevance: 0 }],
    relevance: 0,
  });

  const NUMBER: Mode = {
    scope: "number",
    match: `(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[-+]?\\d+)?${SYMBOL_END}`,
    relevance: 0,
  };

  // A name is only a function call if the bracket touches it.
  const CALLS: Mode[] = [
    { scope: "built_in", match: `${BUILT_IN}(?=\\()`, relevance: 0 },
    {
      scope: "title.function.invoke",
      match: `${FUNCTION_NAME}(?=\\()`,
      relevance: 0,
    },
  ];

  const SYMBOL: Mode = {
    match: `${SYMBOL_CHAR}+`,
    keywords: {
      $pattern: /[\w.!?#@$]+/,
      "variable.language": SPECIAL_VARIABLES.map((name) => `${name}|0`),
    },
    relevance: 0,
  };

  const OPERATOR: Mode = {
    scope: "operator",
    match:
      /(?:\*\*|\/\/|\|\||&&|[-+*\/%|&])=?|[\\^~¬]?(?:==|<>|><|>>=?|<<=?|[<>]=?|=)|[\\^~¬]/,
    relevance: 0,
  };

  const EXPRESSION: Mode[] = [
    ...COMMENTS,
    CONTINUATION,
    stringWith("'"),
    stringWith('"'),
    NUMBER,
    ...CALLS,
    SYMBOL,
    OPERATOR,
  ];

  const keyword = (match: string): Mode => ({
    scope: "keyword",
    match,
    relevance: 0,
  });

  // A clause runs to a semicolon or the end of the line. Keywords such as
  // "to" and "with" only count inside the instruction they belong to, so each
  // instruction lists its own in subModes.
  const clause = (mode: Mode, subModes: Mode[] = []): Mode => ({
    end: /;|$/,
    contains: [...subModes, ...EXPRESSION],
    relevance: 0,
    ...mode,
  });

  const LABEL: Mode = {
    beginScope: { 1: "title.function" },
    variants: [
      {
        begin: [`${SYMBOL_CHAR}+`, /[ \t]*:/, /(?=[ \t]*procedure\b)/],
        relevance: 10,
      },
      { begin: [`${SYMBOL_CHAR}+`, /[ \t]*:/], relevance: 0 },
    ],
  };

  const ASSIGNMENT = clause({
    begin: `(?=${SYMBOL_CHAR}+${ASSIGN})`,
  });

  // The next clause can follow these on the same line.
  const STANDALONE = keyword(
    instruction("then", "else", "otherwise", "select", "nop")
  );

  const SAY = clause({
    beginScope: "keyword",
    begin: instruction("say"),
    relevance: 2,
  });

  const DO = clause({ beginScope: "keyword", begin: instruction("do") }, [
    keyword(
      `${words("to", "by", "for", "while", "until", "forever")}${NOT_ASSIGNED}`
    ),
  ]);

  const THEN = words("then");
  const IF = clause({
    beginScope: "keyword",
    begin: instruction("if", "when"),
    end: `;|$|(?=${THEN})`,
    contains: EXPRESSION.map((mode) =>
      mode === SYMBOL || CALLS.includes(mode)
        ? { ...mode, match: `(?!${THEN})${mode.match}` }
        : mode
    ),
  });

  const PARSE_OPTIONS = "parse(?:[ \\t]+(?:upper|lower|caseless))*[ \\t]+";

  const PARSE = clause({
    beginScope: "keyword",
    begin:
      PARSE_OPTIONS +
      words("arg", "linein", "pull", "source", "var", "version"),
    relevance: 5,
  });

  const PARSE_VALUE = clause(
    {
      beginScope: "keyword",
      begin: PARSE_OPTIONS + words("value"),
      relevance: 5,
    },
    [keyword(words("with"))]
  );

  const PROCEDURE = clause({
    beginScope: "keyword",
    begin: `procedure[ \\t]+${words("expose")}`,
    relevance: 5,
  });

  const NUMERIC = clause({
    beginScope: "keyword",
    begin:
      `numeric[ \\t]+(?:${words("digits", "fuzz")}|form` +
      `(?:[ \\t]+(?:engineering|scientific|value))?${SYMBOL_END})`,
    relevance: 5,
  });

  // The redirection at the end of an ADDRESS instruction, such as
  // "with input stem in. output stem out."
  const REDIRECTION: Mode = {
    beginScope: "keyword",
    begin: words("with"),
    endsWithParent: true,
    contains: [
      keyword(
        words(
          "input",
          "output",
          "error",
          "normal",
          "noeol",
          "append",
          "replace",
          "stream",
          "stem",
          "lifo",
          "fifo"
        )
      ),
      ...EXPRESSION,
    ],
    relevance: 0,
  };

  const ADDRESS = clause(
    {
      beginScope: "keyword",
      begin: `address(?:[ \\t]+value)?${SYMBOL_END}(?!\\()${NOT_ASSIGNED}`,
    },
    [REDIRECTION]
  );

  const CONDITION_TRAP = clause(
    {
      begin: [
        /(?:call|signal)/,
        BLANKS,
        /(?:on|off)/,
        BLANKS,
        `${CONDITIONS}${SYMBOL_END}`,
      ],
      beginScope: { 1: "keyword", 3: "keyword", 5: "literal" },
      relevance: 5,
    },
    [
      {
        begin: [/name/, BLANKS, `${SYMBOL_CHAR}+`],
        beginScope: { 1: "keyword", 3: "title.function.invoke" },
        relevance: 0,
      },
    ]
  );

  const SIGNAL_VALUE = clause({
    beginScope: "keyword",
    begin: `signal[ \\t]+${words("value")}`,
  });

  const CALL_BUILT_IN = clause({
    begin: [/call/, BLANKS, `${BUILT_IN}${SYMBOL_END}`],
    beginScope: { 1: "keyword", 3: "built_in" },
  });

  const CALL_LABEL = clause({
    begin: [/(?:call|signal)/, BLANKS, `${SYMBOL_CHAR}+`],
    beginScope: { 1: "keyword", 3: "title.function.invoke" },
  });

  const TRACE_VALUE = clause({
    beginScope: "keyword",
    begin: `trace[ \\t]+${words("value")}`,
  });

  // Only the first letter of a trace setting counts, so "r" and "results" are
  // the same. Each leading "?" toggles interactive tracing.
  const TRACE_SETTING = clause({
    begin: [
      /trace/,
      BLANKS,
      `(?:\\?+[acefilnor]?|[acefilnor])[a-z]*${SYMBOL_END}`,
    ],
    beginScope: { 1: "keyword", 3: "literal" },
  });

  // These are also built-in functions, so "arg(1)" is a call.
  const ALSO_FUNCTIONS = clause({
    beginScope: "keyword",
    begin: `${words("arg", "trace", "upper")}(?!\\()${NOT_ASSIGNED}`,
  });

  const OTHER_INSTRUCTION = clause({
    beginScope: "keyword",
    begin: instruction(
      "call",
      "drop",
      "end",
      "exit",
      "interpret",
      "iterate",
      "leave",
      "numeric",
      "options",
      "parse",
      "procedure",
      "pull",
      "push",
      "queue",
      "return",
      "signal"
    ),
  });

  const COMMAND = clause({ begin: /(?=[^\s;])/ });

  return {
    name: "Rexx",
    aliases: ["regina"],
    case_insensitive: true,
    contains: [
      hljs.SHEBANG({ binary: "(?:rexx|regina)", relevance: 10 }),
      hljs.SHEBANG(),
      ...COMMENTS,
      LABEL,
      ASSIGNMENT,
      STANDALONE,
      SAY,
      DO,
      IF,
      PARSE,
      PARSE_VALUE,
      PROCEDURE,
      NUMERIC,
      ADDRESS,
      CONDITION_TRAP,
      SIGNAL_VALUE,
      CALL_BUILT_IN,
      CALL_LABEL,
      TRACE_VALUE,
      TRACE_SETTING,
      ALSO_FUNCTIONS,
      OTHER_INSTRUCTION,
      COMMAND,
    ],
  };
}
