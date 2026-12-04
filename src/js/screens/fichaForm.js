// Formulário de ficha: serve para criar (sem id) e para editar (com id).

import {
  criarFicha,
  buscarFichaPorId,
  atualizarFicha,
  listarFichas,
  excluirFicha,
} from "../db/workoutsRepository.js";
import { confirmar } from "../components/confirmar.js";
import { escolherDaBiblioteca } from "../components/seletorExercicio.js";
import { escaparHtml } from "../utils/html.js";
import { gerarId } from "../utils/id.js";

const NOMES_SUGERIDOS = ["A", "B", "C"];

// Sugere o primeiro nome livre entre A, B e C (ou vazio se todos em uso).
async function sugerirNome() {
  const fichas = await listarFichas({ incluirArquivadas: true });
  const emUso = new Set(fichas.map((f) => f.nome.trim().toUpperCase()));
  return NOMES_SUGERIDOS.find((nome) => !emUso.has(nome)) ?? "";
}

// Bloco de imagem do exercício (só aparece se houver imagem).
function htmlImagens(ex) {
  if (!ex.imagens || ex.imagens.length === 0) return "";
  return `
    <div class="exercicio__imagens">
      ${ex.imagens.map((src) => `<img src="${escaparHtml(src)}" alt="" loading="lazy" />`).join("")}
    </div>`;
}

// HTML de um bloco de exercício (com os valores atuais, se houver).
// Guarda grupo e imagens em data-* ou em campos ocultos, para não se perderem ao salvar.
function htmlExercicio(ex) {
  return `
    <div class="exercicio" data-id="${escaparHtml(ex.id)}"
         data-grupo="${escaparHtml(ex.grupo ?? "")}"
         data-imagens="${escaparHtml(JSON.stringify(ex.imagens ?? []))}" role="group">
      <div class="exercicio__topo">
        <span class="exercicio__numero"></span>
        <button type="button" class="botao botao--perigo botao--pequeno"
                data-acao="remover">Remover</button>
      </div>
      ${htmlImagens(ex)}
      <label class="campo">Nome do exercício
        <input type="text" name="nome" maxlength="80"
               value="${escaparHtml(ex.nome ?? "")}" placeholder="ex.: Supino reto" />
      </label>
      <div class="campo-grupo">
        <label class="campo">Séries
          <input type="number" name="series" min="1" step="1" inputmode="numeric"
                 value="${escaparHtml(ex.series ?? "")}" />
        </label>
        <label class="campo">Repetições
          <input type="text" name="repeticoes" maxlength="20"
                 value="${escaparHtml(ex.repeticoes ?? "")}" placeholder="ex.: 10" />
        </label>
        <label class="campo">Carga
          <input type="text" name="carga" maxlength="20"
                 value="${escaparHtml(ex.carga ?? "")}" placeholder="ex.: 30 kg" />
        </label>
        <label class="campo">Descanso (segundos)
          <input type="number" name="descanso" min="0" step="1" inputmode="numeric"
                 value="${escaparHtml(ex.descanso ?? "")}" />
        </label>
      </div>
      <label class="campo">Observações
        <textarea name="observacoes" rows="2" maxlength="300">${escaparHtml(
          ex.observacoes ?? "",
        )}</textarea>
      </label>
    </div>
  `;
}

function telaNaoEncontrada() {
  const secao = document.createElement("section");
  secao.innerHTML = `
    <a href="#/treinos" class="link-voltar">← Voltar</a>
    <h1 class="tela__titulo">Ficha não encontrada</h1>
    <p class="tela__vazio">Esta ficha não existe ou foi removida.</p>
  `;
  return secao;
}

// Número inteiro >= minimo, ou null se o campo estiver vazio.
// Devolve undefined se o valor for inválido.
function lerInteiro(texto, minimo) {
  if (texto === "") return null;
  const numero = Number(texto);
  if (!Number.isInteger(numero) || numero < minimo) return undefined;
  return numero;
}

