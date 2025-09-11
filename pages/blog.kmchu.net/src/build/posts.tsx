import fs from "node:fs/promises";
import path from "node:path";
import { render } from "ssg";
import { parse } from "ssg/markdown";
import { Post } from "../components/Post.js";
import { Template } from "../components/Template.js";

import { writeFile } from "../tools/file.js";

type PostMeta = {
  title: string;
  created: string;
  updated: string;
  tags: string[];
  keywords: string[];
};

export const buildPosts = async (distDir: string) => {
  for await (const post of fs.glob("posts/**/*.md")) {
    const text = await fs.readFile(post, "utf8");
    const { meta, content } = parse<PostMeta>(text);

    const postPage = render(
      <Template
        title={meta.title}
        keywords={meta.keywords.join(",")}
        description={meta.title}
        prerenders={[]}
      >
        <Post contents={content} />
      </Template>,
    );

    const parsed = path.parse(post);
    const withoutExt = path.join(parsed.dir, parsed.name);

    await writeFile(`${distDir}/${withoutExt}.html`, postPage);
  }
};
