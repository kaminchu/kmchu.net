import fs from "node:fs";
import path from "node:path";
import sharp, {
  type AvifOptions,
  type JpegOptions,
  type WebpOptions,
} from "sharp";

export const WIDTHS = [320, 480, 640, 768, 960, 1200, 1440, 1920] as const;
export const PREFERRED_FORMATS = ["avif", "webp"] as const;

type SupportedFormat = "avif" | "webp" | "jpg" | "jpeg";

export function splitExt(path: string): { base: string; ext: string } {
  const qIndex = path.indexOf("?");
  const hashIndex = path.indexOf("#");
  const end =
    [qIndex, hashIndex].filter((i) => i !== -1).sort((a, b) => a - b)[0] ??
    path.length;
  const clean = path.slice(0, end);
  const lastDot = clean.lastIndexOf(".");
  if (lastDot <= 0) return { base: clean, ext: "" };
  return {
    base: clean.slice(0, lastDot),
    ext: clean.slice(lastDot + 1).toLowerCase(),
  };
}

export function buildFileName(base: string, width: number, format: string) {
  // Adjust this to match your asset pipeline naming convention
  // e.g. `${base}_${width}.${format}` or `${base}.${width}.${format}` etc.
  return `${base}-${width}w.${format}`;
}

export function buildSrcSet(base: string, format: string): string {
  return WIDTHS.map((w) => `${buildFileName(base, w, format)} ${w}w`).join(
    ", ",
  );
}
export interface BuildOptions {
  widths?: number[]; // defaults to WIDTHS
  formats?: SupportedFormat[]; // defaults to ["avif","webp","jpg"]
  quality?: { avif?: number; webp?: number; jpeg?: number };
  outputDir?: string; // defaults next to input
  skipIfExists?: boolean; // skip generating if file already exists
  withoutEnlargement?: boolean; // don't upscale above original width (default true)
  progressive?: boolean; // progressive JPEG (default true)
}

export interface GeneratedImage {
  width: number;
  format: SupportedFormat;
  filePath: string;
}

/**
 * Generate responsive variants for an input raster image using sharp.
 *
 * @param inputPath Absolute or relative path to a source image.
 * @param opts BuildOptions
 * @returns Manifest of written files.
 */
export async function buildOptimizedImages(
  inputPath: string,
  opts: BuildOptions = {},
): Promise<GeneratedImage[]> {
  if (!fs.existsSync(inputPath))
    throw new Error(`Input not found: ${inputPath}`);

  const {
    widths = Array.from(WIDTHS),
    formats = ["avif", "webp", "jpg"],
    quality = { avif: 45, webp: 75, jpeg: 82 },
    outputDir,
    skipIfExists = true,
    withoutEnlargement = true,
    progressive = true,
  } = opts;

  const inputAbs = path.resolve(inputPath);
  const outDir = outputDir ? path.resolve(outputDir) : path.dirname(inputAbs);
  await fs.promises.mkdir(outDir, { recursive: true });

  const outBaseName = path.basename(inputAbs); // keep original file name stem
  const { base: baseNoExt } = splitExt(path.join(outDir, outBaseName));

  const img = sharp(inputAbs, { failOn: "none" });
  const meta = await img.metadata();
  const srcWidth = meta.width ?? Infinity;

  const finalWidths = widths
    .filter((w) => Number.isFinite(w) && w > 0)
    .filter((w) => (withoutEnlargement ? w <= srcWidth : true))
    .sort((a, b) => a - b);

  if (finalWidths.length === 0) {
    // fall back to a single variant close to original
    const fallback = Number.isFinite(srcWidth)
      ? Math.max(1, srcWidth as number)
      : Math.min(...widths);
    finalWidths.push(fallback);
  }

  const results: GeneratedImage[] = [];

  for (const format of formats) {
    for (const width of finalWidths) {
      const outPath = buildFileName(baseNoExt, width, format);
      if (skipIfExists && fs.existsSync(outPath)) {
        results.push({ width, format, filePath: outPath });
        continue;
      }

      const pipeline = sharp(inputAbs).resize({ width, withoutEnlargement });

      if (format === "avif") {
        const avifOpts: AvifOptions = { quality: quality.avif ?? 45 };
        pipeline.avif(avifOpts);
      } else if (format === "webp") {
        const webpOpts: WebpOptions = { quality: quality.webp ?? 75 };
        pipeline.webp(webpOpts);
      } else {
        const jpegOpts: JpegOptions = {
          quality: quality.jpeg ?? 82,
          progressive,
        };
        pipeline.jpeg(jpegOpts);
      }

      await pipeline.toFile(outPath);
      results.push({ width, format, filePath: outPath });
    }
  }

  return results;
}
