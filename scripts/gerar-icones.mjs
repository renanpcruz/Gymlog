// Gera os PNGs de 1024x1024 que o @capacitor/assets usa como base.
// Rode com: npm run icones

import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const FUNDO = "#111827";

// Halter centralizado, dentro da zona segura (região central) do ícone.
const HALTER = `
  <g fill="#22c55e">
    <rect x="330" y="492" width="364" height="40" rx="20"/>
    <rect x="290" y="392" width="60" height="240" rx="20"/>
    <rect x="674" y="392" width="60" height="240" rx="20"/>
    <rect x="220" y="442" width="60" height="140" rx="18"/>
    <rect x="744" y="442" width="60" height="140" rx="18"/>
  </g>`;

function svg(conteudo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${conteudo}</svg>`;
}

const FUNDO_SVG = `<rect width="1024" height="1024" fill="${FUNDO}"/>`;

const arquivos = {
  "icon-only.png": svg(FUNDO_SVG + HALTER), // fundo + halter
  "icon-foreground.png": svg(HALTER), // só o halter, transparente
  "icon-background.png": svg(FUNDO_SVG), // só o fundo
};

await mkdir("assets", { recursive: true });

for (const [nome, conteudo] of Object.entries(arquivos)) {
  await sharp(Buffer.from(conteudo)).resize(1024, 1024).png().toFile(`assets/${nome}`);
  console.log(`assets/${nome} criado`);
}