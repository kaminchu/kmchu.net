import { Markdown } from "ssg/markdown";

export const Post = (props: { contents: string }) => {
  return <Markdown>{props.contents}</Markdown>;
};
