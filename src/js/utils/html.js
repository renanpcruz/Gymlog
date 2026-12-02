// Converte caracteres especiais para que um texto digitado pelo usuário
// possa ser colocado dentro de HTML sem quebrar a tela.

export function escaparHtml(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}