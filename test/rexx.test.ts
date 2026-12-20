import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import Path from "path";
import hljs from "highlight.js";
import hljsDefineRexx from "../src/rexx";

hljs.registerLanguage("rexx", hljsDefineRexx);

const unescape = (html: string) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

test("detect", async () => {
  const code = await Bun.file(
    Path.join(__dirname, "detect", "default.txt")
  ).text();
  const actual = hljs.highlightAuto(code).language;
  expect(actual).toBe("rexx");
});

test("no lookbehind", async () => {
  const source = await Bun.file(
    Path.join(__dirname, "..", "src", "rexx.ts")
  ).text();
  expect(source).not.toMatch(/\(\?<[=!]/);
});

test("Windows line endings", () => {
  const code = "x = max(1, ,\r\n  2)\r\nsay x\r\nsay 'open\r\nsay y";
  const highlight = (code: string) =>
    hljs.highlight(code, { language: "rexx" }).value;
  expect(highlight(code).replace(/\r/g, "")).toBe(
    highlight(code.replace(/\r/g, ""))
  );
});

describe("markup", async () => {
  const markupFilePaths = new Glob("test/markup/*.txt").scan(".");
  const toExpectedPath = (path: Path.ParsedPath) =>
    Path.format({ ...path, base: "", ext: ".expected" });

  for await (const filePath of markupFilePaths) {
    const path = Path.parse(filePath);

    test(path.name, async () => {
      const code = await Bun.file(filePath).text();
      const actual = hljs.highlight(code, { language: "rexx" });
      expect(actual.illegal).toBe(false);
      expect(unescape(actual.value)).toBe(code);
      const expected = await Bun.file(toExpectedPath(path)).text();
      expect(actual.value.trim()).toBe(expected.trim());
    });
  }
});
