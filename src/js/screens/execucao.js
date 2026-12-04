// Tela de execução do treino: marcar exercícios, concluir ou descartar.
// Cada marcação é gravada na hora no banco (salvamento automático).

import {
  buscarSessaoPorId,
  salvarSessao,
  concluirSessao,
  descartarSessao,
  STATUS_EM_ANDAMENTO,
} from "../db/sessionsRepository.js";
import { escaparHtml } from "../utils/html.js";
import { confirmar } from "../components/confirmar.js";
import { detalhesExercicio } from "../utils/formato.js";

function telaMensagem(titulo, texto) {
  const secao = document.createElement("section");
  secao.innerHTML = `
    <a href="#/treinos" class="link-voltar">← Voltar</a>
    <h1 class="tela__titulo">${escaparHtml(titulo)}</h1>
    <p class="tela__vazio">${escaparHtml(texto)}</p>
  `;
  return secao;
}

// Monta a linha de detalhes: "4 × 10 · 30 kg · descanso 60 s".

function htmlItem(ex, indice) {
  const detalhes = detalhesExercicio(ex);
  const imagem = ex.imagens && ex.imagens[0]
    ? `<img class="item-treino__imagem" src="${escaparHtml(ex.imagens[0])}" alt="" loading="lazy" />`
    : "";
  return `
    <label class="item-treino ${ex.concluido ? "item-treino--feito" : ""}">
      <input type="checkbox" data-indice="${indice}" ${ex.concluido ? "checked" : ""} />
      ${imagem}
      <span>
        <span class="item-treino__nome">${escaparHtml(ex.nome)}</span>
        ${detalhes ? `<span class="item-treino__detalhe">${escaparHtml(detalhes)}</span>` : ""}
        ${ex.observacoes ? `<span class="item-treino__obs">${escaparHtml(ex.observacoes)}</span>` : ""}
      </span>
    </label>
  `;
}

