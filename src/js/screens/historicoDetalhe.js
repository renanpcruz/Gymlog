// Detalhes de um treino concluído: o que foi feito e o que não foi.

import {
  buscarSessaoPorId,
  STATUS_CONCLUIDA,
} from "../db/sessionsRepository.js";
import { escaparHtml } from "../utils/html.js";
import {
  formatarDataHora,
  formatarDuracao,
  detalhesExercicio,
} from "../utils/formato.js";

function telaMensagem(titulo, texto) {
  const secao = document.createElement("section");
  secao.innerHTML = `
    <a href="#/historico" class="link-voltar">← Voltar</a>
    <h1 class="tela__titulo">${escaparHtml(titulo)}</h1>
    <p class="tela__vazio">${escaparHtml(texto)}</p>
  `;
  return secao;
}

function htmlItem(ex) {
  const detalhes = detalhesExercicio(ex);
  const feito = Boolean(ex.concluido);
  const imagem = ex.imagens && ex.imagens[0]
    ? `<img class="item-treino__imagem" src="${escaparHtml(ex.imagens[0])}" alt="" loading="lazy" />`
    : "";
  return `
    <div class="item-treino item-treino--estatico ${feito ? "" : "item-treino--pulado"}">
      <span class="item-treino__marca ${feito ? "item-treino__marca--feito" : ""}"
            role="img" aria-label="${feito ? "Feito" : "Não feito"}">${feito ? "✓" : "○"}</span>
      ${imagem}
      <span>
        <span class="item-treino__nome">${escaparHtml(ex.nome)}</span>
        ${detalhes ? `<span class="item-treino__detalhe">${escaparHtml(detalhes)}</span>` : ""}
        ${ex.observacoes ? `<span class="item-treino__obs">${escaparHtml(ex.observacoes)}</span>` : ""}
      </span>
    </div>
  `;
}

export async function renderHistoricoDetalhe(id) {
  const sessao = await buscarSessaoPorId(id);

  if (!sessao) {
    return telaMensagem("Treino não encontrado", "Este treino não existe no histórico.");
  }
  if (sessao.status !== STATUS_CONCLUIDA) {
    return telaMensagem(
      "Treino ainda em andamento",
      "Este treino ainda não foi concluído. Continue-o pela aba Treinos ou pelo aviso na tela Início.",
    );
  }

  const total = sessao.exercicios.length;
  const feitos = sessao.exercicios.filter((e) => e.concluido).length;
  const duracao = formatarDuracao(sessao.iniciadaEm, sessao.concluidaEm);

  const secao = document.createElement("section");
  secao.innerHTML = `
    <a href="#/historico" class="link-voltar">← Voltar</a>
    <h1 class="tela__titulo">Treino ${escaparHtml(sessao.nomeFicha)}</h1>

    <div class="resumo-treino">
      <span>${escaparHtml(formatarDataHora(sessao.iniciadaEm))}</span>
      ${duracao ? `<span>Duração: ${escaparHtml(duracao)}</span>` : ""}
      <span>${feitos} de ${total} exercícios feitos</span>
    </div>

    <div class="lista-itens">
      ${sessao.exercicios.map(htmlItem).join("")}
    </div>
  `;
  return secao;
}