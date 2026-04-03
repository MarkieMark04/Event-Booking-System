import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const workingDirectory = process.cwd();
const uploadDirectory = path.join(workingDirectory, "img", "upload");

const [, , inputPathArg, outputNameArg] = process.argv;

if (!inputPathArg) {
  console.error(
    "Usage: npm run upload:cover -- <source-image-path> [output-file-name]"
  );
  process.exit(1);
}

const slugify = (value) =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

const sourcePath = path.resolve(workingDirectory, inputPathArg);
const outputBaseName =
  outputNameArg ||
  path.basename(sourcePath, path.extname(sourcePath)) ||
  `cover-${Date.now()}`;
const outputFileName = `${slugify(outputBaseName) || `cover-${Date.now()}`}.webp`;
const outputPath = path.join(uploadDirectory, outputFileName);

try {
  await fs.mkdir(uploadDirectory, { recursive: true });
  await fs.access(sourcePath);

  await sharp(sourcePath)
    .rotate()
    .webp({
      quality: 82,
      effort: 6,
    })
    .toFile(outputPath);

  console.log(`Saved: ${path.relative(workingDirectory, outputPath)}`);
} catch (error) {
  console.error("Upload conversion failed.");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
