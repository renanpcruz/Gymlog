// Repositório de fichas de treino. Só ele fala com o store "workouts".

import { executar, STORE_FICHAS } from "./database.js";
import { gerarId } from "../utils/id.js";

// Garante que cada exercício tenha id e todos os campos previstos.
// Garante que cada exercício tenha id e todos os campos previstos.
function normalizarExercicio(ex) {
  return {
    id: ex.id ?? gerarId(),
    nome: ex.nome ?? "",
    series: ex.series ?? null,
    repeticoes: ex.repeticoes ?? "",
    carga: ex.carga ?? "",
    descanso: ex.descanso ?? null, // em segundos
    observacoes: ex.observacoes ?? "",
    grupo: ex.grupo ?? null, // grupo muscular (da biblioteca)
    imagens: Array.isArray(ex.imagens) ? ex.imagens : [], // caminhos das imagens
  };
}

export async function criarFicha({ nome, exercicios = [], ordem = 0 }) {
  const agora = Date.now();
  const ficha = {
    id: gerarId(),
    nome,
    exercicios: exercicios.map(normalizarExercicio),
    ordem,
    arquivada: false,
    excluida: false,
    criadaEm: agora,
    atualizadaEm: agora,
  };
  await executar(STORE_FICHAS, "readwrite", (store) => store.add(ficha));
  return ficha;
}

export async function buscarFichaPorId(id) {
  return executar(STORE_FICHAS, "readonly", (store) => store.get(id));
}

// Lista fichas ordenadas. Por padrão, esconde arquivadas e excluídas.
export async function listarFichas({ incluirArquivadas = false } = {}) {
  const todas = await executar(STORE_FICHAS, "readonly", (store) =>
    store.getAll(),
  );
  return todas
    .filter((f) => !f.excluida && (incluirArquivadas || !f.arquivada))
    .sort((a, b) => a.ordem - b.ordem);
}

// Atualiza campos de uma ficha existente (ex.: nome, exercicios).
export async function atualizarFicha(id, alteracoes) {
  const atual = await buscarFichaPorId(id);
  if (!atual) throw new Error(`Ficha não encontrada: ${id}`);

  const atualizada = {
    ...atual,
    ...alteracoes,
    id: atual.id, // o id nunca muda
    atualizadaEm: Date.now(),
  };
  if (alteracoes.exercicios) {
    atualizada.exercicios = alteracoes.exercicios.map(normalizarExercicio);
  }

  await executar(STORE_FICHAS, "readwrite", (store) => store.put(atualizada));
  return atualizada;
}

export function arquivarFicha(id, arquivada = true) {
  return atualizarFicha(id, { arquivada });
}

// Exclusão "suave": marca como excluída, não apaga o registro.
export function excluirFicha(id) {
  return atualizarFicha(id, { excluida: true });
}