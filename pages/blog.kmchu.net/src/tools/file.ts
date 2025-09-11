import fs from "node:fs/promises";
import path from "node:path";

export const writeFile = async (file: string, data: string) => {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
};

export const rmDir = async (dir: string) => {
  try {
    await fs.rm(dir, { recursive: true, force: true });
  } catch {
    // NOTHING
  }
};
