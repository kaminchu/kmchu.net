# SSG

JSXを元にHTMLを出力する静的サイトジェネレーター

## インストール

```bash
npm install ssg react react-dom
npm install -D @types/react @types/react-dom
```

このライブラリはReactのJSX処理とrenderToStringを使用しているため、ReactとReact DOMが必要です。

## 基本的な使い方

```tsx
import { toString } from "ssg";

const Component = () => (
  <html>
    <head>
      <title>title</title>
    </head>
    <body>
      <p>content</p>
    </body>
  </html>
);

console.log(toString(<Component/>)); // HTML文字列を出力
```

### 設定オプション

```ts
type SSG = (element: ReactNode, options?: {
  strict: boolean;    // HTMLの構文チェック（デフォルト: false）
}) => string;
```

## CSS機能

CSS-in-JSスタイルでスタイルを定義できます：

```tsx
import { toString } from "ssg";
import { css, styleToString } from "ssg/css";

const bodyClass = css`
  background-color: orange;
  color: white;
  padding: 1rem;
`;

const Component = () => (
  <html>
    <head>
      <title>title</title>
      <style>
        {styleToString({prefix: "ssg-"})}
      </style>
    </head>
    <body class={bodyClass}>
      <p>content</p>
    </body>
  </html>
);
```

## Markdown機能

MarkdownをJSXコンポーネントとして使用できます：

### 基本的な使用

```tsx
<Markdown>
  # タイトル
  
  これは段落です。
</Markdown>
```

### classNameを指定してスタイリング

```tsx
<Markdown className="markdown-content">
  # タイトル
  
  これは段落です。
</Markdown>
```

`className`を指定すると、Markdownコンポーネントはdivで要素をラップします。指定しない場合はReact Fragmentとして展開されます。

### フロントマター付きMarkdown

```tsx
import { toString } from "ssg";
import { Markdown, parse } from "ssg/markdown";

const text = `
---
title: タイトル
tags: ["web", "tech"]
---
# h1 タグ
`;

const {meta, content} = parse<{title: string, tags: string[]}>(text);

const Component = () => (
  <html>
    <head>
      <title>{meta.title}</title>
    </head>
    <body>
      <Markdown className="markdown-content">
        {content}
      </Markdown>
    </body>
  </html>
);
```

## TypeScript設定

`tsconfig.json`でJSXの設定を行ってください：

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "react"
  }
}
```

## コマンドライン使用

複数のTSXファイルを一括でHTMLに変換できます：

```bash
npx ssg --target=pages/*.tsx --outDir=dist
```

### 例

`pages/index.tsx`:
```tsx
const Index = () => (
  <html>
    <head>
      <title>title</title>
    </head>
    <body>
      <h1>Hello World</h1>
    </body>
  </html>
);

export default Index;
```

実行後、`dist/pages/index.html`にHTMLファイルが生成されます。

## 機能一覧

- ✅ JSXからHTMLへの変換（React renderToString使用）
- ✅ CSS-in-JSサポート
- ✅ Markdownサポート
- ✅ フロントマター解析
- ✅ TypeScriptサポート
- ✅ コマンドラインツール
- ✅ HTMLバリデーション