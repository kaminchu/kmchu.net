import type { ReactElement, ReactNode } from "react";
import { renderToString } from "react-dom/server";

export interface SSGOptions {
  strict?: boolean;
}

function validateHtml(html: string): void {
  const stack: string[] = [];
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
  const voidElements = new Set([
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr"
  ]);
  let match;

  while ((match = tagRegex.exec(html)) !== null) {
    const [fullMatch, tagName] = match;

    if (voidElements.has(tagName)) {
      continue;
    }

    if (fullMatch.startsWith("</")) {
      const lastTag = stack.pop();
      if (lastTag !== tagName) {
        throw new Error(
          `Invalid HTML: Mismatched closing tag </${tagName}>, expected </${lastTag}>`,
        );
      }
    } else {
      stack.push(tagName);
    }
  }

  if (stack.length > 0) {
    throw new Error(`Invalid HTML: Unclosed tags: ${stack.join(", ")}`);
  }
}

export function render(
  element: ReactNode,
  options: SSGOptions = {},
): string {
  const html = renderToString(element as ReactElement);

  if (options.strict) {
    validateHtml(html);
  }

  return html;
}
