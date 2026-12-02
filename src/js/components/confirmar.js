// Diálogo de confirmação reutilizável.
// Uso: if (await confirmar({ titulo, texto, rotuloConfirmar })) { ... }

export function confirmar({
  titulo,
  texto,
  rotuloConfirmar = "Confirmar",
  perigo = false,
}) {
  return new Promise((resolve) => {
    const dialogo = document.createElement("dialog");
    dialogo.className = "dialogo";

    const h2 = document.createElement("h2");
    h2.className = "dialogo__titulo";
    h2.textContent = titulo;

    const p = document.createElement("p");
    p.className = "dialogo__texto";
    p.textContent = texto;

    const acoes = document.createElement("div");
    acoes.className = "dialogo__acoes";

    const btnCancelar = document.createElement("button");
    btnCancelar.type = "button";
    btnCancelar.className = "botao botao--secundario";
    btnCancelar.textContent = "Cancelar";

    const btnConfirmar = document.createElement("button");
    btnConfirmar.type = "button";
    btnConfirmar.className = perigo ? "botao botao--perigo" : "botao";
    btnConfirmar.textContent = rotuloConfirmar;

    acoes.append(btnCancelar, btnConfirmar);
    dialogo.append(h2, p, acoes);
    document.body.append(dialogo);

    let resultado = false;
    btnCancelar.addEventListener("click", () => dialogo.close());
    btnConfirmar.addEventListener("click", () => {
      resultado = true;
      dialogo.close();
    });
    // Também cobre a tecla Esc / botão voltar: conta como cancelar.
    dialogo.addEventListener("close", () => {
      dialogo.remove();
      resolve(resultado);
    });

    dialogo.showModal();
  });
}