export async function renderExecucao(id) {
  const sessao = await buscarSessaoPorId(id);

  if (!sessao) {
    return telaMensagem("Treino não encontrado", "Este treino não existe ou foi descartado.");
  }
  if (sessao.status !== STATUS_EM_ANDAMENTO) {
    return telaMensagem("Treino já concluído", "Você pode ver os treinos concluídos na aba Histórico.");
  }

  const secao = document.createElement("section");
  secao.innerHTML = `
    <a href="#/treinos" class="link-voltar">← Voltar (o treino continua salvo)</a>
    <h1 class="tela__titulo">Treino ${escaparHtml(sessao.nomeFicha)}</h1>

    <p class="progresso" aria-live="polite"></p>
    <div class="progresso__barra"><div class="progresso__preenchimento"></div></div>

    <div class="lista-itens">
      ${sessao.exercicios.map(htmlItem).join("")}
    </div>

    <p class="formulario__erro" role="alert" hidden></p>

    <div class="execucao__acoes">
      <button type="button" class="botao" data-acao="concluir">Concluir treino</button>
      <button type="button" class="botao botao--perigo" data-acao="descartar">Descartar treino</button>
    </div>
  `;

  const textoProgresso = secao.querySelector(".progresso");
  const preenchimento = secao.querySelector(".progresso__preenchimento");
  const erro = secao.querySelector(".formulario__erro");

  function atualizarProgresso() {
    const total = sessao.exercicios.length;
    const feitos = sessao.exercicios.filter((e) => e.concluido).length;
    textoProgresso.textContent = `${feitos} de ${total} exercícios`;
    preenchimento.style.width = `${total === 0 ? 0 : (feitos / total) * 100}%`;
  }

  function mostrarErro(mensagem) {
    erro.textContent = mensagem;
    erro.hidden = false;
  }

  // Depois de concluir ou descartar, nenhuma gravação pode mais
  // acontecer: ela desfaria a conclusão ou recriaria o treino apagado.
  let encerrada = false;

  // Fila de gravações: uma de cada vez, em ordem. Se uma falhar, a
  // seguinte ainda é tentada, e quem chamou recebe o erro da sua.
  let fila = Promise.resolve();
  function salvarNaFila() {
    const tarefa = fila.then(() => (encerrada ? null : salvarSessao(sessao)));
    fila = tarefa.catch(() => {});
    return tarefa;
  }

  // Reforço: grava de novo quando o app sai da tela (home, troca de
  // app, bloqueio) ou a página é fechada.
  function limparOuvintes() {
    document.removeEventListener("visibilitychange", aoMudarVisibilidade);
    window.removeEventListener("pagehide", salvarAoSair);
  }
  function salvarAoSair() {
    // Esta tela já foi trocada por outra: não há mais o que salvar.
    if (!secao.isConnected) {
      limparOuvintes();
      return;
    }
    salvarNaFila().catch((e) => console.error(e));
  }
  function aoMudarVisibilidade() {
    if (document.visibilityState === "hidden") salvarAoSair();
  }
  document.addEventListener("visibilitychange", aoMudarVisibilidade);
  window.addEventListener("pagehide", salvarAoSair);

  atualizarProgresso();

  // Marcar / desmarcar um exercício.
  secao.addEventListener("change", async (evento) => {
    const caixa = evento.target;
    if (!caixa.matches("input[type=checkbox][data-indice]")) return;

    const indice = Number(caixa.dataset.indice);
    const novoValor = caixa.checked;
    const linha = caixa.closest(".item-treino");

    erro.hidden = true;
    sessao.exercicios[indice].concluido = novoValor;
    linha.classList.toggle("item-treino--feito", novoValor);
    atualizarProgresso();

    try {
      await salvarNaFila();
    } catch (e) {
      console.error(e);
      // Não deixa a tela mostrar algo que não foi salvo.
      sessao.exercicios[indice].concluido = !novoValor;
      caixa.checked = !novoValor;
      linha.classList.toggle("item-treino--feito", !novoValor);
      atualizarProgresso();
      mostrarErro("Não foi possível salvar a marcação. Tente novamente.");
    }
  });

  secao.addEventListener("click", async (evento) => {
    const botao = evento.target.closest("[data-acao]");
    if (!botao) return;
    erro.hidden = true;

    if (botao.dataset.acao === "concluir") {
      const faltam = sessao.exercicios.filter((e) => !e.concluido).length;
      if (faltam > 0) {
        const ok = await confirmar({
          titulo: "Concluir treino?",
          texto: `Ainda ${faltam === 1 ? "há 1 exercício não marcado" : `há ${faltam} exercícios não marcados`}. Deseja concluir mesmo assim?`,
          rotuloConfirmar: "Concluir",
        });
        if (!ok) return;
      }

      botao.disabled = true;
      try {
        await salvarNaFila(); // garante que tudo foi gravado antes
        encerrada = true;
        await concluirSessao(sessao.id);
        limparOuvintes();
        window.location.replace("#/historico");
      } catch (e) {
        console.error(e);
        encerrada = false;
        mostrarErro("Não foi possível concluir o treino. Tente novamente.");
        botao.disabled = false;
      }
    }

    if (botao.dataset.acao === "descartar") {
      const ok = await confirmar({
        titulo: "Descartar este treino?",
        texto:
          "O progresso deste treino será apagado e ele não aparecerá no Histórico. Esta ação não pode ser desfeita.",
        rotuloConfirmar: "Descartar",
        perigo: true,
      });
      if (!ok) return;

      botao.disabled = true;
      try {
        encerrada = true;
        await descartarSessao(sessao.id);
        limparOuvintes();
        window.location.replace("#/treinos");
      } catch (e) {
        console.error(e);
        encerrada = false;
        mostrarErro("Não foi possível descartar o treino. Tente novamente.");
        botao.disabled = false;
      }
    }
  });

  return secao;
}