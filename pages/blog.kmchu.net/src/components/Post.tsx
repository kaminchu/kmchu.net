import { css } from "ssg/css";
import { Markdown } from "ssg/markdown";

const markdownStyle = css`
  :root {
    color-scheme: light dark;
    --md-font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Meiryo", sans-serif;
    --md-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Noto Sans Mono", monospace;

    /* Light theme */
    --md-bg: #ffffff;
    --md-fg: #111827;
    --md-muted: #6b7280;
    --md-border: #e5e7eb;
    --md-link: #1d4ed8;
    --md-link-hover: #1e40af;
    --md-code-bg: #f8fafc;
    --md-code-fg: #0f172a;
    --md-mark-bg: #fff1a6;
    --md-quote-bg: #f8fafc;
    --md-quote-border: #e5e7eb;
    --md-table-stripe: #f9fafb;
    --md-selection: #c7d2fe;
    --md-accent: #2563eb;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --md-bg: #0b1220;
      --md-fg: #e5e7eb;
      --md-muted: #a3a3a3;
      --md-border: #1f2937;
      --md-link: #93c5fd;
      --md-link-hover: #bfdbfe;
      --md-code-bg: #0f172a;
      --md-code-fg: #e5e7eb;
      --md-mark-bg: #3a2a00;
      --md-quote-bg: #0d1728;
      --md-quote-border: #1e293b;
      --md-table-stripe: #0f1a2b;
      --md-selection: #334155;
      --md-accent: #60a5fa;
    }
  }
  color-scheme: light dark;
  box-sizing: border-box;
  background: var(--md-bg);
  color: var(--md-fg);
  font-family: var(--md-font-sans);
  line-height: 1.7;
  font-size: clamp(15px, 1.7vw, 16px);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
  accent-color: var(--md-accent);

  :where(h1,h2,h3,h4,h5,h6) {
    line-height: 1.25;
    margin: 1.8em 0 0.6em;
    font-weight: 700;
  }
  
  h1 { font-size: clamp(28px, 4vw, 34px); letter-spacing: -0.02em; }
  h2 { font-size: clamp(24px, 3.2vw, 28px); letter-spacing: -0.01em; }
  h3 { font-size: clamp(20px, 2.4vw, 22px); }
  h4 { font-size: 18px; }
  h5 { font-size: 16px; }
  h6 { font-size: 14px; color: var(--md-muted); }

  :where(h1,h2,h3,h4,h5,h6) a.anchor {
    float: left;
    margin-left: -0.8em;
    opacity: 0;
    text-decoration: none;
    color: var(--md-muted);
    padding-right: 0.3em;
  }
  :where(h1,h2,h3,h4,h5,h6):hover a.anchor { opacity: 1; }

  p { margin: 0.9em 0; }
  strong { font-weight: 700; }
  em { font-style: italic; }
  del { opacity: 0.8; }
  mark {
    background: var(--md-mark-bg);
    padding: 0 .2em;
    border-radius: .2em;
  }

  :where(ul,ol) { padding-left: 1.4em; margin: 0.8em 0; }
  li { margin: .35em 0; }
  li + li { margin-top: .2em; }
  input[type="checkbox"] {
    transform: translateY(1px);
    margin-right: .5em;
  }

  blockquote {
    margin: 1.2em 0;
    padding: .9em 1em;
    background: var(--md-quote-bg);
    border-left: 4px solid var(--md-quote-border);
    border-radius: .4em;
    color: var(--md-fg);
  }
  blockquote > :first-child { margin-top: 0; }
  blockquote > :last-child { margin-bottom: 0; }

   hr {
  border: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--md-border), transparent);
  margin: 2em 0;
}

 a {
  color: var(--md-link);
  text-decoration: underline;
  text-underline-offset: 2px;
  text-decoration-thickness: .08em;
}
 a:hover { color: var(--md-link-hover); }

  img,  video,  svg {
  max-width: 100%;
  height: auto;
  border-radius: .5rem;
}
 figure { margin: 1.2em 0; }
 figcaption {
  color: var(--md-muted);
  font-size: .9em;
  text-align: center;
  margin-top: .4em;
}
  code,  pre,  kbd {
  font-family: var(--md-font-mono);
  font-size: 0.95em;
}
 code {
  background: var(--md-code-bg);
  color: var(--md-code-fg);
  padding: .15em .35em;
  border-radius: .35em;
  border: 1px solid var(--md-border);
}
 pre {
  background: var(--md-code-bg);
  color: var(--md-code-fg);
  padding: 1em 1.1em;
  border-radius: .75rem;
  overflow: auto;
  border: 1px solid var(--md-border);
  position: relative;
  margin: 1.1em 0;
}
 pre code {
  background: transparent;
  border: 0;
  padding: 0;
  font-size: .95em;
}
  table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  margin: 1.2em 0;
  overflow: hidden;
  border: 1px solid var(--md-border);
  border-radius: .75rem;
}
 thead th {
  text-align: left;
  font-weight: 600;
  border-bottom: 1px solid var(--md-border);
  padding: .7em .8em;
}
 td,  th {
  padding: .65em .8em;
  vertical-align: top;
}
 tbody tr + tr td { border-top: 1px solid var(--md-border); }
 tbody tr:nth-child(2n) { background: var(--md-table-stripe); }
  sup[id^="fnref"] a { text-decoration: none; }
 section.footnotes { font-size: .95em; color: var(--md-muted); }
  :where(h1,h2,h3) + * { margin-top: 0 !important; }
 pre + :where(h1,h2,h3) { margin-top: 2.2em; }
  :where(a, button, input, textarea, select):focus-visible {
  outline: 2px solid var(--md-accent);
  outline-offset: 2px;
  border-radius: .3rem;
}
`;

export const Post = (props: { contents: string }) => {
  return <Markdown className={markdownStyle}>{props.contents}</Markdown>;
};
