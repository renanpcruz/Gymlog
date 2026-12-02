// Funções de formatação usadas em mais de uma tela.

// "ter., 01/12/2026"
export function formatarData(timestamp) {
  return new Date(timestamp).toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// "01/12/2026 11:09"
export function formatarDataHora(timestamp) {
  return new Date(timestamp).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

// "45 min" ou "1 h 05 min". Devolve "" se os dados forem inválidos.
export function formatarDuracao(inicio, fim) {
  if (!inicio || !fim || fim < inicio) return "";

  const minutos = Math.round((fim - inicio) / 60000);
  if (minutos < 1) return "menos de 1 min";

  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas === 0) return `${resto} min`;
  return `${horas} h ${String(resto).padStart(2, "0")} min`;
}

// Monta a linha de detalhes: "4 × 10 · 30 kg · descanso 60 s".
export function detalhesExercicio(ex) {
  const partes = [];
  if (ex.series && ex.repeticoes) partes.push(`${ex.series} × ${ex.repeticoes}`);
  else if (ex.series) partes.push(`${ex.series} séries`);
  else if (ex.repeticoes) partes.push(`${ex.repeticoes} repetições`);

  if (ex.carga) partes.push(ex.carga);
  if (ex.descanso !== null && ex.descanso !== undefined) {
    partes.push(`descanso ${ex.descanso} s`);
  }
  return partes.join(" · ");
}