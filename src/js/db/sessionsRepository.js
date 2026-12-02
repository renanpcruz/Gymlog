// Repositório de sessões de treino. Só ele fala com o store "sessions".
// Uma sessão guarda uma CÓPIA (snapshot) da ficha, então o histórico
// não depende da ficha original continuar existindo.

import { executar, STORE_SESSOES } from "./database.js";
import { gerarId } from "../utils/id.js";

export const STATUS_EM_ANDAMENTO = "em_andamento";
export const STATUS_CONCLUIDA = "concluida";

export async function criarSessao({ workoutId, nomeFicha, exercicios }) {
  const sessao = {
    id: gerarId(),
    workoutId,
    nomeFicha, // cópia do nome da ficha
    exercicios: exercicios.map((ex) => ({ ...ex, concluido: false })), // cópia
    status: STATUS_EM_ANDAMENTO,
    iniciadaEm: Date.now(),
    concluidaEm: null,
    atualizadaEm: Date.now(),
  };
  await executar(STORE_SESSOES, "readwrite", (store) => store.add(sessao));
  return sessao;
}

export function buscarSessaoPorId(id) {
  return executar(STORE_SESSOES, "readonly", (store) => store.get(id));
}

// Grava a sessão inteira (usado para salvar o progresso).
export async function salvarSessao(sessao) {
  const atualizada = { ...sessao, atualizadaEm: Date.now() };
  await executar(STORE_SESSOES, "readwrite", (store) => store.put(atualizada));
  return atualizada;
}

// Devolve a sessão interrompida, se existir (ou null).
export async function buscarSessaoEmAndamento() {
  const lista = await executar(STORE_SESSOES, "readonly", (store) =>
    store.index("status").getAll(STATUS_EM_ANDAMENTO),
  );
  if (lista.length === 0) return null;
  // Se por algum motivo houver mais de uma, pega a mais recente.
  return lista.sort((a, b) => b.atualizadaEm - a.atualizadaEm)[0];
}

export async function concluirSessao(id) {
  const sessao = await buscarSessaoPorId(id);
  if (!sessao) throw new Error(`Sessão não encontrada: ${id}`);
  return salvarSessao({
    ...sessao,
    status: STATUS_CONCLUIDA,
    concluidaEm: Date.now(),
  });
}

// Histórico: sessões concluídas, da mais recente para a mais antiga.
export async function listarSessoesConcluidas() {
  const lista = await executar(STORE_SESSOES, "readonly", (store) =>
    store.index("status").getAll(STATUS_CONCLUIDA),
  );
  return lista.sort((a, b) => b.iniciadaEm - a.iniciadaEm);
}

// Apaga uma sessão de vez. Usado só quando o usuário descarta
// um treino em andamento.
export function descartarSessao(id) {
  return executar(STORE_SESSOES, "readwrite", (store) => store.delete(id));
}