// Gera identificadores únicos para fichas, exercícios e sessões.

export function gerarId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Alternativa caso randomUUID não exista.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}