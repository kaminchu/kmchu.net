import { describe, it, expect } from "vitest";
import { parse, Markdown } from "./index.js";
import { render } from "../index.js";

describe("Markdown Module", () => {
  describe("parse function", () => {
    it("should parse content without frontmatter", () => {
      const text = "# Hello World\n\nThis is content.";
      const result = parse(text);

      expect(result.meta).toEqual({});
      expect(result.content).toBe("# Hello World\n\nThis is content.");
    });

    it("should parse frontmatter and content", () => {
      const text = `---
title: タイトル
tags: ["web", "tech"]
published: true
count: 42
---
# Hello World

This is content.`;

      const result = parse<{
        title: string;
        tags: string[];
        published: boolean;
        count: number;
      }>(text);

      expect(result.meta.title).toBe("タイトル");
      expect(result.meta.tags).toEqual(["web", "tech"]);
      expect(result.meta.published).toBe(true);
      expect(result.meta.count).toBe(42);
      expect(result.content).toBe("# Hello World\n\nThis is content.");
    });

    it("should handle quoted strings in frontmatter", () => {
      const text = `---
title: "Quoted Title"
description: 'Single quoted'
---
Content here`;

      const result = parse(text);

      expect(result.meta.title).toBe("Quoted Title");
      expect(result.meta.description).toBe("Single quoted");
    });

    it("should parse boolean values", () => {
      const text = `---
published: true
draft: false
---
Content`;

      const result = parse(text);

      expect(result.meta.published).toBe(true);
      expect(result.meta.draft).toBe(false);
    });

    it("should parse numeric values", () => {
      const text = `---
count: 123
rating: 4.5
---
Content`;

      const result = parse(text);

      expect(result.meta.count).toBe(123);
      expect(result.meta.rating).toBe(4.5);
    });
  });

  describe("Markdown component", () => {
    it("should render headings", () => {
      const markdown = `# H1 Title
## H2 Title
### H3 Title`;

      const element = Markdown({ children: markdown });
      const result = render(element);

      expect(result).toContain("<h1>H1 Title</h1>");
      expect(result).toContain("<h2>H2 Title</h2>");
      expect(result).toContain("<h3>H3 Title</h3>");
    });

    it("should render paragraphs", () => {
      const markdown = `This is a paragraph.

This is another paragraph.`;

      const element = Markdown({ children: markdown });
      const result = render(element);

      expect(result).toContain("<p>This is a paragraph.</p>");
      expect(result).toContain("<p>This is another paragraph.</p>");
    });

    it("should render unordered lists", () => {
      const markdown = `- Item 1
- Item 2
- Item 3`;

      const element = Markdown({ children: markdown });
      const result = render(element);

      expect(result).toContain("<ul>");
      expect(result).toContain("<li>Item 1</li>");
      expect(result).toContain("<li>Item 2</li>");
      expect(result).toContain("<li>Item 3</li>");
      expect(result).toContain("</ul>");
    });

    it("should render ordered lists", () => {
      const markdown = `1. First item
2. Second item
3. Third item`;

      const element = Markdown({ children: markdown });
      const result = render(element);

      expect(result).toContain("<ol>");
      expect(result).toContain("<li>First item</li>");
      expect(result).toContain("<li>Second item</li>");
      expect(result).toContain("<li>Third item</li>");
      expect(result).toContain("</ol>");
    });

    it("should render code blocks", () => {
      const markdown = "```javascript\nconsole.log('hello');\n```";

      const element = Markdown({ children: markdown });
      const result = render(element);

      expect(result).toContain("<pre>");
      expect(result).toContain('<code class="language-javascript">');
      expect(result).toContain("console.log(&#x27;hello&#x27;);");
      expect(result).toContain("</code>");
      expect(result).toContain("</pre>");
    });

    it("should render code blocks without language", () => {
      const markdown = "```\nplain code\n```";

      const element = Markdown({ children: markdown });
      const result = render(element);

      expect(result).toContain("<pre>");
      expect(result).toContain("<code>");
      expect(result).toContain("plain code");
      expect(result).toContain("</code>");
      expect(result).toContain("</pre>");
    });

    it("should render inline formatting", () => {
      const markdown = "This is **bold** and *italic* and `code`.";

      const element = Markdown({ children: markdown });
      const result = render(element);

      expect(result).toContain("<strong>bold</strong>");
      expect(result).toContain("<em>italic</em>");
      expect(result).toContain("<code>code</code>");
    });

    it("should render links", () => {
      const markdown = "Check out [this link](https://example.com).";

      const element = Markdown({ children: markdown });
      const result = render(element);

      expect(result).toContain('<a href="https://example.com">this link</a>');
    });

    it("should handle empty content", () => {
      const element = Markdown({ children: "" });
      const result = render(element);

      expect(result).toBe("");
    });

    it("should support className prop", () => {
      const markdown = "# Title\n\nThis is a paragraph.";
      const element = Markdown({ children: markdown, className: "markdown-content" });
      const result = render(element);

      expect(result).toContain('<div class="markdown-content">');
      expect(result).toContain("<h1>Title</h1>");
      expect(result).toContain("<p>This is a paragraph.</p>");
      expect(result).toContain("</div>");
    });

    it("should render as fragment when no className", () => {
      const markdown = "# Title";
      const element = Markdown({ children: markdown });
      const result = render(element);

      // Fragment doesn't add wrapper element
      expect(result).toBe("<h1>Title</h1>");
      expect(result).not.toContain("<div");
    });

    it("should handle mixed content", () => {
      const markdown = `# Title

This is a paragraph with **bold** text.

- List item 1
- List item 2

\`\`\`
code block
\`\`\``;

      const element = Markdown({ children: markdown });
      const result = render(element);

      expect(result).toContain("<h1>Title</h1>");
      expect(result).toContain(
        "<p>This is a paragraph with <strong>bold</strong> text.</p>",
      );
      expect(result).toContain("<ul>");
      expect(result).toContain("<li>List item 1</li>");
      expect(result).toContain("<pre><code>code block</code></pre>");
    });
  });

  describe("Integration with SSG", () => {
    it("should work with the complete example from specification", () => {
      const text = `---
title: タイトル
tags: ["web", "tech"]
---
# h1 タグ

This is **bold** content.`;

      const { meta, content } = parse<{ title: string; tags: string[] }>(text);

      expect(meta.title).toBe("タイトル");
      expect(meta.tags).toEqual(["web", "tech"]);
      expect(content).toBe("# h1 タグ\n\nThis is **bold** content.");

      const element = Markdown({ children: content });
      const result = render(element);

      expect(result).toContain("<h1>h1 タグ</h1>");
      expect(result).toContain("<p>This is <strong>bold</strong> content.</p>");
    });
  });
});
