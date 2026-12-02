// Ferramenta de teste: expõe os repositórios no console do navegador.
// Só é carregada em desenvolvimento (npm run dev); não vai para o APK.

import * as fichas from "../db/workoutsRepository.js";
import * as sessoes from "../db/sessionsRepository.js";

window.gymlog = { fichas, sessoes };
console.log("GymLog debug pronto. Use: gymlog.fichas / gymlog.sessoes");