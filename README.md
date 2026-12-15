# Gerenciador de Tarefas v1 · Semana 5 (Angular Pt.1)

> ### 🔗 Aplicação publicada
> **https://gerenciador-tarefas-vinicius.vercel.app**
>
> Rotas diretas: [`/tarefas`](https://gerenciador-tarefas-vinicius.vercel.app/tarefas) ·
> [`/tarefas/simular-logica-do-robo-no-quartus`](https://gerenciador-tarefas-vinicius.vercel.app/tarefas/simular-logica-do-robo-no-quartus)


Capacitação Desktop da Asimov Jr. · Vinícius Reis 

---

## Objetivos

Construir a primeira versão do Gerenciador de Tarefas em **Angular 22 (standalone)** com
**Tailwind CSS 4**, reaproveitando a modelagem da Semana 3 e o design system da Semana 4.

- Dados iniciais **em memória** (5 tarefas de exemplo com datas relativas a hoje).
- Navegação por rotas: lista em `/tarefas` e detalhe em `/tarefas/:id`.
- Filtro da lista **persistido nos query params** da URL (ex.: `/tarefas?status=PENDENTE&etiqueta=UNIFEI`)
  e restauração da posição de rolagem ao voltar pelo navegador.
- Tema claro/escuro com os tokens do design system.

### Visão única: Radar de Urgência por Prazo + Etiquetas

Destacar visualmente e no fluxo da aplicação **o que exige atenção primeiro**:

| Onde           | O que faz                                                                                | No código                                         |
| -------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Borda do card  | Vermelha (atrasada), amarela (vence hoje), verde (no prazo), cinza (sem prazo)           | `BORDA_PRAZO` em `models/tarefa.apresentacao.ts`  |
| Texto do prazo | "Atrasada há 2 dias", "Vence hoje", "Vence amanhã", "Concluída com atraso"…              | `pipes/status-prazo.pipe.ts`                      |
| Cabeçalho      | Resumo das tarefas **em aberto** por urgência                                            | `components/header/`                              |
| Ordenação      | Abertas antes das concluídas → atrasadas → vencem hoje → prazo mais próximo → prioridade | `ordenarPorUrgencia` em `models/tarefa.regras.ts` |
| Filtros        | Por status, urgência e etiqueta, com contadores                                          | `components/task-filter/`                         |
| Etiquetas      | Clicar em `#etiqueta` no card filtra a lista por ela                                     | `components/task-card/`                           |

A regra central é `calcularStatusPrazo` (`models/tarefa.regras.ts`): tarefas concluídas são
avaliadas pela data de conclusão, não pela data de hoje.

---

## Requisitos mínimos

- [x] **Projeto Angular standalone** criado com o Angular CLI.
- [x] **Modelagem da Semana 3 adaptada** em `models/`: tipos (`tarefa.model.ts`), regras puras e
      imutáveis que retornam `ResultadoOperacao<T>` (`tarefa.regras.ts`), textos e cores de
      apresentação (`tarefa.apresentacao.ts`) e dados iniciais (`tarefas-iniciais.ts`).
- [x] **Componentes reutilizáveis** (`components/`) com comunicação via `@Input` / `@Output`:

  | Componente      | `@Input`                                                          | `@Output`                                                                              |
  | --------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
  | `header`        | `resumo`                                                          | —                                                                                      |
  | `task-form`     | —                                                                 | `criada`                                                                               |
  | `task-filter`   | `filtro`, `total`, `contagemStatus`, `contagemPrazo`, `etiquetas` | `filtroAlterado`                                                                       |
  | `task-card`     | `tarefa`                                                          | `iniciada`, `conclusaoAlternada`, `removida`, `detalhesAbertos`, `etiquetaSelecionada` |
  | `delete-button` | `titulo`, `compacto`                                              | `confirmado`                                                                           |
  | `theme-toggle`  | —                                                                 | —                                                                                      |

- [x] **Os 4 tipos de data binding**:
  - Interpolação: `{{ tarefa.titulo }}`, contador `{{ rascunho.titulo.length }}/{{ tituloMax }}`.
  - Property binding: `[checked]`, `[class]`, `[disabled]`, `[maxLength]`, `[attr.aria-pressed]`.
  - Event binding: `(click)`, `(change)`, `(ngSubmit)`, `(input)`.
  - Two-way binding: `[(ngModel)]` em todos os campos do `task-form`.
- [x] **Control flow nativo**: `@if` / `@else`, `@for` com `track` e `@empty`.
- [x] **Pipes**: `DatePipe` (datas no card e no detalhe) e o pipe customizado `statusPrazo`.
- [x] **Rotas** (`app.routes.ts`):

  | Rota           | Página                                             |
  | -------------- | -------------------------------------------------- |
  | `/`            | redireciona para `/tarefas`                        |
  | `/tarefas`     | `pages/tarefas-lista`: formulário, filtros e lista |
  | `/tarefas/:id` | `pages/tarefa-detalhe`: detalhes e ações da tarefa |
  | qualquer outra | redireciona para `/tarefas`                        |

- [x] **Ações sobre as tarefas**: criar, iniciar (`iniciarTarefa`, só para pendentes), concluir/reabrir
      e excluir, na lista e no detalhe.
- [x] **Serviços com injeção de dependência**: `TarefasService` (lista compartilhada entre as
      páginas) e `TemaService` (tema claro/escuro).

## Desafios bônus

- [x] **Pipe customizado**: `statusPrazo` transforma a tarefa em texto de urgência legível.
- [x] **Filtro por status**: Todas, Pendentes, Em andamento e Concluídas, com contadores.
- [x] **Estado com Signals**: `signal`, `computed` e `toSignal` no `TarefasService` e nas páginas.

## Extras

- Confirmação **inline** antes de excluir ("Confirmar exclusão" / "Cancelar"), sem `window.confirm()`,
  com o foco do teclado preservado.
- Aviso temporário "Tarefa criada" (`role="status"`), que avisa também quando a nova tarefa está
  oculta pelos filtros.
- Tema claro/escuro salvo na chave `"tema"` do `localStorage` (`"claro"` / `"escuro"`), com
  preferência do sistema como padrão e aplicado antes do Angular carregar (sem "flash" branco).
- Acessibilidade: um único `<h1>` por página, foco visível com contraste mínimo de 3:1, textos com
  contraste AA e rótulos para leitores de tela.
- 7 testes automatizados (`app.spec.ts`) cobrindo rotas, lista, detalhe, tarefa inexistente e
  filtro pela URL.

> **Limites da v1:** não há edição de tarefa nem persistência. As tarefas ficam em memória e
> voltam aos 5 exemplos ao recarregar a página. Isso entra na Semana 6, com formulários reativos e API.

---

## Como rodar

Pré-requisitos: **Node.js 22.22.3+, 24.15+ ou 26+** (exigência do Angular 22) e **Angular CLI** (`npm install -g @angular/cli`).

```bash
cd gerenciador-tarefas
npm install
ng serve                 # http://localhost:4200
```

Outros comandos:

```bash
ng test --watch=false    # testes (Vitest)
npm run build            # build de produção em dist/gerenciador-tarefas/browser
```

## Estrutura de pastas

```
gerenciador-tarefas-vinicius/
└── gerenciador-tarefas/
    ├── public/
    ├── src/
    │   ├── app/
    │   │   ├── components/
    │   │   │   ├── delete-button/      # excluir com confirmação inline
    │   │   │   ├── header/             # <h1>, resumo de urgência e tema
    │   │   │   ├── task-card/          # card com radar de prazo e etiquetas
    │   │   │   ├── task-filter/        # busca e filtros com contadores
    │   │   │   ├── task-form/          # criação de tarefa com ngModel
    │   │   │   └── theme-toggle/       # botão de tema claro/escuro
    │   │   ├── models/
    │   │   │   ├── tarefa.apresentacao.ts
    │   │   │   ├── tarefa.model.ts
    │   │   │   ├── tarefa.regras.ts
    │   │   │   └── tarefas-iniciais.ts
    │   │   ├── pages/
    │   │   │   ├── tarefa-detalhe/     # /tarefas/:id
    │   │   │   └── tarefas-lista/      # /tarefas
    │   │   ├── pipes/
    │   │   │   └── status-prazo.pipe.ts
    │   │   ├── services/
    │   │   │   ├── tarefas.service.ts
    │   │   │   └── tema.service.ts
    │   │   ├── app.config.ts
    │   │   ├── app.css
    │   │   ├── app.html
    │   │   ├── app.routes.ts
    │   │   ├── app.spec.ts
    │   │   └── app.ts
    │   ├── index.html
    │   ├── main.ts
    │   └── styles.css              # tokens e componentes do design system
    ├── angular.json
    ├── package.json
    ├── README.md
    ├── tsconfig.app.json
    ├── tsconfig.json
    ├── tsconfig.spec.json
    └── vercel.json
```

Cada componente e página tem `.ts`, `.html` e `.css`. Os `.css` ficam vazios de propósito: toda a
estilização vem do Tailwind e dos tokens e componentes centralizados em `src/styles.css`, sem duplicar
cores nem regras.

---

## Dificuldades

- **Migrar o design system do Tailwind 3 para o 4.** Os tokens saíram do `tailwind.config.js` e foram
  para o `@theme` do `styles.css`, organizados em duas camadas: a paleta, com cada hexadecimal
  declarado uma única vez, e os tokens semânticos (`fundo`, `texto`, `acao`…), que trocam de valor
  sozinhos no modo escuro.
- **Nomes de arquivo e maiúsculas no Git.** Renomear `tarefa.model.ts` para `Tarefa.model.ts` no
  Windows não é percebido pelo Git e quebraria o build no Linux. A solução foi padronizar tudo em
  minúsculas (`kebab-case`) e reindexar com `git rm --cached`.
- **Manter o escopo enxuto da v1.** Resistir a adiantar edição e persistência, e remover funções sem
  uso para não deixar código morto.
- **Responsabilidade única.** O estado saiu do `App` para o `TarefasService` e a lógica de tema saiu
  do header para o `TemaService`, deixando os componentes só com apresentação e eventos.
- **Sincronizar o filtro com a URL.** A URL virou a única fonte do estado do filtro, para que ele
  sobreviva à navegação entre lista e detalhe sem uma cópia em signal que pudesse ficar dessincronizada.
- **Detalhes de layout e acessibilidade.** O cabeçalho fixo não funcionava porque o `sticky` estava
  dentro do elemento do componente. Também foi preciso corrigir o contraste do anel de foco e de
  estados esmaecidos para atingir o mínimo do WCAG.
- **HTML semântico.** Revisar cada template para garantir tags fechadas, um único `<h1>` por página e
  hierarquia h1 → h2 → h3.

## Produtividade e fechamento

A produtividade foi muito boa e o projeto foi finalizado com tranquilidade. Três fatores ajudaram
muito: o **reaproveitamento das bases anteriores** (modelagem e regras da Semana 3, tokens do design
system da Semana 4), a **divisão em etapas pequenas** (design system → modelagem → componentes →
páginas e rotas → melhorias), cada uma revisada e commitada separadamente, e a **organização das
pastas por responsabilidade**, que deixou cada mudança localizada.

---

## Deploy

Publicado na Vercel a partir da pasta `gerenciador-tarefas/`. O `vercel.json` define o build e a
regra de SPA que evita 404 ao atualizar a página em `/tarefas/:id`.