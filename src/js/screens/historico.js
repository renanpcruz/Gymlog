// Tela Histórico: lista os treinos concluídos, do mais recente ao mais antigo.
// Tudo vem da própria sessão (cópia da ficha), então o histórico não
// depende de a ficha original ainda existir.

import { listarSessoesConcluidas } from "../db/sessionsRepository.js";
import { escaparHtml } from "../utils/html.js";
import { formatarData, formatarDuracao } from "../utils/formato.js";

function htmlCartao(sessao) {
  const total = sessao.exercicios.length;
  const feitos = sessao.exercicios.filter((e) => e.concluido).length;
  const duracao = formatarDuracao(sessao.iniciadaEm, sessao.concluidaEm);

  const info = [`${feitos} de ${total} exercícios`];
  if (duracao) info.push(duracao);

  return `
    <a href="#/historico/${encodeURIComponent(sessao.id)}" class="cartao cartao--link">
      <div class="cartao__topo">
        <h2 class="cartao__titulo">Treino ${escaparHtml(sessao.nomeFicha)}</h2>
        <span class="cartao__data">${escaparHtml(formatarData(sessao.iniciadaEm))}</span>
      </div>
      <p class="cartao__texto">${escaparHtml(info.join(" · "))}</p>
    </a>
  `;
}

export async function renderHistorico() {
  const sessoes = await listarSessoesConcluidas();

  const corpo =
    sessoes.length === 0
      ? `<p class="tela__vazio">Nenhum treino concluído ainda. <a href="#/treinos">Vá para Treinos</a> para iniciar um.</p>`
      : sessoes.map(htmlCartao).join("");

  const secao = document.createElement("section");
  secao.innerHTML = `
    <h1 class="tela__titulo">Histórico</h1>
    ${corpo}
  `;
  return secao;
}