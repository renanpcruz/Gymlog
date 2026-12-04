// Lê scripts/selecao.txt e prepara a biblioteca para o app:
// - copia e reduz as imagens para public/exercicios/ (WebP)
// - gera src/js/data/exercicios.json com nome, grupo e caminho da imagem
// Rode com: npm run biblioteca
// Pré-requisito: a pasta free-exercise-db ao lado da pasta gymlog.

import { readFile, mkdir, writeFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const ORIGEM = join(RAIZ, "..", "free-exercise-db", "exercises");
const SELECAO = join(RAIZ, "scripts", "selecao.txt");
const SAIDA_IMAGENS = join(RAIZ, "public", "exercicios");
const SAIDA_DADOS = join(RAIZ, "src", "js", "data", "exercicios.json");

const LARGURA = 400;
const QUALIDADE = 80;

// Lê as linhas válidas: ignora comentários e linhas vazias.
function lerSelecao(texto) {
  return texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const [id, nome, grupo] = l.split("|").map((p) => p.trim());
      return { id, nome, grupo };
    });
}

async function existe(caminho) {
  try {
    await access(caminho);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  // Confere se a biblioteca está no lugar certo, antes de tudo.
  if (!(await existe(ORIGEM))) {
    console.error(`Não encontrei a biblioteca em: ${ORIGEM}`);
    console.error("Confira se a pasta free-exercise-db está ao lado da pasta gymlog.");
    process.exit(1);
  }

  const itens = lerSelecao(await readFile(SELECAO, "utf8"));
  await mkdir(SAIDA_IMAGENS, { recursive: true });
  await mkdir(dirname(SAIDA_DADOS), { recursive: true });

  const exercicios = [];
  const faltando = [];

  for (const item of itens) {
    const origemPasta = join(ORIGEM, item.id);
    const jpg = join(origemPasta, "0.jpg");
    const jpg2 = join(origemPasta, "1.jpg");

    if (!(await existe(jpg))) {
      faltando.push(item.id);
      continue;
    }

    // Duas imagens por exercício (posição inicial e final), quando existirem.
    const arquivos = [];
    for (const [n, origem] of [[0, jpg], [1, jpg2]]) {
      if (!(await existe(origem))) continue;
      const destino = `${item.id}-${n}.webp`;
      await sharp(origem)
        .resize({ width: LARGURA, withoutEnlargement: true })
        .webp({ quality: QUALIDADE })
        .toFile(join(SAIDA_IMAGENS, destino));
      arquivos.push(`exercicios/${destino}`);
    }

    exercicios.push({
      id: item.id,
      nome: item.nome,
      grupo: item.grupo,
      imagens: arquivos,
    });
    console.log(`✓ ${item.nome}`);
  }

  await writeFile(SAIDA_DADOS, JSON.stringify(exercicios, null, 2), "utf8");

  console.log(`\n${exercicios.length} exercícios preparados em public/exercicios/`);
  if (faltando.length > 0) {
    console.log(`\nAtenção: ${faltando.length} id(s) não encontrados na biblioteca:`);
    faltando.forEach((id) => console.log(`  - ${id}`));
    console.log("Corrija o id em scripts/selecao.txt e rode de novo.");
  }
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});