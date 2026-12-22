# Gerenciador de Tarefas v2 · Semana 6 (Angular Pt.2)

> ### 🔗 Aplicação publicada
>
> **https://gerenciador-tarefas-vinicius.vercel.app**
>
> O site publicado roda em **modo demonstração**: a API é simulada dentro do navegador e os dados
> ficam salvos só nele (veja [Deploy](#deploy)). A versão completa, com o **JSON Server**, roda
> localmente com `npm run dev` (veja [Como rodar](#como-rodar)).

Capacitação Desktop da Asimov Jr. · Vinícius Reis

A **v1 (Semana 5)** criou o gerenciador com tarefas em memória, rotas, filtros na URL e o
Radar de Urgência. A **v2** evolui essa base com **serviços, formulários reativos e consumo de API**:
as tarefas agora vêm de um JSON Server via `HttpClient`, podem ser editadas e sobrevivem ao F5.

---

## Objetivos

- Separar o app em camadas (`core`, `features`, `shared`) com limites de dependência claros.
- Trocar os dados em memória por uma **API REST** (JSON Server) acessada pelo `HttpClient`, com
  tratamento de erro, estado de carregamento e nova tentativa.
- Criar e **editar** tarefas com um **formulário reativo** validado e acessível.
- Proteger a edição contra perda de dados com um **guard** `canDeactivate`.
- Carregar as páginas sob demanda (**lazy loading**) e oferecer **tema claro, escuro e do sistema**.

### Visão única: Radar de Urgência + Saúde e Sincronia da API

A v1 mostrava **o que exige atenção primeiro** (atrasadas, vencendo hoje…). A v2 soma a isso **o
estado da conexão com a API e de cada alteração**, para o usuário nunca perder de vista se o que
está na tela já foi salvo.

| Onde                     | O que mostra                                                                                      | No código                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Cabeçalho da lista       | Radar com as tarefas **em aberto** por urgência (atrasadas, vencem hoje, no prazo, sem prazo)     | `features/tarefas/components/resumo-urgencia/`   |
| Painel de sincronia      | "Sincronizado às HH:mm", "Sincronizando com a API…" e "Salvando N alterações…"                    | `shared/components/status-api/`                  |
| Painel em caso de falha  | "API indisponível" ou "Modo offline: exibindo os últimos dados carregados" + **Tentar novamente** | `shared/components/status-api/`                  |
| Contador de pendências   | "N alterações não salvas" + **Reenviar alterações** (todas de uma vez)                            | `shared/components/status-api/`                  |
| Card da tarefa           | Selo **"Não salva"** com o motivo, botão **Reenviar** e selo "Salvando…" enquanto envia           | `features/tarefas/components/task-card/`         |
| Carga inicial            | Esqueleto de carregamento; se falhar, mensagem de erro + **Tentar novamente**                     | `features/tarefas/pages/tarefas-lista/`          |
| Borda, texto e ordenação | Herdados da v1: cor por urgência, "Atrasada há 2 dias", atrasadas primeiro                        | `shared/models/tarefa.regras.ts`, `status-prazo` |

De onde vêm esses estados:

- O **interceptor HTTP** (`core/interceptors/api-error.interceptor.ts`) avisa o
  `SaudeApiService` (`core/saude-api/`) a cada requisição que começa, termina, dá certo ou falha.
- O **`TarefasService`** guarda quais tarefas estão sendo salvas e quais falharam (com a operação
  que falhou), para poder reenviar depois.
- O salvamento é **pessimista**: a tela só muda depois que a API confirma. Se a API cair no meio, a
  lista continua visível com os últimos dados e a tarefa afetada fica marcada.

---

## Requisitos mínimos

- [x] **Componente novo** (obrigatório): `StatusApi`, `Notificacoes`, `ResumoUrgencia` e a página
      `TarefaEditar` foram criados nesta semana.
- [x] **Lógica de dados em services com injeção de dependência**: `TarefasService` (estado e regras
      de uso) e `TarefasApi` (HTTP), além de `NotificacaoService`, `SaudeApiService`, `TemaService` e
      `ConfirmacaoService`, todos com `inject()`.
- [x] **Formulário reativo com validações e mensagens de erro**: `task-form` com
      `NonNullableFormBuilder` e validadores próprios em `shared/forms/validadores.ts`:
  - Título obrigatório, entre 3 e 60 caracteres (ignorando espaços nas pontas), com contador e
    mensagens como "O título precisa de pelo menos 3 caracteres (falta 1)".
  - Prazo validado como data que existe no calendário, reaproveitando a mesma regra do modelo.
  - Erros só aparecem depois de mexer no campo ou tentar enviar; ao enviar inválido, o foco vai para
    o primeiro campo com erro.
  - Acessibilidade por campo: `aria-invalid`, `aria-describedby` (ajuda + erro) e rótulos "(opcional)".
- [x] **Consumo de API via `HttpClient`** (JSON Server) com tratamento de erro e carregamento:
  - `provideHttpClient(withFetch(), withInterceptors([...]))` em `app.config.ts`.
  - Interceptor com **tempo limite de 5 s** e mensagens em português por tipo de erro (sem conexão,
    404, erro 5xx, tempo esgotado).
  - Leituras (`GET`) tentam de novo até 2 vezes em falhas temporárias; escritas não repetem sozinhas.
- [x] **Estado com Signals**: `signal`, `computed` e `effect` nos services; `toSignal` para os
      parâmetros de rota, os query params e os eventos do formulário.
- [x] **Guard de rota**: `alteracoesPendentesGuard` (`canDeactivate`) na edição.

## Desafios bônus

- [x] **Lazy loading de rotas**: `loadChildren` para a feature de tarefas e `loadComponent` para
      cada página. O pacote inicial caiu de cerca de 387 kB para 301 kB.
- [x] **Interceptor HTTP**: tempo limite, tradução de erros e alimentação do painel de saúde.
- [x] **Tema claro / escuro / sistema**: o modo "sistema" acompanha o sistema operacional ao vivo.

## Pontos de atenção

- **Componentes sem regra de negócio**: as regras ficam em `shared/models/tarefa.regras.ts` (funções
  puras) e no `TarefasService`. Os cards recebem a `VisaoTarefa` já calculada e só emitem eventos.
- **Subscriptions sem vazamento de memória**:
  - O único `subscribe` manual é de uma requisição HTTP, que termina sozinha.
  - Escritas usam `firstValueFrom`, que também termina após a resposta.
  - `toSignal` e `effect` são desfeitos automaticamente com o componente.
  - Timers das notificações e o listener do tema são removidos no `DestroyRef`.
- **Acessibilidade**: um `<h1>` por página, foco visível, `aria-live` nas notificações e no painel
  de sincronia, `role="alert"` nos erros e `aria-busy` durante o salvamento. Varredura com axe-core
  sem violações nos temas claro e escuro.

---

## Arquitetura

### Camadas e limites de dependência

| Camada      | O que guarda                                                                                                        | Pode importar     |
| ----------- | ------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `core/`     | Infraestrutura usada pelo app todo: layout, tema, interceptor, saúde da API, notificações, guard, modo demonstração | só `core`         |
| `shared/`   | Modelos, regras puras, pipes, validadores e componentes reaproveitáveis                                             | `core`            |
| `features/` | Tudo da funcionalidade de tarefas: páginas, componentes, `TarefasApi` e `TarefasService`                            | `core` e `shared` |

Não há imports circulares, e `core`/`shared` não importam nada de `features`.

### Rotas (com lazy loading)

O `app.routes.ts` não conhece as páginas: ele aponta para `features/tarefas/tarefas.routes.ts`, que
carrega cada página em um arquivo separado (chunk) só quando ela é aberta. Depois da primeira tela,
o `withPreloading(PreloadAllModules)` baixa as outras em segundo plano.

| Rota                  | Página                                                                   |
| --------------------- | ------------------------------------------------------------------------ |
| `/`                   | redireciona para `/tarefas`                                              |
| `/tarefas`            | `tarefas-lista`: radar, painel de sincronia, formulário, filtros e lista |
| `/tarefas/:id`        | `tarefa-detalhe`: detalhes, ações e link para editar                     |
| `/tarefas/:id/editar` | `tarefa-editar`: formulário preenchido + guard `canDeactivate`           |
| qualquer outra        | redireciona para `/tarefas`                                              |

O filtro da lista continua salvo nos query params (ex.: `/tarefas?status=PENDENTE&prazo=ATRASADA`).

---

## Camada HTTP e dados

### Environments

| Arquivo                                       | Usado em                       | `apiUrl`                        | `apiDemo` |
| --------------------------------------------- | ------------------------------ | ------------------------------- | --------- |
| `src/environments/environment.development.ts` | `ng serve` / `npm run dev`     | `http://localhost:3000/tarefas` | `false`   |
| `src/environments/environment.ts`             | `ng build` (produção / Vercel) | `http://localhost:3000/tarefas` | `true`    |

A troca entre os dois é feita pelo `fileReplacements` do `angular.json`.

### `db.seed.json` × `db.json`

- **`db.seed.json`** (versionado): as 6 tarefas de exemplo, com datas **relativas** (`prazoEmDias`,
  `criadaHaDias`…), para o radar sempre ter uma atrasada, uma vencendo hoje etc.
- **`db.json`** (ignorado pelo Git): o "banco" que o JSON Server lê e grava. É gerado a partir do
  seed por `scripts/gerar-db.mjs`, que converte as datas relativas em datas reais do dia.

### `TarefaDto` e datas locais (sem bug do UTC)

A API trafega texto; o app trabalha com `Date`. A conversão fica em `shared/models/tarefa.regras.ts`
(`deDto` / `paraDto`), com o formato da API descrito em `TarefaDto` (`null` no lugar de campos vazios).

- O **prazo** é uma data de calendário: é lido e gravado como `AAAA-MM-DD` no **horário local**
  (`formatarDataLocal`). Assim, um prazo para o dia 24 nunca vira dia 23 em fusos negativos, como
  acontece com `new Date('2026-12-24')` ou `toISOString()`.
- **`criadaEm`** e **`concluidaEm`** são instantes e usam ISO com fuso.
- Os testes passam em UTC−11, UTC−3 e UTC+14.
- Dados inválidos vindos da API viram um erro claro em vez de quebrar a tela.

### `TarefasApi` e `TarefasService`

- **`TarefasApi`** (`features/tarefas/data/tarefas.api.ts`): só HTTP. `listar`, `buscarPorId`,
  `criar` (POST sem id, a API gera), `atualizar` (PUT) e `remover` (DELETE), convertendo DTO ↔ `Tarefa`.
- **`TarefasService`** (`features/tarefas/data/tarefas.service.ts`): estado e casos de uso.
  - Guarda a lista em signals e expõe `carregando`, `erro`, contagens, radar e etiquetas.
  - Aplica as regras antes de enviar (ex.: só tarefas pendentes podem ser iniciadas).
  - Controla quais tarefas estão salvando e quais falharam, com reenvio individual ou em lote.
  - Um 404 ao excluir conta como sucesso; um 404 ao atualizar retira a tarefa da lista e avisa.

### Notificações

O `NotificacaoService` substitui o aviso local da v1: mostra no máximo 3 mensagens, com sucesso e
informação sumindo em 4 s e erros em 7 s, em uma região `aria-live` lida por leitores de tela.

---

## Formulário reativo, edição e guard

O mesmo `task-form` serve para **criar** (na lista) e **editar** (em `/tarefas/:id/editar`).

- Na edição, os campos vêm preenchidos com a tarefa (prazo em `AAAA-MM-DD`, etiquetas separadas por
  vírgula) e o botão vira **Salvar alterações**, com **Cancelar** ao lado.
- O formulário expõe `possuiAlteracoesNaoSalvas()`, que usa o `dirty` do Reactive Forms.
- O **guard `canDeactivate`** (`core/guards/alteracoes-pendentes.guard.ts`) só pergunta quando há
  alteração não salva: "Você tem alterações não salvas nesta tarefa. Sair agora e descartá-las?".
  Sem alterações, ou depois de salvar, a navegação segue direto.
- A pergunta passa pelo `ConfirmacaoService` (que usa o `confirm` nativo, acessível por teclado e
  leitor de tela) para poder ser trocada por uma versão falsa nos testes.
- Recarregar ou fechar a aba com alterações também gera o aviso do navegador (`beforeunload`).

---

## Tema claro, escuro e do sistema

- Três botões no cabeçalho (☀️ claro, 🌙 escuro, 🖥️ sistema), em um grupo com `aria-pressed`.
- O modo **sistema** usa `matchMedia('(prefers-color-scheme: dark)')` e escuta mudanças ao vivo. O
  listener é removido no `DestroyRef` (um teste confere que ele volta a zero).
- A escolha fica na chave `"tema"` do `localStorage` (`"claro"`, `"escuro"` ou `"sistema"`) e um
  script no `index.html` aplica a classe `.dark` **antes** do Angular carregar, sem "flash" branco.
- As cores vêm dos **tokens do Tailwind CSS 4** em `styles.css`: paleta no `@theme` e tokens
  semânticos (`fundo`, `texto`, `acao`, `erro-texto`…) que trocam de valor dentro de `.dark`, com a
  variante `@custom-variant dark`.

---

## Como rodar

Pré-requisito: **Node.js 22.22.3+, 24.15+ ou 26+** (exigência do Angular 22).

```bash
cd gerenciador-tarefas
npm install
npm run dev
```

- `cd gerenciador-tarefas`: entra na pasta do projeto Angular.
- `npm install`: instala as dependências listadas no `package.json` (Angular, JSON Server, Vitest…).
- `npm run dev`: sobe **a API e o app juntos** com o `concurrently`. A API fica em
  `http://localhost:3000/tarefas` e o app em `http://localhost:4200`. Os logs aparecem com os
  prefixos `[api]` e `[app]`; `--kill-others` faz um parar quando o outro para.


> Para voltar o modo demonstração às tarefas iniciais: DevTools (F12) → **Aplicativo** →
> **Armazenamento local** → apagar a chave `tarefas-demo`.

---

## Testes

**113 testes em 17 arquivos** (Vitest pelo `ng test`), cobrindo:

- regras e conversão de datas (`tarefa.regras.spec.ts`) e validadores do formulário;
- `TarefasApi` (CRUD, nova tentativa, DTO inválido) e `TarefasService` (carga, salvamento, falhas,
  reenvio, 404), usando uma API falsa em `src/testing/` (fora do build);
- interceptor de erros, saúde da API, notificações, painel de sincronia e modo demonstração;
- formulário reativo (criação, edição, mensagens, foco, `aria-*`), guard `canDeactivate`;
- tema (modo sistema, persistência e remoção do listener) e seletor de tema;
- rotas lazy, navegação e fluxo de edição de ponta a ponta (`app.spec.ts`, `app.routes.spec.ts`).

---

## Estrutura de pastas

```
gerenciador-tarefas-vinicius/
├── gerenciador-tarefas/
│   ├── public/
│   ├── scripts/
│   │   └── gerar-db.mjs                # db.seed.json -> db.json com datas de hoje
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── confirmacao/        # ConfirmacaoService (confirm nativo)
│   │   │   │   ├── demo/               # API simulada no navegador (deploy)
│   │   │   │   ├── guards/             # alteracoesPendentesGuard (canDeactivate)
│   │   │   │   ├── interceptors/       # tempo limite, erros e ErroApi
│   │   │   │   ├── layout/header/      # cabeçalho com espaços de conteúdo
│   │   │   │   ├── notificacoes/       # NotificacaoService + região aria-live
│   │   │   │   ├── saude-api/          # SaudeApiService
│   │   │   │   └── tema/               # TemaService + seletor de tema
│   │   │   ├── features/tarefas/
│   │   │   │   ├── components/         # resumo-urgencia, task-card, task-filter, task-form
│   │   │   │   ├── data/               # TarefasApi e TarefasService
│   │   │   │   ├── pages/              # tarefas-lista, tarefa-detalhe, tarefa-editar
│   │   │   │   └── tarefas.routes.ts   # rotas com loadComponent
│   │   │   ├── shared/
│   │   │   │   ├── components/         # delete-button, status-api
│   │   │   │   ├── forms/              # validadores do formulário
│   │   │   │   ├── models/             # tipos, TarefaDto, regras e apresentação
│   │   │   │   └── pipes/              # statusPrazo
│   │   │   ├── app.config.ts           # HttpClient, interceptors e router
│   │   │   ├── app.routes.ts           # redirecionamentos + loadChildren
│   │   │   └── app.ts
│   │   ├── environments/               # development (API real) e produção (demonstração)
│   │   ├── testing/                    # API falsa usada só nos testes
│   │   ├── index.html                  # script do tema antes do Angular
│   │   ├── main.ts
│   │   └── styles.css                  # tokens e componentes do design system
│   ├── angular.json
│   ├── db.seed.json                    # tarefas de exemplo (versionado)
│   ├── package.json
│   └── vercel.json                     # build e regra de SPA para o deploy
├── .gitignore
└── README.md
```

---

## Dificuldades e aprendizados

- **Datas e fuso horário.** Converter `"2026-12-24"` com `new Date()` gera meia-noite em UTC, que no
  Brasil ainda é dia 23. A solução foi tratar prazo como data local e testar em fusos extremos.
- **JSON Server gera o próprio id.** O POST passou a enviar a tarefa sem id e usar o id devolvido.
- **Ordem das rotas importa.** Uma rota de edição duplicada depois do `'**'` nunca era alcançada,
  então o guard não rodava. O Angular usa a primeira rota que combina.
- **Commitar na ordem das dependências.** Apagar um arquivo antes de o código parar de usá-lo deixou
  um commit que não compila sozinho.
- **Deploy sem servidor.** Sem a API publicada, o site quebraria após o merge. O modo demonstração
  resolveu sem mexer no restante do código: só troca quem responde às requisições.

---

## Deploy

Publicado na Vercel a partir da pasta `gerenciador-tarefas/`. O `vercel.json` define o build e a
regra de SPA que evita 404 ao atualizar a página em `/tarefas/:id`.

Como o build de produção usa `environment.ts` (`apiDemo: true`), o site publicado registra o
`apiDemoInterceptor` (`core/demo/`): ele responde às requisições de `/tarefas` **dentro do
navegador**, imitando o JSON Server (GET, POST, PUT, DELETE e 404), e guarda os dados no
`localStorage` (chave `tarefas-demo`). Todo o resto, como `TarefasApi`, interceptor de erros, painel
de sincronia e estados de carregamento, é o mesmo código da versão local. O painel mostra o selo
**"Modo demonstração"** para deixar isso claro.