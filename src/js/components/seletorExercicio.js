// Tela cheia para escolher um exercício da biblioteca.
// Devolve uma Promise com o exercício escolhido, ou null se o usuário cancelar.

import biblioteca from "../data/exercicios.json";
import { escaparHtml } from "../utils/html.js";

const GRUPOS = [...new Set(biblioteca.map((e) => e.grupo))].sort((a, b) =>
  a.localeCompare(b, "pt-BR"),
);

export function escolherDaBiblioteca() {
  return new Promise((resolve) => {
    const tela = document.createElement("div");
    tela.className = "seletor";
    tela.innerHTML = `
      <header class="seletor__topo">
        <button type="button" class="botao botao--secundario botao--pequeno" data-acao="fechar">← Voltar</button>
        <h2 class="seletor__titulo">Escolher exercício</h2>
      </header>
      <div class="seletor__filtros">
        <input type="search" class="seletor__busca" placeholder="Buscar pelo nome" />
        <div class="seletor__grupos" role="group" aria-label="Filtrar por grupo">
          <button type="button" class="chip chip--ativo" data-grupo="">Todos</button>
          ${GRUPOS.map((g) => `<button type="button" class="chip" data-grupo="${escaparHtml(g)}">${escaparHtml(g)}</button>`).join("")}
        </div>
      </div>
      <ul class="seletor__lista"></ul>
    `;
    document.body.append(tela);
    document.body.classList.add("sem-rolagem");

    const busca = tela.querySelector(".seletor__busca");
    const lista = tela.querySelector(".seletor__lista");
    let grupoAtivo = "";

    function desenhar() {
      const termo = busca.value.trim().toLowerCase();
      const filtrados = biblioteca.filter(
        (e) =>
          (!grupoAtivo || e.grupo === grupoAtivo) &&
          e.nome.toLowerCase().includes(termo),
      );

      lista.innerHTML =
        filtrados.length === 0
          ? `<li class="tela__vazio">Nenhum exercício encontrado.</li>`
          : filtrados
              .map(
                (e) => `
                <li>
                  <button type="button" class="seletor__item" data-id="${escaparHtml(e.id)}">
                    <img src="${escaparHtml(e.imagens[0] ?? "")}" alt="" loading="lazy" class="seletor__imagem" />
                    <span>
                      <span class="seletor__nome">${escaparHtml(e.nome)}</span>
                      <span class="seletor__grupo">${escaparHtml(e.grupo)}</span>
                    </span>
                  </button>
                </li>`,
              )
              .join("");
    }

    function fechar(resultado) {
      document.body.classList.remove("sem-rolagem");
      tela.remove();
      resolve(resultado);
    }

    busca.addEventListener("input", desenhar);

    tela.addEventListener("click", (evento) => {
      if (evento.target.closest('[data-acao="fechar"]')) return fechar(null);

      const chip = evento.target.closest(".chip");
      if (chip) {
        grupoAtivo = chip.dataset.grupo;
        tela.querySelectorAll(".chip").forEach((c) =>
          c.classList.toggle("chip--ativo", c === chip),
        );
        return desenhar();
      }

      const item = evento.target.closest(".seletor__item");
      if (item) {
        const escolhido = biblioteca.find((e) => e.id === item.dataset.id);
        fechar(escolhido ?? null);
      }
    });

    desenhar();
    busca.focus();
  });
}