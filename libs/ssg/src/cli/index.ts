#!/usr/bin/env node

import * as fs from "fs";
import * as path from "path";
import { pathToFileURL } from "url";
import { toString } from "../index.js";

interface CLIOptions {
  target: string;
  outDir: string;
}

function parseArgs(args: string[]): CLIOptions {
  const options: Partial<CLIOptions> = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg.startsWith("--target=")) {
      options.target = arg.split("=")[1];
    } else if (arg.startsWith("--outDir=")) {
      options.outDir = arg.split("=")[1];
    }
  }

  if (!options.target) {
    throw new Error("--target is required");
  }
  if (!options.outDir) {
    throw new Error("--outDir is required");
  }

  return options as CLIOptions;
}

function expandGlob(pattern: string): string[] {
  const dir = path.dirname(pattern);
  const basename = path.basename(pattern);
  
  if (!basename.includes("*")) {
    return [pattern];
  }

  const regex = new RegExp(
    "^" + basename.replace(/\*/g, ".*").replace(/\?/g, ".") + "$"
  );

  try {
    const files = fs.readdirSync(dir);
    return files
      .filter(file => regex.test(file))
      .map(file => path.join(dir, file));
  } catch {
    return [];
  }
}

async function loadComponent(filePath: string) {
  const absolutePath = path.resolve(filePath);
  const fileUrl = pathToFileURL(absolutePath).href;
  
  try {
    const module = await import(fileUrl);
    return module.default || module;
  } catch (error) {
    console.error(`Failed to load ${filePath}:`, error);
    return null;
  }
}

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

async function processFile(filePath: string, outDir: string): Promise<void> {
  console.log(`Processing ${filePath}...`);
  
  const component = await loadComponent(filePath);
  if (!component) {
    console.error(`Skipping ${filePath}: Could not load component`);
    return;
  }

  let element;
  if (typeof component === "function") {
    element = component();
  } else {
    element = component;
  }

  const html = toString(element);
  
  const relativePath = path.relative(process.cwd(), filePath);
  const outputPath = path.join(
    outDir,
    relativePath.replace(/\.tsx?$/, ".html")
  );
  
  ensureDir(path.dirname(outputPath));
  fs.writeFileSync(outputPath, html, "utf8");
  
  console.log(`Generated ${outputPath}`);
}

async function main(): Promise<void> {
  try {
    const args = process.argv.slice(2);
    const options = parseArgs(args);
    
    const files = expandGlob(options.target);
    
    if (files.length === 0) {
      console.error(`No files found matching pattern: ${options.target}`);
      process.exit(1);
    }

    console.log(`Found ${files.length} file(s) to process`);
    
    for (const file of files) {
      await processFile(file, options.outDir);
    }
    
    console.log("Build complete!");
  } catch (error) {
    console.error("Error:", error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

main();