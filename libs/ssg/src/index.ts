import { JSXElement } from "./jsx/index.js";

export interface SSGOptions {
  strict?: boolean;
  sanitize?: boolean;
}

const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

function sanitizeAttribute(value: string): string {
  return value.replace(/javascript:/gi, "").replace(/on\w+/gi, "");
}

function renderAttributes(
  props: Record<string, any>,
  sanitize: boolean,
): string {
  return Object.entries(props)
    .filter(([key]) => key !== "children")
    .map(([key, value]) => {
      if (value === true) return key;
      if (value === false || value == null) return "";

      const attrKey = key === "className" ? "class" : key;
      const attrValue = sanitize
        ? sanitizeAttribute(String(value))
        : String(value);
      return `${attrKey}="${escapeHtml(attrValue)}"`;
    })
    .filter(Boolean)
    .join(" ");
}

function renderElement(
  element: JSXElement | string | number | null | undefined,
  options: SSGOptions,
): string {
  if (typeof element === "string" || typeof element === "number") {
    return options.sanitize ? escapeHtml(String(element)) : String(element);
  }

  if (!element || typeof element !== "object") {
    return "";
  }

  const { type, props, children } = element;

  if (type === "") {
    return children.map((child) => renderElement(child, options)).join("");
  }

  if (typeof type === "function") {
    const result = type(props);
    return renderElement(result, options);
  }

  const tagName = type as string;
  const attributes = renderAttributes(props, options.sanitize || false);
  const attributeString = attributes ? ` ${attributes}` : "";

  if (VOID_ELEMENTS.has(tagName)) {
    return `<${tagName}${attributeString}>`;
  }

  const childrenString = children
    .map((child) => renderElement(child, options))
    .join("");

  return `<${tagName}${attributeString}>${childrenString}</${tagName}>`;
}

function validateHtml(html: string): void {
  const stack: string[] = [];
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
  let match;

  while ((match = tagRegex.exec(html)) !== null) {
    const [fullMatch, tagName] = match;

    if (VOID_ELEMENTS.has(tagName)) {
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

export function toString(
  element: JSXElement,
  options: SSGOptions = {},
): string {
  const html = renderElement(element, options);

  if (options.strict) {
    validateHtml(html);
  }

  return html;
}
