import type { ReactNode } from "react";
import { Head } from "./Head.js";

export const Template = (props: { children: ReactNode }) => {
  return (
    <html lang="ja">
      <Head />
      <body>{props.children}</body>
    </html>
  );
};
