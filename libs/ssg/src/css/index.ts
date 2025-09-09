interface CSSRule {
  className: string;
  styles: string;
}

const cssRegistry = new Map<string, CSSRule>();

function generateHash(styles: string): string {
  let hash = 0;
  for (let i = 0; i < styles.length; i++) {
    const char = styles.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36).substring(0, 5);
}

function normalizeCSS(styles: string): string {
  return styles
    .replace(/\s+/g, " ")
    .replace(/;\s*}/g, "}")
    .replace(/{\s*/g, "{")
    .replace(/;\s*/g, ";")
    .trim();
}

export function css(template: TemplateStringsArray, ...values: any[]): string {
  const styles = template.reduce((acc, str, i) => {
    return acc + str + (values[i] || "");
  }, "");

  const normalizedStyles = normalizeCSS(styles);
  const hash = generateHash(normalizedStyles);
  const className = `ssg-${hash}`;

  if (!cssRegistry.has(className)) {
    cssRegistry.set(className, {
      className,
      styles: normalizedStyles
    });
  }

  return className;
}

export interface StyleToStringOptions {
  prefix?: string;
}

export function styleToString(options: StyleToStringOptions = {}): string {
  const prefix = options.prefix || "";
  
  return Array.from(cssRegistry.values())
    .map(rule => {
      const className = prefix + rule.className;
      return `.${className} {\n  ${rule.styles.replace(/;/g, ";\n  ")}\n}`;
    })
    .join("\n\n");
}

export function clearStyles(): void {
  cssRegistry.clear();
}