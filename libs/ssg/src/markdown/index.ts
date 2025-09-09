import type { JSXElement } from "../jsx/index.js";

export interface ParseResult<T = Record<string, any>> {
  meta: T;
  content: string;
}

export function parse<T = Record<string, any>>(text: string): ParseResult<T> {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = text.match(frontmatterRegex);

  if (!match) {
    return {
      meta: {} as T,
      content: text.trim(),
    };
  }

  const [, frontmatterString, content] = match;
  const meta = parseFrontmatter(frontmatterString) as T;

  return {
    meta,
    content: content.trim(),
  };
}

function parseFrontmatter(yamlString: string): Record<string, any> {
  const result: Record<string, any> = {};
  const lines = yamlString.trim().split("\n");

  for (const line of lines) {
    const colonIndex = line.indexOf(":");
    if (colonIndex === -1) continue;

    const key = line.substring(0, colonIndex).trim();
    const value = line.substring(colonIndex + 1).trim();

    if (value.startsWith("[") && value.endsWith("]")) {
      try {
        result[key] = JSON.parse(value);
      } catch {
        result[key] = value;
      }
    } else if (value === "true" || value === "false") {
      result[key] = value === "true";
    } else if (!Number.isNaN(Number(value)) && value !== "") {
      result[key] = Number(value);
    } else {
      result[key] = value.replace(/^["']|["']$/g, "");
    }
  }

  return result;
}

function parseMarkdown(markdown: string): JSXElement[] {
  const lines = markdown.split("\n");
  const elements: JSXElement[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    if (line.startsWith("# ")) {
      elements.push({
        type: "h1",
        props: {},
        children: [line.substring(2)],
      });
    } else if (line.startsWith("## ")) {
      elements.push({
        type: "h2",
        props: {},
        children: [line.substring(3)],
      });
    } else if (line.startsWith("### ")) {
      elements.push({
        type: "h3",
        props: {},
        children: [line.substring(4)],
      });
    } else if (line.startsWith("#### ")) {
      elements.push({
        type: "h4",
        props: {},
        children: [line.substring(5)],
      });
    } else if (line.startsWith("##### ")) {
      elements.push({
        type: "h5",
        props: {},
        children: [line.substring(6)],
      });
    } else if (line.startsWith("###### ")) {
      elements.push({
        type: "h6",
        props: {},
        children: [line.substring(7)],
      });
    } else if (line.startsWith("```")) {
      const language = line.substring(3).trim();
      const codeLines: string[] = [];
      i++;

      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }

      elements.push({
        type: "pre",
        props: {},
        children: [
          {
            type: "code",
            props: language ? { className: `language-${language}` } : {},
            children: [codeLines.join("\n")],
          },
        ],
      });
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      const listItems: JSXElement[] = [];

      while (i < lines.length) {
        const currentLine = lines[i].trim();
        if (!currentLine.startsWith("- ") && !currentLine.startsWith("* ")) {
          break;
        }

        listItems.push({
          type: "li",
          props: {},
          children: [parseInlineMarkdown(currentLine.substring(2))],
        });
        i++;
      }
      i--;

      elements.push({
        type: "ul",
        props: {},
        children: listItems,
      });
    } else if (/^\d+\.\s/.test(line)) {
      const listItems: JSXElement[] = [];

      while (i < lines.length) {
        const currentLine = lines[i].trim();
        if (!/^\d+\.\s/.test(currentLine)) {
          break;
        }

        const content = currentLine.replace(/^\d+\.\s/, "");
        listItems.push({
          type: "li",
          props: {},
          children: [parseInlineMarkdown(content)],
        });
        i++;
      }
      i--;

      elements.push({
        type: "ol",
        props: {},
        children: listItems,
      });
    } else {
      elements.push({
        type: "p",
        props: {},
        children: [parseInlineMarkdown(line)],
      });
    }

    i++;
  }

  return elements;
}

function parseInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

export function Markdown(props: { children?: string }): JSXElement {
  const content = props.children || "";
  const elements = parseMarkdown(content);

  return {
    type: "",
    props: {},
    children: elements,
  };
}
