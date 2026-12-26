import fs from "node:fs";
import path from "node:path";
import { loadSculta } from "sculta-3d";

const MODELS_SRC_DIR = path.resolve("src/content/models");
const MODELS_OUT_DIR = path.resolve("public/models");
const PREVIEW_DIR = path.resolve(".astro/model-previews");
const renderPreviews = process.argv.includes("--preview");

fs.mkdirSync(MODELS_OUT_DIR, { recursive: true });
if (renderPreviews) {
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
}

const files = fs
  .readdirSync(MODELS_SRC_DIR)
  .filter((f) => f.endsWith(".sculta"))
  .sort();

if (files.length === 0) {
  console.log("No .sculta files found in src/content/models/");
  process.exit(0);
}

const engine = await loadSculta();

for (const file of files) {
  const slug = file.replace(/\.sculta$/, "");
  const srcPath = path.join(MODELS_SRC_DIR, file);
  const outPath = path.join(MODELS_OUT_DIR, `${slug}.glb`);
  const code = fs.readFileSync(srcPath, "utf8");

  const session = engine.createSession();
  try {
    const obs = session.eval(code, { strict: true });
    if (!obs.ok) {
      console.error(`FAIL [${file}]:\n${obs.text}`);
      process.exit(1);
    }

    const lint = session.lint({ profile: "visual" });
    const glb = session.exportSceneBytes("glb");
    fs.writeFileSync(outPath, glb);

    console.log(
      `OK [${slug}.glb] ${(glb.byteLength / 1024).toFixed(1)} KB · ${Object.keys(obs.parts).length} parts · ${obs.elapsed_ms.toFixed(1)}ms · lint=${lint.clean ? "clean" : `${lint.findings.length} findings`}`
    );

    if (!lint.clean) {
      for (const f of lint.findings) {
        console.warn(`  lint[${f.code}] (${f.part}): ${f.message}`);
      }
    }

    if (renderPreviews) {
      const png = session.exportViewPngBytes({
        scene: true,
        view: "quad",
        size: 1024,
      });
      const pngPath = path.join(PREVIEW_DIR, `${slug}.png`);
      fs.writeFileSync(pngPath, png);
      console.log(`  preview -> ${pngPath}`);
    }
  } finally {
    session.free();
  }
}
