Ensaio.modulo((r) => ({
  id: "v2",
  trilha: "visualizacao",
  ordem: 2,
  titulo: "Escolher o gráfico certo",
  resumo: "Gráficos para comparar categorias, mostrar distribuições, revelar relações e acompanhar o tempo e a composição, e quando evitar pizza, 3D e excesso de cores.",
  arquivos: Ensaio.arquivosDS("entregas.csv", "vendas_diarias.csv", "clientes.csv"),
  licoes: [
    {
      id: "comparar",
      titulo: "Comparar categorias",
      explicacao: [
        "Para comparar quantidades entre categorias, o padrão é o **gráfico de barras**. O olho compara comprimentos com muita precisão, desde que as barras partam do **zero**.",
        "Boas práticas:\n- **ordene** pelo valor (a não ser que a categoria tenha ordem própria, como meses ou faixas);\n- use **barras horizontais** para nomes longos ou muitas categorias;\n- com duas séries por categoria (2023 × 2024, aéreo × rodoviário), use **barras agrupadas**: `df.plot.bar(ax=ax)` sobre uma tabela com uma coluna por série, ou desloque as posições com NumPy.",
        "O **gráfico de pontos** (*dot plot*) é uma alternativa limpa quando o zero não é relevante (notas de 7 a 10, por exemplo) e você quer destacar diferenças pequenas: um ponto por categoria, sem barra.",
        "Para muitas categorias (20 fornecedores), mostre as 10 maiores e agrupe o resto em \"outros\".",
      ],
      exemplo: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
tab = df.groupby(["fornecedor", "modal"])["valor_pedido"].sum().unstack(fill_value=0) / 1000
tab = tab.loc[tab.sum(axis=1).sort_values(ascending=False).index]

fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 3.8))
tab.plot.bar(ax=a1, width=0.8)              # barras agrupadas: uma cor por coluna
a1.set_title("Valor comprado por fornecedor e modal (R$ mil)")
a1.set_xlabel("")
a1.tick_params(axis="x", labelrotation=30)

media = df.groupby("fornecedor")["dias_entrega"].mean().sort_values()
a2.scatter(media.values, media.index, s=60)  # gráfico de pontos
a2.set_title("Dias médios de entrega")
a2.grid(axis="x", alpha=0.3)
plt.tight_layout()
`,
      erro: {
        codigo: r`
import matplotlib.pyplot as plt
fornecedores = ["Alfa", "Beta", "Gama"]
nota = [8.9, 9.1, 9.3]
fig, ax = plt.subplots(figsize=(5, 3))
ax.bar(fornecedores, nota)
ax.set_ylim(8.8, 9.4)
ax.set_title("Nota de qualidade")
`,
        explicacao: "Com o eixo começando em 8,8, a barra da Gama fica quatro vezes maior que a da Alfa, embora a diferença real seja de 4,5%. Em **barras**, o comprimento é a mensagem: o eixo precisa começar em zero. Se as diferenças pequenas importam, use um gráfico de pontos, que não depende do zero.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Você vai comparar o valor comprado de 12 fornecedores com nomes longos. Qual gráfico funciona melhor?",
          opcoes: ["Pizza com 12 fatias", "Barras horizontais ordenadas pelo valor", "Linha ligando os fornecedores", "Dispersão"],
          resposta: 1,
          dicas: ["Comparar quantidades entre categorias pede barras.", "Nomes longos cabem melhor na vertical, um embaixo do outro.", "Ordenar faz o ranking aparecer."],
          comentario: "Barras horizontais ordenadas são, provavelmente, o gráfico mais útil em relatórios de negócio.",
        },
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
tab = pd.DataFrame({"2023": [5, 3, 4], "2024": [6, 2, 7]}, index=["A", "B", "C"])
fig, ax = plt.subplots()
tab.plot.bar(ax=ax)
print(len(ax.patches), len(ax.containers))
`,
          opcoes: ["6 2", "3 2", "6 3", "2 6"],
          resposta: 0,
          dicas: ["Quantas barras há no total?", "Cada coluna da tabela vira uma série de barras.", "3 categorias × 2 séries; cada série é um container."],
          comentario: "`ax.containers` agrupa as barras por série. É ele que se passa para `ax.bar_label` para rotular uma série inteira.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para desenhar barras agrupadas: a série do aéreo à esquerda e a do rodoviário à direita de cada posição.",
          codigo: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
tab = df.groupby(["fornecedor", "modal"])["dias_entrega"].mean().unstack()
x = np.arange(len(tab))
larg = 0.4
fig, ax = plt.subplots(figsize=(8, 3.5))
ax.bar(x - larg / 2, tab["aéreo"], width=larg, label="aéreo")
ax.bar(x ___ larg / 2, tab["rodoviário"], width=larg, label="rodoviário")
ax.set_xticks(x, tab.index, rotation=30)
ax.___()
`,
          respostas: [["+"], ["legend"]],
          testes: [
            ["c = [p.get_x() + p.get_width() / 2 for p in ax.patches]\nassert np.allclose(c[:6], x - 0.2) and np.allclose(c[6:], x + 0.2)", "As barras do rodoviário devem ficar à direita (x + larg/2)"],
            ["assert ax.get_legend() is not None", "O gráfico precisa de legenda"],
          ],
          dicas: ["O aéreo ficou à esquerda (menos meia largura).", "O rodoviário vai para o outro lado.", "`+` e `legend`."],
          comentario: "`ax.set_xticks(posições, rótulos)` coloca os nomes no centro de cada grupo. O `df.plot.bar` faz essa conta sozinho.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Faça um **gráfico de pontos** horizontal da nota média de NPS dos clientes por região (`clientes.csv`): um ponto por região, regiões no eixo y, ordenadas da maior nota (no topo) para a menor. Use `ax.scatter` e dê um título.",
          inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")
`,
          testes: [
            ["off = ax.collections[0].get_offsets()\nassert off.shape == (5, 2), off.shape", "Um ponto por região (5)"],
            ["m = df.groupby('regiao')['nps'].mean().sort_values()\nassert np.allclose(off[:, 0], m.values), off[:, 0]", "Pontos com o NPS médio, do menor (embaixo) para o maior (no topo)"],
            ["ax.figure.canvas.draw()\nrot = [t.get_text() for t in ax.get_yticklabels()]\nassert rot == m.index.tolist(), rot", "Regiões no eixo y, na mesma ordem dos pontos"],
            ["assert titulo(ax)", "O gráfico precisa de título"],
          ],
          dicas: ["`m = df.groupby('regiao')['nps'].mean().sort_values()`: a média ignora os ausentes.", "`ax.scatter(m.values, m.index)`: com textos no eixo y, o matplotlib cria as categorias na ordem recebida.", "Uma grade vertical leve (`ax.grid(axis='x', alpha=0.3)`) ajuda a ler os valores."],
          solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")

m = df.groupby("regiao")["nps"].mean().sort_values()
fig, ax = plt.subplots(figsize=(6, 3))
ax.scatter(m.values, m.index, s=70)
ax.set_title("NPS médio por região")
ax.set_xlabel("nota (0 a 10)")
ax.grid(axis="x", alpha=0.3)
`,
          comentario: "Como o gráfico de pontos não usa comprimento, ele não precisa começar em zero e mostra bem diferenças pequenas entre as regiões.",
        },
      ],
    },
    {
      id: "distribuicoes",
      titulo: "Mostrar distribuições",
      explicacao: [
        "Médias escondem muito. Para ver **como os valores se espalham**:\n- **histograma**: o formato completo de uma variável;\n- **boxplot**: mediana, quartis e outliers num retrato compacto, ótimo para comparar muitos grupos lado a lado (`ax.boxplot(lista_de_series)`);\n- **violino** (`ax.violinplot`): o formato da distribuição de cada grupo;\n- **ECDF** (distribuição acumulada): para cada valor x, a fração dos dados até x. Responde a \"quantos % chegam em até 5 dias?\".",
        "Para comparar histogramas de grupos no mesmo gráfico, use as **mesmas faixas** (`bins`) e transparência (`alpha=0.5`), ou `density=True` quando os grupos têm tamanhos diferentes.",
        "No `ax.boxplot`, `labels=[...]` dá nome a cada caixa (no matplotlib mais novo o parâmetro se chama `tick_labels`) e `vert=False` deita as caixas.",
      ],
      exemplo: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
forn = df.groupby("fornecedor")["dias_entrega"].median().sort_values().index
grupos = [df.loc[df["fornecedor"] == f, "dias_entrega"] for f in forn]

fig, axs = plt.subplots(1, 3, figsize=(12, 3.8))
axs[0].boxplot(grupos, labels=forn, vert=False)
axs[0].set_title("Boxplot por fornecedor")

bins = np.arange(0, 27, 1)
for m in ["rodoviário", "aéreo"]:
    axs[1].hist(df.loc[df["modal"] == m, "dias_entrega"], bins=bins, alpha=0.5, density=True, label=m)
axs[1].legend()
axs[1].set_title("Histogramas sobrepostos (densidade)")

for m in ["rodoviário", "aéreo"]:
    d = np.sort(df.loc[df["modal"] == m, "dias_entrega"])
    axs[2].step(d, np.arange(1, len(d) + 1) / len(d), where="post", label=m)
axs[2].axvline(5, color="gray", ls="--")
axs[2].set_title("ECDF: fração entregue até x dias")
axs[2].legend()
plt.tight_layout()
`,
      erro: {
        codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
fig, ax = plt.subplots()
ax.hist(df.loc[df["modal"] == "rodoviário", "dias_entrega"], bins=10, alpha=0.5, label="rodoviário")
ax.hist(df.loc[df["modal"] == "aéreo", "dias_entrega"], bins=10, alpha=0.5, label="aéreo")
ax.legend()
print([round(p.get_width(), 2) for p in ax.patches[:1]], [round(p.get_width(), 2) for p in ax.patches[10:11]])
`,
        explicacao: "Com `bins=10`, cada histograma calcula as **próprias** faixas a partir dos seus dados: as barras do aéreo são mais estreitas que as do rodoviário, e a comparação fica distorcida. Passe as mesmas faixas aos dois (`bins=np.arange(0, 27, 1)`). E, como há muito mais entregas rodoviárias, use `density=True` para comparar formatos em vez de contagens.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Você precisa comparar a distribuição de prazos de **seis** fornecedores num só gráfico, destacando mediana e outliers. Qual escolher?",
          opcoes: ["Seis histogramas sobrepostos", "Boxplots lado a lado", "Pizza", "Linha"],
          resposta: 1,
          dicas: ["Seis histogramas sobrepostos viram uma sopa de cores.", "O pedido cita mediana e outliers.", "Um resumo compacto por grupo."],
          comentario: "O boxplot sacrifica o formato detalhado em troca de comparar muitos grupos de uma vez. Para dois ou três grupos, histogramas ou violinos mostram mais.",
        },
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import numpy as np
d = np.sort(np.array([3, 1, 2, 2, 5]))
ecdf = np.arange(1, len(d) + 1) / len(d)
print(d.tolist(), ecdf.tolist())
`,
          opcoes: ["[1, 2, 2, 3, 5] [0.2, 0.4, 0.6, 0.8, 1.0]", "[1, 2, 2, 3, 5] [0.0, 0.25, 0.5, 0.75, 1.0]", "[3, 1, 2, 2, 5] [0.2, 0.4, 0.6, 0.8, 1.0]", "[1, 2, 3, 5] [0.25, 0.5, 0.75, 1.0]"],
          resposta: 0,
          dicas: ["Os valores são ordenados.", "Cada ponto acrescenta 1/5 à fração acumulada.", "O último ponto chega a 100%."],
          comentario: "A ECDF não tem faixas para escolher: mostra todos os dados e permite ler percentis direto do gráfico.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para desenhar um boxplot dos meses de contrato de quem cancelou e de quem ficou, com os nomes de cada caixa.",
          codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")
grupos = [df.loc[df["cancelou"] == 0, "meses_contrato"], df.loc[df["cancelou"] == 1, "meses_contrato"]]
fig, ax = plt.subplots(figsize=(5, 3.5))
ax.___(grupos, labels=["ficou", "cancelou"])
ax.set_ylabel("___ de contrato")
`,
          respostas: [["boxplot"], ["meses"]],
          testes: [
            ["ax.figure.canvas.draw()\nassert [t.get_text() for t in ax.get_xticklabels()] == ['ficou', 'cancelou']", "Duas caixas, rotuladas ficou e cancelou"],
            ["assert ax.get_ylabel() == 'meses de contrato'", "Rótulo do eixo y: meses de contrato"],
          ],
          dicas: ["O método tem o nome do gráfico.", "O rótulo diz o que o eixo mede.", "`boxplot` e `meses`."],
          comentario: "Quem cancela tem contratos bem mais curtos: a caixa inteira fica mais baixa. Esse padrão vira uma feature importante no modelo de cancelamento.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Compare a distribuição de `uso_mensal_h` (horas de uso) por **plano**, num só gráfico: três histogramas sobrepostos com as **mesmas faixas** (`bins = np.arange(0, 90, 5)`), `density=True`, `alpha=0.5` e `label` com o nome do plano. Ignore os valores ausentes. Inclua legenda e título.",
          inicial: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")
bins = np.arange(0, 90, 5)
`,
          testes: [
            ["assert len(ax.patches) == 3 * (len(bins) - 1), len(ax.patches)", "Três histogramas com as faixas pedidas"],
            ["xs = sorted({round(p.get_x(), 6) for p in ax.patches})\nassert np.allclose(xs, bins[:-1])", "Todos os histogramas com as mesmas faixas"],
            ["rot = sorted(t.get_text() for t in ax.get_legend().get_texts())\nassert rot == sorted(df['plano'].unique()), rot", "Legenda com os três planos"],
            ["area = sum(p.get_height() * p.get_width() for p in ax.patches)\nassert abs(area - 3) < 0.05 and titulo(ax)", "density=True (cada histograma com área 1) e título"],
          ],
          dicas: ["Percorra os planos: `for plano, g in df.groupby('plano'):`.", "`ax.hist(g['uso_mensal_h'].dropna(), bins=bins, density=True, alpha=0.5, label=plano)`.", "Termine com `ax.legend()` e `ax.set_title(...)`."],
          solucao: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")
bins = np.arange(0, 90, 5)

fig, ax = plt.subplots(figsize=(7, 3.5))
for plano, g in df.groupby("plano"):
    ax.hist(g["uso_mensal_h"].dropna(), bins=bins, density=True, alpha=0.5, label=plano)
ax.set_title("Horas de uso por mês, por plano")
ax.set_xlabel("horas")
ax.legend(title="plano")
`,
          comentario: "Com `density=True`, o plano empresa (menor) aparece com o mesmo peso visual dos outros. Com contagens, ele quase sumiria atrás do plano básico.",
        },
      ],
    },
    {
      id: "relacoes",
      titulo: "Revelar relações",
      explicacao: [
        "A **dispersão** é o gráfico das relações entre duas variáveis numéricas. Ela mostra direção, força, formato (reta ou curva), grupos e outliers, coisas que um número de correlação esconde.",
        "Mais informação no mesmo gráfico:\n- **cor** (`c=valores, cmap='viridis'` e `fig.colorbar(...)`) para uma terceira variável numérica, ou uma cor por grupo, com um `scatter` para cada um e legenda;\n- **tamanho** (`s=`) para uma quarta variável, com moderação.",
        "Com muitos pontos sobrepostos (*overplotting*), use transparência (`alpha=0.3`), pontos menores ou um gráfico de densidade (`ax.hexbin`).",
        "Uma **linha de tendência** ajuda a ler a direção: ajuste com `np.polyfit(x, y, 1)` e desenhe a reta. Para dados com cauda longa (valores de pedido, por exemplo), a **escala logarítmica** (`ax.set_xscale('log')`) abre a parte concentrada perto do zero.",
      ],
      exemplo: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 4))

for modal, g in df.groupby("modal"):
    a1.scatter(g["distancia_km"], g["dias_entrega"], s=14, alpha=0.6, label=modal)
    b, a = np.polyfit(g["distancia_km"], g["dias_entrega"], 1)
    x = np.array([0, 2900])
    a1.plot(x, a + b * x, lw=2)
a1.set_xlabel("distância (km)")
a1.set_ylabel("dias")
a1.legend()
a1.set_title("Cor por grupo e linha de tendência")

pontos = a2.scatter(df["peso_kg"], df["valor_pedido"], c=df["distancia_km"], cmap="viridis", s=14)
a2.set_xscale("log")
a2.set_yscale("log")
fig.colorbar(pontos, ax=a2, label="distância (km)")
a2.set_title("Escala log e cor contínua")
plt.tight_layout()
`,
      erro: {
        codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
fig, ax = plt.subplots()
ax.scatter(df["fornecedor"], df["dias_entrega"])
ax.tick_params(axis="x", labelrotation=30)
`,
        explicacao: "Uma dispersão com uma variável categórica no eixo x empilha todos os pontos de cada fornecedor numa única coluna, e eles se sobrepõem: 69 entregas da Beta parecem meia dúzia. Para uma variável numérica por categoria, use boxplot ou violino, ou espalhe os pontos horizontalmente (*jitter*), como faz o `stripplot` do seaborn no próximo módulo.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Numa dispersão com 50 mil pontos, tudo vira uma mancha. O que **não** ajuda?",
          opcoes: ["Usar transparência (`alpha`)", "Diminuir o tamanho dos pontos", "Usar `hexbin` (densidade)", "Aumentar o tamanho dos pontos e usar cores fortes"],
          resposta: 3,
          dicas: ["O problema é a sobreposição.", "Três das opções reduzem a sobreposição ou mostram densidade.", "Qual delas aumenta a sobreposição?"],
          comentario: "Com volume grande, o que importa é a densidade. `hexbin` e `hist2d` contam pontos por região e trocam o borrão por um mapa de calor.",
        },
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import matplotlib.pyplot as plt
fig, ax = plt.subplots()
pts = ax.scatter([1, 2, 3, 4], [4, 3, 2, 1], c=[10, 20, 30, 40], s=[5, 5, 50, 50])
print(pts.get_offsets().shape, pts.get_array().tolist(), pts.get_sizes().tolist())
`,
          opcoes: ["(4, 2) [10.0, 20.0, 30.0, 40.0] [5, 5, 50, 50]", "(2, 4) [10, 20, 30, 40] [5, 50]", "(4, 2) [4, 3, 2, 1] [5, 5, 50, 50]", "(4,) [10.0, 20.0, 30.0, 40.0] [5]"],
          resposta: 0,
          dicas: ["`get_offsets` traz as coordenadas (x, y) de cada ponto.", "`get_array` traz os valores usados para a cor (convertidos em float).", "`get_sizes` traz os tamanhos, como foram passados."],
          comentario: "Uma dispersão guarda posição, cor e tamanho de cada ponto: até quatro variáveis num gráfico. Use com moderação para não sobrecarregar o leitor.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para colorir os pontos pelo peso e adicionar a barra de cores.",
          codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
fig, ax = plt.subplots(figsize=(6, 4))
pts = ax.scatter(df["distancia_km"], df["dias_entrega"], c=df["___"], cmap="viridis", s=12)
fig.___(pts, ax=ax, label="peso (kg)")
`,
          respostas: [["peso_kg"], ["colorbar"]],
          testes: [
            ["assert np.allclose(pts.get_array(), df['peso_kg'])", "As cores devem vir do peso"],
            ["assert len(fig.axes) == 2", "A figura deve ter a barra de cores (um segundo eixo)"],
          ],
          dicas: ["Qual coluna tem o peso?", "A barra de cores é criada pela figura.", "`peso_kg` e `colorbar`."],
          comentario: "`viridis` é uma paleta sequencial perceptualmente uniforme e legível por pessoas com daltonismo, uma escolha segura para variáveis contínuas.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Faça a dispersão de `meses_contrato` (x) por `chamados_suporte` (y) dos clientes, com **um `scatter` por valor de `cancelou`** e `label` \"ficou\" (0) e \"cancelou\" (1), `alpha` menor que 1 e legenda. Acrescente uma linha de tendência para todos os clientes juntos, com `np.polyfit` (grau 1), desenhada com `ax.plot` sem label.",
          inicial: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")
`,
          testes: [
            ["assert len(ax.collections) == 2 and sorted(t.get_text() for t in ax.get_legend().get_texts()) == ['cancelou', 'ficou']", "Dois grupos de pontos, com legenda ficou e cancelou"],
            ["for c in ax.collections:\n    assert c.get_alpha() is not None and c.get_alpha() < 1\nassert sum(len(c.get_offsets()) for c in ax.collections) == 600", "Os 600 clientes, com transparência"],
            ["b, a = np.polyfit(df['meses_contrato'], df['chamados_suporte'], 1)\nl = ax.get_lines()[0]\nx, y = np.asarray(l.get_xdata(), float), np.asarray(l.get_ydata(), float)\nassert len(ax.get_lines()) == 1 and np.allclose(y, a + b * x)", "Uma linha de tendência ajustada a todos os clientes"],
          ],
          dicas: ["`for valor, nome in [(0, 'ficou'), (1, 'cancelou')]:` e filtre `df[df['cancelou'] == valor]`.", "`b, a = np.polyfit(df['meses_contrato'], df['chamados_suporte'], 1)`.", "`x = np.array([0, 60])` e `ax.plot(x, a + b * x, color='black')`."],
          solucao: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")

fig, ax = plt.subplots(figsize=(7, 4))
for valor, nome in [(0, "ficou"), (1, "cancelou")]:
    g = df[df["cancelou"] == valor]
    ax.scatter(g["meses_contrato"], g["chamados_suporte"], s=14, alpha=0.5, label=nome)
b, a = np.polyfit(df["meses_contrato"], df["chamados_suporte"], 1)
x = np.array([0, 60])
ax.plot(x, a + b * x, color="black", lw=1.5)
ax.set_xlabel("meses de contrato")
ax.set_ylabel("chamados de suporte")
ax.legend()
`,
          comentario: "Os chamados são contagens inteiras: os pontos se empilham em faixas horizontais. Um leve *jitter* (somar um ruído pequeno ao y) separaria os pontos sem mudar a leitura.",
        },
      ],
    },
    {
      id: "tempo-composicao",
      titulo: "Tempo e composição",
      explicacao: [
        "Para **evolução no tempo**, use linha, com o tempo no eixo x e da esquerda para a direita. Com dados diários ruidosos, mostre a série clara ao fundo e uma média móvel destacada por cima.",
        "**Composição** é \"de que partes o total é feito\":\n- **barras empilhadas** (`df.plot.bar(stacked=True)`): total e partes ao longo das categorias ou do tempo;\n- **barras 100% empilhadas**: só a participação, quando o total não importa;\n- **área empilhada** (`ax.stackplot`): composição ao longo de um tempo contínuo.",
        "Nas barras empilhadas, só a primeira parte (a da base) é fácil de comparar entre as barras, porque as outras não partem da mesma linha. Coloque na base a parte mais importante.",
        "**E a pizza?** O olho compara ângulos e áreas muito pior do que comprimentos. Com 2 ou 3 fatias bem diferentes, ela funciona; com mais do que isso, ou para comparar entre períodos, use barras.",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["tri"] = "T" + df["data"].dt.quarter.astype(str)
tab = df.groupby(["tri", "modal"])["valor_pedido"].sum().unstack() / 1000

fig, axs = plt.subplots(1, 3, figsize=(13, 3.6))
axs[0].plot(v.index, v["vendas"], color="lightgray", lw=0.8, label="diária")
axs[0].plot(v.index, v["vendas"].rolling(28).mean(), lw=2, label="média de 28 dias")
axs[0].legend()
axs[0].set_title("Série diária e tendência")

tab[["rodoviário", "aéreo"]].plot.bar(stacked=True, ax=axs[1], rot=0)
axs[1].set_title("Valor por trimestre e modal (R$ mil)")

(tab.div(tab.sum(axis=1), axis=0) * 100)[["rodoviário", "aéreo"]].plot.bar(stacked=True, ax=axs[2], rot=0, legend=False)
axs[2].set_title("Participação de cada modal (%)")
plt.tight_layout()
`,
      erro: {
        codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
valor = df.groupby("uf")["valor_pedido"].sum()
fig, (a1, a2) = plt.subplots(1, 2, figsize=(9, 3.5))
a1.pie(valor, labels=valor.index)
a1.set_title("Pizza: qual UF é a 2ª maior?")
valor.sort_values().plot.barh(ax=a2)
a2.set_title("Barras: a resposta é imediata")
`,
        explicacao: "Esse código funciona, mas mostra o problema da pizza: com oito fatias parecidas, ninguém consegue ordenar as UFs pelos ângulos. As barras ordenadas respondem à mesma pergunta num relance. Reserve a pizza para 2 ou 3 partes muito diferentes, e nunca em 3D.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Você quer mostrar como a **participação** de cada modal no valor comprado mudou ao longo dos 4 trimestres. Qual gráfico?",
          opcoes: ["Quatro pizzas, uma por trimestre", "Barras 100% empilhadas, uma por trimestre", "Dispersão", "Histograma"],
          resposta: 1,
          dicas: ["A pergunta é sobre participação, não sobre total.", "Comparar fatias entre quatro pizzas é difícil.", "Barras empilhadas que somam 100% alinham a base."],
          comentario: "Nas barras 100%, a parte de baixo fica alinhada em todas as barras, e a mudança de participação aparece como uma escada.",
        },
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
tab = pd.DataFrame({"a": [1, 2], "b": [3, 4]}, index=["x", "y"])
fig, ax = plt.subplots()
tab.plot.bar(stacked=True, ax=ax)
topo = [round(p.get_y() + p.get_height(), 1) for p in ax.patches]
print(topo)
`,
          opcoes: ["[1.0, 2.0, 4.0, 6.0]", "[1.0, 2.0, 3.0, 4.0]", "[4.0, 6.0]", "[3.0, 4.0, 4.0, 6.0]"],
          resposta: 0,
          dicas: ["As barras da coluna `a` vêm primeiro e partem do zero.", "As da coluna `b` começam onde `a` termina.", "x: 1 + 3; y: 2 + 4."],
          comentario: "Em barras empilhadas, cada segmento tem uma base (`get_y`) diferente de zero, exceto o primeiro. Por isso só a primeira série é fácil de comparar.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para desenhar a série diária em cinza claro e, por cima, a média móvel de 7 dias.",
          codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
fig, ax = plt.subplots(figsize=(9, 3.5))
ax.plot(v.index, v["vendas"], color="___", lw=0.8)
ax.plot(v.index, v["vendas"].___(7).mean(), lw=2)
`,
          respostas: [["lightgray", "lightgrey", "silver", "gray", "grey"], ["rolling"]],
          testes: [["l1, l2 = ax.get_lines()\nimport matplotlib.colors as mc\nr, g, b, _ = mc.to_rgba(l1.get_color())\nassert abs(r - g) < 0.01 and abs(g - b) < 0.01\nassert np.allclose(np.asarray(l2.get_ydata(), float), v['vendas'].rolling(7).mean().to_numpy(), equal_nan=True)", "Série diária em cinza e média móvel de 7 dias por cima"],
          ],
          dicas: ["Uma cor neutra deixa a série diária em segundo plano.", "O nome em inglês de cinza-claro funciona no matplotlib.", "`lightgray` e `rolling`."],
          comentario: "O contraste conduz o olhar: o ruído fica visível como contexto, e a tendência é o que salta.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Faça barras **100% empilhadas** com a participação (%) de cada plano (`básico`, `pro`, `empresa`) no número de clientes de cada região. Monte a tabela `part` (regiões nas linhas, planos nas colunas, linhas somando 100) e desenhe com `part.plot.bar(stacked=True, ax=ax)`. Dê um título.",
          inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")
`,
          testes: [
            ["esp = pd.crosstab(df['regiao'], df['plano'], normalize='index') * 100\nassert np.allclose(part.loc[esp.index, esp.columns], esp) and np.allclose(part.sum(axis=1), 100)", "`part`: participação % de cada plano por região"],
            ["topo = {round(p.get_y() + p.get_height(), 6) for p in ax.patches}\nassert len(ax.patches) == 15 and max(topo) == 100 and titulo(ax)", "Barras empilhadas chegando a 100%, com título"],
          ],
          dicas: ["`pd.crosstab(df['regiao'], df['plano'], normalize='index') * 100`.", "Cada linha de `part` vira uma barra; cada coluna, um segmento.", "Mova a legenda para fora se ela cobrir as barras: `ax.legend(bbox_to_anchor=(1, 1))`."],
          solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")

part = pd.crosstab(df["regiao"], df["plano"], normalize="index") * 100
part = part[["básico", "pro", "empresa"]]
fig, ax = plt.subplots(figsize=(7, 3.5))
part.plot.bar(stacked=True, ax=ax, rot=0)
ax.set_title("Participação de cada plano nos clientes da região (%)")
ax.set_ylabel("% dos clientes")
ax.legend(title="plano", bbox_to_anchor=(1, 1))
`,
          comentario: "Escolher a ordem das colunas (`part[['básico', 'pro', 'empresa']]`) define o empilhamento: a primeira fica na base, onde a comparação é mais fácil.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "tres-perguntas",
      titulo: "Três perguntas, três gráficos",
      enunciado: [
        "Responda a três perguntas sobre `entregas.csv` num painel 1 × 3 (`fig, axs`), escolhendo o tipo de gráfico adequado para cada uma, com título em todos:",
        "1. **Qual fornecedor recebeu mais dinheiro?** Barras horizontais ordenadas com o valor total por fornecedor, o maior no topo (`axs[0]`).\n2. **Como variam os prazos de cada modal?** Boxplot de `dias_entrega` para aéreo e rodoviário (`axs[1]`, use `patch_artist=True`).\n3. **Pedidos mais pesados demoram mais?** Dispersão de `peso_kg` (x, em escala log) por `dias_entrega` (`axs[2]`).",
      ],
      inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
`,
      testes: [
        ["assert len(axs) == 3 and all(titulo(a) for a in axs)", "Três gráficos com título"],
        ["w = [p.get_width() for p in axs[0].patches]\nassert np.allclose(w, sorted(df.groupby('fornecedor')['valor_pedido'].sum().tolist())) or np.allclose(np.array(w) * 1000, sorted(df.groupby('fornecedor')['valor_pedido'].sum().tolist()))", "Gráfico 1: barras horizontais ordenadas com o valor por fornecedor (em R$ ou R$ mil)"],
        ["assert len(axs[1].patches) == 2", "Gráfico 2: boxplot com duas caixas (patch_artist=True)"],
        ["off = axs[2].collections[0].get_offsets()\nassert len(off) == 300 and np.allclose(off[:, 0], df['peso_kg']) and axs[2].get_xscale() == 'log'", "Gráfico 3: dispersão peso × dias, com x em escala log"],
      ],
      dicas: ["Barras: `total = df.groupby('fornecedor')['valor_pedido'].sum().sort_values()` e `axs[0].barh(...)`.", "Boxplot: `axs[1].boxplot([df.loc[df.modal == m, 'dias_entrega'] for m in ['aéreo', 'rodoviário']], labels=['aéreo', 'rodoviário'], patch_artist=True)`.", "Dispersão: `axs[2].scatter(df['peso_kg'], df['dias_entrega'], s=10)` e `axs[2].set_xscale('log')`."],
      solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")

fig, axs = plt.subplots(1, 3, figsize=(14, 4))
total = df.groupby("fornecedor")["valor_pedido"].sum().sort_values() / 1000
axs[0].barh(total.index, total.values)
axs[0].set_title("Valor comprado (R$ mil)")

modais = ["aéreo", "rodoviário"]
axs[1].boxplot([df.loc[df["modal"] == m, "dias_entrega"] for m in modais], labels=modais, patch_artist=True)
axs[1].set_title("Dias de entrega por modal")

axs[2].scatter(df["peso_kg"], df["dias_entrega"], s=10, alpha=0.5)
axs[2].set_xscale("log")
axs[2].set_xlabel("peso (kg, escala log)")
axs[2].set_title("Peso × dias de entrega")
plt.tight_layout()
`,
      comentario: "O terceiro gráfico mostra uma relação fraca: o peso pesa pouco no prazo, comparado com a distância e o fornecedor. Um gráfico que mostra \"quase nada\" também é uma resposta útil.",
    },
    {
      id: "composicao-trimestral",
      titulo: "Composição do gasto por trimestre",
      enunciado: [
        "Mostre, lado a lado (`fig, axs`, 1 × 2), o valor comprado por trimestre e fornecedor:",
        "- `axs[0]`: barras empilhadas com o **total** (R$ mil) de cada trimestre, um segmento por fornecedor;\n- `axs[1]`: barras **100% empilhadas** com a participação (%) de cada fornecedor em cada trimestre.",
        "Use a mesma ordem de fornecedores nos dois, do maior gasto anual (na base) para o menor, e uma só legenda (no `axs[1]`, fora da área do gráfico). Os trimestres devem aparecer como T1 a T4. Guarde as tabelas em `total` e `part`.",
      ],
      inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["tri"] = "T" + df["data"].dt.quarter.astype(str)
`,
      testes: [
        [r`
ordem = df.groupby("fornecedor")["valor_pedido"].sum().sort_values(ascending=False).index.tolist()
esp = df.groupby(["tri", "fornecedor"])["valor_pedido"].sum().unstack(fill_value=0)[ordem] / 1000
assert list(total.columns) == ordem and list(total.index) == ["T1", "T2", "T3", "T4"]
assert np.allclose(total, esp)
`, "`total` em R$ mil, trimestres T1 a T4, fornecedores do maior para o menor"],
        ["assert np.allclose(part.sum(axis=1), 100) and np.allclose(part, esp.div(esp.sum(axis=1), axis=0) * 100) and list(part.columns) == ordem", "`part` com a participação %, na mesma ordem"],
        ["assert len(axs[0].patches) == 24 and len(axs[1].patches) == 24", "Duas séries de barras empilhadas (4 trimestres × 6 fornecedores)"],
        ["base = [p for p in axs[0].patches if p.get_y() == 0]\nassert len(base) == 4 and np.allclose([p.get_height() for p in base], esp[ordem[0]])", "O maior fornecedor fica na base"],
        ["assert axs[0].get_legend() is None and axs[1].get_legend() is not None", "Uma única legenda, no gráfico da direita"],
      ],
      dicas: ["`ordem = df.groupby('fornecedor')['valor_pedido'].sum().sort_values(ascending=False).index`.", "`total = df.groupby(['tri', 'fornecedor'])['valor_pedido'].sum().unstack(fill_value=0)[ordem] / 1000` e `part = total.div(total.sum(axis=1), axis=0) * 100`.", "`total.plot.bar(stacked=True, ax=axs[0], legend=False, rot=0)` e `part.plot.bar(stacked=True, ax=axs[1], rot=0)`, com `axs[1].legend(bbox_to_anchor=(1, 1))`."],
      solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["tri"] = "T" + df["data"].dt.quarter.astype(str)

ordem = df.groupby("fornecedor")["valor_pedido"].sum().sort_values(ascending=False).index
total = df.groupby(["tri", "fornecedor"])["valor_pedido"].sum().unstack(fill_value=0)[ordem] / 1000
part = total.div(total.sum(axis=1), axis=0) * 100

fig, axs = plt.subplots(1, 2, figsize=(12, 4))
total.plot.bar(stacked=True, ax=axs[0], legend=False, rot=0)
axs[0].set_title("Valor por trimestre (R$ mil)")
part.plot.bar(stacked=True, ax=axs[1], rot=0)
axs[1].set_title("Participação de cada fornecedor (%)")
axs[1].legend(title="fornecedor", bbox_to_anchor=(1, 1))
plt.tight_layout()
`,
      comentario: "Os dois gráficos contam histórias diferentes: o da esquerda mostra se o gasto cresceu; o da direita, se a dependência de um fornecedor mudou. Muitas vezes vale mostrar os dois.",
    },
  ],
}));
