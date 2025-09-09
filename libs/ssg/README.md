# SSG

JSXを元にHTMLを出力する静的サイトジェネレーター

## インストール

```bash
npm install ssg
```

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
type SSG = (element: JSX.Element, options?: {
  strict: boolean;    // HTMLの構文チェック（デフォルト: false）
  sanitize: boolean;  // サニタイズ処理（デフォルト: false）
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
      <Markdown>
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
    "jsxImportSource": "ssg/jsx"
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

- ✅ JSXからHTMLへの変換
- ✅ CSS-in-JSサポート
- ✅ Markdownサポート
- ✅ フロントマター解析
- ✅ TypeScriptサポート
- ✅ コマンドラインツール
- ✅ HTMLバリデーション
- ✅ サニタイズ機能