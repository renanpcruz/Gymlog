// Tela Início: aviso de treino em andamento, resumo e acesso rápido.

import { listarFichas } from "../db/workoutsRepository.js";
import { listarSessoesConcluidas } from "../db/sessionsRepository.js";
import { criarBannerSessao } from "../components/bannerSessao.js";
import { iniciarTreino } from "../services/iniciarTreino.js";
import { escaparHtml } from "../utils/html.js";
import { formatarData } from "../utils/formato.js";

const SETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;

function htmlAtalho(ficha) {
  const total = ficha.exercicios.length;
  const rotulo = total === 1 ? "exercício" : "exercícios";
  return `
    <div class="atalho">
      <div class="atalho__info">
        <span class="atalho__nome">Ficha ${escaparHtml(ficha.nome)}</span>
        <span class="atalho__detalhe">${total} ${rotulo}</span>
      </div>
      <button type="button" class="botao botao--pequeno"
              data-acao="iniciar" data-id="${escaparHtml(ficha.id)}">Iniciar</button>
    </div>
  `;
}

function htmlUltimoTreino(sessao) {
  const total = sessao.exercicios.length;
  const feitos = sessao.exercicios.filter((e) => e.concluido).length;
  return `
    <section class="secao">
      <h2 class="secao__titulo">Último treino</h2>
      <a href="#/historico/${encodeURIComponent(sessao.id)}" class="cartao cartao--link">
        <div class="cartao__topo">
          <h3 class="cartao__titulo">Treino ${escaparHtml(sessao.nomeFicha)}</h3>
          <span class="cartao__data">${escaparHtml(formatarData(sessao.iniciadaEm))}</span>
        </div>
        <p class="cartao__texto">${feitos} de ${total} exercícios</p>
      </a>
    </section>
  `;
}

function htmlAtalhos(ativas, temTreinoEmAndamento) {
  // Com treino em andamento, o aviso já oferece "Continuar".
  if (temTreinoEmAndamento) return "";

  if (ativas.length === 0) {
    return `
      <section class="secao">
        <h2 class="secao__titulo">Começar um treino</h2>
        <p class="tela__vazio">
          Você ainda não tem fichas.
          <a href="#/treinos/nova">Crie a primeira</a>.
        </p>
      </section>
    `;
  }

  const comExercicios = ativas.filter((f) => f.exercicios.length > 0);
  if (comExercicios.length === 0) {
    return `
      <section class="secao">
        <h2 class="secao__titulo">Começar um treino</h2>
        <p class="tela__vazio">
          Suas fichas ainda não têm exercícios.
          <a href="#/treinos">Cadastre na aba Treinos</a>.
        </p>
      </section>
    `;
  }

  return `
    <section class="secao">
      <h2 class="secao__titulo">Começar um treino</h2>
      <div class="atalhos">${comExercicios.map(htmlAtalho).join("")}</div>
    </section>
  `;
}

export async function renderInicio() {
  const [fichas, concluidas] = await Promise.all([
    listarFichas(), // só as ativas (sem arquivadas nem excluídas)
    listarSessoesConcluidas(), // da mais recente para a mais antiga
  ]);

  let banner = null;
  try {
    banner = await criarBannerSessao();
  } catch (e) {
    console.error(e);
  }

  const limite = Date.now() - SETE_DIAS_MS;
  const ultimos7 = concluidas.filter((s) => s.concluidaEm >= limite).length;

  const secao = document.createElement("section");
  secao.innerHTML = `
    <h1 class="tela__titulo">Início</h1>

    <div class="estatisticas">
      <div class="estatistica">
        <span class="estatistica__valor">${ultimos7}</span>
        <span class="estatistica__rotulo">nos últimos 7 dias</span>
      </div>
      <div class="estatistica">
        <span class="estatistica__valor">${concluidas.length}</span>
        <span class="estatistica__rotulo">treinos concluídos</span>
      </div>
    </div>

    ${htmlAtalhos(fichas, banner !== null)}
    ${concluidas.length > 0 ? htmlUltimoTreino(concluidas[0]) : ""}
  `;

  if (banner) secao.querySelector(".tela__titulo").after(banner);

  secao.addEventListener("click", async (evento) => {
    const botao = evento.target.closest('[data-acao="iniciar"]');
    if (!botao) return;

    botao.disabled = true;
    try {
      const iniciou = await iniciarTreino(botao.dataset.id);
      if (!iniciou) botao.disabled = false;
    } catch (e) {
      console.error(e);
      botao.disabled = false;
      alert("Não foi possível iniciar o treino. Tente novamente.");
    }
  });

  return secao;
}