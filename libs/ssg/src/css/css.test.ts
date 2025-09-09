import { describe, it, expect, beforeEach } from "vitest";
import { css, styleToString, clearStyles } from "./index.js";

describe("CSS Module", () => {
  beforeEach(() => {
    clearStyles();
  });

  it("should generate CSS class name from template literal", () => {
    const className = css`
      background-color: orange;
      color: white;
      padding: 1rem;
    `;

    expect(className).toMatch(/^ssg-[a-z0-9]+$/);
  });

  it("should generate consistent class names for same styles", () => {
    const className1 = css`
      background-color: orange;
      color: white;
    `;
    const className2 = css`
      background-color: orange;
      color: white;
    `;

    expect(className1).toBe(className2);
  });

  it("should generate different class names for different styles", () => {
    const className1 = css`
      background-color: orange;
    `;
    const className2 = css`
      background-color: blue;
    `;

    expect(className1).not.toBe(className2);
  });

  it("should support interpolation in template literals", () => {
    const color = "red";
    const className = css`
      color: ${color};
      padding: 1rem;
    `;

    expect(className).toMatch(/^ssg-[a-z0-9]+$/);
  });

  it("should generate CSS string from registered styles", () => {
    const className = css`
      background-color: orange;
      color: white;
      padding: 1rem;
    `;

    const cssString = styleToString();

    expect(cssString).toContain(`.${className}`);
    expect(cssString).toContain("background-color: orange");
    expect(cssString).toContain("color: white");
    expect(cssString).toContain("padding: 1rem");
  });

  it("should support prefix option in styleToString", () => {
    const className = css`
      color: red;
    `;

    const cssString = styleToString({ prefix: "custom-" });

    expect(cssString).toContain(`.custom-${className}`);
    expect(cssString).toContain("color: red");
  });

  it("should handle multiple CSS rules", () => {
    const class1 = css`
      color: red;
    `;
    const class2 = css`
      background: blue;
    `;

    const cssString = styleToString();

    expect(cssString).toContain(`.${class1}`);
    expect(cssString).toContain(`.${class2}`);
    expect(cssString).toContain("color: red");
    expect(cssString).toContain("background: blue");
  });

  it("should normalize CSS whitespace", () => {
    css`
      color:    red   ;
      background:   blue;
    `;

    const cssString = styleToString();

    expect(cssString).toContain("color: red ;");
    expect(cssString).toContain("background: blue;");
  });

  it("should clear all registered styles", () => {
    css`color: red;`;
    css`background: blue;`;

    expect(styleToString()).toContain("color: red");

    clearStyles();

    expect(styleToString()).toBe("");
  });
});
