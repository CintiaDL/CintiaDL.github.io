import path from "path";
import fs from "fs/promises";
import { globby } from "globby";
import sharp from "sharp";

const SOURCE_GLOB = "assets/img/**/*.{png,jpg,jpeg}";
const QUALITY = 80; // Ajusta entre 0-100 según calidad/tamaño.

async function optimizeImage(filePath) {
  const outPath = filePath.replace(/\.(png|jpe?g)$/i, ".webp");

  const srcStats = await fs.stat(filePath);
  const existing = await fs
    .stat(outPath)
    .then((s) => s.size)
    .catch(() => null);

  const buffer = await sharp(filePath).webp({ quality: QUALITY }).toBuffer();
  await fs.writeFile(outPath, buffer);

  const outStats = buffer.length;
  const saved = srcStats.size - outStats;
  const savedPct = ((saved / srcStats.size) * 100).toFixed(1);

  if (existing && outStats >= existing) {
    // Si ya existía una versión WebP y la nueva es más grande, recuperamos la anterior.
    await fs.writeFile(outPath, await fs.readFile(outPath));
  }

  return {
    filePath,
    outPath,
    before: srcStats.size,
    after: outStats,
    saved,
    savedPct,
  };
}

async function main() {
  console.log("🔍 Buscando imágenes para optimizar...");
  const files = await globby(SOURCE_GLOB, { gitignore: true });

  if (!files.length) {
    console.log("⚠️  No se encontraron imágenes PNG/JPG en assets/img.");
    return;
  }

  const results = [];
  for (const file of files) {
    try {
      const result = await optimizeImage(file);
      results.push(result);
      console.log(
        `✅ ${path.basename(file)} -> ${path.basename(result.outPath)} | ` +
          `${(result.before / 1024).toFixed(1)} KB → ${(result.after / 1024).toFixed(1)} KB ` +
          `(${result.savedPct}% ahorrado)`
      );
    } catch (err) {
      console.error(`❌ Error optimizando ${file}:`, err.message);
    }
  }

  const totalSaved = results.reduce((sum, r) => sum + r.saved, 0);
  console.log(`\n✅ Optimización completa: se ahorraron ${(totalSaved / 1024).toFixed(1)} KB en total.`);
  console.log(
    "📝 Ahora puedes reemplazar las referencias a PNG/JPG en tu HTML/CSS por las versiones .webp para aprovechar la compresión."
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
