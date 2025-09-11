import { styleToString } from "ssg/css";
import { rmDir, writeFile } from "../tools/file.js";
import { buildPosts } from "./posts.js";

const DIST_DIR = "dist";

await rmDir(DIST_DIR);

await buildPosts(DIST_DIR);

await writeFile(`${DIST_DIR}/css/style.css`, styleToString());
