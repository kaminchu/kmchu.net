import type { ReactNode } from "react";
import { Head } from "./Head.js";

export const Template = (props: {
  title: string;
  keywords: string;
  description: string;
  prerenders: string[];
  children: ReactNode;
}) => {
  return (
    <html lang="ja">
      <Head
        title={props.title}
        keywords={props.keywords}
        description={props.description}
        stylesheets={[`/css/style.css?${getRandomId()}`]}
        prerenders={props.prerenders}
      />
      <body>{props.children}</body>
    </html>
  );
};

const getRandomId = () => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const len = chars.length; // 62
  const out: string[] = [];
  const max = 256 - (256 % len); // 62で割った際の偏りを排除するための上限

  while (out.length < 5) {
    const buf = new Uint8Array(1);
    // ブラウザ/Node.js(>=19) の Web Crypto を想定
    globalThis.crypto.getRandomValues(buf);
    const v = buf[0];
    if (v < max) out.push(chars[v % len]);
  }
  return out.join("");
};
