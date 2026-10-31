import { createRequire } from "node:module";
import puppeteer from "puppeteer";

const browser = await puppeteer.launch();
const page = await browser.newPage();
await page.goto(new URL("index.html", import.meta.url).href);
await page.addScriptTag({ path: createRequire(import.meta.url).resolve("axe-core/axe.min.js") });

const output = await page.evaluate(async () => {
  const results = await axe.run(document, {
    runOnly: { type: "rule", values: ["label-content-name-mismatch"] },
  });
  const ids = (rules) => rules.flatMap((rule) => rule.nodes.map((node) => node.target.join(" ")));
  const violations = results.violations.flatMap((rule) =>
    rule.nodes.map((node) => `${rule.id} (${node.impact}): ${rule.help}\n  ${node.html}`),
  );
  return [
    `axe-core ${axe.version}, ${navigator.userAgent.match(/HeadlessChrome\/\S+/)[0]}`,
    `passes:     ${JSON.stringify(ids(results.passes))}`,
    `violations: ${JSON.stringify(ids(results.violations))}`,
    ...violations,
  ].join("\n");
});
console.log(output);
await browser.close();

const codePoints = (text) => [...text].map((char) => "U+" + char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")).join(" ");
const lower = "İndir".toLowerCase();
console.log(`\n"İndir".toLowerCase()                       = ${JSON.stringify(lower)} (${codePoints(lower)})`);
console.log(`after NFKD and replacing non-letters/numbers = ${JSON.stringify(lower.normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, " "))}`);
console.log(`"İndir".toLocaleLowerCase("tr")             = ${JSON.stringify("İndir".toLocaleLowerCase("tr"))}`);
