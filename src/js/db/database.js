// Conexão com o IndexedDB e função auxiliar para executar operações.

const NOME_BANCO = "gymlog";
const VERSAO_BANCO = 1;

export const STORE_FICHAS = "workouts";
export const STORE_SESSOES = "sessions";

let conexao = null;

// Abre o banco (ou reaproveita a conexão já aberta).
export function abrirBanco() {
  if (conexao) return Promise.resolve(conexao);

  return new Promise((resolve, reject) => {
    const pedido = indexedDB.open(NOME_BANCO, VERSAO_BANCO);

    // Roda na primeira vez, ou quando VERSAO_BANCO aumenta.
    pedido.onupgradeneeded = (evento) => {
      const db = pedido.result;

      if (evento.oldVersion < 1) {
        const fichas = db.createObjectStore(STORE_FICHAS, { keyPath: "id" });
        fichas.createIndex("ordem", "ordem");

        const sessoes = db.createObjectStore(STORE_SESSOES, { keyPath: "id" });
        sessoes.createIndex("workoutId", "workoutId");
        sessoes.createIndex("status", "status");
        sessoes.createIndex("iniciadaEm", "iniciadaEm");
      }
      // Futuras versões entram aqui: if (evento.oldVersion < 2) { ... }
    };

    pedido.onsuccess = () => {
      conexao = pedido.result;
      // Se outra aba atualizar o banco, fecha esta conexão antiga.
      conexao.onversionchange = () => {
        conexao.close();
        conexao = null;
      };
      resolve(conexao);
    };

    pedido.onerror = () => reject(pedido.error);
    pedido.onblocked = () =>
      reject(new Error("Banco bloqueado por outra aba aberta."));
  });
}

// Executa uma operação em um store e só resolve quando a gravação
// foi concluída de verdade (fim da transação).
// 'operacao' recebe o store e deve devolver o pedido (request) do IndexedDB.
export async function executar(nomeStore, modo, operacao) {
  const db = await abrirBanco();

  return new Promise((resolve, reject) => {
    const transacao = db.transaction(nomeStore, modo);
    const store = transacao.objectStore(nomeStore);

    let resultado;
    const pedido = operacao(store);
    if (pedido) {
      pedido.onsuccess = () => {
        resultado = pedido.result;
      };
    }

    transacao.oncomplete = () => resolve(resultado);
    transacao.onerror = () => reject(transacao.error);
    transacao.onabort = () => reject(transacao.error);
  });
}