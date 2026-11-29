Ensaio.modulo((r) => ({
  id: "v4",
  trilha: "visualizacao",
  ordem: 4,
  titulo: "Design e storytelling com dados",
  resumo: "Gráficos que comunicam: menos poluição visual, cor com propósito e acessível, títulos que dizem a conclusão, anotações e linhas de referência, e como reconhecer e evitar gráficos enganosos.",
  arquivos: Ensaio.arquivosDS("entregas.csv", "vendas_diarias.csv", "clientes.csv"),
  licoes: [
    {
      id: "clareza",
      titulo: "Menos é mais: clareza",
      explicacao: [
        "Gráfico de análise é para você descobrir; gráfico de **comunicação** é para outra pessoa entender rápido. No segundo, cada elemento precisa justificar a sua presença. Bordas, grades fortes, fundo, sombras e 3D competem com os dados pela atenção.",
        "Passos que quase sempre ajudam:\n- remover as bordas de cima e da direita: `ax.spines[['top', 'right']].set_visible(False)`;\n- grade leve e só no eixo que ajuda a ler valores: `ax.grid(axis='y', alpha=0.3)`;\n- **rótulos diretos** em vez de legenda: o nome da série escrito no fim da linha (`ax.text`) poupa o vaivém do olho;\n- valores nas barras (`ax.bar_label`) e, aí sim, o eixo de valores pode sumir;\n- ordenar, arredondar e cortar casas decimais desnecessárias.",
        "Teste dos 5 segundos: mostre o gráfico a alguém por 5 segundos. A pessoa consegue dizer qual é a mensagem?",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["mes"] = df["data"].dt.month
tab = df.groupby(["mes", "modal"])["dias_entrega"].mean().unstack()

fig, (a1, a2) = plt.subplots(1, 2, figsize=(12, 3.8))
tab.plot(ax=a1, marker="o", grid=True)
a1.set_title("Antes: legenda, bordas e grade pesada")

for modal in tab.columns:
    a2.plot(tab.index, tab[modal], lw=2)
    a2.text(12.2, tab[modal].iloc[-1], modal, va="center")    # rótulo direto
a2.spines[["top", "right"]].set_visible(False)
a2.grid(axis="y", alpha=0.3)
a2.set_xlim(0.5, 13.8)
a2.set_xticks(range(1, 13))
a2.set_title("Depois: rótulos diretos e menos ruído")
plt.tight_layout()
`,
      erro: {
        codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
media = df.groupby("fornecedor")["dias_entrega"].mean().sort_values()
fig, ax = plt.subplots(figsize=(7, 3.5))
barras = ax.barh(media.index, media.values)
ax.bar_label(barras)
`,
        explicacao: "Rótulos com 13 casas decimais (\"4.239130434782608\") poluem e não acrescentam precisão útil: ninguém decide nada pela décima casa. Formate: `ax.bar_label(barras, fmt='%.1f')` ou `labels=[f'{v:.1f} dias' for v in media]`.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.spines[["top", "right"]].set_visible(False)
print([s for s in ["top", "right", "left", "bottom"] if ax.spines[s].get_visible()])
`,
          opcoes: ["['left', 'bottom']", "['top', 'right']", "[]", "['top', 'right', 'left', 'bottom']"],
          resposta: 0,
          dicas: ["Cada um dos quatro lados é uma *spine*.", "Duas foram escondidas.", "Sobram as de baixo e da esquerda."],
          comentario: "Os eixos x e y continuam lá; só as bordas sem função (em cima e à direita) somem.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Um gráfico de linhas tem 4 séries e uma legenda no canto. O que costuma deixá-lo mais fácil de ler?",
          opcoes: ["Aumentar a legenda", "Escrever o nome de cada série no fim da própria linha (rótulo direto) e remover a legenda", "Usar 3D", "Usar linhas tracejadas diferentes para cada série"],
          resposta: 1,
          dicas: ["Com legenda, o olho vai e volta entre a linha e a caixa.", "O nome pode ficar junto da linha.", "Rótulo direto."],
          comentario: "Rótulos diretos funcionam até umas 5 ou 6 séries. Com mais do que isso, o problema é o gráfico: destaque uma ou duas séries e deixe as outras em cinza.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para escrever a quantidade de clientes em cada barra e esconder as bordas de cima e da direita.",
          codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")
n = df["plano"].value_counts()
fig, ax = plt.subplots(figsize=(5, 3))
barras = ax.bar(n.index, n.values)
ax.___(barras)
ax.spines[["top", "___"]].set_visible(False)
`,
          respostas: [["bar_label"], ["right"]],
          testes: [
            ["assert sorted(t.get_text() for t in ax.texts) == sorted(str(v) for v in n.values)", "Cada barra com o seu valor"],
            ["assert not ax.spines['top'].get_visible() and not ax.spines['right'].get_visible()", "Sem bordas em cima e à direita"],
          ],
          dicas: ["O método que rotula barras.", "Os quatro lados são top, right, left e bottom.", "`bar_label` e `right`."],
          comentario: "Com os valores nas barras, o eixo y vira redundante: dá para escondê-lo com `ax.yaxis.set_visible(False)` e a borda esquerda junto.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Desenhe a **média de dias de entrega por mês** de cada modal (uma linha por modal) **sem legenda**: escreva o nome do modal com `ax.text` logo depois do último ponto de cada linha. Esconda as bordas de cima e da direita e dê um título.",
          inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["mes"] = df["data"].dt.month
tab = df.groupby(["mes", "modal"])["dias_entrega"].mean().unstack()
`,
          testes: [
            ["assert len(ax.get_lines()) == 2 and ax.get_legend() is None", "Duas linhas e nenhuma legenda"],
            ["txt = {t.get_text(): t for t in ax.texts}\nassert set(txt) >= {'aéreo', 'rodoviário'}, list(txt)", "Os nomes aéreo e rodoviário escritos no gráfico"],
            ["for m in ['aéreo', 'rodoviário']:\n    x, y = txt[m].get_position()\n    assert x >= 12 and abs(y - tab[m].iloc[-1]) < 0.5, (m, x, y)", "Cada nome ao lado do último ponto da sua linha"],
            ["assert not ax.spines['top'].get_visible() and not ax.spines['right'].get_visible() and titulo(ax)", "Sem bordas em cima e à direita, com título"],
          ],
          dicas: ["`fig, ax = plt.subplots()` e, para cada modal, `ax.plot(tab.index, tab[m])`.", "`ax.text(12.2, tab[m].iloc[-1], m, va='center')` posiciona o texto logo à direita do mês 12.", "Aumente o limite do eixo x (`ax.set_xlim(0.5, 13.8)`) para o texto caber."],
          solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["mes"] = df["data"].dt.month
tab = df.groupby(["mes", "modal"])["dias_entrega"].mean().unstack()

fig, ax = plt.subplots(figsize=(8, 3.5))
for m in tab.columns:
    ax.plot(tab.index, tab[m], lw=2)
    ax.text(12.2, tab[m].iloc[-1], m, va="center")
ax.spines[["top", "right"]].set_visible(False)
ax.set_xlim(0.5, 13.8)
ax.set_xticks(range(1, 13))
ax.set_title("Dias médios de entrega por modal, mês a mês")
ax.set_ylabel("dias (média)")
`,
          comentario: "Para a cor do texto acompanhar a da linha, guarde a linha (`linha, = ax.plot(...)`) e use `color=linha.get_color()` no `ax.text`.",
        },
      ],
    },
    {
      id: "cor",
      titulo: "Cor com propósito",
      explicacao: [
        "A cor é o recurso mais forte de um gráfico, e por isso deve ser usada com intenção. A técnica mais eficaz é o **destaque**: tudo em cinza e só o que importa em cor. O olho vai direto ao ponto.",
        "Escolha a paleta pelo **tipo de dado**:\n- **qualitativa** para categorias sem ordem (`tab10`, `Set2`): cores distintas, sem hierarquia;\n- **sequencial** para valores de baixo para alto (`viridis`, `Blues`);\n- **divergente** para valores em torno de um centro, como a variação contra a meta ou uma correlação (`RdBu`, `vlag`).",
        "**Acessibilidade**: cerca de 8% dos homens têm algum tipo de daltonismo, e o mais comum confunde vermelho e verde. Evite o par vermelho × verde como única diferença; prefira azul × laranja; use paletas como `viridis` e `cividis`; e reforce a cor com rótulos, posição ou forma.",
        "Seja consistente: se \"aéreo\" é laranja num gráfico, deve ser laranja em todos os do relatório.",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
taxa = df.groupby("fornecedor")["atrasou"].mean().sort_values()
media = df["atrasou"].mean()
cores = ["#c2410c" if v > media else "#bdbdbd" for v in taxa.values]

fig, (a1, a2) = plt.subplots(1, 2, figsize=(12, 3.6))
a1.barh(taxa.index, taxa.values, color=plt.get_cmap("tab10").colors[:6])
a1.set_title("Uma cor por barra: nenhuma mensagem")

barras = a2.barh(taxa.index, taxa.values, color=cores)
a2.axvline(media, color="black", lw=1, ls="--")
a2.text(media, 5.45, f" média {media:.0%}", va="bottom")
a2.bar_label(barras, labels=[f"{v:.0%}" for v in taxa.values], padding=3)
a2.spines[["top", "right"]].set_visible(False)
a2.set_title("Destaque: só quem está acima da média")
plt.tight_layout()
`,
      erro: {
        codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
taxa = df.groupby("fornecedor")["atrasou"].mean().sort_values()
cores = ["red" if v > 0.2 else "green" for v in taxa.values]
fig, ax = plt.subplots(figsize=(6, 3))
ax.barh(taxa.index, taxa.values, color=cores)
ax.set_title("Vermelho = ruim, verde = bom")
`,
        explicacao: "O código funciona, mas para quem tem a forma mais comum de daltonismo, vermelho e verde parecem o mesmo tom de marrom, e a única informação do gráfico desaparece. Use um par seguro (laranja × cinza, azul × laranja) e reforce com texto: rótulos nas barras, uma linha de referência, ou o título explicando o critério.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Um mapa de calor mostra a **variação de cada fornecedor em relação à meta de prazo** (de −5 a +5 dias). Que tipo de paleta usar?",
          opcoes: ["Qualitativa (tab10)", "Sequencial (Blues)", "Divergente centrada em zero (RdBu)", "Arco-íris (jet)"],
          resposta: 2,
          dicas: ["Os valores têm um centro com significado: estar na meta.", "Acima e abaixo da meta são direções opostas.", "Duas cores saindo de um centro neutro."],
          comentario: "O arco-íris (`jet`) é a pior escolha para quase tudo: cria fronteiras artificiais entre as cores e não tem ordem perceptível.",
        },
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
valores = [12, 30, 18, 9]
cores = ["#c2410c" if v == max(valores) else "lightgray" for v in valores]
print(cores.count("lightgray"), cores.index("#c2410c"))
`,
          opcoes: ["3 1", "1 3", "3 0", "4 1"],
          resposta: 0,
          dicas: ["Só um valor é o máximo.", "O máximo, 30, está na posição 1.", "Os outros três ficam cinza."],
          comentario: "Essa lista de cores vai direto para `ax.bar(..., color=cores)`: o padrão de destaque é uma compreensão de lista.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "A dispersão colore cada ponto pelo valor do pedido (de baixo para alto). Complete com uma paleta **sequencial** e acessível, e a barra de cores.",
          codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
fig, ax = plt.subplots(figsize=(6, 4))
pts = ax.scatter(df["distancia_km"], df["dias_entrega"], c=df["valor_pedido"], cmap="___", s=12)
fig.___(pts, ax=ax, label="valor do pedido (R$)")
`,
          respostas: [["viridis", "cividis", "Blues", "plasma", "magma", "inferno"], ["colorbar"]],
          testes: [
            ["assert pts.get_cmap().name in {'viridis', 'cividis', 'Blues', 'plasma', 'magma', 'inferno', 'Greens', 'Oranges', 'Purples', 'Greys'}, pts.get_cmap().name", "Uma paleta sequencial"],
            ["assert len(fig.axes) == 2", "Com a barra de cores"],
          ],
          dicas: ["A paleta padrão do matplotlib já é sequencial e acessível.", "Ela começa com \"v\".", "`viridis` e `colorbar`."],
          comentario: "`viridis` e `cividis` foram desenhadas para serem uniformes para o olho, legíveis em escala de cinza e por pessoas com daltonismo.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Faça barras horizontais com a **taxa de cancelamento por região** (ordenada, a maior no topo). Pinte de `\"#c2410c\"` só as regiões **acima da taxa geral** de cancelamento e de `\"lightgray\"` as demais, e desenhe uma linha vertical tracejada na taxa geral (`ax.axvline`). Guarde em `ax` e dê um título.",
          inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")
`,
          testes: [
            ["taxa = df.groupby('regiao')['cancelou'].mean().sort_values()\nw = [p.get_width() for p in ax.patches]\nassert np.allclose(w, taxa.values), w", "Barras com a taxa por região, a maior no topo"],
            ["import matplotlib.colors as mc\ngeral = df['cancelou'].mean()\nfor p, v in zip(ax.patches, taxa.values):\n    esp = '#c2410c' if v > geral else '#d3d3d3'\n    assert mc.to_hex(p.get_facecolor()) == esp, (v, mc.to_hex(p.get_facecolor()))", "Destaque só nas regiões acima da taxa geral"],
            ["linhas = [l for l in ax.get_lines() if np.allclose(np.asarray(l.get_xdata(), float), geral)]\nassert linhas and linhas[0].get_linestyle() == '--'", "Linha vertical tracejada na taxa geral"],
            ["assert titulo(ax)", "O gráfico precisa de título"],
          ],
          dicas: ["`taxa = df.groupby('regiao')['cancelou'].mean().sort_values()` e `geral = df['cancelou'].mean()`.", "`cores = ['#c2410c' if v > geral else 'lightgray' for v in taxa.values]`.", "`ax.axvline(geral, color='black', ls='--', lw=1)`."],
          solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("clientes.csv")

taxa = df.groupby("regiao")["cancelou"].mean().sort_values()
geral = df["cancelou"].mean()
cores = ["#c2410c" if v > geral else "lightgray" for v in taxa.values]

fig, ax = plt.subplots(figsize=(7, 3.2))
barras = ax.barh(taxa.index, taxa.values, color=cores)
ax.axvline(geral, color="black", ls="--", lw=1)
ax.bar_label(barras, labels=[f"{v:.0%}" for v in taxa.values], padding=3)
ax.spines[["top", "right"]].set_visible(False)
ax.set_title("Regiões com cancelamento acima da média geral")
`,
          comentario: "Os rótulos com a porcentagem repetem a informação da cor. Essa redundância é o que torna o gráfico acessível: ninguém depende só da cor para entender.",
        },
      ],
    },
    {
      id: "anotacoes",
      titulo: "Anotações e narrativa",
      explicacao: [
        "Um gráfico de comunicação conta **uma** história. O **título** diz a conclusão (\"Vendas cresceram 30% no ano\"), não o assunto (\"Vendas por mês\"). Um subtítulo ou rodapé pode trazer o período, a unidade e a fonte: `fig.text(0.01, 0.01, 'Fonte: ...', fontsize=8)`.",
        "Ferramentas para guiar o olhar:\n- `ax.annotate('texto', xy=(x, y), xytext=(x2, y2), arrowprops=dict(arrowstyle='->'))`: texto com seta apontando um ponto;\n- `ax.axhline(meta)` e `ax.axvline(data)`: linhas de referência (meta, média, uma mudança);\n- `ax.axvspan(inicio, fim, alpha=0.15)`: faixa destacando um período (uma campanha, uma greve).",
        "Anote só o que sustenta a mensagem: dois ou três destaques, não um por ponto.",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
mensal = v["vendas"].resample("ME").sum()
meta = 7200
cresc = mensal.iloc[-1] / mensal.iloc[0] - 1

fig, ax = plt.subplots(figsize=(9, 4))
ax.plot(mensal.index.month, mensal.values, marker="o", lw=2)
ax.axhline(meta, color="gray", ls="--", lw=1)
ax.text(12.3, meta, "meta", va="center", color="gray")
ax.axvspan(5.5, 7.5, color="#c2410c", alpha=0.12)
ax.text(6.5, mensal.min(), "férias de\ninverno", ha="center", fontsize=9)
pico = mensal.idxmax()
ax.annotate(f"recorde: {mensal.max():,.0f}".replace(",", "."), xy=(pico.month, mensal.max()),
            xytext=(pico.month - 3, mensal.max() + 300), arrowprops=dict(arrowstyle="->"))
ax.spines[["top", "right"]].set_visible(False)
ax.set_xticks(range(1, 13))
ax.set_ylim(top=mensal.max() + 700)
ax.set_title(f"As vendas cresceram {cresc:.0%} de janeiro a dezembro", loc="left")
fig.text(0.01, -0.02, "Unidades vendidas por mês, 2024. Dados fictícios.", fontsize=8, color="gray")
`,
      erro: {
        codigo: r`
import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.plot([1, 2, 3, 4], [10, 12, 30, 14], marker="o")
ax.annotate("pico", (3, 30), (2, 35), arrowprops={"arrowstyle": "->"})
print("limite do eixo y:", ax.get_ylim())
`,
        explicacao: "O texto foi posto em y = 35, mas o eixo vai só até uns 31: a anotação some (ou fica cortada) porque o matplotlib não amplia os eixos para caber textos. Deixe espaço com `ax.set_ylim(top=...)` ou posicione o texto relativo ao ponto: `xytext=(-40, 10), textcoords='offset points'`.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Qual título comunica melhor num relatório para a diretoria?",
          opcoes: ["\"Taxa de atraso por fornecedor\"", "\"Gráfico 3\"", "\"Delta e Zeta concentram dois terços dos atrasos\"", "\"Análise de dados de entregas de 2024 (base completa)\""],
          resposta: 2,
          dicas: ["Qual título já entrega a conclusão?", "O leitor apressado lê só o título.", "Diga o que o gráfico mostra, não do que ele trata."],
          comentario: "O título-conclusão também é um teste para você: se não consegue escrevê-lo, talvez o gráfico ainda não tenha uma mensagem clara.",
        },
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.plot([1, 2, 3], [4, 5, 6])
ax.axhline(5)
ax.axvspan(1.5, 2.5, alpha=0.2)
ax.annotate("aqui", xy=(2, 5))
print(len(ax.get_lines()), len(ax.patches), len(ax.texts))
`,
          opcoes: ["2 1 1", "1 1 1", "2 0 1", "3 1 0"],
          resposta: 0,
          dicas: ["A linha de referência também é uma linha.", "A faixa é um polígono (patch).", "A anotação é um texto."],
          comentario: "Por isso os testes desta trilha às vezes filtram as linhas: uma meta desenhada com `axhline` aparece junto com as séries em `ax.get_lines()`.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para marcar a meta de 200 unidades com uma linha horizontal tracejada e apontar o dia de pico com uma seta.",
          codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
s = v["vendas"].iloc[:60]
fig, ax = plt.subplots(figsize=(8, 3.5))
ax.plot(s.index, s.values)
ax.___(200, ls="--", color="gray")
ax.___("pico", xy=(s.idxmax(), s.max()), xytext=(15, -25), textcoords="offset points", arrowprops=dict(arrowstyle="->"))
`,
          respostas: [["axhline"], ["annotate"]],
          testes: [
            ["hz = [l for l in ax.get_lines() if np.allclose(np.asarray(l.get_ydata(), float), 200)]\nassert hz and hz[0].get_linestyle() == '--'", "Linha horizontal tracejada em 200"],
            ["a = [t for t in ax.texts if t.get_text() == 'pico']\nassert a and a[0].arrow_patch is not None", "Anotação \"pico\" com seta"],
          ],
          dicas: ["Linha horizontal: `ax` + h(orizontal) + line.", "Texto com seta é uma anotação.", "`axhline` e `annotate`."],
          comentario: "`textcoords='offset points'` posiciona o texto em pontos a partir do alvo: ele nunca sai do gráfico, qualquer que seja a escala.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Faça um gráfico de linha com o **total de vendas por mês** (meses 1 a 12 no eixo x). Acrescente uma linha horizontal tracejada na **média mensal**, uma anotação com seta apontando o **mês de maior venda** e um título que diga a conclusão (deve conter o número desse mês ou o nome dele). Guarde em `ax`.",
          inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
mensal = v["vendas"].resample("ME").sum()
mensal.index = mensal.index.month
`,
          testes: [
            ["serie = [l for l in ax.get_lines() if len(l.get_xdata()) == 12]\nassert serie and np.allclose(np.asarray(serie[0].get_ydata(), float), mensal.values)", "Linha com o total de cada mês"],
            ["ref = [l for l in ax.get_lines() if np.allclose(np.asarray(l.get_ydata(), float), mensal.mean())]\nassert ref and ref[0].get_linestyle() == '--'", "Linha horizontal tracejada na média mensal"],
            ["ann = [t for t in ax.texts if getattr(t, 'arrow_patch', None) is not None]\nassert ann and np.allclose(ann[0].xy, (mensal.idxmax(), mensal.max()))", "Anotação com seta no mês de maior venda"],
            ["meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']\nt = titulo(ax).lower()\nm = mensal.idxmax()\nassert str(m) in t or meses[m - 1] in t, t", "O título deve citar o mês de maior venda"],
          ],
          dicas: ["`ax.plot(mensal.index, mensal.values, marker='o')` e `ax.axhline(mensal.mean(), ls='--')`.", "`ax.annotate('maior venda', xy=(mensal.idxmax(), mensal.max()), xytext=(-60, -30), textcoords='offset points', arrowprops=dict(arrowstyle='->'))`.", "Monte o título com f-string: `f'{nome_do_mes} foi o mês de maior venda'`."],
          solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
mensal = v["vendas"].resample("ME").sum()
mensal.index = mensal.index.month

meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]
melhor = mensal.idxmax()

fig, ax = plt.subplots(figsize=(9, 3.8))
ax.plot(mensal.index, mensal.values, marker="o", lw=2)
ax.axhline(mensal.mean(), color="gray", ls="--", lw=1)
ax.text(12.3, mensal.mean(), "média", va="center", color="gray")
ax.annotate("maior venda", xy=(melhor, mensal.max()), xytext=(-70, -30), textcoords="offset points",
            arrowprops=dict(arrowstyle="->"))
ax.spines[["top", "right"]].set_visible(False)
ax.set_xticks(range(1, 13))
ax.set_title(f"{meses[melhor - 1].capitalize()} foi o mês de maior venda de 2024", loc="left")
`,
          comentario: "`loc='left'` alinha o título à esquerda, onde o olho começa a ler. É um detalhe comum em gráficos de jornais e de bons relatórios.",
        },
      ],
    },
    {
      id: "graficos-enganosos",
      titulo: "Gráficos enganosos e como evitá-los",
      explicacao: [
        "Gráficos enganam mesmo sem má intenção. As armadilhas mais comuns:\n- **eixo truncado em barras**: começar em 95 transforma 2% de diferença numa barra três vezes maior;\n- **dois eixos y** (`ax.twinx()`): ajustando as escalas, qualquer par de séries parece andar junto ou se cruzar;\n- **3D, pizzas e áreas**: distorcem as proporções;\n- **recorte conveniente** do período (*cherry-picking*): começar a série logo depois de uma queda;\n- **intervalos desiguais** no eixo x (2010, 2015, 2023, 2024) desenhados com espaçamento igual;\n- **acumulados**: um total acumulado sempre sobe, mesmo quando o negócio está caindo.",
        "Uma checklist antes de publicar:\n- as barras começam em zero?\n- as escalas comparadas são iguais?\n- o período escolhido é justo?\n- a unidade está clara?\n- o título é sustentado pelos dados?\n- alguém com daltonismo leria o gráfico?",
        "Quando precisar comparar duas séries de unidades diferentes, prefira **dois gráficos empilhados** com o eixo x compartilhado (`sharex=True`) ou **normalize** as duas (índice: primeiro mês = 100).",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

nota = pd.Series({"Alfa": 9.1, "Beta": 8.7, "Gama": 9.1, "Delta": 7.9})
fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 3.4))
a1.bar(nota.index, nota.values, color="#c2410c")
a1.set_ylim(7.8, 9.2)
a1.set_title("Enganoso: Delta parece 10× pior")
a2.bar(nota.index, nota.values, color="#4c72b0")
a2.set_ylim(0, 10)
a2.bar_label(a2.containers[0], fmt="%.1f")
a2.set_title("Honesto: diferenças reais, de até 13%")
for ax in (a1, a2):
    ax.spines[["top", "right"]].set_visible(False)
plt.tight_layout()

v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
m = v.resample("ME").agg({"vendas": "sum", "promocao": "sum"})
indice = m / m.iloc[0] * 100
print("índice (jan = 100):")
print(indice.round(0).astype(int).tail(3))
`,
      erro: {
        codigo: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
m = v.resample("ME").agg({"vendas": "sum", "promocao": "sum"})
fig, ax = plt.subplots(figsize=(8, 3.5))
ax.plot(m.index, m["vendas"], color="tab:blue")
ax2 = ax.twinx()
ax2.plot(m.index, m["promocao"], color="tab:orange")
ax2.set_ylim(-20, 6)
ax.set_title("As vendas acompanham as promoções?")
`,
        explicacao: "Com dois eixos y, a escala da direita é livre: mudando `set_ylim(-20, 6)` para qualquer outro intervalo, as linhas passam a se cruzar, se afastar ou andar juntas, e o leitor tira a conclusão que o autor quiser. Para relacionar duas séries, use uma dispersão (vendas × promoções por mês) ou dois gráficos empilhados com o eixo x compartilhado.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Um slide mostra o faturamento **acumulado** do ano subindo sempre, com o título \"Crescimento contínuo\". O que há de errado?",
          opcoes: ["Nada", "Um acumulado sobe sempre que há qualquer venda; ele esconde se os meses recentes estão piores que os anteriores", "Deveria ser uma pizza", "Faltam cores"],
          resposta: 1,
          dicas: ["Um acumulado pode cair?", "Somar valores positivos sempre aumenta o total.", "Para ver a tendência, olhe o valor de cada mês."],
          comentario: "Mostre o valor mensal (ou a variação contra o mesmo mês do ano anterior). O acumulado só responde a \"quanto já fizemos\", não a \"como estamos indo\".",
        },
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.plot([1, 2, 3], [10, 20, 30])
ax2 = ax.twinx()
ax2.plot([1, 2, 3], [0.1, 0.3, 0.2])
print(len(fig.axes), ax.get_xlim() == ax2.get_xlim())
`,
          opcoes: ["2 True", "1 True", "2 False", "1 False"],
          resposta: 0,
          dicas: ["`twinx` cria um novo Axes na mesma figura.", "Ele compartilha o eixo x com o original.", "Só o eixo y é independente."],
          comentario: "É exatamente essa independência do eixo y que torna o gráfico manipulável.",
        },
        {
          tipo: "corrigir", nivel: 1,
          enunciado: "O gráfico de barras compara a nota de qualidade dos fornecedores, mas o eixo y começa em 7,8 e exagera as diferenças. Corrija para começar em zero (e ir até 10).",
          inicial: r`
import matplotlib.pyplot as plt
fornecedores = ["Alfa", "Beta", "Gama", "Delta"]
nota = [9.1, 8.7, 9.1, 7.9]
fig, ax = plt.subplots(figsize=(6, 3))
ax.bar(fornecedores, nota)
ax.set_ylim(7.8, 9.2)
ax.set_title("Nota de qualidade (0 a 10)")
`,
          testes: [["assert ax.get_ylim() == (0.0, 10.0), ax.get_ylim()", "O eixo y deve ir de 0 a 10"]],
          dicas: ["O problema está numa única linha.", "Barras precisam partir do zero.", "`ax.set_ylim(0, 10)`."],
          solucao: r`
import matplotlib.pyplot as plt
fornecedores = ["Alfa", "Beta", "Gama", "Delta"]
nota = [9.1, 8.7, 9.1, 7.9]
fig, ax = plt.subplots(figsize=(6, 3))
ax.bar(fornecedores, nota)
ax.set_ylim(0, 10)
ax.set_title("Nota de qualidade (0 a 10)")
`,
          comentario: "Se as diferenças pequenas forem o ponto, mostre-as de forma honesta: um gráfico de pontos com eixo próximo dos dados, ou as diferenças em relação à média como barras.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Troque a pizza por algo legível: faça barras horizontais com a **participação (%)** de cada UF no valor total comprado, ordenadas (a maior no topo), com o valor em cada barra no formato `\"23%\"` e sem legenda. Guarde em `ax` e dê um título.",
          inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
valor = df.groupby("uf")["valor_pedido"].sum()
fig, ax = plt.subplots()
ax.pie(valor, labels=valor.index)
`,
          testes: [
            ["assert len(ax.patches) == len(valor) and all(type(p).__name__ == 'Rectangle' for p in ax.patches)", "Barras (e não fatias), uma por UF"],
            ["part = (valor / valor.sum() * 100).sort_values()\nw = [p.get_width() for p in ax.patches]\nassert np.allclose(w, part.values) or np.allclose(w, part.values / 100), w", "Participação de cada UF, ordenada (a maior no topo)"],
            ["txt = [t.get_text() for t in ax.texts]\nassert len(txt) == len(valor) and all(t.endswith('%') for t in txt), txt", "Cada barra com o valor em %"],
            ["assert ax.get_legend() is None and titulo(ax)", "Sem legenda e com título"],
          ],
          dicas: ["`part = (valor / valor.sum() * 100).sort_values()`.", "`barras = ax.barh(part.index, part.values)`.", "`ax.bar_label(barras, labels=[f'{v:.0f}%' for v in part.values], padding=3)`."],
          solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
valor = df.groupby("uf")["valor_pedido"].sum()

part = (valor / valor.sum() * 100).sort_values()
fig, ax = plt.subplots(figsize=(6, 3.5))
barras = ax.barh(part.index, part.values, color="#4c72b0")
ax.bar_label(barras, labels=[f"{v:.0f}%" for v in part.values], padding=3)
ax.spines[["top", "right"]].set_visible(False)
ax.set_title(f"São Paulo lidera, com {part.max():.0f}% do valor comprado")
ax.set_xlabel("% do valor total")
`,
          comentario: "O ranking que era impossível de ler na pizza agora salta aos olhos. Se precisar de \"parte do todo\", as porcentagens nas barras já contam essa história.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "grafico-executivo",
      titulo: "Gráfico executivo: vendas contra a meta",
      enunciado: [
        "A diretoria quer um único gráfico com as vendas de 2024 contra a meta mensal de **7.200 unidades**. Faça barras com o total de cada mês (1 a 12) e:",
        "- pinte de `\"#2563eb\"` os meses que **bateram a meta** e de `\"lightgray\"` os demais;\n- desenhe a meta como linha horizontal tracejada;\n- escreva o total em cada barra (`bar_label`);\n- remova as bordas de cima e da direita;\n- dê um título que diga **quantos meses bateram a meta** (o número deve aparecer no título);\n- salve em `vendas_meta.png`.",
        "Guarde os eixos em `ax`.",
      ],
      inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
mensal = v["vendas"].resample("ME").sum()
mensal.index = mensal.index.month
meta = 7200
`,
      testes: [
        ["barras = [p for p in ax.patches if type(p).__name__ == 'Rectangle']\nassert np.allclose([p.get_height() for p in barras], mensal.values)", "Uma barra por mês com o total"],
        ["import matplotlib.colors as mc\nfor p, val in zip(barras, mensal.values):\n    esp = '#2563eb' if val >= meta else '#d3d3d3'\n    assert mc.to_hex(p.get_facecolor()) == esp, (val, mc.to_hex(p.get_facecolor()))", "Azul nos meses que bateram a meta, cinza nos outros"],
        ["ref = [l for l in ax.get_lines() if np.allclose(np.asarray(l.get_ydata(), float), meta)]\nassert ref and ref[0].get_linestyle() == '--'", "Meta como linha horizontal tracejada"],
        ["assert len([t for t in ax.texts if t.get_text().strip()]) >= 12", "O total escrito em cada barra"],
        ["n = int((mensal >= meta).sum())\nassert str(n) in titulo(ax), titulo(ax)", "O título diz quantos meses bateram a meta"],
        ["import os\nassert not ax.spines['top'].get_visible() and not ax.spines['right'].get_visible() and os.path.exists('vendas_meta.png')", "Sem bordas em cima e à direita, e figura salva"],
      ],
      dicas: ["`cores = ['#2563eb' if v >= meta else 'lightgray' for v in mensal.values]` e `barras = ax.bar(mensal.index, mensal.values, color=cores)`.", "`ax.bar_label(barras, fmt='%.0f', fontsize=8)` e `ax.axhline(meta, ls='--', color='black', lw=1)`.", "`n = (mensal >= meta).sum()` e `ax.set_title(f'{n} de 12 meses bateram a meta de vendas')`."],
      solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
mensal = v["vendas"].resample("ME").sum()
mensal.index = mensal.index.month
meta = 7200

n = int((mensal >= meta).sum())
cores = ["#2563eb" if val >= meta else "lightgray" for val in mensal.values]

fig, ax = plt.subplots(figsize=(10, 4))
barras = ax.bar(mensal.index, mensal.values, color=cores)
ax.bar_label(barras, fmt="%.0f", fontsize=8, padding=2)
ax.axhline(meta, ls="--", color="black", lw=1)
ax.text(12.6, meta, "meta", va="center")
ax.spines[["top", "right"]].set_visible(False)
ax.set_xticks(range(1, 13))
ax.set_title(f"{n} de 12 meses bateram a meta de vendas em 2024", loc="left")
ax.set_ylabel("unidades")
plt.tight_layout()
fig.savefig("vendas_meta.png", dpi=150, bbox_inches="tight")
`,
      comentario: "Em poucos segundos, o leitor vê quantos meses bateram a meta, quais foram e quando a operação virou. Esse é o padrão de um bom gráfico executivo: uma mensagem, um destaque, nenhum ruído.",
    },
    {
      id: "antes-e-depois",
      titulo: "Antes e depois: consertar um gráfico ruim",
      enunciado: [
        "O código inicial gera um gráfico com vários problemas: barras verticais com nomes longos, eixo truncado, uma cor por barra, legenda inútil, ordem alfabética, grade pesada e números sem formatação.",
        "Refaça-o com o **mesmo dado** (dias médios de entrega por fornecedor) seguindo as boas práticas:",
        "- barras **horizontais**, ordenadas (o fornecedor mais lento no topo), começando em zero;\n- **uma única cor**, exceto o fornecedor mais lento, destacado em `\"#c2410c\"`;\n- valores nas barras com **1 casa decimal** (como \"6.4\");\n- sem legenda, sem bordas em cima e à direita;\n- um título que cite o fornecedor mais lento.",
        "Guarde os eixos em `ax`.",
      ],
      inicial: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
media = df.groupby("fornecedor")["dias_entrega"].mean()

fig, ax = plt.subplots(figsize=(8, 4))
for i, (f, v) in enumerate(media.items()):
    ax.bar(f, v, color=plt.get_cmap("tab10").colors[i], label=f)
ax.set_ylim(2, media.max() + 0.5)
ax.legend()
ax.grid(True, lw=1.5)
ax.bar_label(ax.containers[-1])
ax.set_title("Média de dias")
`,
      testes: [
        ["barras = [p for p in ax.patches if type(p).__name__ == 'Rectangle']\nesp = df.groupby('fornecedor')['dias_entrega'].mean().sort_values()\nassert np.allclose([p.get_width() for p in barras], esp.values), [p.get_width() for p in barras]", "Barras horizontais ordenadas, o mais lento no topo"],
        ["assert ax.get_xlim()[0] == 0", "O eixo de valores começa em zero"],
        ["import matplotlib.colors as mc\ncores = [mc.to_hex(p.get_facecolor()) for p in barras]\nassert cores[-1] == '#c2410c' and len(set(cores[:-1])) == 1 and cores[0] != '#c2410c', cores", "Uma cor só, com o mais lento destacado em #c2410c"],
        ["txt = sorted(t.get_text() for t in ax.texts)\nassert txt == sorted(f'{v:.1f}' for v in esp.values), txt", "Valores com 1 casa decimal em cada barra"],
        ["assert ax.get_legend() is None and not ax.spines['top'].get_visible() and not ax.spines['right'].get_visible()", "Sem legenda e sem bordas em cima e à direita"],
        ["assert esp.index[-1] in titulo(ax), titulo(ax)", "O título cita o fornecedor mais lento"],
      ],
      dicas: ["Apague o código do gráfico e comece de novo: `media = media.sort_values()` e `barras = ax.barh(media.index, media.values, color=cores)`.", "`cores = ['#c2410c' if f == media.idxmax() else '#9ca3af' for f in media.index]`.", "`ax.bar_label(barras, fmt='%.1f', padding=3)`; o título pode usar `media.idxmax()`."],
      solucao: r`
import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("entregas.csv")
media = df.groupby("fornecedor")["dias_entrega"].mean().sort_values()

lento = media.idxmax()
cores = ["#c2410c" if f == lento else "#9ca3af" for f in media.index]

fig, ax = plt.subplots(figsize=(7, 3.5))
barras = ax.barh(media.index, media.values, color=cores)
ax.bar_label(barras, fmt="%.1f", padding=3)
ax.set_xlim(0, media.max() * 1.15)
ax.spines[["top", "right"]].set_visible(False)
ax.set_xlabel("dias de entrega (média)")
ax.set_title(f"{lento} é o fornecedor mais lento", loc="left")
plt.tight_layout()
`,
      comentario: "Compare os dois gráficos: os dados são os mesmos, mas só o segundo responde a uma pergunta. Essa é a diferença entre mostrar dados e comunicar com dados, e é o que separa uma análise boa de uma análise usada.",
    },
  ],
}));
