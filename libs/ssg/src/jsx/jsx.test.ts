import { describe, it, expect } from "vitest";
import { jsx, jsxs, Fragment } from "./index.js";

describe("JSX Runtime", () => {
  describe("jsx function", () => {
    it("should create JSX element with string type", () => {
      const element = jsx("div", { className: "test" }, "content");

      expect(element).toEqual({
        type: "div",
        props: { className: "test" },
        children: ["content"],
      });
    });

    it("should create JSX element with function type", () => {
      const Component = (props: { name: string }) => jsx("p", {}, props.name);
      const element = jsx(Component, { name: "test" });

      expect(element).toEqual({
        type: Component,
        props: { name: "test" },
        children: [],
      });
    });

    it("should handle null props", () => {
      const element = jsx("div", null, "content");

      expect(element).toEqual({
        type: "div",
        props: {},
        children: ["content"],
      });
    });

    it("should flatten nested children", () => {
      const element = jsx(
        "div",
        {},
        ["text1", "text2"],
        [["nested1", "nested2"]],
      );

      expect(element.children).toEqual([
        "text1",
        "text2",
        "nested1",
        "nested2",
      ]);
    });

    it("should filter out null and undefined children", () => {
      const element = jsx("div", {}, "text", null, undefined, "more text");

      expect(element.children).toEqual(["text", "more text"]);
    });

    it("should handle multiple children", () => {
      const element = jsx("div", {}, "text", jsx("span", {}, "nested"), 42);

      expect(element.children).toHaveLength(3);
      expect(element.children[0]).toBe("text");
      expect(element.children[1]).toEqual({
        type: "span",
        props: {},
        children: ["nested"],
      });
      expect(element.children[2]).toBe(42);
    });
  });

  describe("jsxs function", () => {
    it("should create JSX element from props.children", () => {
      const element = jsxs("div", {
        className: "test",
        children: ["child1", "child2"],
      });

      expect(element).toEqual({
        type: "div",
        props: { className: "test" },
        children: ["child1", "child2"],
      });
    });

    it("should handle props without children", () => {
      const element = jsxs("div", { className: "test" });

      expect(element).toEqual({
        type: "div",
        props: { className: "test" },
        children: [],
      });
    });

    it("should handle null props", () => {
      const element = jsxs("div", null);

      expect(element).toEqual({
        type: "div",
        props: {},
        children: [],
      });
    });
  });

  describe("Fragment", () => {
    it("should create fragment element", () => {
      const element = Fragment({ children: ["text1", "text2"] });

      expect(element).toEqual({
        type: "",
        props: {},
        children: ["text1", "text2"],
      });
    });

    it("should handle empty fragment", () => {
      const element = Fragment({});

      expect(element).toEqual({
        type: "",
        props: {},
        children: [],
      });
    });
  });

  describe("Complex nesting", () => {
    it("should handle deeply nested elements", () => {
      const element = jsx(
        "html",
        {},
        jsx("head", {}, jsx("title", {}, "Test")),
        jsx(
          "body",
          {},
          jsx(
            "div",
            { className: "container" },
            jsx("p", {}, "Content"),
            jsx("span", {}, "More content"),
          ),
        ),
      );

      expect(element.type).toBe("html");
      expect(element.children).toHaveLength(2);

      const head = element.children[0] as any;
      expect(head.type).toBe("head");
      expect(head.children[0].type).toBe("title");
      expect(head.children[0].children[0]).toBe("Test");

      const body = element.children[1] as any;
      expect(body.type).toBe("body");
      expect(body.children[0].type).toBe("div");
      expect(body.children[0].props.className).toBe("container");
    });
  });

  describe("Type compatibility", () => {
    it("should work with TypeScript JSX types", () => {
      const element = jsx(
        "div",
        {
          id: "test",
          className: "container",
          "data-testid": "test-div",
        },
        "content",
      );

      expect(element.props.id).toBe("test");
      expect(element.props.className).toBe("container");
      expect(element.props["data-testid"]).toBe("test-div");
    });

    it("should handle boolean attributes", () => {
      const element = jsx("input", {
        disabled: true,
        checked: false,
        required: true,
      });

      expect(element.props.disabled).toBe(true);
      expect(element.props.checked).toBe(false);
      expect(element.props.required).toBe(true);
    });
  });
});
