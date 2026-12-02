// Aviso de "treino em andamento". Devolve o elemento, ou null se
// não houver sessão em andamento.

import { buscarSessaoEmAndamento } from "../db/sessionsRepository.js";
import { escaparHtml } from "../utils/html.js";

export async function criarBannerSessao() {
  const sessao = await buscarSessaoEmAndamento();
  if (!sessao) return null;

  const total = sessao.exercicios.length;
  const feitos = sessao.exercicios.filter((e) => e.concluido).length;
  const inicio = new Date(sessao.iniciadaEm).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

  const link = document.createElement("a");
  link.className = "banner-sessao";
  link.href = `#/treinos/executar/${encodeURIComponent(sessao.id)}`;
  link.innerHTML = `
    <span class="banner-sessao__titulo">Treino em andamento</span>
    <span class="banner-sessao__detalhe">
      Ficha ${escaparHtml(sessao.nomeFicha)} · ${feitos} de ${total} exercícios · iniciado em ${escaparHtml(inicio)}
    </span>
    <span class="banner-sessao__acao">Continuar →</span>
  `;
  return link;
}