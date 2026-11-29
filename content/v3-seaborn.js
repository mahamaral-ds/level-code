Ensaio.modulo((r) => ({
  id: "v3",
  trilha: "visualizacao",
  ordem: 3,
  titulo: "Gráficos estatísticos com seaborn",
  resumo: "A interface do seaborn (data, x, y, hue), barras com intervalo de confiança, distribuições por categoria, relações e regressão, mapas de calor e gráficos em facetas.",
  arquivos: Ensaio.arquivosDS("entregas.csv", "clientes.csv"),
  licoes: [
    {
      id: "seaborn-basico",
      titulo: "A interface do seaborn",
      explicacao: [
        "O **seaborn** é construído sobre o matplotlib e fala a língua dos DataFrames: você passa a tabela em `data=` e diz quais colunas vão em `x`, `y` e `hue` (a cor). Ele agrupa, agrega e monta a legenda sozinho.",
        "Funções que desenham em **um** gráfico devolvem um `Axes` do matplotlib e aceitam `ax=`, então tudo o que você já sabe (títulos, formatadores, `savefig`) continua valendo:\n- `countplot`: contagem por categoria;\n- `barplot`: média por categoria, com **intervalo de confiança de 95%** como barrinha preta;\n- `histplot`: histograma.",
        "No `barplot`, `estimator` troca a média por outra estatística (`'median'`, `'sum'`), `errorbar=None` remove a barrinha e `order=[...]` fixa a ordem das categorias.",
        "`sns.set_theme(style='whitegrid')` aplica um tema a todos os gráficos seguintes. Neste app, cada execução começa do visual padrão.",
        "Na primeira vez, o seaborn é baixado da internet (cerca de 300 KB) e instalado no navegador; depois fica guardado.",
      ],
      exemplo: r`
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

sns.set_theme(style="whitegrid")
df = pd.read_csv("clientes.csv")
ordem = ["básico", "pro", "empresa"]

fig, axs = plt.subplots(1, 3, figsize=(12, 3.6))
sns.countplot(data=df, x="plano", order=ordem, ax=axs[0])
axs[0].set_title("Clientes por plano")

sns.barplot(data=df, x="plano", y="cancelou", order=ordem, ax=axs[1])
axs[1].set_title("Taxa de cancelamento (IC 95%)")

sns.histplot(data=df, x="meses_contrato", hue="cancelou", bins=12, multiple="stack", ax=axs[2])
axs[2].set_title("Meses de contrato")
plt.tight_layout()
print(type(axs[1]).__name__, "barras:", len(axs[1].patches))
`,
      erro: {
        codigo: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("clientes.csv")
sns.barplot(x="plano", y="valor_mensal")
`,
        explicacao: "Sem `data=df`, o seaborn não sabe de onde vêm as colunas \"plano\" e \"valor_mensal\" e diz que não consegue interpretar o valor. Passe sempre o DataFrame: `sns.barplot(data=df, x='plano', y='valor_mensal')`. (Também é possível passar as Series direto, `x=df['plano']`, mas a forma com `data=` é mais limpa.)",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import pandas as pd
import seaborn as sns
d = pd.DataFrame({"p": ["a", "b", "a", "a"]})
ax = sns.countplot(data=d, x="p")
print(sorted(p.get_height() for p in ax.patches))
`,
          opcoes: ["[1.0, 3.0]", "[3.0, 1.0]", "[4.0]", "[1.0, 1.0, 1.0, 1.0]"],
          resposta: 0,
          dicas: ["`countplot` conta as linhas de cada categoria.", "\"a\" aparece 3 vezes e \"b\" uma.", "O código ordena as alturas."],
          comentario: "`countplot(data=d, x='p')` é o mesmo que `d['p'].value_counts()` desenhado em barras, sem precisar agregar antes.",
        },
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Num `sns.barplot(data=df, x='plano', y='cancelou')`, o que representa a linha preta vertical sobre cada barra?",
          opcoes: ["O valor máximo do grupo", "O intervalo de confiança de 95% da média (calculado por bootstrap)", "O desvio padrão dos dados", "Um erro de desenho"],
          resposta: 1,
          dicas: ["A altura da barra é a média.", "A linha mostra a incerteza dessa média.", "É o mesmo conceito da trilha de Estatística."],
          comentario: "Grupos pequenos (como o plano empresa) têm intervalos mais largos. Barras sem a incerteza levam o leitor a confiar demais em diferenças pequenas.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para desenhar a média de horas de uso por plano, na ordem básico, pro e empresa, **sem** a barra de erro.",
          codigo: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("clientes.csv")
ax = sns.___(data=df, x="plano", y="uso_mensal_h", order=["básico", "pro", "empresa"], errorbar=___)
ax.set_title("Horas de uso por mês (média)")
`,
          respostas: [["barplot"], ["None"]],
          testes: [
            ["esp = df.groupby('plano')['uso_mensal_h'].mean()[['básico', 'pro', 'empresa']]\nassert np.allclose([p.get_height() for p in ax.patches], esp)", "Barras com a média de uso por plano, na ordem pedida"],
            ["assert len(ax.get_lines()) == 0", "Sem barras de erro"],
          ],
          dicas: ["A função que desenha a média por categoria.", "Para não desenhar a incerteza, passe \"nada\".", "`barplot` e `None`."],
          comentario: "Remova a barra de erro só quando a incerteza já for desprezível ou quando você estiver mostrando totais (com `estimator='sum'`), não médias.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Com o seaborn, faça um gráfico de barras com a **taxa de atraso** (média de `atrasou`) por fornecedor, ordenado da maior para a menor taxa, com barras horizontais (fornecedor no eixo y). Guarde em `ax` e dê um título.",
          inicial: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["esp = df.groupby('fornecedor')['atrasou'].mean().sort_values(ascending=False)\nw = [p.get_width() for p in ax.patches]\nassert np.allclose(w, esp.values), w", "Uma barra horizontal por fornecedor, da maior taxa para a menor"],
            ["ax.figure.canvas.draw()\nassert [t.get_text() for t in ax.get_yticklabels()] == esp.index.tolist()", "Fornecedores no eixo y, na ordem das taxas"],
            ["assert titulo(ax)", "O gráfico precisa de título"],
          ],
          dicas: ["Calcule a ordem antes: `ordem = df.groupby('fornecedor')['atrasou'].mean().sort_values(ascending=False).index`.", "Para barras horizontais, ponha a categoria em `y` e o valor em `x`.", "`sns.barplot(data=df, x='atrasou', y='fornecedor', order=ordem)`."],
          solucao: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv")

ordem = df.groupby("fornecedor")["atrasou"].mean().sort_values(ascending=False).index
ax = sns.barplot(data=df, x="atrasou", y="fornecedor", order=ordem)
ax.set_title("Taxa de atraso por fornecedor (IC 95%)")
ax.set_xlabel("fração de entregas atrasadas")
ax.set_ylabel("")
`,
          comentario: "No seaborn, a orientação segue os dados: com a categoria em `y`, as barras deitam. Diferente do matplotlib, aqui a primeira categoria fica no topo.",
        },
      ],
    },
    {
      id: "categorias-distribuicoes",
      titulo: "Distribuições por categoria",
      explicacao: [
        "O seaborn torna fácil comparar distribuições entre grupos:\n- `boxplot` e `violinplot`: resumo e formato por categoria;\n- `stripplot`: todos os pontos, espalhados horizontalmente (*jitter*) para não se sobreporem;\n- `swarmplot`: pontos sem sobreposição, para conjuntos pequenos.",
        "Uma combinação muito usada é a **caixa com os pontos por cima**: o boxplot dá o resumo e o stripplot mostra quantos dados há e onde estão. Desenhe os dois no mesmo `ax`.",
        "Para distribuições de uma variável por grupo:\n- `histplot(hue=...)`, com `element='step'` ou `multiple='layer'` para sobrepor;\n- `kde=True` acrescenta a curva de densidade suavizada;\n- `kdeplot`: só as curvas.\n\n`stat='density'` e `common_norm=False` deixam cada grupo com área 1, para comparar formatos.",
      ],
      exemplo: r`
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
ordem = df.groupby("fornecedor")["dias_entrega"].median().sort_values().index

fig, (a1, a2) = plt.subplots(1, 2, figsize=(12, 4))
sns.boxplot(data=df, x="dias_entrega", y="fornecedor", order=ordem, color="#dddddd", showfliers=False, ax=a1)
sns.stripplot(data=df, x="dias_entrega", y="fornecedor", order=ordem, size=3, alpha=0.6, ax=a1)
a1.set_title("Caixa + pontos: resumo e dados")

sns.histplot(data=df, x="dias_entrega", hue="modal", bins=range(0, 27), stat="density", common_norm=False, element="step", kde=True, ax=a2)
a2.set_title("Distribuição por modal (densidade)")
plt.tight_layout()
`,
      erro: {
        codigo: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("clientes.csv")
ax = sns.histplot(data=df, x="uso_mensal_h", hue="plano", bins=15)
print("alturas máximas por camada, em contagem — o plano empresa quase some")
`,
        explicacao: "Por padrão, o `histplot` com `hue` mostra **contagens**: o plano básico (metade dos clientes) domina e o empresa (15%) quase desaparece, embora o formato dele seja o mais diferente. Para comparar formatos, use `stat='density', common_norm=False`, e cada grupo passa a ter área 1.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Por que desenhar os pontos (`stripplot`) por cima de um boxplot?",
          opcoes: ["Para deixar o gráfico mais colorido", "Porque o boxplot sozinho esconde quantos dados há e como estão distribuídos (por exemplo, dois grupos dentro de uma caixa)", "Porque o boxplot não mostra a mediana", "Não há motivo"],
          resposta: 1,
          dicas: ["Uma caixa com 5 pontos e uma com 500 parecem iguais.", "Distribuições com dois picos podem ter o mesmo boxplot.", "Os pontos mostram o que o resumo esconde."],
          comentario: "Com poucos dados por grupo, mostrar os pontos é quase obrigatório. Com muitos, o violino ou o histograma fazem esse papel.",
        },
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("clientes.csv")
ax = sns.boxplot(data=df, x="plano", y="valor_mensal")
print(len(ax.patches))
`,
          opcoes: ["3", "1", "600", "6"],
          resposta: 0,
          dicas: ["Uma caixa por categoria de x.", "Quantos planos existem?", "As caixas são desenhadas como *patches*."],
          comentario: "No seaborn 0.13, cada caixa é um patch; bigodes, medianas e outliers são linhas.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para comparar o **formato** da distribuição de horas de uso por plano: densidade, cada plano com área 1, e a curva suavizada.",
          codigo: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("clientes.csv")
ax = sns.histplot(data=df, x="uso_mensal_h", hue="plano", stat="___", common_norm=False, kde=___, element="step")
`,
          respostas: [["density"], ["True"]],
          testes: [["assert len(ax.get_lines()) == 3, len(ax.get_lines())", "Três curvas de densidade (uma por plano)"],
            ["import matplotlib.collections as mcol\npolys = [c for c in ax.collections if isinstance(c, mcol.PolyCollection)]\nareas = []\nfor p in polys:\n    v = p.get_paths()[0].vertices\n    x, y = v[:, 0], v[:, 1]\n    areas.append(abs(np.sum(x[:-1] * y[1:] - x[1:] * y[:-1])) / 2)\nassert len(polys) == 3 and all(0.85 < a < 1.15 for a in areas), areas", "Cada plano com área ≈ 1 (densidade sem normalização comum)"],
          ],
          dicas: ["A estatística que faz a área somar 1.", "A curva suavizada é ligada por um booleano.", "`density` e `True`."],
          comentario: "O plano empresa usa bem mais horas: com contagens isso ficaria escondido, com densidades salta aos olhos.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Faça um boxplot horizontal de `dias_entrega` por fornecedor, **ordenado pela mediana** (menor no topo), sem desenhar os outliers da caixa (`showfliers=False`), e desenhe por cima um `stripplot` com todos os pontos na mesma ordem. Tudo no mesmo `ax`, com título.",
          inicial: r`
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
fig, ax = plt.subplots(figsize=(7, 4))
`,
          testes: [
            ["assert len(ax.patches) == 6, len(ax.patches)", "Seis caixas (uma por fornecedor)"],
            ["ordem = df.groupby('fornecedor')['dias_entrega'].median().sort_values().index.tolist()\nax.figure.canvas.draw()\nassert [t.get_text() for t in ax.get_yticklabels()] == ordem", "Fornecedores ordenados pela mediana"],
            ["n = sum(len(c.get_offsets()) for c in ax.collections)\nassert n == len(df), n", "Os 300 pontos desenhados por cima"],
            ["assert titulo(ax)", "O gráfico precisa de título"],
          ],
          dicas: ["`ordem = df.groupby('fornecedor')['dias_entrega'].median().sort_values().index`.", "`sns.boxplot(data=df, x='dias_entrega', y='fornecedor', order=ordem, showfliers=False, ax=ax)`.", "Repita com `sns.stripplot(..., order=ordem, size=3, ax=ax)`."],
          solucao: r`
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
fig, ax = plt.subplots(figsize=(7, 4))

ordem = df.groupby("fornecedor")["dias_entrega"].median().sort_values().index
sns.boxplot(data=df, x="dias_entrega", y="fornecedor", order=ordem, showfliers=False, color="#e0e0e0", ax=ax)
sns.stripplot(data=df, x="dias_entrega", y="fornecedor", order=ordem, size=3, alpha=0.6, ax=ax)
ax.set_title("Dias de entrega por fornecedor (ordenado pela mediana)")
ax.set_ylabel("")
`,
          comentario: "`showfliers=False` evita desenhar os outliers duas vezes: eles já aparecem como pontos do stripplot.",
        },
      ],
    },
    {
      id: "relacoes-regressao",
      titulo: "Relações e regressão",
      explicacao: [
        "Funções para relações entre variáveis numéricas:\n- `scatterplot`: dispersão com `hue` (cor), `style` (forma) e `size` (tamanho) a partir de colunas, e a legenda montada sozinha;\n- `regplot`: dispersão com a reta de regressão e a faixa do intervalo de confiança;\n- `lineplot`: linha que, quando há vários y para o mesmo x, desenha a **média** e uma faixa de IC 95%.",
        "`lmplot` é o `regplot` com facetas e `hue`: uma reta por grupo. `pairplot(df[colunas])` desenha todas as dispersões entre pares de variáveis, uma visão rápida para a análise exploratória.",
        "Para dados discretos (dias inteiros, contagens), `x_jitter` ou `y_jitter` no `regplot` espalham os pontos levemente, sem mudar o ajuste.",
      ],
      exemplo: r`
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["mes"] = df["data"].dt.month

fig, axs = plt.subplots(1, 3, figsize=(14, 4))
sns.scatterplot(data=df, x="distancia_km", y="dias_entrega", hue="modal", size="peso_kg", sizes=(5, 120), alpha=0.6, ax=axs[0])
axs[0].set_title("Cor = modal, tamanho = peso")

sns.regplot(data=df[df["modal"] == "rodoviário"], x="distancia_km", y="dias_entrega", y_jitter=0.2, scatter_kws={"s": 8, "alpha": 0.4}, ax=axs[1])
axs[1].set_title("Rodoviário: reta e IC 95%")

sns.lineplot(data=df, x="mes", y="dias_entrega", hue="modal", marker="o", ax=axs[2])
axs[2].set_title("Média mensal com IC 95%")
plt.tight_layout()
`,
      erro: {
        codigo: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv")
ax = sns.lineplot(data=df, x="distancia_km", y="dias_entrega")
ax.set_title("Linha ligando 300 entregas")
`,
        explicacao: "O `lineplot` liga os pontos ordenados por x, sugerindo uma evolução contínua. Para 300 entregas com distâncias quase todas diferentes, o resultado é um serrote sem significado. Linhas servem para tempo ou para médias por grupo; para a relação entre duas variáveis numéricas, use `scatterplot` ou `regplot`.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import pandas as pd
import seaborn as sns
d = pd.DataFrame({"a": [1, 2, 3, 4], "b": [2, 1, 4, 3], "g": ["x", "x", "y", "y"]})
ax = sns.scatterplot(data=d, x="a", y="b", hue="g")
print(len(ax.collections), len(ax.collections[0].get_offsets()))
`,
          opcoes: ["1 4", "2 2", "4 1", "1 2"],
          resposta: 0,
          dicas: ["O seaborn desenha todos os pontos de uma vez.", "As cores diferentes ficam no mesmo conjunto de pontos.", "Uma coleção com 4 pontos."],
          comentario: "Diferente do laço com um `ax.scatter` por grupo, o `scatterplot` desenha um conjunto só e pinta cada ponto conforme o `hue`.",
        },
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Num `sns.lineplot(data=df, x='mes', y='dias_entrega')`, há dezenas de entregas por mês. O que a faixa sombreada em volta da linha representa?",
          opcoes: ["O valor mínimo e o máximo de cada mês", "O intervalo de confiança de 95% da média de cada mês", "Um erro de renderização", "O desvio padrão de todo o ano"],
          resposta: 1,
          dicas: ["A linha passa pela média de cada mês.", "A faixa é a incerteza dessa média.", "`errorbar=('ci', 95)` é o padrão."],
          comentario: "Para mostrar a dispersão dos dados (e não a incerteza da média), use `errorbar='sd'` ou `errorbar=('pi', 50)`, o intervalo com 50% dos dados.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para ajustar uma reta de regressão **por modal**, com uma cor para cada um, num só gráfico.",
          codigo: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv")
g = sns.lmplot(data=df, x="distancia_km", y="dias_entrega", ___="modal", scatter_kws={"s": 8})
g.figure.suptitle("Uma reta por ___", y=1.02)
`,
          respostas: [["hue"], ["modal"]],
          testes: [["assert len(g.axes.flat) == 1 and len(g.axes.flat[0].get_lines()) == 2", "Um gráfico com duas retas (uma por modal)"],
            ["assert g.figure._suptitle.get_text() == 'Uma reta por modal'", "Título geral: Uma reta por modal"]],
          dicas: ["O parâmetro que separa os grupos por cor.", "É o mesmo nome usado em todas as funções do seaborn.", "`hue` e `modal`."],
          comentario: "Com `col='modal'` em vez de `hue`, o `lmplot` faria um gráfico para cada modal, lado a lado.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Com `sns.lineplot`, mostre a **média mensal** de `valor_pedido` (em R$) para cada modal, uma linha por modal (`hue`), sem faixa de incerteza (`errorbar=None`) e com marcadores. Guarde em `ax` e dê título.",
          inicial: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["mes"] = df["data"].dt.month
`,
          testes: [
            ["linhas = [l for l in ax.get_lines() if len(l.get_xdata())]  # o seaborn cria linhas vazias para a legenda\nassert len(linhas) == 2 and len(ax.collections) == 0", "Duas linhas, sem faixas de incerteza"],
            [r`
esp = df.groupby(["modal", "mes"])["valor_pedido"].mean()
ys = sorted([np.asarray(l.get_ydata(), float) for l in linhas], key=lambda a: a[0])
es = sorted([esp[m].to_numpy() for m in ["aéreo", "rodoviário"]], key=lambda a: a[0])
assert all(np.allclose(a, b) for a, b in zip(ys, es))
`, "Cada linha com a média mensal de valor do seu modal"],
            ["assert titulo(ax) and ax.get_legend() is not None", "Título e legenda"],
          ],
          dicas: ["`sns.lineplot(data=df, x='mes', y='valor_pedido', hue='modal', ...)`.", "O próprio seaborn calcula a média de cada mês.", "Acrescente `errorbar=None, marker='o'`."],
          solucao: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["mes"] = df["data"].dt.month

ax = sns.lineplot(data=df, x="mes", y="valor_pedido", hue="modal", errorbar=None, marker="o")
ax.set_title("Valor médio do pedido por mês")
ax.set_ylabel("R$")
ax.set_xticks(range(1, 13))
`,
          comentario: "Com poucas entregas aéreas por mês, a média oscila muito. Com `errorbar=('ci', 95)` de volta, você veria que boa parte dessas oscilações cabe na incerteza.",
        },
      ],
    },
    {
      id: "heatmap-facetas",
      titulo: "Mapas de calor e facetas",
      explicacao: [
        "O **mapa de calor** (`sns.heatmap`) pinta uma tabela: cada célula recebe uma cor conforme o valor. Dois usos clássicos:\n- a **matriz de correlação** (`df.corr(numeric_only=True)`), com paleta **divergente** centrada em zero (`cmap='vlag'`, `center=0`, `vmin=-1`, `vmax=1`);\n- uma **tabela dinâmica** (mês × fornecedor, dia da semana × hora), para achar padrões.",
        "`annot=True` escreve os valores nas células e `fmt='.2f'` (ou `'.0f'`, `'.0%'`) controla o formato.",
        "**Facetas** (*small multiples*) repetem o mesmo gráfico para cada grupo, com a mesma escala. As funções de figura do seaborn fazem isso com `col=`, `row=` e `col_wrap=`:\n- `relplot` (dispersão e linha);\n- `displot` (distribuições);\n- `catplot` (categorias);\n- `lmplot` (regressão).",
        "Elas devolvem um `FacetGrid`, não um `Axes`: os eixos ficam em `g.axes`, a figura em `g.figure`, e há atalhos como `g.set_titles('{col_name}')` e `g.set_axis_labels('x', 'y')`.",
      ],
      exemplo: r`
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps", "cancelou"]
fig, ax = plt.subplots(figsize=(7, 5.5))
sns.heatmap(df[num].corr(), annot=True, fmt=".2f", cmap="vlag", center=0, vmin=-1, vmax=1, ax=ax)
ax.set_title("Correlações na base de clientes")

g = sns.displot(data=df, x="meses_contrato", col="plano", hue="cancelou", bins=12, height=3, multiple="stack")
g.set_titles("plano {col_name}")
g.set_axis_labels("meses de contrato", "clientes")
print(type(g).__name__, len(g.axes.flat))
`,
      erro: {
        codigo: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("clientes.csv")
g = sns.relplot(data=df, x="meses_contrato", y="uso_mensal_h", col="plano")
g.set_title("Uso por tempo de contrato")
`,
        explicacao: "`relplot`, `displot`, `catplot` e `lmplot` devolvem um **FacetGrid**, que não tem `set_title`: `AttributeError`. Para um título geral, use `g.figure.suptitle('...', y=1.03)`; para os títulos de cada painel, `g.set_titles('{col_name}')`; para um eixo específico, `g.axes.flat[0].set_title(...)`.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import pandas as pd
import seaborn as sns
ax = sns.heatmap(pd.DataFrame([[1, 2], [3, 4]]), annot=True)
print([t.get_text() for t in ax.texts])
`,
          opcoes: ["['1', '2', '3', '4']", "['4', '3', '2', '1']", "[]", "['1', '3', '2', '4']"],
          resposta: 0,
          dicas: ["`annot=True` escreve o valor de cada célula.", "A ordem segue as linhas da tabela.", "Primeira linha: 1 e 2."],
          comentario: "As anotações viram textos no `ax`. Com valores decimais, controle o formato com `fmt`, senão aparecem muitas casas.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Que paleta usar num mapa de calor de **correlações** (de −1 a 1)?",
          opcoes: ["Sequencial (do claro ao escuro), começando no mínimo", "Divergente, centrada em zero: uma cor para negativas, outra para positivas e neutro no zero", "Arco-íris", "Uma cor só"],
          resposta: 1,
          dicas: ["Correlações têm sinal.", "O zero tem um significado especial: ausência de relação.", "Duas direções a partir de um centro."],
          comentario: "Paletas divergentes (`vlag`, `coolwarm`, `RdBu`) servem para dados com um ponto central natural: correlações, variações em relação à meta, lucro e prejuízo.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete o mapa de calor de correlações com paleta divergente centrada em zero e escala de −1 a 1.",
          codigo: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv")
corr = df[["distancia_km", "peso_kg", "valor_pedido", "prazo_prometido", "dias_entrega"]].corr()
ax = sns.heatmap(corr, annot=True, fmt=".2f", cmap="vlag", center=___, vmin=-1, vmax=___)
`,
          respostas: [["0"], ["1"]],
          testes: [["qm = ax.collections[0]\nassert qm.norm.vmin == -1 and qm.norm.vmax == 1 and len(ax.texts) == 25", "Escala de −1 a 1 e 25 células anotadas"]],
          dicas: ["O centro de uma correlação é a ausência de relação.", "A escala é simétrica.", "`0` e `1`."],
          comentario: "Fixar `vmin` e `vmax` em −1 e 1 impede que uma correlação de 0,3 pareça fortíssima só por ser a maior da tabela.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Com `sns.displot`, faça **um histograma por fornecedor** de `dias_entrega` (facetas com `col='fornecedor'` e `col_wrap=3`, `bins=range(0, 27)`), e troque o título de cada painel pelo nome do fornecedor (`g.set_titles('{col_name}')`). Guarde o FacetGrid em `g` e dê um título geral.",
          inicial: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["assert type(g).__name__ == 'FacetGrid' and len(g.axes.flat) == 6", "Um FacetGrid com 6 painéis"],
            ["tit = sorted(titulo(a) for a in g.axes.flat)\nassert tit == sorted(df['fornecedor'].unique()), tit", "Cada painel com o nome do fornecedor como título"],
            ["for a in g.axes.flat:\n    n = sum(p.get_height() for p in a.patches)\n    assert n == (df['fornecedor'] == titulo(a)).sum(), titulo(a)", "Cada histograma com as entregas do seu fornecedor"],
            ["assert g.figure._suptitle is not None and g.figure._suptitle.get_text()", "Título geral"],
          ],
          dicas: ["`g = sns.displot(data=df, x='dias_entrega', col='fornecedor', col_wrap=3, bins=range(0, 27), height=2.5)`.", "`g.set_titles('{col_name}')`.", "`g.figure.suptitle('...', y=1.03)`."],
          solucao: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv")

g = sns.displot(data=df, x="dias_entrega", col="fornecedor", col_wrap=3, bins=range(0, 27), height=2.5)
g.set_titles("{col_name}")
g.set_axis_labels("dias", "entregas")
g.figure.suptitle("Dias de entrega por fornecedor", y=1.03)
`,
          comentario: "Facetas compartilham as escalas por padrão: a comparação entre fornecedores é direta, sem a confusão de seis cores num só gráfico.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "eda-visual-clientes",
      titulo: "Análise exploratória visual da base de clientes",
      enunciado: [
        "Antes de modelar o cancelamento, explore a base num painel 2 × 2 (`fig, axs`), com o seaborn desenhando em cada eixo (`ax=`) e título em todos:",
        "- `axs[0, 0]`: mapa de calor das correlações entre as colunas numéricas (incluindo `cancelou`), com valores anotados, paleta divergente e escala de −1 a 1;\n- `axs[0, 1]`: barras com a **taxa de cancelamento** por plano, na ordem básico, pro, empresa;\n- `axs[1, 0]`: boxplot de `meses_contrato` para quem ficou e quem cancelou (`x='cancelou'`);\n- `axs[1, 1]`: histogramas de `nps` por `cancelou`, em densidade com áreas independentes (`common_norm=False`), `bins=range(0, 12)` e `element='step'`.",
      ],
      inicial: r`
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps", "cancelou"]
`,
      testes: [
        ["assert axs.shape == (2, 2) and all(titulo(a) for a in axs.flat)", "Grade 2 × 2 com títulos em todos"],
        ["qm = axs[0, 0].collections[0]\nassert qm.norm.vmin == -1 and qm.norm.vmax == 1 and len(axs[0, 0].texts) == 49\nassert np.allclose(qm.get_array().ravel(), df[num].corr().to_numpy().ravel())", "Mapa de calor das 7 colunas numéricas, anotado, de −1 a 1"],
        ["h = [p.get_height() for p in axs[0, 1].patches]\nassert np.allclose(h, df.groupby('plano')['cancelou'].mean()[['básico', 'pro', 'empresa']])", "Taxa de cancelamento por plano, na ordem pedida"],
        ["assert len(axs[1, 0].patches) == 2", "Boxplot com duas caixas (ficou e cancelou)"],
        ["assert len(axs[1, 1].collections) >= 2 or len(axs[1, 1].patches) >= 2", "Histogramas de NPS por grupo"],
      ],
      dicas: ["`fig, axs = plt.subplots(2, 2, figsize=(12, 9))` e `ax=axs[i, j]` em cada função do seaborn.", "Mapa de calor: `sns.heatmap(df[num].corr(), annot=True, fmt='.2f', cmap='vlag', center=0, vmin=-1, vmax=1, ax=axs[0, 0])`.", "Barras: `sns.barplot(data=df, x='plano', y='cancelou', order=['básico', 'pro', 'empresa'], ax=axs[0, 1])`."],
      solucao: r`
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps", "cancelou"]

fig, axs = plt.subplots(2, 2, figsize=(12, 9))
sns.heatmap(df[num].corr(), annot=True, fmt=".2f", cmap="vlag", center=0, vmin=-1, vmax=1, ax=axs[0, 0])
axs[0, 0].set_title("Correlações")

sns.barplot(data=df, x="plano", y="cancelou", order=["básico", "pro", "empresa"], ax=axs[0, 1])
axs[0, 1].set_title("Taxa de cancelamento por plano (IC 95%)")

sns.boxplot(data=df, x="cancelou", y="meses_contrato", ax=axs[1, 0])
axs[1, 0].set_title("Meses de contrato: ficou (0) × cancelou (1)")

sns.histplot(data=df, x="nps", hue="cancelou", bins=range(0, 12), stat="density", common_norm=False, element="step", ax=axs[1, 1])
axs[1, 1].set_title("NPS por grupo (densidade)")
plt.tight_layout()
`,
      comentario: "Quatro gráficos, quatro pistas para o modelo: chamados e atraso no pagamento sobem com o cancelamento; contratos curtos e NPS baixo também. A análise visual vem antes do modelo porque diz quais atributos merecem atenção.",
    },
    {
      id: "facetas-fornecedores",
      titulo: "Distância × prazo para cada fornecedor",
      enunciado: [
        "Faça um `sns.relplot` com a dispersão de `distancia_km` (x) por `dias_entrega` (y), **um painel por fornecedor** (`col='fornecedor'`, `col_wrap=3`), cor por modal (`hue='modal'`) e eixos compartilhados.",
        "Ordene os painéis do fornecedor com **menor** taxa de atraso para o de **maior** (`col_order`), use o nome do fornecedor como título de cada painel, rótulos \"km\" e \"dias\" nos eixos e um título geral. Guarde em `g`.",
      ],
      inicial: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv")
`,
      testes: [
        ["assert type(g).__name__ == 'FacetGrid' and len(g.axes.flat) == 6", "FacetGrid com 6 painéis"],
        ["ordem = df.groupby('fornecedor')['atrasou'].mean().sort_values().index.tolist()\nassert [titulo(a) for a in g.axes.flat] == ordem, [titulo(a) for a in g.axes.flat]", "Painéis ordenados pela taxa de atraso, com o nome do fornecedor no título"],
        ["for a in g.axes.flat:\n    assert len(a.collections[0].get_offsets()) == (df['fornecedor'] == titulo(a)).sum()", "Cada painel com as entregas do seu fornecedor"],
        ["xs = {a.get_xlim() for a in g.axes.flat}\nassert len(xs) == 1", "Eixos compartilhados entre os painéis"],
        ["assert g.axes.flat[3].get_xlabel() == 'km' and g.axes.flat[0].get_ylabel() == 'dias' and g.figure._suptitle is not None", "Rótulos km e dias e título geral"],
      ],
      dicas: ["`ordem = df.groupby('fornecedor')['atrasou'].mean().sort_values().index`.", "`g = sns.relplot(data=df, x='distancia_km', y='dias_entrega', col='fornecedor', col_wrap=3, col_order=ordem, hue='modal', height=2.6)`.", "`g.set_titles('{col_name}')`, `g.set_axis_labels('km', 'dias')` e `g.figure.suptitle(..., y=1.03)`."],
      solucao: r`
import pandas as pd
import seaborn as sns
df = pd.read_csv("entregas.csv")

ordem = df.groupby("fornecedor")["atrasou"].mean().sort_values().index
g = sns.relplot(data=df, x="distancia_km", y="dias_entrega", col="fornecedor", col_wrap=3,
                col_order=ordem, hue="modal", height=2.6, s=15, alpha=0.7)
g.set_titles("{col_name}")
g.set_axis_labels("km", "dias")
g.figure.suptitle("Distância × prazo, do fornecedor mais pontual ao menos pontual", y=1.03)
`,
      comentario: "Com a mesma escala, dá para ver que todos sobem com a distância, mas a \"nuvem\" da Delta e da Zeta fica mais alta. É a mesma conclusão da regressão da trilha de Estatística, agora visível de relance.",
    },
  ],
}));
