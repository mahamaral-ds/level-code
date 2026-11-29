Ensaio.modulo((r) => ({
  id: "v1",
  trilha: "visualizacao",
  ordem: 1,
  titulo: "Fundamentos do matplotlib",
  resumo: "Figura e eixos, a interface orientada a objetos, os quatro gráficos básicos, rótulos, legendas e formatação dos eixos, painéis com vários gráficos e exportação.",
  arquivos: Ensaio.arquivosDS("entregas.csv", "vendas_diarias.csv"),
  licoes: [
    {
      id: "anatomia",
      titulo: "Anatomia de um gráfico",
      explicacao: [
        "No matplotlib, todo gráfico tem duas peças principais:\n- a **Figure** (figura): a tela inteira, que pode ter vários gráficos;\n- os **Axes** (eixos): cada gráfico individual, com área de desenho, eixo x, eixo y, título e legenda.",
        "Há duas formas de usar a biblioteca. A interface `plt.plot(...)` desenha \"no gráfico atual\" e é prática para algo rápido. A **interface orientada a objetos** é explícita e é a recomendada para trabalho de verdade: `fig, ax = plt.subplots()` cria a figura e os eixos, e você chama os métodos do `ax`.",
        "Os métodos mais usados do `ax`:\n- desenho: `plot`, `bar`, `scatter`, `hist`;\n- textos: `set_title`, `set_xlabel`, `set_ylabel`;\n- limites: `set_xlim` e `set_ylim`;\n- `legend` para a legenda.",
        "Um gráfico sem título e sem rótulos nos eixos obriga o leitor a adivinhar. Diga sempre **o que** está sendo medido e **em que unidade**.",
        "Neste app, as figuras criadas aparecem abaixo da saída automaticamente; não é preciso chamar `plt.show()`.",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
mensal = v["vendas"].resample("ME").sum() / 1000

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.plot(mensal.index, mensal.values, marker="o")
ax.set_title("Vendas mensais, 2024")
ax.set_xlabel("mês")
ax.set_ylabel("unidades (mil)")
ax.set_ylim(0, mensal.max() * 1.15)
print(type(fig).__name__, type(ax).__name__)
print("linhas no gráfico:", len(ax.get_lines()))
`,
      erro: {
        codigo: r`
import matplotlib.pyplot as plt
fig, (a1, a2) = plt.subplots(1, 2, figsize=(8, 3))
a1.plot([1, 2, 3], [3, 1, 2])
a2.plot([1, 2, 3], [1, 2, 3])
plt.title("Gráfico da esquerda")
print("título de a1:", repr(a1.get_title()), " título de a2:", repr(a2.get_title()))
`,
        explicacao: "`plt.title` age sobre os eixos **atuais**, que são os últimos criados ou usados, aqui o da direita. Com mais de um gráfico, a interface `plt.*` vira fonte de confusão. Chame o método do eixo certo: `a1.set_title(...)`.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import matplotlib.pyplot as plt
fig, axs = plt.subplots(2, 3)
print(axs.shape, len(fig.axes))
`,
          opcoes: ["(2, 3) 6", "(3, 2) 6", "(2, 3) 1", "(6,) 6"],
          resposta: 0,
          dicas: ["`subplots(linhas, colunas)`.", "Com mais de um gráfico, `axs` é um array NumPy de eixos.", "2 × 3 = 6 eixos na figura."],
          comentario: "`axs[0, 2]` é o gráfico da primeira linha, terceira coluna. `fig.axes` lista todos os eixos da figura.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Qual é a diferença entre `Figure` e `Axes`?",
          opcoes: ["São a mesma coisa", "A Figure é a tela inteira; cada Axes é um gráfico dentro dela, com seus eixos x e y", "Axes é só o eixo x", "A Figure é o título"],
          resposta: 1,
          dicas: ["Uma figura pode ter vários gráficos.", "Cada gráfico tem seu próprio título e rótulos.", "Axes ≠ eixo (*axis*): é o gráfico inteiro."],
          comentario: "A nomenclatura confunde: **Axes** (o gráfico) tem dois **Axis** (os eixos x e y). Quase tudo o que você faz é sobre o Axes.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para criar a figura com a interface orientada a objetos e dar um título ao gráfico.",
          codigo: r`
import matplotlib.pyplot as plt
fig, ax = plt.___()
ax.plot([1, 2, 3, 4], [10, 14, 12, 18])
ax.___("Pedidos por semana")
`,
          respostas: [["subplots"], ["set_title"]],
          testes: [["assert titulo(ax) == 'Pedidos por semana' and len(ax.get_lines()) == 1", "Um gráfico de linha com o título pedido"]],
          dicas: ["A função devolve a figura e os eixos.", "Nos eixos, os textos são definidos com métodos `set_...`.", "`subplots` e `set_title`."],
          comentario: "`plt.subplots()` sem argumentos cria um único gráfico. Com `figsize=(largura, altura)`, em polegadas, você controla o tamanho.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Faça um gráfico de linha com a **média móvel de 7 dias** das vendas diárias (uma única linha), em `fig, ax`. Dê título e rótulos aos dois eixos.",
          inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
`,
          testes: [
            ["assert len(ax.get_lines()) == 1, len(ax.get_lines())", "O gráfico deve ter exatamente uma linha"],
            ["y = ax.get_lines()[0].get_ydata()\nesp = v['vendas'].rolling(7).mean().to_numpy()\nassert len(y) == len(esp) and np.allclose(np.asarray(y, dtype=float), esp, equal_nan=True)", "A linha deve ser a média móvel de 7 dias"],
            ["assert titulo(ax) and ax.get_xlabel() and ax.get_ylabel()", "Título e rótulos nos dois eixos"],
          ],
          dicas: ["`media = v['vendas'].rolling(7).mean()`.", "`ax.plot(media.index, media.values)`.", "Complete com `set_title`, `set_xlabel` e `set_ylabel`."],
          solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")

media = v["vendas"].rolling(7).mean()
fig, ax = plt.subplots(figsize=(8, 3.5))
ax.plot(media.index, media.values)
ax.set_title("Vendas diárias, média móvel de 7 dias")
ax.set_xlabel("data")
ax.set_ylabel("unidades por dia")
`,
          comentario: "Os 6 primeiros dias ficam sem valor (NaN), e o matplotlib simplesmente não desenha esse trecho.",
        },
      ],
    },
    {
      id: "graficos-basicos",
      titulo: "Os quatro gráficos básicos",
      explicacao: [
        "Quatro gráficos resolvem a maior parte das perguntas do dia a dia:\n- **Linha** (`ax.plot`): evolução no tempo.\n- **Barras** (`ax.bar` ou `ax.barh`): comparar quantidades entre categorias.\n- **Dispersão** (`ax.scatter`): relação entre duas variáveis numéricas.\n- **Histograma** (`ax.hist`): distribuição de uma variável numérica.",
        "Barras horizontais (`barh`) são melhores quando os nomes das categorias são longos, como os de fornecedores, e quando há muitas categorias. Ordene as barras pelo valor: a comparação fica imediata.",
        "No histograma, `bins` controla o número de faixas. Poucas faixas escondem o formato; faixas demais viram ruído. Teste alguns valores.",
        "O pandas também desenha diretamente: `df['coluna'].plot(kind='hist', ax=ax)` ou `serie.plot.barh(ax=ax)`. Por baixo, é o mesmo matplotlib.",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
fig, axs = plt.subplots(2, 2, figsize=(9, 6.5))

mensal = df.groupby(df["data"].str[:7])["valor_pedido"].sum() / 1000
axs[0, 0].plot(mensal.index, mensal.values, marker="o")
axs[0, 0].set_title("Linha: valor comprado por mês (R$ mil)")
axs[0, 0].tick_params(axis="x", labelrotation=90)

por_forn = df.groupby("fornecedor")["valor_pedido"].sum().sort_values() / 1000
axs[0, 1].barh(por_forn.index, por_forn.values)
axs[0, 1].set_title("Barras: valor por fornecedor (R$ mil)")

axs[1, 0].scatter(df["distancia_km"], df["dias_entrega"], s=10, alpha=0.6)
axs[1, 0].set_title("Dispersão: distância × dias")

axs[1, 1].hist(df["dias_entrega"], bins=20)
axs[1, 1].set_title("Histograma: dias de entrega")
plt.tight_layout()
`,
      erro: {
        codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
fig, ax = plt.subplots(figsize=(8, 3))
ax.plot(df["fornecedor"], df["valor_pedido"])
`,
        explicacao: "Um gráfico de **linha** liga os pontos na ordem em que aparecem, sugerindo continuidade. Entre fornecedores, que são categorias sem ordem, a linha não significa nada, e os 300 pedidos viram um rabisco. Para comparar categorias, agregue primeiro (`groupby`) e use **barras**.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.bar(["a", "b", "c"], [3, 1, 2])
print(len(ax.patches), max(p.get_height() for p in ax.patches))
`,
          opcoes: ["3 3", "1 3", "3 2", "3 6"],
          resposta: 0,
          dicas: ["Cada barra é um retângulo (*patch*).", "Há três categorias.", "A barra mais alta tem altura 3."],
          comentario: "`ax.patches` guarda os retângulos das barras. É assim que os testes desta trilha conferem os seus gráficos.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Você quer mostrar **como se distribuem** os dias de entrega: quais valores são comuns e quais são raros. Qual gráfico usar?",
          opcoes: ["Linha", "Histograma", "Pizza", "Dispersão"],
          resposta: 1,
          dicas: ["É uma única variável numérica.", "A pergunta é sobre frequência de faixas de valores.", "Conte quantas entregas caem em cada faixa."],
          comentario: "Histograma para uma variável; dispersão para a relação entre duas; barras para categorias; linha para o tempo.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete: à esquerda, a dispersão entre distância e dias; à direita, o histograma dos dias com 15 faixas.",
          codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
fig, (a1, a2) = plt.subplots(1, 2, figsize=(9, 3.5))
a1.___(df["distancia_km"], df["dias_entrega"], s=10)
a2.___(df["dias_entrega"], bins=15)
`,
          respostas: [["scatter"], ["hist"]],
          testes: [
            ["assert len(a1.collections) == 1 and a1.collections[0].get_offsets().shape == (300, 2)", "À esquerda, uma dispersão com 300 pontos"],
            ["assert len(a2.patches) == 15", "À direita, um histograma com 15 faixas"],
          ],
          dicas: ["Os nomes dos métodos são em inglês.", "Dispersão = *scatter*.", "Histograma = *hist*."],
          comentario: "Os pontos da dispersão ficam em `ax.collections`; os retângulos do histograma, em `ax.patches`.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Faça um gráfico de **barras horizontais** com o valor total comprado (`valor_pedido`) por fornecedor, em R$ mil, **ordenado** de forma que o maior fornecedor fique no topo. Guarde os eixos em `ax` e dê um título.",
          inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["assert len(ax.patches) == 6, len(ax.patches)", "Uma barra por fornecedor (6)"],
            ["w = [p.get_width() for p in ax.patches]\nesp = sorted((df.groupby('fornecedor')['valor_pedido'].sum() / 1000).tolist())\nassert np.allclose(w, esp), w", "Larguras em R$ mil, da menor (embaixo) para a maior (no topo)"],
            ["assert titulo(ax)", "O gráfico precisa de título"],
          ],
          dicas: ["`total = df.groupby('fornecedor')['valor_pedido'].sum() / 1000`.", "No `barh`, a primeira barra fica embaixo: ordene de forma **crescente** para o maior ficar no topo.", "`ax.barh(total.index, total.values)`."],
          solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")

total = (df.groupby("fornecedor")["valor_pedido"].sum() / 1000).sort_values()
fig, ax = plt.subplots(figsize=(7, 3.5))
ax.barh(total.index, total.values)
ax.set_title("Valor comprado por fornecedor em 2024 (R$ mil)")
ax.set_xlabel("R$ mil")
`,
          comentario: "Ordenar parece detalhe, mas muda a leitura: o ranking aparece sem esforço. Em ordem alfabética, o leitor precisa comparar barra por barra.",
        },
      ],
    },
    {
      id: "rotulos-formatacao",
      titulo: "Rótulos, legendas e formatação dos eixos",
      explicacao: [
        "Com mais de uma série no mesmo gráfico, dê um nome a cada uma com `label=` e chame `ax.legend()`. Sem `label`, a legenda fica vazia.",
        "Os eixos devem ser lidos sem esforço:\n- `ax.set_ylim(0, ...)`: começa o eixo em zero quando faz sentido (sempre, em barras);\n- `ax.tick_params(axis='x', labelrotation=45)`: gira rótulos longos;\n- `ax.grid(alpha=0.3)`: grade discreta, que ajuda a ler valores.",
        "**Formatadores** mudam como os números aparecem nos eixos (o módulo `matplotlib.ticker`):\n- `PercentFormatter(xmax=1)`: 0,25 vira 25%;\n- `FuncFormatter(lambda v, pos: f'R$ {v/1000:.0f} mil')`: qualquer formato;\n- `StrMethodFormatter('{x:,.0f}')`: separador de milhar.",
        "Use-os com `ax.yaxis.set_major_formatter(...)` (ou `ax.xaxis`). Formatar o eixo é melhor do que dividir os dados à mão, porque os valores continuam corretos.",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter, FuncFormatter

df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["mes"] = df["data"].dt.month
taxa = df.groupby(["mes", "modal"])["atrasou"].mean().unstack()
valor = df.groupby("mes")["valor_pedido"].sum()

fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 3.5))
for modal in taxa.columns:
    a1.plot(taxa.index, taxa[modal], marker="o", label=modal)
a1.set_title("Taxa de atraso por modal")
a1.yaxis.set_major_formatter(PercentFormatter(xmax=1))
a1.set_ylim(0, 0.6)
a1.legend(title="modal")
a1.grid(alpha=0.3)

a2.bar(valor.index, valor.values)
a2.yaxis.set_major_formatter(FuncFormatter(lambda v, pos: f"R$ {v / 1000:.0f} mil"))
a2.set_xticks(range(1, 13))
a2.set_title("Valor comprado por mês")
plt.tight_layout()
`,
      erro: {
        codigo: r`
import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.plot([1, 2, 3], [2, 3, 5])
ax.plot([1, 2, 3], [1, 2, 2])
ax.legend()
print("itens na legenda:", len(ax.get_legend().get_texts()) if ax.get_legend() else 0)
`,
        explicacao: "Sem `label=` nas séries, a legenda não tem o que mostrar: o matplotlib avisa \"No artists with labels found\" e não desenha nada. Nomeie cada série no momento do desenho: `ax.plot(x, y, label='Sudeste')`.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.plot([1, 2], [3, 4], label="A")
ax.plot([1, 2], [4, 5], label="B")
ax.plot([1, 2], [5, 6])
leg = ax.legend()
print(len(ax.get_lines()), len(leg.get_texts()))
`,
          opcoes: ["3 2", "3 3", "2 2", "3 0"],
          resposta: 0,
          dicas: ["Quantas linhas foram desenhadas?", "Quais delas têm `label`?", "Só as séries com rótulo entram na legenda."],
          comentario: "Isso é útil de propósito: linhas de referência (uma meta, uma média) podem ficar fora da legenda simplesmente não recebendo `label`.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "O eixo y de um gráfico mostra valores como 1500000, 2000000 e 2500000. Qual é a melhor correção?",
          opcoes: ["Diminuir a fonte", "Formatar o eixo para mostrar \"R$ 1,5 mi\" ou indicar a unidade (R$ milhões) no rótulo", "Remover o eixo y", "Usar escala logarítmica"],
          resposta: 1,
          dicas: ["O problema é de leitura, não de escala.", "Quantos zeros o leitor precisa contar?", "Unidades maiores tornam os números curtos."],
          comentario: "Com `FuncFormatter` ou dividindo os dados e dizendo a unidade no rótulo (\"R$ milhões\"), o leitor entende o número de relance.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "As taxas estão entre 0 e 1. Complete para exibir o eixo y em porcentagem e começar em zero.",
          codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter
df = pd.read_csv("entregas.csv")
taxa = df.groupby("fornecedor")["atrasou"].mean().sort_values()
fig, ax = plt.subplots(figsize=(7, 3.5))
ax.bar(taxa.index, taxa.values)
ax.yaxis.set_major_formatter(PercentFormatter(xmax=___))
ax.set_ylim(___, 0.6)
ax.tick_params(axis="x", labelrotation=30)
`,
          respostas: [["1", "1.0"], ["0"]],
          testes: [
            ["fmt = ax.yaxis.get_major_formatter()\nassert type(fmt).__name__ == 'PercentFormatter' and fmt.xmax == 1", "Formatador de porcentagem com xmax=1"],
            ["assert ax.get_ylim()[0] == 0", "O eixo y deve começar em 0"],
          ],
          dicas: ["`xmax` é o valor que corresponde a 100%.", "As taxas vão até 1.", "`1` e `0`."],
          comentario: "Com taxas já multiplicadas por 100, use `PercentFormatter(xmax=100)`.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "No mesmo `ax`, desenhe duas linhas com a **média de dias de entrega por mês**, uma para cada modal, com `label` igual ao nome do modal (\"aéreo\" e \"rodoviário\"). Inclua legenda, título e o eixo y começando em zero.",
          inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["mes"] = df["data"].dt.month
`,
          testes: [
            ["rot = sorted(l.get_label() for l in ax.get_lines())\nassert rot == ['aéreo', 'rodoviário'], rot", "Duas linhas, com rótulos aéreo e rodoviário"],
            [r`
esp = df.groupby(["mes", "modal"])["dias_entrega"].mean().unstack()
for l in ax.get_lines():
    assert np.allclose(np.asarray(l.get_ydata(), dtype=float), esp[l.get_label()].to_numpy()), l.get_label()
`, "Cada linha com a média de dias por mês do seu modal"],
            ["assert ax.get_legend() is not None and titulo(ax) and ax.get_ylim()[0] == 0", "Legenda, título e eixo y começando em 0"],
          ],
          dicas: ["`tab = df.groupby(['mes', 'modal'])['dias_entrega'].mean().unstack()` dá uma coluna por modal.", "Percorra as colunas: `ax.plot(tab.index, tab[m], label=m)`.", "`ax.set_ylim(bottom=0)` fixa só o limite inferior."],
          solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["mes"] = df["data"].dt.month

tab = df.groupby(["mes", "modal"])["dias_entrega"].mean().unstack()
fig, ax = plt.subplots(figsize=(8, 3.5))
for modal in tab.columns:
    ax.plot(tab.index, tab[modal], marker="o", label=modal)
ax.set_title("Dias médios de entrega por mês")
ax.set_xlabel("mês")
ax.set_ylabel("dias")
ax.set_ylim(bottom=0)
ax.set_xticks(range(1, 13))
ax.legend(title="modal")
`,
          comentario: "`set_ylim(bottom=0)` mantém o limite superior automático. Ancorar em zero evita que pequenas oscilações pareçam enormes.",
        },
      ],
    },
    {
      id: "paineis",
      titulo: "Painéis com vários gráficos e exportação",
      explicacao: [
        "`plt.subplots(linhas, colunas, figsize=...)` cria uma grade de gráficos. Com mais de um, os eixos vêm num array: `axs[0, 1]` (2D) ou `axs[1]` (uma linha só). Para percorrer todos, use `axs.flat`.",
        "`sharex=True` ou `sharey=True` fazem os gráficos compartilharem a escala, o que é essencial para comparar painéis. Sem isso, cada um ganha a sua escala e as comparações enganam.",
        "`fig.suptitle(...)` dá um título geral; `plt.tight_layout()` (ou `layout='constrained'` no `subplots`) ajusta os espaços para nada se sobrepor.",
        "Para usar o gráfico fora do notebook, salve com `fig.savefig('grafico.png', dpi=150, bbox_inches='tight')`. PNG serve para apresentações e e-mails; SVG ou PDF são vetoriais e ficam nítidos em qualquer tamanho.",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
fornecedores = sorted(df["fornecedor"].unique())
fig, axs = plt.subplots(2, 3, figsize=(10, 5.5), sharex=True, sharey=True)
for ax, f in zip(axs.flat, fornecedores):
    ax.hist(df.loc[df["fornecedor"] == f, "dias_entrega"], bins=range(0, 27, 2))
    ax.set_title(f, fontsize=10)
fig.suptitle("Distribuição dos dias de entrega por fornecedor (mesma escala)")
fig.supxlabel("dias")
plt.tight_layout()

fig.savefig("painel_fornecedores.png", dpi=120, bbox_inches="tight")
import os
print("arquivo salvo:", os.path.getsize("painel_fornecedores.png") > 0)
`,
      erro: {
        codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
fig, axs = plt.subplots(1, 2, figsize=(8, 3))
for ax, f in zip(axs, ["Alfa Embalagens", "Delta Papéis"]):
    ax.hist(df.loc[df["fornecedor"] == f, "dias_entrega"], bins=10)
    ax.set_title(f)
print([a.get_xlim() for a in axs])
`,
        explicacao: "Lado a lado, os histogramas parecem parecidos, mas cada um tem a sua escala no eixo x: a Alfa vai até uns 6 dias e a Delta passa de 20. Quem compara painéis presume a mesma escala. Use `sharex=True, sharey=True` (e as mesmas faixas, `bins`) sempre que os painéis forem comparados entre si.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import matplotlib.pyplot as plt
fig, axs = plt.subplots(1, 3)
axs[2].set_title("C")
print(axs.shape, [a.get_title() for a in axs.flat])
`,
          opcoes: ["(3,) ['', '', 'C']", "(1, 3) ['', '', 'C']", "(3,) ['C', '', '']", "(1, 3) ['C']"],
          resposta: 0,
          dicas: ["Com uma única linha, o array é unidimensional.", "`axs[2]` é o terceiro gráfico.", "Os outros não têm título."],
          comentario: "Com `subplots(1, 3)` ou `(3, 1)`, o array é 1D. Para sempre receber 2D, use `squeeze=False`.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Você vai mostrar seis histogramas, um por fornecedor, para comparar os prazos. Por que usar `sharex=True, sharey=True`?",
          opcoes: ["Para o gráfico ficar colorido", "Para que todos os painéis usem a mesma escala, e a comparação visual seja honesta", "Para economizar memória", "Porque é obrigatório com mais de um gráfico"],
          resposta: 1,
          dicas: ["Sem isso, cada painel ajusta a escala aos próprios dados.", "Dois histogramas com escalas diferentes podem parecer iguais.", "Comparar exige a mesma régua."],
          comentario: "Painéis com escalas diferentes são uma das formas mais comuns (e involuntárias) de enganar o leitor.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para criar uma grade de 2 linhas por 2 colunas e salvar a figura em PNG.",
          codigo: r`
import matplotlib.pyplot as plt
fig, axs = plt.subplots(___, 2, figsize=(8, 6))
for i, ax in enumerate(axs.flat):
    ax.plot([0, 1], [0, i])
fig.___("grade.png", dpi=100, bbox_inches="tight")
`,
          respostas: [["2"], ["savefig"]],
          testes: [["import os\nassert len(fig.axes) == 4 and os.path.exists('grade.png')", "4 gráficos e o arquivo grade.png salvo"]],
          dicas: ["Quantas linhas a grade deve ter?", "O método de salvar pertence à figura.", "`2` e `savefig`."],
          comentario: "`bbox_inches='tight'` corta as margens em branco; sem ele, rótulos longos às vezes ficam de fora da imagem.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Monte uma figura 1 × 2 em `fig, axs`: à esquerda, o histograma de `dias_entrega` (20 faixas); à direita, a dispersão de `distancia_km` (x) por `dias_entrega` (y). Dê título a cada gráfico, um título geral com `fig.suptitle` e salve em `painel.png`.",
          inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["assert len(fig.axes) == 2 and len(axs[0].patches) == 20", "Dois gráficos; à esquerda, histograma com 20 faixas"],
            ["off = axs[1].collections[0].get_offsets()\nassert np.allclose(off[:, 0], df['distancia_km']) and np.allclose(off[:, 1], df['dias_entrega'])", "À direita, dispersão distância (x) × dias (y)"],
            ["assert titulo(axs[0]) and titulo(axs[1]) and fig._suptitle is not None and fig._suptitle.get_text()", "Títulos dos gráficos e título geral"],
            ["import os\nassert os.path.exists('painel.png')", "A figura deve ser salva em painel.png"],
          ],
          dicas: ["`fig, axs = plt.subplots(1, 2, figsize=(10, 3.5))`.", "`axs[0].hist(...)` e `axs[1].scatter(...)`.", "`fig.suptitle('...')` e `fig.savefig('painel.png', bbox_inches='tight')`."],
          solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")

fig, axs = plt.subplots(1, 2, figsize=(10, 3.5))
axs[0].hist(df["dias_entrega"], bins=20)
axs[0].set_title("Distribuição dos dias de entrega")
axs[1].scatter(df["distancia_km"], df["dias_entrega"], s=10, alpha=0.6)
axs[1].set_title("Distância × dias")
axs[1].set_xlabel("km")
fig.suptitle("Prazos de entrega, 2024")
plt.tight_layout()
fig.savefig("painel.png", dpi=120, bbox_inches="tight")
`,
          comentario: "Salve depois de terminar todos os ajustes: o arquivo é uma foto da figura naquele momento.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "painel-vendas",
      titulo: "Painel de vendas do ano",
      enunciado: [
        "Monte um painel 2 × 2 (`fig, axs`) sobre `vendas_diarias.csv`, com um título em cada gráfico e um título geral:",
        "- `axs[0, 0]`: **linha** com o total de vendas por mês (12 pontos);\n- `axs[0, 1]`: **barras** com a média de vendas por dia da semana (7 barras, de segunda a domingo, com rótulos `seg`, `ter`... `dom`);\n- `axs[1, 0]`: **histograma** das vendas diárias (25 faixas);\n- `axs[1, 1]`: **barras** comparando a média de vendas em dias com e sem promoção (2 barras).",
      ],
      inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
`,
      testes: [
        ["assert axs.shape == (2, 2) and all(titulo(a) for a in axs.flat) and fig._suptitle is not None", "Grade 2 × 2, com títulos em todos e título geral"],
        ["y = np.asarray(axs[0, 0].get_lines()[0].get_ydata(), dtype=float)\nassert np.allclose(y, v['vendas'].resample('ME').sum().to_numpy())", "Linha com o total mensal (12 pontos)"],
        [r`
h = [p.get_height() for p in axs[0, 1].patches]
assert np.allclose(h, v.groupby(v.index.dayofweek)["vendas"].mean().to_numpy()), h
axs[0, 1].figure.canvas.draw()
assert [t.get_text() for t in axs[0, 1].get_xticklabels()] == ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]
`, "7 barras com a média por dia da semana, rotuladas de seg a dom"],
        ["assert len(axs[1, 0].patches) == 25", "Histograma com 25 faixas"],
        ["h = sorted(p.get_height() for p in axs[1, 1].patches)\nm = sorted(v.groupby('promocao')['vendas'].mean().tolist())\nassert len(h) == 2 and np.allclose(h, m)", "2 barras: média com e sem promoção"],
      ],
      dicas: ["Total mensal: `v['vendas'].resample('ME').sum()`; dia da semana: `v.groupby(v.index.dayofweek)['vendas'].mean()`.", "Para as barras com rótulos, passe os textos direto como x: `axs[0, 1].bar(['seg', 'ter', ...], medias.values)`.", "Promoção: `v.groupby('promocao')['vendas'].mean()` e barras com rótulos `['sem promoção', 'com promoção']`."],
      solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")

mensal = v["vendas"].resample("ME").sum()
dia = v.groupby(v.index.dayofweek)["vendas"].mean()
promo = v.groupby("promocao")["vendas"].mean()

fig, axs = plt.subplots(2, 2, figsize=(10, 7))
axs[0, 0].plot(mensal.index.month, mensal.values, marker="o")
axs[0, 0].set_title("Total por mês")
axs[0, 0].set_xticks(range(1, 13))

axs[0, 1].bar(["seg", "ter", "qua", "qui", "sex", "sáb", "dom"], dia.values)
axs[0, 1].set_title("Média por dia da semana")

axs[1, 0].hist(v["vendas"], bins=25)
axs[1, 0].set_title("Distribuição das vendas diárias")

axs[1, 1].bar(["sem promoção", "com promoção"], promo.values)
axs[1, 1].set_title("Efeito da promoção (média diária)")

fig.suptitle("Vendas de 2024 em quatro perguntas")
plt.tight_layout()
`,
      comentario: "Cada gráfico responde a uma pergunta diferente: tendência, padrão semanal, variação típica e efeito de uma ação. Um bom painel é um conjunto de perguntas, não de gráficos.",
    },
    {
      id: "grafico-relatorio",
      titulo: "Gráfico pronto para o relatório",
      enunciado: [
        "Faça um gráfico de **barras horizontais** com a taxa de atraso de cada fornecedor, pronto para colar num relatório:",
        "- barras ordenadas, com a maior taxa no topo;\n- eixo x em porcentagem (`PercentFormatter`) e começando em zero;\n- o valor escrito no fim de cada barra (`ax.bar_label`), como \"50%\";\n- título e rótulo no eixo x;\n- salvo em `atraso_fornecedores.png`.",
        "Guarde os eixos em `ax`.",
      ],
      inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter
df = pd.read_csv("entregas.csv")
`,
      testes: [
        ["w = [p.get_width() for p in ax.patches]\nesp = sorted(df.groupby('fornecedor')['atrasou'].mean().tolist())\nassert np.allclose(w, esp), w", "Barras com a taxa (0 a 1), da menor (embaixo) para a maior (no topo)"],
        ["assert type(ax.xaxis.get_major_formatter()).__name__ == 'PercentFormatter' and ax.get_xlim()[0] == 0", "Eixo x em porcentagem, começando em 0"],
        ["txt = [t.get_text() for t in ax.texts]\nassert len(txt) == 6 and all(t.endswith('%') for t in txt), txt", "Um rótulo terminado em % no fim de cada barra"],
        ["import os\nassert titulo(ax) and ax.get_xlabel() and os.path.exists('atraso_fornecedores.png')", "Título, rótulo do eixo x e arquivo salvo"],
      ],
      dicas: ["`taxa = df.groupby('fornecedor')['atrasou'].mean().sort_values()` e `barras = ax.barh(taxa.index, taxa.values)`.", "`ax.bar_label(barras, labels=[f'{v:.0%}' for v in taxa.values], padding=3)`.", "`ax.xaxis.set_major_formatter(PercentFormatter(xmax=1))` e `ax.set_xlim(0, 0.6)`."],
      solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter
df = pd.read_csv("entregas.csv")

taxa = df.groupby("fornecedor")["atrasou"].mean().sort_values()
fig, ax = plt.subplots(figsize=(7, 3.5))
barras = ax.barh(taxa.index, taxa.values)
ax.bar_label(barras, labels=[f"{v:.0%}" for v in taxa.values], padding=3)
ax.xaxis.set_major_formatter(PercentFormatter(xmax=1))
ax.set_xlim(0, 0.6)
ax.set_title("Metade das entregas da Delta Papéis atrasa")
ax.set_xlabel("entregas atrasadas em 2024")
plt.tight_layout()
fig.savefig("atraso_fornecedores.png", dpi=150, bbox_inches="tight")
`,
      comentario: "Repare no título: em vez de \"Taxa de atraso por fornecedor\", ele diz a conclusão. O módulo 4 desta trilha trata dessa ideia: gráficos para comunicar, não só para mostrar.",
    },
  ],
}));
