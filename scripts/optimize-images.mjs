import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const sourceDir = path.join(root, 'design-originals/stickers');
const outputDir = path.join(root, 'src/assets/stickers');

/** Display width × 2. Unused masters stay in design-originals/ only. */
const maxWidthByFile = {
  'calendar-shell-front.png': 1120,
  'calendar.png': 160,
  'chair.png': 280,
  'clock.png': 128,
  'coffee.png': 96,
  'contract-shell.png': 860,
  'contract.png': 160,
  'desk.png': 580,
  'hamster-away.png': 160,
  'hamster-work-shoulder-lanyard.png': 224,
  'window.png': 280,
};

await mkdir(outputDir, { recursive: true });

for (const [file, maxWidth] of Object.entries(maxWidthByFile)) {
  const input = path.join(sourceDir, file);
  const output = path.join(outputDir, file.replace(/\.png$/i, '.webp'));
  const image = sharp(input);
  const { width } = await image.metadata();

  if (width != null && width > maxWidth) {
    image.resize({ width: maxWidth, withoutEnlargement: true });
  }

  const buffer = await image
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toBuffer();
  await writeFile(output, buffer);
  console.log(
    `${file} -> ${path.relative(root, output)} (${(buffer.length / 1024).toFixed(1)}KB)`,
  );
}
