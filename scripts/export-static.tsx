import { readFileSync, writeFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "../app/page";

const outputPaths = [
  "/Users/lizhen/puzzle-boundary-dfs-explainer/index.html",
  "/Users/lizhen/puzzle-boundary-dfs-explainer/矩形拼图算法讲解.html",
];

const css = readFileSync(
  "/Users/lizhen/puzzle-boundary-dfs-explainer/app/globals.css",
  "utf8",
).replace('@import "tailwindcss";', "");

const content = renderToStaticMarkup(<Home />);

const interaction = String.raw`
(() => {
  let current = 0;
  const tabs = [...document.querySelectorAll(".interactive-rail button")];
  const previous = document.querySelector('.interactive-copy button[aria-label="上一步"]');
  const next = document.querySelector('.interactive-copy button[aria-label="下一步"]');
  const number = document.querySelector(".interactive-copy > span");
  const title = document.querySelector(".interactive-copy h3");
  const body = document.querySelector(".interactive-copy > p");
  const formula = document.querySelector(".interactive-copy > div");
  const counter = document.querySelector(".interactive-copy nav small");

  function show(index) {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      tab.classList.toggle("active", i === current);
      tab.classList.toggle("done", i < current);
      tab.setAttribute("aria-selected", String(i === current));
    });

    document.querySelectorAll(".stage-piece[data-min]").forEach((item) => {
      const enabled = current >= Number(item.getAttribute("data-min"));
      item.classList.toggle("shown", enabled);
      item.classList.toggle("muted", !enabled);
    });
    document.querySelectorAll(".stage-layer[data-min]").forEach((item) => {
      item.classList.toggle("visible", current >= Number(item.getAttribute("data-min")));
    });

    const tab = tabs[current];
    const stepNumber = tab.querySelector(":scope > span")?.textContent || "";
    const stepTitle = tab.querySelector("strong")?.textContent || "";
    const stepFormula = tab.dataset.formula || "";
    if (number) number.textContent = stepNumber;
    if (title) title.textContent = stepTitle;
    if (body) body.textContent = tab.dataset.body || "";
    if (formula) {
      formula.textContent = stepFormula;
      formula.style.display = stepFormula ? "block" : "none";
    }
    if (counter) counter.textContent = (current + 1) + " / " + tabs.length;
  }

  tabs.forEach((tab, index) => tab.addEventListener("click", () => show(index)));
  previous?.addEventListener("click", () => show(current - 1));
  next?.addEventListener("click", () => show(current + 1));
  show(0);
})();
`;

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="用精美 SVG 和交互步骤解释矩形拼图的完备外框 DFS。">
  <title>矩形拼图的完备外框 DFS</title>
  <style>${css}</style>
</head>
<body>
${content}
<script>${interaction}</script>
</body>
</html>`;

for (const outputPath of outputPaths) {
  writeFileSync(outputPath, html, "utf8");
  console.log(outputPath);
}
