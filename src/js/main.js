// Ponto de entrada do GymLog.

import { iniciarRouter } from "./router.js";
import { oferecerRetomada } from "./services/retomada.js";
import { configurarBotaoVoltar } from "./services/voltar.js";

iniciarRouter();
oferecerRetomada();
configurarBotaoVoltar();

// Só em desenvolvimento: libera os repositórios no console.
if (import.meta.env.DEV) {
  import("./dev/debug.js");
}