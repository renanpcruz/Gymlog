// Trata o botão voltar do Android.
// Ordem: fecha diálogo aberto -> volta uma tela -> fecha o app.

import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";

export function configurarBotaoVoltar() {
  // No navegador do computador não existe botão voltar do Android.
  if (!Capacitor.isNativePlatform()) return;

  App.addListener("backButton", ({ canGoBack }) => {
    const dialogo = document.querySelector("dialog[open]");
    if (dialogo) {
      dialogo.close(); // conta como "Cancelar"
      return;
    }
    if (canGoBack) {
      window.history.back();
    } else {
      App.exitApp();
    }
  });
}