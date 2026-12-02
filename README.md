# GymLog

Diário pessoal de academia para Android. Organize suas fichas de treino, execute-as marcando os exercícios e consulte o histórico, tudo direto no celular, **sem internet, sem login e sem servidor**.

## Funcionalidades

**Fichas de treino**
- Fichas organizadas em A, B e C (o app sugere o primeiro nome livre ao criar).
- Cadastro manual de exercícios, com nome, séries, repetições, carga, descanso e observações, todos editáveis.
- Arquivar, restaurar e excluir fichas, sem afetar o histórico.

**Execução do treino**
- Inicie uma ficha e marque os exercícios com um toque.
- Salvamento automático a cada marcação.
- Se o app for fechado ou a execução interrompida, o app oferece continuar exatamente de onde você parou.
- Concluir (mesmo com exercícios não marcados, com confirmação) ou descartar o treino.

**Histórico**
- Lista dos treinos concluídos, do mais recente ao mais antigo, com data, duração e exercícios feitos.
- Cada treino guarda uma cópia da ficha no momento em que foi feito, então o histórico continua completo mesmo que a ficha seja editada, arquivada ou excluída depois.

**Início**
- Aviso de treino em andamento, resumo (treinos dos últimos 7 dias e total concluído), último treino e atalhos para iniciar uma ficha.

## Como funciona o armazenamento

- Os dados ficam **somente no aparelho**, no IndexedDB.
- Não há login, nuvem, sincronização nem chamadas a servidores externos.
- O app funciona normalmente em modo avião.
- **Atenção:** desinstalar o app apaga todos os dados. Ainda não há exportação de backup.

## Tecnologias

- HTML, CSS e JavaScript (sem framework)
- [Vite](https://vitejs.dev/) para desenvolvimento e build
- [Capacitor](https://capacitorjs.com/) para empacotar o app web como Android
- Android Studio para gerar o APK

## Estrutura do projeto

```
gymlog/
├── index.html
├── package.json
├── capacitor.config.json
├── public/                 favicon
├── scripts/                geração dos ícones do app
├── src/
│   ├── css/                variáveis, base, barra inferior e componentes
│   └── js/
│       ├── main.js         ponto de entrada
│       ├── router.js       navegação entre telas (por hash)
│       ├── db/             conexão com o IndexedDB e repositórios
│       ├── services/       regras (iniciar treino, retomada, botão voltar)
│       ├── screens/        telas (início, treinos, execução, histórico...)
│       ├── components/     diálogo de confirmação, aviso de treino
│       └── utils/          formatação, escape de HTML, geração de ids
└── android/                projeto Android gerado pelo Capacitor
```

Camadas: telas → serviços → repositórios → IndexedDB. As telas nunca acessam o banco diretamente.

## Requisitos para desenvolver

- [Node.js](https://nodejs.org/) (versão LTS recente)
- [Visual Studio Code](https://code.visualstudio.com/) (ou outro editor)
- [Android Studio](https://developer.android.com/studio) (para gerar o APK)
- Celular Android com depuração USB, ou emulador (Android 7 ou superior)

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente `http://localhost:5173/`). No navegador, use o modo responsivo (Ctrl+Shift+M) para simular o celular.

No console do navegador, em modo de desenvolvimento, `gymlog.fichas` e `gymlog.sessoes` expõem os repositórios para testes.

## Como gerar o app Android

Atualizar o projeto Android depois de qualquer mudança:

```bash
npm run android
npx cap open android
```

No Android Studio:
- **Run ▶** com o celular conectado instala o app de teste.
- **Build > Build Bundle(s) / APK(s) > Build APK(s)** gera o APK de depuração.
- **Build > Generate Signed App Bundle / APK** gera o APK assinado (release).

Para regenerar os ícones do app:

```bash
npm run icones
```

### Assinatura do APK

- Guarde a keystore (`.jks`) **fora do repositório** e em pelo menos dois lugares. Sem ela não é possível atualizar o app sem desinstalar e perder os dados.
- Ao gerar uma nova versão, aumente o `versionCode` em `android/app/build.gradle` e use sempre a mesma keystore.
- Não altere o ID do app (`appId` em `capacitor.config.json`) depois de instalar.

## Roteiro de desenvolvimento

O projeto foi construído em etapas pequenas:

1. Ambiente e projeto base
2. Esqueleto e navegação com três abas
3. Primeiro APK de teste
4. Camada de dados (IndexedDB)
5. Fichas e exercícios
6. Arquivar e excluir fichas
7. Execução do treino com salvamento automático
8. Retomada de treino interrompido
9. Histórico e detalhes
10. Tela Início
11. Polimento (margens do sistema, botão voltar, ícones)
12. APK final assinado

## Possíveis melhorias

- Exportar e importar backup dos dados em arquivo JSON.
- Guardar rascunho do formulário de ficha ao trocar de aba.
- Filtros e busca no histórico.
