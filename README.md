# Level Code · Caderno de estudos

Um caderno de estudos gamificado que roda inteiro no navegador, inclusive no celular. O objetivo é preparar um **cientista de dados**. São sete trilhas: **Python**, **SQL**, **Visualização de dados**, **Estatística**, **Machine Learning**, **Linux e terminal** e **Git e GitHub**, organizadas numa rota recomendada. O código é executado com o [Pyodide](https://pyodide.org) (Python, SQLite, NumPy, pandas, matplotlib, seaborn, SciPy, statsmodels e scikit-learn no navegador), e as trilhas de terminal usam um bash, um Git e um GitHub simulados, também no navegador. Os exercícios são corrigidos por testes automáticos e o progresso fica salvo no próprio navegador. Não há servidor nem login.

## Como abrir

**No computador (Windows):** dê dois cliques em `abrir.bat`. Ele inicia um servidor local e abre `http://localhost:8000`. Para encerrar, feche a janela preta.

Em qualquer sistema, também dá para usar o terminal, dentro da pasta do projeto:

```
python -m http.server 8000
```

Depois, abra `http://localhost:8000` no navegador.

**No celular:** abra https://mahamaral-ds.github.io/level-code/ (o site é publicado pelo GitHub Pages a partir da branch `main`). No Chrome do Android ou no Safari do iPhone, use "Adicionar à tela inicial" para abrir como app.

> **Primeiro acesso:** é preciso internet para baixar o Python do navegador (cerca de 10 MB). O SQLite (menos de 1 MB) é baixado na primeira lição de SQL, e o NumPy, o pandas e o matplotlib (cerca de 30 MB), no módulo 7 de Python. Depois disso, tudo fica guardado e o app abre sem internet.

## Seu progresso

O progresso (XP, níveis, revisões e conquistas) fica salvo no navegador em que você estuda. Em **Ajustes**:

- **Exportar progresso** baixa um arquivo `.json`, que funciona como backup ou para levar o progresso para outro navegador ou para o celular;
- **Importar arquivo** restaura um progresso exportado;
- **Apagar progresso** recomeça do zero.

Limpar os dados do navegador apaga o progresso. Exporte de vez em quando.

## Trilhas

Cada lição tem quatro partes: **I. Anotação** (explicação curta), **II. Experimento** (exemplo executável e editável), **III. Erro comum** (que dá para executar e ver o erro acontecer) e **IV. Exercícios** (4 por lição, de tipos variados). Cada módulo termina com desafios mais próximos do dia a dia de um cientista de dados. Cada trilha tem os seus próprios módulos e desbloqueio, e você pode estudar várias em paralelo.

### Rota do cientista de dados

As telas **Hoje** e **Trilhas** mostram a rota recomendada, com o progresso de cada etapa, e a próxima lição sugerida segue essa ordem:

1. **Programar em Python**: Python, módulos 1 a 6.
2. **Manipular dados**: Python para dados (módulo 7) e a trilha de SQL.
3. **Visualizar e comunicar**: a trilha de Visualização de dados.
4. **Estatística**: a trilha de Estatística.
5. **Machine Learning**: a trilha de Machine Learning.
6. **Ferramentas de trabalho**, em paralelo: Linux e terminal, Git e GitHub e Python, módulo 8.

A rota é uma recomendação: todas as trilhas continuam abertas. Ela fica em `content/trilhas.js` (`Ensaio.rota`).

### Python

| # | Módulo | Lições | Exercícios | Desafios |
|---|---|---|---|---|
| 1 | Fundamentos: variáveis, tipos, operadores, entrada e saída, strings, condicionais, laços | 8 | 32 | 2 |
| 2 | Estruturas de dados: listas, tuplas, dicionários, conjuntos, fatiamento, compreensões | 7 | 28 | 2 |
| 3 | Funções: retorno, parâmetros, escopo, `*args` e `**kwargs`, lambda, recursão | 6 | 24 | 2 |
| 4 | Organização do código: módulos, pacotes, tratamento de erros, arquivos | 5 | 20 | 2 |
| 5 | Orientação a objetos: classes, métodos, herança, métodos especiais, dataclasses | 5 | 20 | 2 |
| 6 | Intermediário e avançado: iteradores, geradores, decoradores, contexto, type hints, pytest, PEP 8 | 7 | 28 | 2 |
| 7 | Python para dados: NumPy, pandas (leitura, limpeza, groupby, merge), matplotlib | 8 | 32 | 3 |
| 8 | Tópicos avançados: desempenho, otimização, asyncio, APIs, organização de projetos | 5 | 20 | 2 |
| | **Total** | **51** | **204** | **17** |

### SQL

Os exercícios rodam num banco SQLite fictício de compras, com as tabelas `fornecedores`, `produtos`, `pedidos` e `itens_pedido` (o esquema aparece num painel em cada lição). O resultado das consultas aparece como tabela, e a correção compara o seu resultado com o da consulta esperada.

| # | Módulo | Lições | Exercícios | Desafios |
|---|---|---|---|---|
| 1 | Consultas básicas: SELECT, WHERE, IN, BETWEEN, LIKE, ORDER BY, LIMIT, NULL | 5 | 20 | 2 |
| 2 | Agregação: COUNT, SUM, AVG, GROUP BY, HAVING, CASE WHEN, datas | 5 | 20 | 2 |
| 3 | Junções: INNER e LEFT JOIN, várias tabelas, junção com agregação, UNION e EXCEPT | 5 | 20 | 2 |
| 4 | Subconsultas, CTEs (WITH) e funções de janela (ROW_NUMBER, RANK, LAG, acumulados) | 5 | 20 | 2 |
| 5 | Modelar e modificar: CREATE TABLE e restrições, INSERT, UPDATE, DELETE, transações, índices, views e SQL no Python | 5 | 20 | 2 |
| | **Total** | **25** | **100** | **10** |

### Visualização de dados

Usa matplotlib, os gráficos do pandas e seaborn, com as mesmas bases fictícias de entregas, vendas e clientes. Os testes conferem o próprio gráfico: tipo, dados desenhados, cores, títulos, rótulos e legendas.

| # | Módulo | Lições | Exercícios | Desafios |
|---|---|---|---|---|
| 1 | Fundamentos do matplotlib: figura e eixos, linha, barras, dispersão e histograma, rótulos e formatadores, painéis e exportação | 4 | 16 | 2 |
| 2 | Escolher o gráfico certo: comparar categorias, distribuições, relações, tempo e composição (e por que evitar pizza) | 4 | 16 | 2 |
| 3 | Gráficos estatísticos com seaborn: barras com IC, distribuições por categoria, regressão, mapas de calor e facetas | 4 | 16 | 2 |
| 4 | Design e storytelling: clareza, cor com propósito e acessível, anotações e títulos-conclusão, gráficos enganosos | 4 | 16 | 2 |
| | **Total** | **16** | **64** | **8** |

> O seaborn não vem com o Pyodide: na primeira vez que um código o importa, o app o instala do PyPI com o `micropip` (precisa de internet). Depois ele fica guardado no navegador.

### Estatística

Usa NumPy, pandas, SciPy (`scipy.stats`) e statsmodels sobre dados fictícios de compras e logística: 300 entregas de fornecedores, um teste A/B de checkout e um ano de vendas diárias.

| # | Módulo | Lições | Exercícios | Desafios |
|---|---|---|---|---|
| 1 | Estatística descritiva e análise exploratória: tendência central, dispersão, quantis e outliers, correlação | 4 | 16 | 2 |
| 2 | Probabilidade e distribuições: simulação, probabilidade condicional e Bayes, binomial, Poisson, normal, Monte Carlo | 4 | 16 | 2 |
| 3 | Inferência: Teorema Central do Limite, intervalos de confiança (t, proporção, bootstrap), testes de hipótese, testes A/B | 4 | 16 | 2 |
| 4 | Regressão e séries temporais: regressão simples e múltipla (statsmodels), diagnóstico, médias móveis e previsões de base | 4 | 16 | 2 |
| | **Total** | **16** | **64** | **8** |

### Machine Learning

Usa scikit-learn, com bases fictícias de entregas, de 600 clientes (cancelamento) e de 48 fornecedores (segmentação).

| # | Módulo | Lições | Exercícios | Desafios |
|---|---|---|---|---|
| 1 | Fundamentos: fit/predict, treino e teste, overfitting, métricas de regressão e baseline, pré-processamento e vazamento | 4 | 16 | 2 |
| 2 | Modelos supervisionados: Ridge e Lasso, regressão logística, árvores de decisão, Random Forest e Gradient Boosting | 4 | 16 | 2 |
| 3 | Avaliação e ajuste: matriz de confusão, precisão e recall, ROC e AUC, limiar pelo custo, validação cruzada, pipelines e GridSearchCV | 4 | 16 | 2 |
| 4 | Não supervisionado e projeto: K-means, PCA, engenharia de atributos, interpretação, salvar o modelo e projeto de ponta a ponta | 4 | 16 | 2 |
| | **Total** | **16** | **64** | **8** |

> A primeira execução com SciPy, statsmodels ou scikit-learn baixa esses pacotes (alguns MB) e demora alguns segundos. Depois eles ficam guardados no navegador. Códigos que usam essas bibliotecas têm um tempo limite maior (40 segundos).

### Linux e terminal

Os exercícios rodam num terminal bash simulado, com uma pasta pessoal (`/home/analista`) preparada para cada lição. A saída aparece como num terminal de verdade, e a correção confere o estado final das pastas e dos arquivos.

| # | Módulo | Lições | Exercícios | Desafios |
|---|---|---|---|---|
| 1 | Navegação e arquivos: pwd, ls, cd, mkdir, cp, mv, rm, cat, head, tail, wc, curingas, find | 4 | 16 | 2 |
| 2 | Texto e dados: redirecionamentos, pipes, sort, uniq, grep, cut, awk, sed | 4 | 16 | 2 |
| 3 | Permissões, variáveis de ambiente, processos (ps, kill), tar e zip | 4 | 16 | 2 |
| 4 | Scripts e automação: argumentos, $(...), condicionais, laços, cron | 4 | 16 | 2 |
| | **Total** | **16** | **64** | **8** |

### Git e GitHub

O Git simulado responde com as mesmas mensagens do Git de verdade (em inglês). O GitHub também é simulado: `git push`, `git pull` e `git clone` funcionam com repositórios em memória, e o `gh` cria repositórios, pull requests e issues. Em algumas lições, um "colega" envia commits para você praticar `pull` e conflitos.

| # | Módulo | Lições | Exercícios | Desafios |
|---|---|---|---|---|
| 1 | Primeiros passos: init, status, add, commit, log, diff, .gitignore, config | 4 | 16 | 2 |
| 2 | Desfazer e consertar: restore, amend, reset, revert, stash | 4 | 16 | 2 |
| 3 | Branches e merge: switch, merge, conflitos, tags e fluxo de trabalho | 4 | 16 | 2 |
| 4 | GitHub e colaboração: remote, push, clone, pull, pull requests, issues | 4 | 16 | 2 |
| | **Total** | **16** | **64** | **8** |

> O terminal simulado cobre os comandos e opções mais usados, mas não tudo. Alguns recursos ficam de fora, como `git rebase`, editores interativos (nano, vim), rede (curl) e `sudo`. Quando um comando não é suportado, o terminal avisa.

**No total:** 7 trilhas, 33 módulos, 156 lições, 624 exercícios e 67 desafios.

Os tipos de exercício são: múltipla escolha, prever a saída, completar o código, corrigir um código com erro e escrever do zero. Os de código são corrigidos por testes, e cada teste que falha explica o que era esperado.

**Desbloqueio:** o módulo seguinte abre quando você conclui 70% das lições do anterior. Cada módulo tem um **teste de nivelamento** (10 questões sorteadas, sem dicas): com 80% de acerto, as lições ficam marcadas como dominadas e o próximo módulo é liberado.

## Regras de XP e níveis

| Ação | XP |
|---|---|
| Exercício fácil / médio / difícil | 10 / 20 / 35 |
| Desafio de fim de módulo | 60 |
| Acerto de primeira, sem dicas | +50% |
| Cada dica usada | −20% do XP base (mínimo de 40%) |
| Ver a solução antes de acertar | 20% do XP base |
| Lição concluída (todos os exercícios) | +30 |
| Revisão correta | 5 + 3 × nível do exercício (+50% de primeira) |
| Teste de nivelamento aprovado | +100 |
| Meta diária batida | +20 |
| Conquista desbloqueada | +50 |

Refazer um exercício já resolvido não dá XP. Dicas são progressivas: a primeira é sutil e a terceira quase entrega a resposta. A solução comentada aparece depois de acertar ou depois de 3 tentativas.

**Níveis:** Aprendiz de bancada (0) → Assistente (150) → Técnico (400) → Analista (800) → Pesquisador (1.400) → Cientista (2.200) → Pesquisador sênior (3.300) → Orientador (4.700) → Referência (6.500 XP).

**Sequência diária:** conta os dias seguidos em que você bateu a meta diária. A meta é configurável em Ajustes: 20, 50 (padrão), 100 ou 150 XP.

**Repetição espaçada:** cada exercício resolvido volta para revisão em 1 dia. A cada acerto na revisão, o intervalo cresce para 3, 7, 15 e 30 dias. Se você errar, ele volta para o começo: reaparece no dia seguinte.

**Conquistas:** 29 marcos, entre eles primeiro acerto, primeira lição, primeiro módulo, 10 acertos de primeira, 50, 100 e 200 exercícios, sequências de 3, 7 e 30 dias, 25 e 100 revisões, primeiro desafio, nível 5, primeira consulta SQL, primeiro gráfico, trilha de Visualização completa, primeiro exercício de Estatística, primeiro modelo de Machine Learning, trilhas de SQL, Estatística e Machine Learning completas, módulos concluídos em duas trilhas e **Cientista de dados**, por concluir as cinco etapas principais da rota.

O painel **Progresso** mostra XP, nível, sequência, atividade das últimas 16 semanas, taxa de acerto por módulo, temas que precisam de reforço (lições com menos de 65% de acerto) e conquistas.

Todas essas regras ficam em `js/rules.js` e podem ser ajustadas.

## Conceito visual: caderno de laboratório

Ciência de dados é trabalho experimental: hipótese, ensaio, observação e anotação. O app imita um caderno de laboratório quadriculado. Cada lição é uma página numerada (I a IV), os exercícios são fichas, o que você conclui é riscado à caneta no índice e o XP aparece como carimbo.

- **Paleta:** papel `#F4F1EA`, tinta `#1F2328` e um único destaque, o amarelo marca-texto `#F2C230`, sempre como fundo atrás de tinta escura. Verde-musgo para acerto e carmim para erro. Sem gradientes, sem efeito de vidro e sem sombras.
- **Tipografia:** Newsreader (títulos, serifada editorial), Atkinson Hyperlegible Next (texto, desenhada para legibilidade) e IBM Plex Mono (código e rótulos).
- **Ícones:** um conjunto próprio de ícones em traço de 1,5 px, num grid de 24 px, com cantos retos e sem preenchimento (`js/icons.js`).
- **Microinterações:** carimbo de XP, item riscado ao concluir a lição, carimbo de nível. Tudo fica desligado quando o sistema pede menos movimento.
- **Modo claro e escuro** (automático ou fixo, em Ajustes), layout para computador (índice na margem) e celular (abas na parte de baixo), foco visível e navegação por teclado (`Ctrl+Enter` executa o código, `Ctrl+Shift+Enter` verifica).

## Como adicionar lições e exercícios

O conteúdo fica em `content/`, separado do código do app:

- `content/trilhas.js` declara as trilhas (`Ensaio.trilha({ id, titulo, linguagem, resumo, ordem, antes })`) e a rota recomendada (`Ensaio.rota`). A linguagem pode ser `"python"`, `"sql"` ou `"shell"`; `antes` é um texto opcional com o que estudar antes.
- `content/dados-ds.js` guarda os conjuntos de dados fictícios das trilhas de Estatística e Machine Learning. Um módulo usa `arquivos: Ensaio.arquivosDS("entregas.csv", "clientes.csv")`. Os dados são gerados por `ferramentas/gerar_dados.py` (sementes fixas): `python ferramentas/gerar_dados.py content/dados-ds.js`.
- `content/sql-banco.js` registra o banco de compras (`Ensaio.banco("compras", ...)`) usado pela trilha de SQL.
- Cada módulo é um arquivo que chama `Ensaio.modulo(...)` e diz a qual trilha pertence:

```js
Ensaio.modulo((r) => ({          // r é String.raw: use r`...` para blocos de código
  id: "m9", trilha: "python", ordem: 9,
  titulo: "Meu módulo",
  resumo: "Uma frase sobre o módulo.",
  arquivos: { "dados.csv": "a;b\n1;2\n" },   // opcional: arquivos disponíveis para todas as lições
  licoes: [{
    id: "minha-licao",                       // não mude depois de publicar: o progresso usa esse id
    titulo: "Título da lição",
    explicacao: ["Parágrafo com `código` e **destaque**.", "- item de lista", "Texto:\n- item\n- item", "> nota"],
    exemplo: r`print("olá")`,
    erro: { codigo: r`print(x)`, explicacao: "Por que isso dá erro." },
    exercicios: [
      { tipo: "multipla", nivel: 1, enunciado: "...", opcoes: ["A", "B"], resposta: 1,
        dicas: ["sutil", "média", "quase a resposta"], comentario: "explicação" },
      { tipo: "prever", nivel: 1, enunciado: "...", codigo: r`print(1 + 1)`, opcoes: ["2", "11"], resposta: 0, dicas: [...] },
      { tipo: "completar", nivel: 1, enunciado: "...", codigo: r`x = ___`, respostas: [["10"]],
        testes: [["assert x == 10", "x deve ser 10"]], dicas: [...] },
      { tipo: "escrever", nivel: 2, enunciado: "...", inicial: r`# seu código`,
        testes: [["assert total == 100", "total deve ser 100"]], dicas: [...], solucao: r`total = 100` },
    ],
  }],
  desafios: [{ id: "meu-desafio", titulo: "...", enunciado: ["..."], inicial: r``, testes: [...], dicas: [...], solucao: r`` }],
}));
```

- **Testes** são pares `[código Python, mensagem]`. Eles rodam depois do código da pessoa, no mesmo espaço de nomes. Use `_out` (tudo o que foi impresso) e `_src` (o código-fonte digitado). Testes com várias linhas podem usar `r`...``.
- **Tipos:** `multipla`, `prever`, `completar` (lacunas `___`), `corrigir` e `escrever`. Os níveis vão de 1 a 3. Exercícios com `input()` recebem as entradas em `entrada: ["Ana", "30"]`.
- **IDs:** os exercícios são identificados pela posição dentro da lição. Para não bagunçar o progresso salvo, acrescente exercícios novos no fim da lista.
- **Módulo novo:** crie o arquivo em `content/` e acrescente uma linha `<script src="content/...">` em `index.html` e em `validar.html`.
- **Trilha nova:** acrescente a trilha em `content/trilhas.js` e crie os módulos com `trilha: "id-da-trilha"`.
- **Gráficos nos testes:** as figuras ficam disponíveis para os testes antes de serem fechadas. Confira o gráfico pelos objetos do matplotlib: `ax.patches` (barras e histogramas), `ax.get_lines()`, `ax.collections` (dispersões e mapas de calor), `ax.texts` (rótulos e anotações), `ax.get_legend()` e `ax.spines`. Use `titulo(ax)` em vez de `ax.get_title()`, porque ele também encontra títulos alinhados à esquerda ou à direita. Rótulos de eixos categóricos só existem depois de `ax.figure.canvas.draw()`. O seaborn cria linhas vazias para a legenda: filtre as linhas sem dados.
- **Pacotes:** o app instala os pacotes do Pyodide a partir dos `import` do código e dos testes (scipy, statsmodels, sklearn…). Funções do pandas que dependem do SciPy sem importá-lo (como `corr(method='spearman')`) também são reconhecidas.

### Exercícios de SQL

Num módulo com `trilha: "sql"` e `banco: "compras"`, o código das lições e dos exercícios é SQL e roda num banco novo a cada execução. Os testes continuam sendo Python, com estes auxiliares:

- `mesmo_resultado("SELECT ...")` compara o resultado da última consulta da pessoa com o da consulta esperada (mesmas linhas, na mesma ordem). Use `mesmo_resultado(..., ordem=False)` quando a ordem não importar. Os nomes das colunas não são comparados.
- `_rows` e `_cols` têm as linhas e os nomes das colunas do último SELECT; `consulta("SELECT ...")` roda uma consulta no banco da pessoa (útil depois de INSERT, UPDATE e CREATE); `_src` é o SQL digitado.
- Nos exercícios de prever, a saída é o texto `coluna | coluna` seguido de uma linha por registro, com decimais arredondados em 2 casas e `NULL` para valores nulos.
- Uma lição pode usar Python dentro de um módulo de SQL com `linguagem: "python"` (veja a lição "SQL dentro do Python").

### Exercícios de terminal (Linux e Git)

Em trilhas com `linguagem: "shell"`, o código das lições é uma sequência de comandos bash. Cada execução começa num terminal novo, na pasta `/home/analista`:

- `arquivos` (no módulo, na lição ou no exercício) cria arquivos antes de tudo, com caminhos relativos à pasta pessoal: `{"projeto/README.md": "# Título\n"}`.
- `setup` (no módulo, na lição ou no exercício, executados nessa ordem) são comandos que preparam o ambiente sem aparecer para a pessoa: criar um repositório, fazer commits, simular um colega. O `cd` do setup define a pasta em que a pessoa começa.
- Nos testes (em Python), use `ler(caminho)`, `existe(caminho)`, `eh_pasta(caminho)`, `listar(pasta)`, `permissoes(caminho)`, `cwd()`, `var(nome)`, `processos()` e `executa(comandos)`, que roda mais comandos no mesmo terminal e devolve a saída. `_out` tem a saída de todos os comandos e `_src`, o que foi digitado.
- Para Git, `repo(caminho)` dá acesso ao repositório: `.branch`, `.branches`, `.mensagens(ref)`, `.arquivos(ref)`, `.status()`, `.staged`, `.limpo()`, `.upstream`, `.tags`, `.eh_merge()`, `.em_merge`, `.stash` e `.config(chave)`. `github(nome)` mostra o repositório no GitHub simulado: `.branches`, `.mensagens()`, `.arquivos()`, `.prs` e `.issues`.
- O simulador fica em `js/minishell.py` (terminal) e `js/minigit.py` (Git e GitHub). Os dois são Python comum e podem ser testados no seu computador.
- Dentro de `r`...``, não use crase nem `${`.

### Validar o conteúdo

Abra `validar.html` (com o servidor rodando) e clique em **Validar**. A página roda cada solução contra os testes, confere se o código inicial falha, compara a saída dos exercícios de prever e as respostas de completar, e lista o que estiver errado.

## Estrutura

```
index.html            app
validar.html          validador de conteúdo
abrir.bat             atalho para abrir no Windows
sw.js                 funcionamento sem internet
content/trilhas.js    trilhas e rota do cientista de dados
content/sql-banco.js  banco fictício de compras para a trilha de SQL
content/dados-ds.js   dados fictícios de Estatística e Machine Learning
content/m1…m8-*.js    trilha de Python: lições, exercícios e desafios (dados)
content/s1…s5-*.js    trilha de SQL
content/v1…v4-*.js    trilha de Visualização de dados
content/e1…e4-*.js    trilha de Estatística
content/ml1…ml4-*.js  trilha de Machine Learning
content/l1…l4-*.js    trilha de Linux e terminal
content/g1…g4-*.js    trilha de Git e GitHub
js/minishell.py       terminal bash simulado
js/minigit.py         Git e GitHub (gh) simulados
ferramentas/gerar_dados.py  gera content/dados-ds.js
js/ensaio.js          registro e índice do conteúdo
js/runner.js          Python e SQLite no navegador (Pyodide em Web Worker, com tempo limite)
js/exercise.js        componente de exercício (tipos, dicas, solução, XP)
js/state.js           progresso, XP, sequência, revisão espaçada, exportar e importar
js/rules.js           regras de XP, níveis e conquistas
js/app.js             telas e navegação
css/style.css         identidade visual
```

Todo o conteúdo usa dados fictícios.
