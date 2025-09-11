import { describe, it, expect } from "vitest";
import { render } from "./index.js";
import React from "react";

describe("SSG Core", () => {
  it("should render simple JSX element", () => {
    const element = React.createElement("p", {}, "content");
    const result = render(element);
    expect(result).toBe("<p>content</p>");
  });

  it("should render complex HTML structure", () => {
    const element = React.createElement(
      "html",
      {},
      React.createElement("head", {}, React.createElement("title", {}, "title")),
      React.createElement("body", {}, React.createElement("p", {}, "content")),
    );
    const result = render(element);
    expect(result).toBe(
      "<html><head><title>title</title></head><body><p>content</p></body></html>",
    );
  });

  it("should handle className attribute", () => {
    const element = React.createElement("div", { className: "test-class" }, "content");
    const result = render(element);
    expect(result).toBe('<div class="test-class">content</div>');
  });

  it("should handle boolean attributes", () => {
    const element = React.createElement("input", { disabled: true, hidden: false });
    const result = render(element);
    expect(result).toBe('<input disabled=""/>');
  });

  it("should handle void elements", () => {
    const element = React.createElement("br", {});
    const result = render(element);
    expect(result).toBe("<br/>");
  });

  it("should escape HTML in content", () => {
    const element = React.createElement("p", {}, "<script>alert('xss')</script>");
    const result = render(element);
    expect(result).toBe(
      "<p>&lt;script&gt;alert(&#x27;xss&#x27;)&lt;/script&gt;</p>",
    );
  });

  it("should validate HTML structure in strict mode", () => {
    const validElement = React.createElement("div", {}, React.createElement("p", {}, "content"));
    expect(() => render(validElement, { strict: true })).not.toThrow();
  });

  it("should handle function components", () => {
    const Component = (props: { name: string }) =>
      React.createElement("p", {}, `Hello, ${props.name}`);
    const element = React.createElement(Component, { name: "World" });
    const result = render(element);
    expect(result).toBe("<p>Hello, World</p>");
  });

  it("should handle nested children", () => {
    const element = React.createElement(
      "div",
      {},
      "Text content",
      React.createElement("span", {}, "Nested"),
      42,
    );
    const result = render(element);
    expect(result).toBe("<div>Text content<span>Nested</span>42</div>");
  });

  it("should filter out null and undefined children", () => {
    const element = React.createElement(
      "div",
      {},
      "Text",
      null,
      React.createElement("span", {}, "Span"),
      undefined,
    );
    const result = render(element);
    expect(result).toBe("<div>Text<span>Span</span></div>");
  });
});