export async function renderFichaForm(id) {
  let ficha = null;
  if (id) {
    ficha = await buscarFichaPorId(id);
    if (!ficha || ficha.excluida) return telaNaoEncontrada();
  }

  const nomeInicial = ficha ? ficha.nome : await sugerirNome();
  const exerciciosIniciais = ficha ? ficha.exercicios : [{ id: gerarId() }];

  const secao = document.createElement("section");
  secao.innerHTML = `
    <a href="#/treinos" class="link-voltar">← Voltar</a>
    <h1 class="tela__titulo">${ficha ? "Editar ficha" : "Nova ficha"}</h1>

    <form class="formulario" novalidate>
      <label class="campo">Nome da ficha
        <input type="text" name="nomeFicha" maxlength="40"
               value="${escaparHtml(nomeInicial)}" placeholder="ex.: A" />
      </label>

      <h2 class="formulario__secao">Exercícios</h2>
      <div class="lista-exercicios">
        ${exerciciosIniciais.map(htmlExercicio).join("")}
      </div>
      <div class="formulario__adicionar">
        <button type="button" class="botao botao--secundario" data-acao="adicionar">
          + Exercício em branco
        </button>
        <button type="button" class="botao botao--secundario" data-acao="biblioteca">
          Escolher da biblioteca
        </button>
      </div>

      <p class="formulario__erro" role="alert" hidden></p>

      <div class="formulario__acoes">
        <a href="#/treinos" class="botao botao--secundario">Cancelar</a>
        <button type="submit" class="botao">Salvar</button>
      </div>

      ${
        ficha
          ? `<div class="formulario__zona-perigo">
               <button type="button" class="botao botao--perigo" data-acao="excluir-ficha">
                 Excluir ficha
               </button>
             </div>`
          : ""
      }
    </form>
  `;

  const form = secao.querySelector("form");
  const lista = secao.querySelector(".lista-exercicios");
  const erro = secao.querySelector(".formulario__erro");

  function renumerar() {
    lista.querySelectorAll(".exercicio").forEach((el, i) => {
      el.querySelector(".exercicio__numero").textContent = `Exercício ${i + 1}`;
    });
  }

  function mostrarErro(mensagem) {
    erro.textContent = mensagem;
    erro.hidden = false;
  }

  renumerar();

  form.addEventListener("click", async (evento) => {
    const botao = evento.target.closest("[data-acao]");
    if (!botao) return;

    if (botao.dataset.acao === "adicionar") {
      lista.insertAdjacentHTML("beforeend", htmlExercicio({ id: gerarId() }));
      renumerar();
      lista.lastElementChild.querySelector('[name="nome"]').focus();
    }

    if (botao.dataset.acao === "biblioteca") {
      const escolhido = await escolherDaBiblioteca();
      if (!escolhido) return;
      // Preenche o nome e as imagens, sem apagar o que já está digitado.
      lista.insertAdjacentHTML(
        "beforeend",
        htmlExercicio({
          id: gerarId(),
          nome: escolhido.nome,
          grupo: escolhido.grupo,
          imagens: escolhido.imagens,
        }),
      );
      renumerar();
      lista.lastElementChild.querySelector('[name="series"]').focus();
    }

    if (botao.dataset.acao === "remover") {
      botao.closest(".exercicio").remove();
      renumerar();
    }

    if (botao.dataset.acao === "excluir-ficha") {
      confirmar({
        titulo: `Excluir a ficha "${ficha.nome}"?`,
        texto:
          "A ficha deixará de aparecer na lista. Os treinos que você já realizou com ela continuam no Histórico.",
        rotuloConfirmar: "Excluir",
        perigo: true,
      }).then(async (ok) => {
        if (!ok) return;
        try {
          await excluirFicha(ficha.id);
          window.location.replace("#/treinos");
        } catch (e) {
          console.error(e);
          mostrarErro("Não foi possível excluir. Tente novamente.");
        }
      });
    }
  });

  // Lê os exercícios da tela, incluindo grupo e imagens guardados no bloco.
  function lerExercicios() {
    const exercicios = [];
    const blocos = [...lista.querySelectorAll(".exercicio")];

    for (const [i, el] of blocos.entries()) {
      const valor = (campo) => el.querySelector(`[name="${campo}"]`).value.trim();
      const posicao = `Exercício ${i + 1}`;

      if (valor("nome") === "") {
        return { erro: `${posicao}: informe o nome do exercício.` };
      }
      const series = lerInteiro(valor("series"), 1);
      if (series === undefined) {
        return { erro: `${posicao}: séries deve ser um número inteiro maior que 0.` };
      }
      const descanso = lerInteiro(valor("descanso"), 0);
      if (descanso === undefined) {
        return { erro: `${posicao}: descanso deve ser um número inteiro (segundos).` };
      }

      const grupo = el.dataset.grupo || null;
      const imagens = JSON.parse(el.dataset.imagens || "[]");

      exercicios.push({
        id: el.dataset.id,
        nome: valor("nome"),
        series,
        repeticoes: valor("repeticoes"),
        carga: valor("carga"),
        descanso,
        observacoes: valor("observacoes"),
        grupo,
        imagens,
      });
    }
    return { exercicios };
  }

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    erro.hidden = true;

    const nome = form.elements.nomeFicha.value.trim();
    if (nome === "") {
      mostrarErro("Informe o nome da ficha.");
      return;
    }

    const leitura = lerExercicios();
    if (leitura.erro) {
      mostrarErro(leitura.erro);
      return;
    }

    const botaoSalvar = form.querySelector('button[type="submit"]');
    botaoSalvar.disabled = true;

    try {
      if (ficha) {
        await atualizarFicha(ficha.id, { nome, exercicios: leitura.exercicios });
      } else {
        const existentes = await listarFichas({ incluirArquivadas: true });
        const ordem = existentes.reduce((maior, f) => Math.max(maior, f.ordem), 0) + 1;
        await criarFicha({ nome, exercicios: leitura.exercicios, ordem });
      }
      window.location.replace("#/treinos");
    } catch (e) {
      console.error(e);
      mostrarErro("Não foi possível salvar. Tente novamente.");
      botaoSalvar.disabled = false;
    }
  });

  return secao;
}