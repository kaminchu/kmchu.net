import { describe, it, expect } from "vitest";
import { toString } from "./index.js";
import { jsx } from "./jsx/index.js";

describe("SSG Core", () => {
  it("should render simple JSX element", () => {
    const element = jsx("p", {}, "content");
    const result = toString(element);
    expect(result).toBe("<p>content</p>");
  });

  it("should render complex HTML structure", () => {
    const element = jsx(
      "html",
      {},
      jsx("head", {}, jsx("title", {}, "title")),
      jsx("body", {}, jsx("p", {}, "content")),
    );
    const result = toString(element);
    expect(result).toBe(
      "<html><head><title>title</title></head><body><p>content</p></body></html>",
    );
  });

  it("should handle className attribute", () => {
    const element = jsx("div", { className: "test-class" }, "content");
    const result = toString(element);
    expect(result).toBe('<div class="test-class">content</div>');
  });

  it("should handle boolean attributes", () => {
    const element = jsx("input", { disabled: true, hidden: false });
    const result = toString(element);
    expect(result).toBe("<input disabled>");
  });

  it("should handle void elements", () => {
    const element = jsx("br", {});
    const result = toString(element);
    expect(result).toBe("<br>");
  });

  it("should escape HTML in content", () => {
    const element = jsx("p", {}, "<script>alert('xss')</script>");
    const result = toString(element, { sanitize: true });
    expect(result).toBe(
      "<p>&lt;script&gt;alert(&#x27;xss&#x27;)&lt;/script&gt;</p>",
    );
  });

  it("should sanitize attributes", () => {
    const element = jsx("a", { href: "javascript:alert('xss')" }, "link");
    const result = toString(element, { sanitize: true });
    expect(result).toBe('<a href="alert(&#x27;xss&#x27;)">link</a>');
  });

  it("should validate HTML structure in strict mode", () => {
    const validElement = jsx("div", {}, jsx("p", {}, "content"));
    expect(() => toString(validElement, { strict: true })).not.toThrow();
  });

  it("should handle function components", () => {
    const Component = (props: { name: string }) =>
      jsx("p", {}, `Hello, ${props.name}`);
    const element = jsx(Component, { name: "World" });
    const result = toString(element);
    expect(result).toBe("<p>Hello, World</p>");
  });

  it("should handle nested children", () => {
    const element = jsx(
      "div",
      {},
      "Text content",
      jsx("span", {}, "Nested"),
      42,
    );
    const result = toString(element);
    expect(result).toBe("<div>Text content<span>Nested</span>42</div>");
  });

  it("should filter out null and undefined children", () => {
    const element = jsx(
      "div",
      {},
      "Text",
      null,
      jsx("span", {}, "Span"),
      undefined,
    );
    const result = toString(element);
    expect(result).toBe("<div>Text<span>Span</span></div>");
  });
});
