import React, { type ReactElement } from "react";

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

function parseMarkdown(markdown: string): ReactElement[] {
  const lines = markdown.split("\n");
  const elements: ReactElement[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    if (line.startsWith("# ")) {
      elements.push(React.createElement("h1", {}, line.substring(2)));
    } else if (line.startsWith("## ")) {
      elements.push(React.createElement("h2", {}, line.substring(3)));
    } else if (line.startsWith("### ")) {
      elements.push(React.createElement("h3", {}, line.substring(4)));
    } else if (line.startsWith("#### ")) {
      elements.push(React.createElement("h4", {}, line.substring(5)));
    } else if (line.startsWith("##### ")) {
      elements.push(React.createElement("h5", {}, line.substring(6)));
    } else if (line.startsWith("###### ")) {
      elements.push(React.createElement("h6", {}, line.substring(7)));
    } else if (line.startsWith("```")) {
      const language = line.substring(3).trim();
      const codeLines: string[] = [];
      i++;

      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }

      elements.push(
        React.createElement(
          "pre",
          {},
          React.createElement(
            "code",
            language ? { className: `language-${language}` } : {},
            codeLines.join("\n")
          )
        )
      );
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      const listItems: ReactElement[] = [];

      while (i < lines.length) {
        const currentLine = lines[i].trim();
        if (!currentLine.startsWith("- ") && !currentLine.startsWith("* ")) {
          break;
        }

        listItems.push(
          React.createElement("li", { 
            dangerouslySetInnerHTML: { __html: parseInlineMarkdown(currentLine.substring(2)) }
          })
        );
        i++;
      }
      i--;

      elements.push(React.createElement("ul", {}, ...listItems));
    } else if (/^\d+\.\s/.test(line)) {
      const listItems: ReactElement[] = [];

      while (i < lines.length) {
        const currentLine = lines[i].trim();
        if (!/^\d+\.\s/.test(currentLine)) {
          break;
        }

        const content = currentLine.replace(/^\d+\.\s/, "");
        listItems.push(
          React.createElement("li", { 
            dangerouslySetInnerHTML: { __html: parseInlineMarkdown(content) }
          })
        );
        i++;
      }
      i--;

      elements.push(React.createElement("ol", {}, ...listItems));
    } else {
      elements.push(React.createElement("p", { 
        dangerouslySetInnerHTML: { __html: parseInlineMarkdown(line) }
      }));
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

export function Markdown(props: { 
  children?: string; 
  className?: string;
}): ReactElement {
  const { children, className } = props;
  const content = children || "";
  const elements = parseMarkdown(content);

  // classNameが指定されている場合はdivで包む、そうでなければFragmentを使用
  if (className) {
    return React.createElement("div", { className }, ...elements);
  }
  
  return React.createElement(React.Fragment, {}, ...elements);
}