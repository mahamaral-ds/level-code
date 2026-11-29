Ensaio.modulo((r) => ({
  id: "e1",
  trilha: "estatistica",
  ordem: 1,
  titulo: "Estatística descritiva e análise exploratória",
  resumo: "Média, mediana e moda, dispersão, quantis e outliers, assimetria e correlação, aplicados a 300 entregas fictícias de fornecedores.",
  arquivos: Ensaio.arquivosDS("entregas.csv"),
  licoes: [
    {
      id: "tendencia-central",
      titulo: "Medidas de tendência central",
      explicacao: [
        "A primeira pergunta sobre qualquer variável numérica é: **qual é o valor típico?** Três respostas clássicas:",
        "- **Média**: a soma dividida pela quantidade. Usa todos os valores, mas é puxada por valores extremos.\n- **Mediana**: o valor do meio depois de ordenar. Metade fica abaixo e metade acima; é **robusta** a extremos.\n- **Moda**: o valor mais frequente. Serve até para variáveis de texto (o fornecedor mais comum, por exemplo).",
        "Quando a média fica bem acima da mediana, há uma cauda de valores altos puxando a média: típico de prazos, salários e preços.",
        "A **média ponderada** dá pesos diferentes a cada valor: o preço médio pago num mês é a média dos preços ponderada pelas quantidades compradas, `np.average(precos, weights=qtd)`.",
        "No pandas, `df['coluna'].mean()`, `.median()` e `.mode()` (que devolve uma Series, porque pode haver empate). `df.describe()` dá um resumo de todas as colunas numéricas.",
        "O arquivo `entregas.csv` tem 300 entregas fictícias: fornecedor, modal (rodoviário ou aéreo), distância, peso, valor do pedido, prazo prometido, dias que a entrega levou e se atrasou (1) ou não (0).",
      ],
      exemplo: r`
import numpy as np
import pandas as pd

df = pd.read_csv("entregas.csv")
dias = df["dias_entrega"]
print("média:", round(dias.mean(), 2))
print("mediana:", dias.median())
print("moda:", dias.mode().tolist())
print()
print(df[["distancia_km", "peso_kg", "dias_entrega"]].describe().round(1))
print()
print("fornecedor mais frequente:", df["fornecedor"].mode()[0])

precos = np.array([10.0, 12.0, 9.0])
qtd = np.array([100, 50, 250])
print("preço médio simples:", round(precos.mean(), 2))
print("preço médio ponderado:", np.average(precos, weights=qtd))
`,
      erro: {
        codigo: r`
import pandas as pd
df = pd.read_csv("entregas.csv")

# média das médias: cada fornecedor pesa igual, não importa quantas entregas fez
media_das_medias = df.groupby("fornecedor")["dias_entrega"].mean().mean()
media_geral = df["dias_entrega"].mean()
print(round(media_das_medias, 3), round(media_geral, 3))
`,
        explicacao: "A **média das médias** só coincide com a média geral quando os grupos têm o mesmo tamanho. Aqui um fornecedor com 40 entregas pesa o mesmo que outro com 69. Para a média geral, calcule direto sobre todas as linhas (ou pondere as médias pelo tamanho de cada grupo).",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import statistics as st
dias = [2, 3, 3, 4, 18]
print(st.mean(dias), st.median(dias), st.mode(dias))
`,
          opcoes: ["6 3 3", "3 3 3", "6 4 3", "6.0 3.0 18"],
          resposta: 0,
          dicas: ["A soma dá 30, para 5 valores.", "Ordenados, o valor do meio é o terceiro.", "O 3 aparece duas vezes."],
          comentario: "Um único valor extremo (18) leva a média para 6, o dobro da mediana. Por isso a mediana descreve melhor o prazo típico aqui.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Numa equipe, nove pessoas ganham cerca de R$ 5 mil e a diretora ganha R$ 80 mil. Qual medida descreve melhor o salário **típico** da equipe?",
          opcoes: ["A média, porque usa todos os salários", "A mediana, porque não é puxada pelo salário extremo", "A moda das casas decimais", "O maior salário"],
          resposta: 1,
          dicas: ["Calcule de cabeça: a média passa de R$ 12 mil.", "Quantas pessoas ganham perto de R$ 12 mil?", "Qual medida ignora o quanto o extremo é extremo?"],
          comentario: "A média (≈ R$ 12,5 mil) não descreve ninguém da equipe. A mediana (R$ 5 mil) sim. Relatórios de renda usam a mediana por esse motivo.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para calcular o preço médio **ponderado** pelas quantidades e, para comparar, a média simples.",
          codigo: r`
import numpy as np
precos = np.array([10.0, 12.0, 9.0])
qtd = np.array([100, 50, 250])
preco_medio = np.average(precos, weights=___)
simples = precos.___()
print(preco_medio, round(simples, 2))
`,
          respostas: [["qtd"], ["mean"]],
          testes: [
            ["assert abs(preco_medio - 9.625) < 1e-9", "O preço médio ponderado deve ser 9.625"],
            ["assert abs(simples - 31 / 3) < 1e-9", "A média simples deve ser ≈ 10.33"],
          ],
          dicas: ["Os pesos são as quantidades compradas.", "A média simples é um método do array.", "`qtd` e `mean`."],
          comentario: "Como a maior compra foi no preço mais baixo, o preço efetivamente pago (9,63) fica abaixo da média simples (10,33).",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Com o DataFrame `df` de entregas, crie `media`, `mediana` e `moda` de `dias_entrega` (a moda como número, não Series), `diferenca` (média − mediana, arredondada em 2 casas) e `mediana_modal`: uma Series com a mediana de `dias_entrega` por `modal`.",
          inicial: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["d = df['dias_entrega']\nassert abs(media - d.mean()) < 1e-9 and mediana == d.median()", "`media` e `mediana` de dias_entrega"],
            ["assert moda == df['dias_entrega'].mode()[0] and not hasattr(moda, 'index')", "`moda` deve ser um número (o primeiro valor de `.mode()`)"],
            ["assert diferenca == round(df['dias_entrega'].mean() - df['dias_entrega'].median(), 2)", "`diferenca` = média − mediana, com 2 casas"],
            ["esp = df.groupby('modal')['dias_entrega'].median()\nassert mediana_modal.sort_index().tolist() == esp.sort_index().tolist(), mediana_modal", "`mediana_modal` com a mediana por modal"],
          ],
          dicas: ["`df['dias_entrega'].mean()`, `.median()` e `.mode()[0]`.", "`round(media - mediana, 2)`.", "`df.groupby('modal')['dias_entrega'].median()`."],
          solucao: r`
import pandas as pd
df = pd.read_csv("entregas.csv")

d = df["dias_entrega"]
media = d.mean()
mediana = d.median()
moda = d.mode()[0]           # .mode() devolve uma Series (pode haver empate)
diferenca = round(media - mediana, 2)
mediana_modal = df.groupby("modal")["dias_entrega"].median()
print(media, mediana, moda, diferenca)
print(mediana_modal)
`,
          comentario: "A média passa da mediana: alguns atrasos longos formam uma cauda à direita. A próxima lição mede o quanto os dados se espalham.",
        },
      ],
    },
    {
      id: "dispersao",
      titulo: "Medidas de dispersão",
      explicacao: [
        "Dois fornecedores com média de 5 dias podem ser muito diferentes: um entrega sempre em 5, o outro entre 1 e 12. A **dispersão** mede esse espalhamento.",
        "- **Amplitude**: máximo − mínimo. Simples, mas depende só de dois valores.\n- **Variância**: a média dos quadrados dos desvios em relação à média.\n- **Desvio padrão**: a raiz da variância, na mesma unidade dos dados (dias, reais).\n- **Intervalo interquartil (IQR)**: Q3 − Q1, a largura dos 50% centrais. Robusto a extremos.",
        "**Amostra × população.** Quando os dados são uma amostra, divide-se por n − 1 em vez de n (correção de Bessel). Atenção à diferença de padrões: `np.std(x)` usa n (`ddof=0`), enquanto `pd.Series.std()` usa n − 1 (`ddof=1`).",
        "O **coeficiente de variação** (CV = desvio / média × 100) compara dispersões de grandezas com escalas diferentes: 2 dias de desvio é muito para quem entrega em 3 dias e pouco para quem entrega em 30.",
      ],
      exemplo: r`
import numpy as np
import pandas as pd

df = pd.read_csv("entregas.csv")
d = df["dias_entrega"]
print("amplitude:", d.max() - d.min())
print("variância (amostral):", round(d.var(), 2))
print("desvio padrão (amostral):", round(d.std(), 2))
print("desvio padrão (populacional):", round(np.std(d), 2))
q1, q3 = d.quantile([0.25, 0.75])
print("Q1, Q3, IQR:", q1, q3, q3 - q1)

resumo = df.groupby("fornecedor")["dias_entrega"].agg(["mean", "std"])
resumo["cv_%"] = resumo["std"] / resumo["mean"] * 100
print(resumo.round(2).sort_values("cv_%"))
`,
      erro: {
        codigo: r`
import numpy as np
import pandas as pd
x = [4, 6, 8]
print(np.std(x), pd.Series(x).std())
`,
        explicacao: "Os dois números diferem porque NumPy e pandas usam padrões diferentes: `np.std` divide por n (desvio populacional) e o pandas divide por n − 1 (amostral). Escolha de propósito: `np.std(x, ddof=1)` ou `pd.Series(x).std(ddof=0)`. Com muitos dados a diferença some; com poucos, ela importa.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import numpy as np
import pandas as pd
x = [2, 4, 4, 4, 5, 5, 7, 9]
print(np.std(x), round(pd.Series(x).std(), 3))
`,
          opcoes: ["2.0 2.138", "2.138 2.0", "2.0 2.0", "4.0 4.571"],
          resposta: 0,
          dicas: ["A média é 5 e a soma dos quadrados dos desvios é 32.", "`np.std` divide por n = 8; o pandas por n − 1 = 7.", "√(32/8) = 2 e √(32/7) ≈ 2,138."],
          comentario: "Mesmos dados, dois desvios: o populacional (NumPy) e o amostral (pandas). Saber qual está em uso evita diferenças misteriosas entre relatórios.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "O fornecedor A entrega em média em 10 dias, com desvio padrão de 2 dias. O B entrega em média em 3 dias, com desvio de 1,5 dia. Em termos **relativos**, qual é o mais irregular?",
          opcoes: ["A, porque tem o maior desvio padrão", "B, porque o desvio representa 50% da média (contra 20% de A)", "Os dois são iguais", "Não dá para comparar"],
          resposta: 1,
          dicas: ["Compare o desvio com o tamanho da média.", "CV = desvio / média × 100.", "A: 2/10; B: 1,5/3."],
          comentario: "O coeficiente de variação de B (50%) é bem maior que o de A (20%): para quem planeja um prazo de 3 dias, variar 1,5 dia é muito.",
        },
        {
          tipo: "corrigir", nivel: 2,
          enunciado: "O código deveria calcular o intervalo interquartil (`iqr`) dos dias de entrega, mas dá erro. Corrija.",
          inicial: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
q1 = df["dias_entrega"].quantile(25)
q3 = df["dias_entrega"].quantile(75)
iqr = q3 - q1
print(q1, q3, iqr)
`,
          testes: [
            ["d = df['dias_entrega']\nassert iqr == d.quantile(0.75) - d.quantile(0.25), iqr", "`iqr` deve ser Q3 − Q1"],
          ],
          dicas: ["Leia a mensagem: em que faixa o percentil precisa estar?", "No pandas, `quantile` recebe uma fração de 0 a 1.", "`quantile(0.25)` e `quantile(0.75)`."],
          solucao: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
q1 = df["dias_entrega"].quantile(0.25)   # fração, não porcentagem
q3 = df["dias_entrega"].quantile(0.75)
iqr = q3 - q1
print(q1, q3, iqr)
`,
          comentario: "No pandas e no `np.quantile` o argumento é uma fração. Já `np.percentile` recebe de 0 a 100: `np.percentile(d, 25)`.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Crie o DataFrame `disp` com uma linha por fornecedor (no índice) e as colunas `media`, `desvio` (amostral) e `cv` (desvio / média × 100, com 1 casa) de `dias_entrega`, ordenado por `cv` do maior para o menor.",
          inicial: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["assert list(disp.columns) == ['media', 'desvio', 'cv'], list(disp.columns)", "As colunas devem ser media, desvio e cv"],
            [r`
g = df.groupby("fornecedor")["dias_entrega"]
cv = (g.std() / g.mean() * 100).round(1)
assert disp.index.tolist() == cv.sort_values(ascending=False).index.tolist(), disp.index.tolist()
assert np.allclose(disp.loc[cv.index, "media"], g.mean()) and np.allclose(disp.loc[cv.index, "desvio"], g.std())
assert np.allclose(disp.loc[cv.index, "cv"], cv)
`, "Média, desvio amostral e CV corretos, ordenados por CV decrescente"],
          ],
          dicas: ["`df.groupby('fornecedor')['dias_entrega'].agg(media='mean', desvio='std')`.", "Depois: `disp['cv'] = (disp['desvio'] / disp['media'] * 100).round(1)`.", "Termine com `sort_values('cv', ascending=False)`."],
          solucao: r`
import pandas as pd
df = pd.read_csv("entregas.csv")

disp = df.groupby("fornecedor")["dias_entrega"].agg(media="mean", desvio="std")
disp["cv"] = (disp["desvio"] / disp["media"] * 100).round(1)
disp = disp.sort_values("cv", ascending=False)
print(disp.round(2))
`,
          comentario: "Quem tem a maior média nem sempre é o mais imprevisível. Para planejar estoque de segurança, a dispersão importa tanto quanto a média.",
        },
      ],
    },
    {
      id: "distribuicao-outliers",
      titulo: "Distribuição, quantis e outliers",
      explicacao: [
        "A **distribuição** de uma variável mostra quais valores aparecem e com que frequência. O **histograma** é o retrato dela: `df['coluna'].hist(bins=20)` ou `plt.hist(...)`.",
        "**Quantis** dividem os dados ordenados: a mediana é o quantil 0,5; Q1 e Q3 são 0,25 e 0,75; o percentil 90 (`quantile(0.9)`) é o valor abaixo do qual ficam 90% dos casos. \"90% das entregas chegam em até X dias\" é uma frase poderosa num relatório.",
        "**Outliers** (valores atípicos) podem ser erro de digitação ou eventos reais (uma greve, um feriado). Duas regras comuns:",
        "- **Regra do boxplot**: fora de [Q1 − 1,5·IQR, Q3 + 1,5·IQR].\n- **z-score**: z = (x − média) / desvio; |z| > 3 é suspeito. Funciona melhor em dados simétricos, e os próprios outliers inflam o desvio, o que pode escondê-los.",
        "**Assimetria** (`skew()`): positiva quando a cauda é à direita (média > mediana), negativa quando é à esquerda. Prazos, preços e rendas costumam ter assimetria positiva.",
        "Não apague outliers por reflexo: investigue. Às vezes eles são a informação mais importante do conjunto.",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
d = df["dias_entrega"]
q1, q3 = d.quantile(0.25), d.quantile(0.75)
iqr = q3 - q1
inf, sup = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print("limites:", inf, sup)
print("outliers (boxplot):", (d > sup).sum() + (d < inf).sum())
print("p90:", d.quantile(0.9))
print("assimetria:", round(d.skew(), 2))

z = (d - d.mean()) / d.std()
print(df.loc[z.abs() > 3, ["pedido", "fornecedor", "dias_entrega", "prazo_prometido"]])

fig, (a1, a2) = plt.subplots(1, 2, figsize=(9, 3.5))
a1.hist(d, bins=25, color="#4c72b0")
a1.set_title("Dias de entrega")
a2.boxplot([df.loc[df.modal == m, "dias_entrega"] for m in ["rodoviário", "aéreo"]])
a2.set_xticklabels(["rodoviário", "aéreo"])
a2.set_title("Por modal")
plt.tight_layout()
`,
      erro: {
        codigo: r`
import pandas as pd
s = pd.Series([10, 11, 12, 10, 11, 95])
z = (s - s.mean()) / s.std()
print(z.round(2).tolist())
print("outliers por z > 3:", (z.abs() > 3).sum())
`,
        explicacao: "O 95 é claramente atípico, mas o z-score dele fica perto de 2, abaixo do corte de 3. Com poucos dados, o próprio outlier infla a média e o desvio e acaba se escondendo (o chamado *efeito de mascaramento*). A regra do IQR, baseada em quantis, pega esse caso.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import pandas as pd
s = pd.Series([1, 2, 3, 4, 100])
q1, q3 = s.quantile(0.25), s.quantile(0.75)
lim = q3 + 1.5 * (q3 - q1)
print(q1, q3, lim, s[s > lim].tolist())
`,
          opcoes: ["2.0 4.0 7.0 [100]", "1.5 52.0 128.5 []", "2.0 4.0 5.0 [100]", "2 4 7 [4, 100]"],
          resposta: 0,
          dicas: ["Com 5 valores, Q1 cai exatamente no segundo e Q3 no quarto.", "IQR = 4 − 2 = 2.", "Limite superior: 4 + 1,5 × 2."],
          comentario: "Os quantis não se abalam com o 100: Q3 continua 4. Por isso a regra do IQR é robusta.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Nas entregas, a média é de cerca de 4,2 dias e a mediana é 3. O que isso indica sobre a distribuição?",
          opcoes: ["Ela é simétrica", "Tem assimetria à direita: alguns atrasos longos puxam a média para cima", "Tem assimetria à esquerda", "Os dados estão errados"],
          resposta: 1,
          dicas: ["Para qual lado a média foi puxada?", "Valores muito altos aumentam a média, mas não a mediana.", "Cauda longa de valores altos = assimetria positiva."],
          comentario: "Média > mediana é o sinal clássico de cauda à direita. `skew()` confirma com um número positivo.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para calcular o z-score dos dias de entrega e separar as entregas com |z| acima de 3.",
          codigo: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
d = df["dias_entrega"]
z = (d - d.___()) / d.___()
extremos = df[z.abs() > ___]
print(len(extremos))
`,
          respostas: [["mean"], ["std"], ["3", "3.0"]],
          testes: [
            ["d = df['dias_entrega']\nzz = (d - d.mean()) / d.std()\nassert np.allclose(z, zz)", "z = (x − média) / desvio"],
            ["assert len(extremos) == int((zz.abs() > 3).sum())", "`extremos` deve ter as entregas com |z| > 3"],
          ],
          dicas: ["O z mede quantos desvios o valor está da média.", "Primeiro a média, depois o desvio padrão.", "O corte usual é 3."],
          comentario: "Esses casos merecem investigação: atrasos de 15 a 25 dias não combinam com o restante da operação.",
        },
        {
          tipo: "escrever", nivel: 3,
          enunciado: "Escreva a função `outliers_iqr(serie)`, que devolve uma Series booleana (True para os valores fora de [Q1 − 1,5·IQR, Q3 + 1,5·IQR]). Depois crie `n_outliers` (quantas entregas têm `dias_entrega` atípico) e `limpo`, o DataFrame sem essas entregas.",
          inicial: r`
import pandas as pd
df = pd.read_csv("entregas.csv")

def outliers_iqr(serie):
    ...
`,
          testes: [
            ["assert outliers_iqr(pd.Series([1, 2, 3, 4, 100])).tolist() == [False, False, False, False, True]", "Deve detectar o 100 em [1, 2, 3, 4, 100]"],
            ["assert outliers_iqr(pd.Series([-50, 10, 11, 12, 13])).tolist() == [True, False, False, False, False]", "Deve detectar outliers abaixo do limite inferior também"],
            [r`
d = df["dias_entrega"]
q1, q3 = d.quantile(0.25), d.quantile(0.75)
m = (d < q1 - 1.5 * (q3 - q1)) | (d > q3 + 1.5 * (q3 - q1))
assert n_outliers == int(m.sum()), n_outliers
assert len(limpo) == len(df) - int(m.sum()) and not limpo["pedido"].isin(df.loc[m, "pedido"]).any()
`, "`n_outliers` e `limpo` (sem as entregas atípicas) corretos"],
          ],
          dicas: ["Dentro da função: `q1, q3 = serie.quantile(0.25), serie.quantile(0.75)` e `iqr = q3 - q1`.", "Devolva `(serie < q1 - 1.5 * iqr) | (serie > q3 + 1.5 * iqr)`.", "`mask = outliers_iqr(df['dias_entrega'])`, `n_outliers = int(mask.sum())` e `limpo = df[~mask]`."],
          solucao: r`
import pandas as pd
df = pd.read_csv("entregas.csv")

def outliers_iqr(serie):
    q1, q3 = serie.quantile(0.25), serie.quantile(0.75)
    iqr = q3 - q1
    return (serie < q1 - 1.5 * iqr) | (serie > q3 + 1.5 * iqr)

mask = outliers_iqr(df["dias_entrega"])
n_outliers = int(mask.sum())
limpo = df[~mask]          # ~ inverte a máscara
print(n_outliers, len(limpo))
`,
          comentario: "A regra marca também atrasos \"normais\" de fornecedores lentos, não só eventos raros. Por isso vale olhar os casos antes de removê-los.",
        },
      ],
    },
    {
      id: "correlacao",
      titulo: "Correlação",
      explicacao: [
        "A **correlação de Pearson** (r) mede a força da relação **linear** entre duas variáveis numéricas, de −1 a 1: perto de 1, sobem juntas; perto de −1, uma sobe e a outra desce; perto de 0, não há relação linear.",
        "A **correlação de Spearman** usa as posições (ranks) em vez dos valores: mede relações **monotônicas** (sempre crescentes ou sempre decrescentes, mesmo que curvas) e é menos sensível a outliers.",
        "No pandas: `df['x'].corr(df['y'])`, `method='spearman'`, e a matriz `df.corr(numeric_only=True)`. O **gráfico de dispersão** (`plt.scatter`) deve sempre acompanhar o número: correlações iguais podem esconder formatos bem diferentes.",
        "**Correlação não é causalidade.** Vendas de sorvete e afogamentos sobem juntos, mas a causa comum é o calor: uma *variável de confusão*. Para afirmar causa, é preciso um experimento (a trilha volta a isso nos testes A/B) ou um bom desenho de estudo.",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
num = ["distancia_km", "peso_kg", "valor_pedido", "prazo_prometido", "dias_entrega"]
print(df[num].corr().round(2))
print()
r = df["distancia_km"].corr(df["dias_entrega"])
rs = df["distancia_km"].corr(df["dias_entrega"], method="spearman")
print("Pearson:", round(r, 2), " Spearman:", round(rs, 2))
print(df.groupby("modal").apply(lambda g: round(g["distancia_km"].corr(g["dias_entrega"]), 2), include_groups=False))

fig, ax = plt.subplots(figsize=(6, 4))
for modal, g in df.groupby("modal"):
    ax.scatter(g["distancia_km"], g["dias_entrega"], s=12, alpha=0.6, label=modal)
ax.set_xlabel("distância (km)")
ax.set_ylabel("dias de entrega")
ax.legend()
`,
      erro: {
        codigo: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
print(df.corr())
`,
        explicacao: "Desde o pandas 2.0, `df.corr()` tenta usar todas as colunas e falha nas de texto (fornecedor, modal, uf): `ValueError: could not convert string to float`. Escolha as colunas numéricas ou use `df.corr(numeric_only=True)`.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import pandas as pd
df = pd.DataFrame({"x": [1, 2, 3, 4], "y": [2, 4, 6, 8], "z": [8, 6, 4, 2]})
print(round(df["x"].corr(df["y"]), 2), round(df["x"].corr(df["z"]), 2))
`,
          opcoes: ["1.0 -1.0", "1.0 1.0", "0.5 -0.5", "2.0 -2.0"],
          resposta: 0,
          dicas: ["y é exatamente o dobro de x.", "z cai na mesma proporção em que x sobe.", "A correlação vai de −1 a 1."],
          comentario: "Relações lineares perfeitas dão ±1. A correlação não depende da escala: y = 2x e y = 1000x dão o mesmo r.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Uma análise encontra correlação forte entre vendas de sorvete e número de afogamentos por mês. A conclusão mais adequada é:",
          opcoes: ["Sorvete causa afogamentos", "Afogamentos aumentam a venda de sorvete", "Provavelmente há uma causa comum (o calor) que afeta as duas variáveis", "A correlação deve estar errada"],
          resposta: 2,
          dicas: ["O que acontece no verão?", "Uma terceira variável pode mover as duas.", "Isso se chama variável de confusão."],
          comentario: "O calor aumenta o consumo de sorvete e o número de pessoas na água. Controlar por temperatura faria a relação sumir.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para obter, entre as colunas numéricas (fora `pedido`, `dias_entrega` e `atrasou`), a que tem a correlação mais forte, positiva ou negativa, com `dias_entrega`.",
          codigo: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
corr = df.corr(numeric_only=___)["dias_entrega"].drop(["pedido", "dias_entrega", "atrasou"])
mais_forte = corr.abs().___()
print(corr.round(2))
print(mais_forte)
`,
          respostas: [["True"], ["idxmax"]],
          testes: [
            ["c = df.corr(numeric_only=True)['dias_entrega'].drop(['pedido', 'dias_entrega', 'atrasou'])\nassert mais_forte == c.abs().idxmax(), mais_forte", "`mais_forte` deve ser o nome da coluna com maior |r|"],
          ],
          dicas: ["O parâmetro que ignora as colunas de texto recebe um booleano.", "Use o valor absoluto para que −0,8 conte como forte.", "`idxmax()` devolve o rótulo do maior valor (e não o valor)."],
          comentario: "`atrasou` foi retirada de propósito: ela é calculada a partir de `dias_entrega`, então a correlação seria alta por construção.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Calcule a correlação de Pearson entre `distancia_km` e `dias_entrega` **dentro de cada modal**: crie `corr_modal`, uma Series com o modal no índice. Crie também `pearson` e `spearman`, as duas correlações entre essas colunas para o conjunto todo.",
          inicial: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["assert abs(pearson - df['distancia_km'].corr(df['dias_entrega'])) < 1e-9", "`pearson` para o conjunto todo"],
            ["assert abs(spearman - df['distancia_km'].corr(df['dias_entrega'], method='spearman')) < 1e-9", "`spearman` para o conjunto todo"],
            [r`
for m, g in df.groupby("modal"):
    assert abs(corr_modal[m] - g["distancia_km"].corr(g["dias_entrega"])) < 1e-9, m
`, "`corr_modal` com a correlação de Pearson de cada modal"],
          ],
          dicas: ["`df['distancia_km'].corr(df['dias_entrega'], method='spearman')`.", "Para cada grupo, monte um dicionário num laço: `for m, g in df.groupby('modal'): ...`.", "Ou: `df.groupby('modal').apply(lambda g: g['distancia_km'].corr(g['dias_entrega']), include_groups=False)`."],
          solucao: r`
import pandas as pd
df = pd.read_csv("entregas.csv")

pearson = df["distancia_km"].corr(df["dias_entrega"])
spearman = df["distancia_km"].corr(df["dias_entrega"], method="spearman")

valores = {}
for modal, g in df.groupby("modal"):
    valores[modal] = g["distancia_km"].corr(g["dias_entrega"])
corr_modal = pd.Series(valores)
print(round(pearson, 3), round(spearman, 3))
print(corr_modal.round(3))
`,
          comentario: "Separar por modal muda a leitura: misturar transportes com velocidades diferentes enfraquece a relação. Olhar subgrupos é uma das ferramentas mais úteis da análise exploratória.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "perfil-fornecedores",
      titulo: "Perfil de prazo dos fornecedores",
      enunciado: [
        "A área de compras quer um quadro para a reunião com fornecedores. Crie o DataFrame `perfil`, com uma linha por fornecedor (no índice) e as colunas:",
        "- `entregas`: quantidade de entregas;\n- `media_dias` e `mediana_dias`: média e mediana de `dias_entrega`;\n- `p90_dias`: o percentil 90 de `dias_entrega`;\n- `taxa_atraso`: percentual de entregas atrasadas (0 a 100), com 1 casa.",
        "Ordene da maior para a menor `taxa_atraso`.",
      ],
      inicial: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
`,
      testes: [
        ["assert list(perfil.columns) == ['entregas', 'media_dias', 'mediana_dias', 'p90_dias', 'taxa_atraso'], list(perfil.columns)", "As colunas devem ser entregas, media_dias, mediana_dias, p90_dias e taxa_atraso"],
        [r`
g = df.groupby("fornecedor")
taxa = (g["atrasou"].mean() * 100).round(1)
assert perfil.index.tolist() == taxa.sort_values(ascending=False).index.tolist(), perfil.index.tolist()
idx = taxa.index
assert (perfil.loc[idx, "entregas"] == g.size()).all()
assert np.allclose(perfil.loc[idx, "media_dias"], g["dias_entrega"].mean())
assert np.allclose(perfil.loc[idx, "mediana_dias"], g["dias_entrega"].median())
assert np.allclose(perfil.loc[idx, "p90_dias"], g["dias_entrega"].quantile(0.9))
assert np.allclose(perfil.loc[idx, "taxa_atraso"], taxa)
`, "Valores corretos para cada fornecedor e ordem por taxa de atraso"],
      ],
      dicas: ["`df.groupby('fornecedor').agg(entregas=('pedido', 'count'), media_dias=('dias_entrega', 'mean'), ...)`.", "Para o percentil 90 dentro do `agg`, use uma função: `('dias_entrega', lambda s: s.quantile(0.9))`.", "A média de uma coluna 0/1 é a proporção de 1: `('atrasou', 'mean')`, depois × 100 e `round(1)`."],
      solucao: r`
import pandas as pd
df = pd.read_csv("entregas.csv")

perfil = df.groupby("fornecedor").agg(
    entregas=("pedido", "count"),
    media_dias=("dias_entrega", "mean"),
    mediana_dias=("dias_entrega", "median"),
    p90_dias=("dias_entrega", lambda s: s.quantile(0.9)),
    taxa_atraso=("atrasou", "mean"),
)
perfil["taxa_atraso"] = (perfil["taxa_atraso"] * 100).round(1)
perfil = perfil.sort_values("taxa_atraso", ascending=False)
print(perfil.round(2))
`,
      comentario: "O p90 conversa bem com o negócio: \"9 em cada 10 entregas da Delta chegam em até X dias\". Ele é mais útil para negociar prazo do que a média.",
    },
    {
      id: "outliers-por-modal",
      titulo: "Outliers dentro de cada grupo",
      enunciado: [
        "Uma entrega de 8 dias é normal no rodoviário e atípica no aéreo. Por isso os outliers devem ser procurados **dentro de cada modal**.",
        "Crie `comparacao`, um DataFrame com o modal no índice e as colunas `n_outliers` (entregas fora de [Q1 − 1,5·IQR, Q3 + 1,5·IQR], calculados com os dados do próprio modal), `media_com` (média de `dias_entrega` com todas as entregas) e `media_sem` (média sem os outliers do modal).",
        "Crie também `limpo`: o DataFrame de entregas sem esses outliers.",
      ],
      inicial: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
`,
      testes: [
        ["assert list(comparacao.columns) == ['n_outliers', 'media_com', 'media_sem'], list(comparacao.columns)", "As colunas devem ser n_outliers, media_com e media_sem"],
        [r`
esp_mask = pd.Series(False, index=df.index)
for m, g in df.groupby("modal"):
    d = g["dias_entrega"]
    q1, q3 = d.quantile(0.25), d.quantile(0.75)
    i = q3 - q1
    esp_mask[g.index] = (d < q1 - 1.5 * i) | (d > q3 + 1.5 * i)
for m, g in df.groupby("modal"):
    mm = esp_mask[g.index]
    assert comparacao.loc[m, "n_outliers"] == mm.sum(), m
    assert abs(comparacao.loc[m, "media_com"] - g["dias_entrega"].mean()) < 1e-9, m
    assert abs(comparacao.loc[m, "media_sem"] - g.loc[~mm, "dias_entrega"].mean()) < 1e-9, m
`, "Contagem de outliers e médias corretas em cada modal"],
        ["assert len(limpo) == len(df) - int(esp_mask.sum()) and not limpo.index.isin(df.index[esp_mask]).any()", "`limpo` sem os outliers de cada modal"],
      ],
      dicas: ["Crie uma máscara vazia (`pd.Series(False, index=df.index)`) e preencha por grupo num laço `for m, g in df.groupby('modal')`.", "Dentro do laço, calcule Q1, Q3 e IQR de `g['dias_entrega']` e atribua com `mask[g.index] = ...`.", "Com a máscara pronta: `limpo = df[~mask]` e um `groupby('modal')` em cada versão para as médias."],
      solucao: r`
import pandas as pd
df = pd.read_csv("entregas.csv")

mask = pd.Series(False, index=df.index)
for modal, g in df.groupby("modal"):
    d = g["dias_entrega"]
    q1, q3 = d.quantile(0.25), d.quantile(0.75)
    iqr = q3 - q1
    mask[g.index] = (d < q1 - 1.5 * iqr) | (d > q3 + 1.5 * iqr)

limpo = df[~mask]
comparacao = pd.DataFrame({
    "n_outliers": mask.groupby(df["modal"]).sum(),
    "media_com": df.groupby("modal")["dias_entrega"].mean(),
    "media_sem": limpo.groupby("modal")["dias_entrega"].mean(),
})
print(comparacao.round(2))
`,
      comentario: "O mesmo valor pode ser normal num grupo e estranho em outro. Esse raciocínio por grupo volta no Machine Learning, quando você criar atributos comparando um pedido com o histórico do próprio fornecedor.",
    },
  ],
}));
