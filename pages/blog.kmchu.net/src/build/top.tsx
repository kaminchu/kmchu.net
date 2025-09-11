import fs from "node:fs/promises";
import path from "node:path";
import { render } from "ssg";
import { parse } from "ssg/markdown";
import { Template } from "../components/Template.js";

import { writeFile } from "../tools/file.js";

type PostMeta = {
  title: string;
  created: string;
  updated: string;
  tags: string[];
  keywords: string[];
};

export const buildTop = async (distDir: string) => {
  const posts: { link: string; date: string; title: string }[] = [];
  for await (const post of fs.glob("posts/**/*.md")) {
    const parsed = path.parse(post);
    const withoutExt = path.join(parsed.dir, parsed.name);
    const text = await fs.readFile(post, "utf8");
    const { meta } = parse<PostMeta>(text);
    posts.push({
      link: `${withoutExt}.html`,
      date: meta.created,
      title: meta.title,
    });
  }

  const sortedPosts = posts.sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  const topPage = render(
    <Template
      title={"blog.kmchu.net"}
      keywords={["blog", "tech"].join(",")}
      description={"blog.kmchu.net"}
      prerenders={sortedPosts[0] ? [sortedPosts[0].link] : []}
    >
      <ul>
        {sortedPosts.map((post) => (
          <li key={`${post.date}_${post.title}`}>
            <time dateTime={post.date}>{post.date}</time>
            <a href={post.link}>{post.title}</a>
          </li>
        ))}
      </ul>
    </Template>,
  );

  await writeFile(`${distDir}/index.html`, topPage);
};
