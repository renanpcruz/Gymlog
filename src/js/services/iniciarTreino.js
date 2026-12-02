// Regra única para iniciar um treino. Usada pelas telas Início e Treinos.
// Devolve true se levou o usuário à tela de execução, ou false se nada
// foi iniciado (para a tela reativar o botão).

import { buscarFichaPorId } from "../db/workoutsRepository.js";
import {
  criarSessao,
  buscarSessaoEmAndamento,
} from "../db/sessionsRepository.js";
import { confirmar } from "../components/confirmar.js";

function irParaExecucao(idSessao) {
  window.location.hash = `#/treinos/executar/${encodeURIComponent(idSessao)}`;
}

export async function iniciarTreino(fichaId) {
  // Só pode haver um treino em andamento por vez.
  const emAndamento = await buscarSessaoEmAndamento();
  if (emAndamento) {
    const continuar = await confirmar({
      titulo: "Treino em andamento",
      texto: `Você já tem o treino "${emAndamento.nomeFicha}" em andamento. Deseja continuá-lo? Para começar outro, descarte esse antes.`,
      rotuloConfirmar: "Continuar",
    });
    if (continuar) irParaExecucao(emAndamento.id);
    return continuar;
  }

  const ficha = await buscarFichaPorId(fichaId);
  if (!ficha || ficha.excluida || ficha.exercicios.length === 0) return false;

  const sessao = await criarSessao({
    workoutId: ficha.id,
    nomeFicha: ficha.nome,
    exercicios: ficha.exercicios,
  });
  irParaExecucao(sessao.id);
  return true;
}