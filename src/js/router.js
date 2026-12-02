// Roteador: decide qual tela mostrar de acordo com o hash da URL.
// Agora aceita endereços com parâmetros (ex.: /treinos/editar/:id)
// e telas que buscam dados antes de aparecer (funções async).

import { renderInicio } from "./screens/inicio.js";
import { renderTreinos } from "./screens/treinos.js";
import { renderFichaForm } from "./screens/fichaForm.js";
import { renderHistorico } from "./screens/historico.js";
import { renderExecucao } from "./screens/execucao.js";
import { renderHistoricoDetalhe } from "./screens/historicoDetalhe.js";

// Cada rota informa: o caminho, qual aba fica destacada, o título e
// a função que desenha a tela (recebe os parâmetros do caminho).
const rotas = [
  { caminho: "/inicio", aba: "inicio", titulo: "Início", render: renderInicio },
  { caminho: "/treinos", aba: "treinos", titulo: "Treinos", render: renderTreinos },
  {
    caminho: "/treinos/nova",
    aba: "treinos",
    titulo: "Nova ficha",
    render: () => renderFichaForm(),
  },
    {
    caminho: "/treinos/executar/:id",
    aba: "treinos",
    titulo: "Treino",
    render: (params) => renderExecucao(params.id),
  },
  {
    caminho: "/treinos/editar/:id",
    aba: "treinos",
    titulo: "Editar ficha",
    render: (params) => renderFichaForm(params.id),
  },
  { caminho: "/historico", aba: "historico", titulo: "Histórico", render: renderHistorico },
    {
    caminho: "/historico/:id",
    aba: "historico",
    titulo: "Detalhes do treino",
    render: (params) => renderHistoricoDetalhe(params.id),
  },
];

const ROTA_PADRAO = "/inicio";

// "#/treinos/nova" -> "/treinos/nova"
function lerCaminho() {
  const hash = window.location.hash;
  return hash.startsWith("#") ? hash.slice(1) : "";
}

// Procura a rota que combina com o caminho e extrai os parâmetros.
// Ex.: "/treinos/editar/abc" -> { rota, params: { id: "abc" } }
function encontrarRota(caminho) {
  const partesCaminho = caminho.split("/").filter(Boolean);

  for (const rota of rotas) {
    const partesRota = rota.caminho.split("/").filter(Boolean);
    if (partesRota.length !== partesCaminho.length) continue;

    const params = {};
    let combina = true;

    partesRota.forEach((parte, i) => {
      if (parte.startsWith(":")) {
        params[parte.slice(1)] = decodeURIComponent(partesCaminho[i]);
      } else if (parte !== partesCaminho[i]) {
        combina = false;
      }
    });

    if (combina) return { rota, params };
  }
  return null;
}

function telaDeErro() {
  const secao = document.createElement("section");
  secao.innerHTML = `
    <h1 class="tela__titulo">Algo deu errado</h1>
    <p class="tela__vazio">Não foi possível carregar esta tela. Tente voltar e abrir de novo.</p>
  `;
  return secao;
}

// Evita que uma tela lenta sobrescreva outra, se o usuário navegar rápido.
let contadorRender = 0;

async function renderizar() {
  const meuNumero = ++contadorRender;

  const encontrada = encontrarRota(lerCaminho());
  if (!encontrada) {
    // Endereço desconhecido: volta para a rota padrão sem criar
    // uma entrada extra no histórico de navegação.
    history.replaceState(null, "", `#${ROTA_PADRAO}`);
    return renderizar();
  }

  const { rota, params } = encontrada;

  let tela;
  try {
    tela = await rota.render(params);
  } catch (erro) {
    console.error(erro);
    tela = telaDeErro();
  }

  // Se o usuário navegou para outro lugar enquanto carregava, descarta.
  if (meuNumero !== contadorRender) return;

  document.getElementById("tela").replaceChildren(tela);
  document.title = `GymLog - ${rota.titulo}`;

  document.querySelectorAll(".navbar__item").forEach((item) => {
    const ativo = item.dataset.rota === rota.aba;
    item.classList.toggle("navbar__item--ativo", ativo);
    if (ativo) {
      item.setAttribute("aria-current", "page");
    } else {
      item.removeAttribute("aria-current");
    }
  });

  window.scrollTo(0, 0);
}

export function iniciarRouter() {
  window.addEventListener("hashchange", renderizar);
  renderizar();
}