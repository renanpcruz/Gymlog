// Ao abrir o app, oferece continuar um treino que ficou em andamento.

import { buscarSessaoEmAndamento } from "../db/sessionsRepository.js";
import { confirmar } from "../components/confirmar.js";

const PREFIXO_EXECUCAO = "#/treinos/executar/";

export async function oferecerRetomada() {
  try {
    // Já está na tela do treino: não precisa perguntar.
    if (window.location.hash.startsWith(PREFIXO_EXECUCAO)) return;

    const sessao = await buscarSessaoEmAndamento();
    if (!sessao) return;

    // O usuário pode ter navegado enquanto o banco respondia.
    if (window.location.hash.startsWith(PREFIXO_EXECUCAO)) return;

    const total = sessao.exercicios.length;
    const feitos = sessao.exercicios.filter((e) => e.concluido).length;

    const continuar = await confirmar({
      titulo: "Continuar treino?",
      texto: `Você deixou o treino "${sessao.nomeFicha}" em andamento (${feitos} de ${total} exercícios marcados). Deseja continuar de onde parou?`,
      rotuloConfirmar: "Continuar",
    });

    if (continuar) {
      window.location.hash = `${PREFIXO_EXECUCAO}${encodeURIComponent(sessao.id)}`;
    }
  } catch (e) {
    // Falhar aqui nunca deve impedir o app de abrir.
    console.error(e);
  }
}