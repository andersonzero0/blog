import { visit } from "unist-util-visit";

function escapeAttr(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function remarkMermaid() {
  return function (tree) {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "mermaid" || !parent || typeof index !== "number") {
        return;
      }

      const source = node.value.trim();
      parent.children[index] = {
        type: "html",
        value: `<div class="mermaid-diagram" data-mermaid="${escapeAttr(source)}"><pre class="mermaid-fallback font-mono text-xs text-ink-muted whitespace-pre-wrap">${escapeHtml(source)}</pre></div>`,
      };
    });
  };
}
