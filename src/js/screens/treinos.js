// Tela Treinos: lista as fichas, inicia treinos, arquiva/restaura.

import {
  listarFichas,
  arquivarFicha,
  excluirFicha,
} from "../db/workoutsRepository.js";

import { escaparHtml } from "../utils/html.js";
import { confirmar } from "../components/confirmar.js";
import { criarBannerSessao } from "../components/bannerSessao.js";
import { iniciarTreino } from "../services/iniciarTreino.js";

function resumoExercicios(ficha) {
  const total = ficha.exercicios.length;
  if (total === 0) return "Nenhum exercício cadastrado";

  const rotulo = total === 1 ? "exercício" : "exercícios";
  const nomes = ficha.exercicios.map((ex) => ex.nome).join(", ");
  return `${total} ${rotulo}: ${nomes}`;
}

function htmlCartaoAtivo(ficha) {
  const semExercicios = ficha.exercicios.length === 0;
  return `
    <article class="cartao">
      <div class="cartao__topo">
        <h2 class="cartao__titulo">${escaparHtml(ficha.nome)}</h2>
        <div class="cartao__acoes">
          <button type="button" class="botao botao--secundario botao--pequeno"
                  data-acao="arquivar" data-id="${escaparHtml(ficha.id)}">Arquivar</button>
          <a href="#/treinos/editar/${encodeURIComponent(ficha.id)}"
             class="botao botao--secundario botao--pequeno">Editar</a>
        </div>
      </div>
      <p class="cartao__texto">${escaparHtml(resumoExercicios(ficha))}</p>
      <div class="formulario__zona-perigo">
        <button type="button" class="botao"
                data-acao="iniciar" data-id="${escaparHtml(ficha.id)}"
                ${semExercicios ? "disabled" : ""}>Iniciar treino</button>
        ${semExercicios ? `<p class="dica">Adicione exercícios em Editar para poder iniciar.</p>` : ""}
      </div>
    </article>
  `;
}

function htmlCartaoArquivado(ficha) {
  return `
    <article class="cartao cartao--arquivado">
      <div class="cartao__topo">
        <h2 class="cartao__titulo">${escaparHtml(ficha.nome)}</h2>
        <div class="cartao__acoes">
          <button type="button" class="botao botao--secundario botao--pequeno"
                  data-acao="restaurar" data-id="${escaparHtml(ficha.id)}">Restaurar</button>
          <button type="button" class="botao botao--perigo botao--pequeno"
                  data-acao="excluir" data-id="${escaparHtml(ficha.id)}"
                  data-nome="${escaparHtml(ficha.nome)}">Excluir</button>
        </div>
      </div>
      <p class="cartao__texto">${escaparHtml(resumoExercicios(ficha))}</p>
    </article>
  `;
}

export async function renderTreinos() {
  const todas = await listarFichas({ incluirArquivadas: true });
  const ativas = todas.filter((f) => !f.arquivada);
  const arquivadas = todas.filter((f) => f.arquivada);

  const corpoAtivas =
    ativas.length === 0
      ? `<p class="tela__vazio">Nenhuma ficha ativa. Toque em "+ Nova ficha" para começar.</p>`
      : ativas.map(htmlCartaoAtivo).join("");

  const blocoArquivadas =
    arquivadas.length === 0
      ? ""
      : `
        <details class="arquivadas">
          <summary>Arquivadas (${arquivadas.length})</summary>
          ${arquivadas.map(htmlCartaoArquivado).join("")}
        </details>
      `;

  const secao = document.createElement("section");
  secao.innerHTML = `
    <div class="tela__cabecalho">
      <h1 class="tela__titulo">Treinos</h1>
      <a href="#/treinos/nova" class="botao botao--pequeno">+ Nova ficha</a>
    </div>
    ${corpoAtivas}
    ${blocoArquivadas}
  `;

    try {
    const banner = await criarBannerSessao();
    if (banner) secao.querySelector(".tela__cabecalho").after(banner);
  } catch (e) {
    console.error(e);
  }

  // Redesenha a tela atual depois de uma ação (o hash não muda,
  // então avisamos o roteador com um evento).
  function recarregar() {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  secao.addEventListener("click", async (evento) => {
    const botao = evento.target.closest("[data-acao]");
    if (!botao) return;

    const { acao, id, nome } = botao.dataset;
    botao.disabled = true;

    try {
         if (acao === "iniciar") {
        const iniciou = await iniciarTreino(id);
        if (!iniciou) botao.disabled = false;
      } else if (acao === "arquivar") {
        await arquivarFicha(id, true);
        recarregar();
      } else if (acao === "restaurar") {
        await arquivarFicha(id, false);
        recarregar();
      } else if (acao === "excluir") {
        const ok = await confirmar({
          titulo: `Excluir a ficha "${nome}"?`,
          texto:
            "A ficha deixará de aparecer na lista. Os treinos que você já realizou com ela continuam no Histórico.",
          rotuloConfirmar: "Excluir",
          perigo: true,
        });
        if (ok) {
          await excluirFicha(id);
          recarregar();
        } else {
          botao.disabled = false;
        }
      }
    } catch (e) {
      console.error(e);
      botao.disabled = false;
      alert("Não foi possível concluir a ação. Tente novamente.");
    }
  });

  return secao;
}