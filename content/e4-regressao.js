Ensaio.modulo((r) => ({
  id: "e4",
  trilha: "estatistica",
  ordem: 4,
  titulo: "Regressão e séries temporais",
  resumo: "Regressão linear simples e múltipla com SciPy e statsmodels, interpretação de coeficientes, diagnóstico de resíduos e séries temporais: médias móveis, sazonalidade e previsão de base.",
  arquivos: Ensaio.arquivosDS("entregas.csv", "vendas_diarias.csv"),
  licoes: [
    {
      id: "regressao-simples",
      titulo: "Regressão linear simples",
      explicacao: [
        "A **regressão linear** descreve uma variável resposta y como uma reta em função de uma explicativa x: ŷ = a + b·x. O método dos **mínimos quadrados** escolhe a e b que minimizam a soma dos quadrados dos erros (resíduos).",
        "- **Inclinação** b: quanto y muda, em média, quando x aumenta 1 unidade. Ex.: 0,0026 dia por km = cerca de 0,26 dia a cada 100 km.\n- **Intercepto** a: o valor previsto para x = 0 (nem sempre tem sentido prático).\n- **R²**: a fração da variação de y explicada pelo modelo (de 0 a 1). Na regressão simples, R² = r².",
        "Com SciPy: `res = stats.linregress(x, y)` traz `slope`, `intercept`, `rvalue`, `pvalue` (teste de inclinação zero) e `stderr`. Com NumPy: `b, a = np.polyfit(x, y, 1)` (o coeficiente de maior grau vem primeiro).",
        "Prever é aplicar a reta: `a + b * x_novo`.",
      ],
      exemplo: r`
import numpy as np
import pandas as pd
from scipy import stats
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
rodo = df[df["modal"] == "rodoviário"]
res = stats.linregress(rodo["distancia_km"], rodo["dias_entrega"])
print("inclinação:", round(res.slope, 5), "dia/km")
print("intercepto:", round(res.intercept, 2))
print("R²:", round(res.rvalue ** 2, 3), " p:", res.pvalue)
print("previsão para 1000 km:", round(res.intercept + res.slope * 1000, 1), "dias")

fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(rodo["distancia_km"], rodo["dias_entrega"], s=10, alpha=0.5)
x = np.linspace(0, rodo["distancia_km"].max(), 100)
ax.plot(x, res.intercept + res.slope * x, color="crimson")
ax.set_xlabel("distância (km)")
ax.set_ylabel("dias")
`,
      erro: {
        codigo: r`
import numpy as np
x = np.array([100, 200, 300, 400])
y = np.array([2, 3, 4, 5])
a, b = np.polyfit(x, y, 1)
print("intercepto:", a, " inclinação:", b)
`,
        explicacao: "Os nomes ficaram trocados: `np.polyfit` devolve os coeficientes do maior para o menor grau, ou seja, `[inclinação, intercepto]`. O certo é `b, a = np.polyfit(x, y, 1)`. Um intercepto de 0,01 com inclinação 1 deveria ter levantado suspeita: conferir se os números fazem sentido é parte do trabalho.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
from scipy import stats
r = stats.linregress([1, 2, 3, 4], [3, 5, 7, 9])
print(round(r.slope, 2), round(r.intercept, 2), round(r.rvalue ** 2, 2))
`,
          opcoes: ["2.0 1.0 1.0", "1.0 2.0 1.0", "2.0 1.0 0.5", "2.0 3.0 1.0"],
          resposta: 0,
          dicas: ["y sobe 2 a cada 1 de x.", "Para x = 0, y seria 1.", "Os pontos estão exatamente sobre a reta."],
          comentario: "Pontos perfeitamente alinhados dão R² = 1. Com dados reais, R² entre 0,3 e 0,8 já pode ser bem útil, dependendo do problema.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Um modelo de entregas tem inclinação de 0,0026 dia por km. Como interpretar?",
          opcoes: ["Cada entrega leva 0,0026 dia", "Em média, cada 100 km a mais acrescentam cerca de 0,26 dia ao prazo", "A distância explica 0,26% do prazo", "A relação não é significativa"],
          resposta: 1,
          dicas: ["A inclinação é a variação de y por unidade de x.", "A unidade de x é o km.", "Multiplique por 100 para uma leitura mais prática."],
          comentario: "Traduzir o coeficiente para uma escala útil (100 km, R$ 1.000, um mês) torna o resultado compreensível para quem decide.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para ajustar uma reta com `np.polyfit` e prever o prazo para 1500 km.",
          codigo: r`
import numpy as np
import pandas as pd
df = pd.read_csv("entregas.csv")
rodo = df[df["modal"] == "rodoviário"]
b, a = np.polyfit(rodo["distancia_km"], rodo["dias_entrega"], ___)
previsao = ___ + b * 1500
print(round(b, 5), round(a, 2), round(previsao, 1))
`,
          respostas: [["1"], ["a"]],
          testes: [["bb, aa = np.polyfit(rodo['distancia_km'], rodo['dias_entrega'], 1)\nassert abs(previsao - (aa + bb * 1500)) < 1e-9", "Reta de grau 1 e previsão a + b × 1500"]],
          dicas: ["Uma reta é um polinômio de grau 1.", "A previsão é intercepto + inclinação × x.", "`1` e `a`."],
          comentario: "`np.polyfit` é prático para ajustar e prever; `stats.linregress` acrescenta o p-valor e o R².",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Ajuste `dias_entrega` em função de `distancia_km` **só para o rodoviário**, com `stats.linregress`. Crie `inclinacao`, `intercepto`, `r2` e `previsao_1000` (prazo previsto para 1000 km).",
          inicial: r`
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["rr = df[df['modal'] == 'rodoviário']\nres = stats.linregress(rr['distancia_km'], rr['dias_entrega'])\nassert abs(inclinacao - res.slope) < 1e-12 and abs(intercepto - res.intercept) < 1e-12", "Inclinação e intercepto do rodoviário"],
            ["assert abs(r2 - res.rvalue ** 2) < 1e-12", "`r2` = rvalue ao quadrado"],
            ["assert abs(previsao_1000 - (res.intercept + res.slope * 1000)) < 1e-9", "`previsao_1000` = intercepto + inclinação × 1000"],
          ],
          dicas: ["Filtre: `rodo = df[df['modal'] == 'rodoviário']`.", "`res = stats.linregress(rodo['distancia_km'], rodo['dias_entrega'])`.", "`r2 = res.rvalue ** 2`."],
          solucao: r`
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")

rodo = df[df["modal"] == "rodoviário"]
res = stats.linregress(rodo["distancia_km"], rodo["dias_entrega"])
inclinacao, intercepto = res.slope, res.intercept
r2 = res.rvalue ** 2
previsao_1000 = intercepto + inclinacao * 1000
print(round(inclinacao, 5), round(intercepto, 2), round(r2, 3), round(previsao_1000, 1))
`,
          comentario: "A distância explica boa parte da variação, mas não toda: o fornecedor também pesa. A regressão múltipla, a seguir, considera várias variáveis ao mesmo tempo.",
        },
      ],
    },
    {
      id: "regressao-multipla",
      titulo: "Regressão múltipla com statsmodels",
      explicacao: [
        "A **regressão múltipla** usa várias explicativas: ŷ = b₀ + b₁x₁ + b₂x₂ + … Cada coeficiente passa a significar o efeito de uma variável **mantendo as outras constantes**, o que permite separar efeitos que se misturam (distância e modal, por exemplo).",
        "O **statsmodels** é a biblioteca de modelagem estatística do Python. Com a interface de fórmulas, o modelo se escreve como texto: `smf.ols('dias_entrega ~ distancia_km + peso_kg + C(modal)', data=df).fit()`.",
        "`C(coluna)` trata uma variável como **categórica**: o statsmodels cria variáveis indicadoras (dummies) e deixa uma categoria como referência. O coeficiente `C(modal)[T.rodoviário]` é a diferença do rodoviário em relação ao aéreo.",
        "Do modelo ajustado:\n- `params`: coeficientes;\n- `pvalues`: p-valores;\n- `conf_int()`: intervalos dos coeficientes;\n- `rsquared` e `rsquared_adj`;\n- `predict(novos_dados)`;\n- `summary()`: o relatório completo.",
        "O **R² ajustado** penaliza variáveis inúteis: o R² comum nunca diminui quando se acrescenta uma variável, mesmo que ela seja ruído.",
      ],
      exemplo: r`
import pandas as pd
import statsmodels.formula.api as smf

df = pd.read_csv("entregas.csv")
modelo = smf.ols("dias_entrega ~ distancia_km + peso_kg + C(modal)", data=df).fit()
print(modelo.params.round(4))
print()
print(modelo.pvalues.round(4))
print("R²:", round(modelo.rsquared, 3), " R² ajustado:", round(modelo.rsquared_adj, 3))

novo = pd.DataFrame({"distancia_km": [800], "peso_kg": [100], "modal": ["rodoviário"]})
print("previsão:", modelo.predict(novo).round(1).tolist())
print(modelo.summary().tables[1])
`,
      erro: {
        codigo: r`
import pandas as pd
import statsmodels.formula.api as smf
df = pd.read_csv("entregas.csv")
df["codigo_uf"] = df["uf"].astype("category").cat.codes   # BA=0, MG=1, PE=2...
modelo = smf.ols("dias_entrega ~ distancia_km + codigo_uf", data=df).fit()
print(modelo.params.round(4))
`,
        explicacao: "Transformar categorias em códigos numéricos (BA = 0, MG = 1, PE = 2…) faz o modelo supor que PE está \"duas vezes mais longe\" de BA que MG, uma ordem que não existe. O coeficiente de `codigo_uf` não tem significado. Use `C(uf)` na fórmula, que cria uma indicadora por estado.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 2,
          enunciado: "No modelo `dias_entrega ~ distancia_km + C(modal)`, o coeficiente de `C(modal)[T.rodoviário]` é 1,9. O que ele significa?",
          opcoes: ["O rodoviário leva 1,9 dia no total", "Para a mesma distância, o rodoviário leva em média 1,9 dia a mais que o aéreo (a categoria de referência)", "O rodoviário é 1,9 vez mais lento", "1,9% das entregas são rodoviárias"],
          resposta: 1,
          dicas: ["Variáveis categóricas são comparadas com uma categoria de referência.", "Na ordem alfabética, aéreo vem antes.", "\"Mantendo as outras variáveis constantes.\""],
          comentario: "O coeficiente de uma dummy é uma diferença em relação à referência, com as outras variáveis fixas. Para mudar a referência: `C(modal, Treatment('rodoviário'))`.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para ajustar uma regressão de mínimos quadrados com a fórmula.",
          codigo: r`
import pandas as pd
import statsmodels.formula.api as smf
df = pd.read_csv("entregas.csv")
modelo = smf.___("dias_entrega ~ distancia_km + peso_kg", data=df).___()
print(modelo.params.round(4))
`,
          respostas: [["ols"], ["fit"]],
          testes: [["assert set(modelo.params.index) == {'Intercept', 'distancia_km', 'peso_kg'}", "O modelo deve ter intercepto, distancia_km e peso_kg"]],
          dicas: ["OLS = *ordinary least squares* (mínimos quadrados ordinários).", "Primeiro se define o modelo, depois se ajusta.", "`ols` e `fit`."],
          comentario: "O intercepto entra automaticamente na fórmula. Para tirá-lo, escreva `- 1` no fim: `y ~ x - 1`.",
        },
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Ao acrescentar uma coluna de números aleatórios ao modelo, o R² subiu de 0,612 para 0,613 e o R² ajustado caiu de 0,608 para 0,606. O que isso indica?",
          opcoes: ["A coluna aleatória melhorou o modelo", "O R² sempre sobe com mais variáveis; o ajustado mostra que a variável nova não compensa", "O modelo está com erro", "Deve-se usar sempre o R² comum"],
          resposta: 1,
          dicas: ["Uma variável aleatória não tem como explicar o prazo.", "O R² comum nunca diminui ao acrescentar variáveis.", "O ajustado penaliza a complexidade."],
          comentario: "Por isso o R² comum não serve para escolher variáveis. No Machine Learning, essa ideia vira a avaliação em dados de teste.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Ajuste `dias_entrega ~ distancia_km + peso_kg + C(modal) + C(fornecedor)` e guarde em `modelo`. Crie `r2` (R² ajustado), `coef_delta` (o coeficiente da Delta Papéis, comparada com a referência Alfa Embalagens) e `significativos`: a lista dos termos com p-valor < 0,05, sem o `Intercept`, na ordem em que aparecem em `params`.",
          inicial: r`
import pandas as pd
import statsmodels.formula.api as smf
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["m = smf.ols('dias_entrega ~ distancia_km + peso_kg + C(modal) + C(fornecedor)', data=df).fit()\nassert abs(modelo.rsquared - m.rsquared) < 1e-9", "`modelo` com distância, peso, modal e fornecedor"],
            ["assert abs(r2 - m.rsquared_adj) < 1e-12", "`r2` deve ser o R² ajustado"],
            ["assert abs(coef_delta - m.params['C(fornecedor)[T.Delta Papéis]']) < 1e-12", "`coef_delta` = coeficiente de `C(fornecedor)[T.Delta Papéis]`"],
            ["esp = [k for k, v in m.pvalues.items() if v < 0.05 and k != 'Intercept']\nassert significativos == esp, significativos", "`significativos`: termos com p < 0,05, sem o intercepto"],
          ],
          dicas: ["Os nomes dos coeficientes seguem o padrão `C(fornecedor)[T.Nome]`; olhe `modelo.params.index`.", "`modelo.rsquared_adj`.", "`[k for k, p in modelo.pvalues.items() if p < 0.05 and k != 'Intercept']`."],
          solucao: r`
import pandas as pd
import statsmodels.formula.api as smf
df = pd.read_csv("entregas.csv")

modelo = smf.ols("dias_entrega ~ distancia_km + peso_kg + C(modal) + C(fornecedor)", data=df).fit()
r2 = modelo.rsquared_adj
coef_delta = modelo.params["C(fornecedor)[T.Delta Papéis]"]
significativos = [k for k, p in modelo.pvalues.items() if p < 0.05 and k != "Intercept"]
print(round(r2, 3), round(coef_delta, 2))
print(significativos)
`,
          comentario: "Controlando por distância, peso e modal, a Delta leva cerca de 2 dias a mais que a Alfa. É uma comparação mais justa do que a média bruta, que mistura rotas e cargas diferentes.",
        },
      ],
    },
    {
      id: "diagnostico",
      titulo: "Diagnóstico do modelo",
      explicacao: [
        "Um bom R² não garante um bom modelo. Olhe os **resíduos** (observado − previsto): eles devem parecer ruído, sem padrão, centrados em zero e com espalhamento parecido ao longo das previsões.",
        "- **Padrão curvo** nos resíduos: a relação não é linear (experimente transformar x, por exemplo com log).\n- **Funil** (espalhamento crescente): variância não constante; os erros padrão ficam pouco confiáveis.\n- **Pontos com resíduo enorme**: outliers que podem puxar a reta. Investigue antes de remover.",
        "**Multicolinearidade**: explicativas muito correlacionadas entre si (por exemplo, distância e prazo prometido) deixam os coeficientes instáveis e difíceis de interpretar, mesmo que as previsões continuem boas.",
        "**Extrapolação**: o modelo só vale na faixa de dados usada no ajuste. Prever para 10 mil km com dados até 3 mil km é um palpite.",
        "No statsmodels: `modelo.resid`, `modelo.fittedvalues` e, para influência, `modelo.get_influence().cooks_distance[0]`.",
      ],
      exemplo: r`
import numpy as np
import pandas as pd
import statsmodels.formula.api as smf
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
modelo = smf.ols("dias_entrega ~ distancia_km + peso_kg + C(modal) + C(fornecedor)", data=df).fit()
res = modelo.resid
print("média dos resíduos:", round(res.mean(), 4))
grandes = res.abs() > 3 * res.std()
print("resíduos acima de 3 desvios:", grandes.sum())
print(df.loc[grandes, ["pedido", "fornecedor", "distancia_km", "dias_entrega"]])
print("correlação distância × prazo prometido:", round(df["distancia_km"].corr(df["prazo_prometido"]), 2))

fig, ax = plt.subplots(figsize=(6, 3.5))
ax.scatter(modelo.fittedvalues, res, s=10, alpha=0.6)
ax.axhline(0, color="gray")
ax.set_xlabel("previsto")
ax.set_ylabel("resíduo")
`,
      erro: {
        codigo: r`
import pandas as pd
import statsmodels.formula.api as smf
df = pd.read_csv("entregas.csv")
m = smf.ols("dias_entrega ~ distancia_km + prazo_prometido", data=df).fit()
print(m.params.round(4))
print(m.pvalues.round(3))
`,
        explicacao: "O prazo prometido foi calculado a partir da distância, e as duas variáveis quase repetem a mesma informação (correlação perto de 1). O modelo não consegue separar o efeito de cada uma: os coeficientes ficam instáveis, às vezes com sinais estranhos, e os p-valores sobem. Fique com uma delas ou combine-as numa só.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import numpy as np
y = np.array([3, 5, 8])
previsto = np.array([3, 5, 7])
residuo = y - previsto
print(residuo.tolist(), round(np.mean(residuo ** 2), 3))
`,
          opcoes: ["[0, 0, 1] 0.333", "[0, 0, -1] 0.333", "[0, 0, 1] 1.0", "[3, 5, 1] 11.667"],
          resposta: 0,
          dicas: ["Resíduo = observado − previsto.", "Só o último ponto erra, por 1.", "A média dos quadrados: (0 + 0 + 1) / 3."],
          comentario: "A média dos resíduos ao quadrado é o MSE, a quantidade que os mínimos quadrados minimizam. Ela reaparece como métrica no Machine Learning.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "O modelo de prazo foi ajustado com distâncias de 40 a 2.900 km. Um gestor pede a previsão para uma rota de 12.000 km. O que fazer?",
          opcoes: ["Usar o modelo normalmente", "Avisar que é extrapolação: o modelo não viu nada parecido e a previsão pode ser muito ruim", "Multiplicar a previsão por 2", "Retirar a distância do modelo"],
          resposta: 1,
          dicas: ["Em que faixa de distâncias o modelo foi ajustado?", "Rotas muito longas podem mudar de natureza (outro modal, fronteiras).", "A reta não sabe nada fora dos dados."],
          comentario: "A linearidade pode valer dentro da faixa observada e falhar fora dela. Dizer \"não sei\" também é parte do trabalho.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para obter os resíduos e os valores previstos de um modelo do statsmodels e conferir que observado = previsto + resíduo.",
          codigo: r`
import numpy as np
import pandas as pd
import statsmodels.formula.api as smf
df = pd.read_csv("entregas.csv")
modelo = smf.ols("dias_entrega ~ distancia_km + C(modal)", data=df).fit()
residuos = modelo.___
previstos = modelo.___
print(np.allclose(df["dias_entrega"], previstos + residuos))
`,
          respostas: [["resid"], ["fittedvalues"]],
          testes: [["assert np.allclose(df['dias_entrega'], previstos + residuos) and len(residuos) == len(df)", "Resíduos e previstos devem somar o observado"]],
          dicas: ["O atributo dos resíduos tem um nome curto.", "Os previstos para os próprios dados são os *fitted values*.", "`resid` e `fittedvalues`."],
          comentario: "Para dados novos, use `modelo.predict(novos)`. `fittedvalues` são as previsões para os dados do ajuste.",
        },
        {
          tipo: "escrever", nivel: 3,
          enunciado: "Ajuste `dias_entrega ~ distancia_km + peso_kg + C(modal) + C(fornecedor)` em `modelo`. Marque como `influentes` (máscara booleana) as entregas com |resíduo| maior que 3 desvios padrão dos resíduos. Reajuste o mesmo modelo sem elas em `modelo_limpo` e guarde `r2_com` e `r2_sem` (R² de cada um).",
          inicial: r`
import pandas as pd
import statsmodels.formula.api as smf
df = pd.read_csv("entregas.csv")
formula = "dias_entrega ~ distancia_km + peso_kg + C(modal) + C(fornecedor)"
`,
          testes: [
            ["m = smf.ols(formula, data=df).fit()\nmk = m.resid.abs() > 3 * m.resid.std()\nassert (influentes.values == mk.values).all() and mk.sum() > 0", "`influentes`: |resíduo| > 3 desvios dos resíduos"],
            ["ml = smf.ols(formula, data=df[~mk]).fit()\nassert abs(r2_com - m.rsquared) < 1e-12 and abs(r2_sem - ml.rsquared) < 1e-12", "`r2_com` e `r2_sem` dos dois modelos"],
            ["assert int(modelo_limpo.nobs) == len(df) - int(mk.sum())", "`modelo_limpo` ajustado sem as entregas influentes"],
          ],
          dicas: ["`res = modelo.resid` e `influentes = res.abs() > 3 * res.std()`.", "`modelo_limpo = smf.ols(formula, data=df[~influentes]).fit()`.", "`r2_com = modelo.rsquared` e `r2_sem = modelo_limpo.rsquared`."],
          solucao: r`
import pandas as pd
import statsmodels.formula.api as smf
df = pd.read_csv("entregas.csv")
formula = "dias_entrega ~ distancia_km + peso_kg + C(modal) + C(fornecedor)"

modelo = smf.ols(formula, data=df).fit()
res = modelo.resid
influentes = res.abs() > 3 * res.std()
modelo_limpo = smf.ols(formula, data=df[~influentes]).fit()
r2_com, r2_sem = modelo.rsquared, modelo_limpo.rsquared
print(int(influentes.sum()), round(r2_com, 3), round(r2_sem, 3))
print(df.loc[influentes, ["pedido", "fornecedor", "dias_entrega"]])
`,
          comentario: "Poucos eventos extremos (greves, enchentes) derrubam bastante o R². A decisão certa depende do uso: para prever o dia a dia, removê-los ajuda; para planejar riscos, são eles que importam.",
        },
      ],
    },
    {
      id: "series-temporais",
      titulo: "Séries temporais",
      explicacao: [
        "Uma **série temporal** é uma sequência de medidas no tempo: vendas por dia, demanda por mês. A ordem importa e as observações vizinhas costumam ser parecidas (autocorrelação).",
        "No pandas, transforme a data em índice: `pd.read_csv(..., parse_dates=['data'], index_col='data')`. Daí vêm:\n- `resample('W')` ou `resample('ME')`: agrega por semana ou por mês;\n- `rolling(7).mean()`: média móvel de 7 dias;\n- `pct_change()`: variação percentual;\n- `shift(1)`: o valor do período anterior;\n- `index.dayofweek` e `index.month`.",
        "Componentes típicos: **tendência** (crescimento de longo prazo), **sazonalidade** (padrões que se repetem, como o fim de semana) e **ruído**. Uma média móvel de 7 dias remove a sazonalidade semanal e deixa a tendência à vista.",
        "Antes de qualquer modelo sofisticado, compare com **previsões de base**: a *ingênua* (amanhã = hoje) e a *sazonal* (próxima segunda = média das últimas segundas). Um modelo que não bate essas bases não serve.",
        "Ao avaliar previsões, nunca embaralhe as datas: treine no passado e teste no futuro.",
      ],
      exemplo: r`
import pandas as pd
import matplotlib.pyplot as plt

v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
print(v.head(3))
print("total por mês:")
print(v["vendas"].resample("ME").sum().head(4))
print()
dias = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]
media_dia = v.groupby(v.index.dayofweek)["vendas"].mean().round(1)
media_dia.index = dias
print(media_dia)
print("efeito médio da promoção:", round(v.loc[v.promocao == 1, "vendas"].mean() - v.loc[v.promocao == 0, "vendas"].mean(), 1))

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.plot(v.index, v["vendas"], alpha=0.35, label="diária")
ax.plot(v.index, v["vendas"].rolling(7).mean(), label="média móvel de 7 dias")
ax.legend()
`,
      erro: {
        codigo: r`
import pandas as pd
v = pd.read_csv("vendas_diarias.csv")
print(v["vendas"].resample("ME").sum())
`,
        explicacao: "`resample` precisa de um índice de datas, e aqui a data é uma coluna comum de texto: `TypeError: Only valid with DatetimeIndex...`. Leia com `parse_dates=['data'], index_col='data'` ou converta depois: `v['data'] = pd.to_datetime(v['data'])` e `v = v.set_index('data')`.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import pandas as pd
s = pd.Series([10, 20, 30, 40])
print(s.rolling(2).mean().tolist())
`,
          opcoes: ["[nan, 15.0, 25.0, 35.0]", "[15.0, 25.0, 35.0]", "[10.0, 15.0, 25.0, 35.0]", "[15.0, 25.0, 35.0, nan]"],
          resposta: 0,
          dicas: ["A janela de 2 precisa de dois valores.", "No primeiro ponto ainda não há dois valores.", "Cada média usa o ponto atual e o anterior."],
          comentario: "As primeiras janelas incompletas ficam NaN. `rolling(2, min_periods=1)` aceita janelas incompletas.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "As vendas diárias caem todo fim de semana. Por que uma média móvel de **7 dias** é útil para ver a tendência?",
          opcoes: ["Porque elimina os outliers", "Porque cada janela tem exatamente uma semana, com todos os dias, e o padrão semanal se cancela", "Porque prevê o futuro", "Porque 7 é um número primo"],
          resposta: 1,
          dicas: ["Quantos sábados há numa janela de 7 dias seguidos?", "Toda janela tem a mesma composição de dias da semana.", "A sazonalidade semanal some da média."],
          comentario: "A janela da média móvel deve ter o tamanho do ciclo sazonal: 7 para dados diários com padrão semanal, 12 para dados mensais com padrão anual.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para somar as vendas por mês e calcular a variação percentual de um mês para o outro.",
          codigo: r`
import pandas as pd
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
mensal = v["vendas"].resample("___").sum()
variacao = mensal.___() * 100
print(mensal.head(3))
print(variacao.round(1).head(3))
`,
          respostas: [["ME", "M"], ["pct_change"]],
          testes: [
            ["assert len(mensal) == 12 and mensal.sum() == v['vendas'].sum()", "`mensal` deve ter 12 meses e somar o total"],
            ["assert np.allclose(variacao.dropna(), (mensal / mensal.shift(1) - 1).dropna() * 100)", "`variacao` = variação percentual mensal"],
          ],
          dicas: ["O código de fim de mês no pandas 2 é `ME` (*month end*).", "A variação percentual tem um método pronto.", "`ME` e `pct_change`."],
          comentario: "`pct_change` compara cada valor com o anterior. Com `periods=12` em dados mensais, compara com o mesmo mês do ano anterior.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Com a série de vendas diárias, crie `por_dia_semana` (Series com a média de vendas para cada dia da semana, índice 0 = segunda a 6 = domingo), `efeito_promo` (média nos dias com promoção menos a média nos dias sem, com 1 casa) e `crescimento` (variação % da média de vendas de dezembro em relação a janeiro, com 1 casa).",
          inicial: r`
import pandas as pd
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
`,
          testes: [
            ["esp = v.groupby(v.index.dayofweek)['vendas'].mean()\nassert list(por_dia_semana.index) == list(range(7)) and np.allclose(por_dia_semana, esp)", "`por_dia_semana` com índice 0 a 6"],
            ["e = round(v.loc[v.promocao == 1, 'vendas'].mean() - v.loc[v.promocao == 0, 'vendas'].mean(), 1)\nassert efeito_promo == e, efeito_promo", "`efeito_promo` com 1 casa"],
            ["mm = v['vendas'].groupby(v.index.month).mean()\nassert crescimento == round((mm[12] / mm[1] - 1) * 100, 1), crescimento", "`crescimento`: média de dezembro / média de janeiro − 1, em %"],
          ],
          dicas: ["`v.groupby(v.index.dayofweek)['vendas'].mean()`.", "Filtre com `v.loc[v['promocao'] == 1, 'vendas']`.", "Médias por mês: `v['vendas'].groupby(v.index.month).mean()`; use os meses 12 e 1."],
          solucao: r`
import pandas as pd
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")

por_dia_semana = v.groupby(v.index.dayofweek)["vendas"].mean()
efeito_promo = round(v.loc[v["promocao"] == 1, "vendas"].mean() - v.loc[v["promocao"] == 0, "vendas"].mean(), 1)
media_mes = v["vendas"].groupby(v.index.month).mean()
crescimento = round((media_mes[12] / media_mes[1] - 1) * 100, 1)
print(por_dia_semana.round(1))
print(efeito_promo, crescimento)
`,
          comentario: "Essa diferença simples superestima o efeito da promoção se elas caírem mais em dias fortes. Uma regressão com dia da semana e promoção separa os dois efeitos.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "modelo-prazo",
      titulo: "Modelo de prazo de entrega",
      enunciado: [
        "Ajuste `dias_entrega ~ distancia_km + peso_kg + C(modal) + C(fornecedor)` em `modelo`.",
        "Crie `r2` (R² ajustado), `piores` (lista com os 2 fornecedores com os maiores coeficientes positivos em relação à Alfa Embalagens, do maior para o menor, só com o nome) e `ic_delta` (tupla com o IC 95% do coeficiente da Delta Papéis).",
        "Crie `previsao`: o prazo previsto para um pedido da Delta Papéis, rodoviário, de 800 km e 100 kg. E `previsao_alfa`: o mesmo pedido com a Alfa Embalagens.",
      ],
      inicial: r`
import pandas as pd
import statsmodels.formula.api as smf
df = pd.read_csv("entregas.csv")
`,
      testes: [
        ["m = smf.ols('dias_entrega ~ distancia_km + peso_kg + C(modal) + C(fornecedor)', data=df).fit()\nassert abs(r2 - m.rsquared_adj) < 1e-12", "`r2` = R² ajustado do modelo pedido"],
        ["c = m.params[[k for k in m.params.index if k.startswith('C(fornecedor)')]]\nc.index = [k.split('T.')[1][:-1] for k in c.index]\nassert piores == c.sort_values(ascending=False).index[:2].tolist(), piores", "`piores`: os 2 maiores coeficientes de fornecedor, só os nomes"],
        ["ci = m.conf_int().loc['C(fornecedor)[T.Delta Papéis]']\nassert len(ic_delta) == 2 and np.allclose(ic_delta, ci.values)", "`ic_delta` = `conf_int()` da Delta"],
        ["novo = pd.DataFrame({'distancia_km': [800, 800], 'peso_kg': [100, 100], 'modal': ['rodoviário'] * 2, 'fornecedor': ['Delta Papéis', 'Alfa Embalagens']})\npr = m.predict(novo).to_numpy()\nassert abs(float(previsao) - pr[0]) < 1e-9 and abs(float(previsao_alfa) - pr[1]) < 1e-9", "`previsao` e `previsao_alfa` com `modelo.predict`"],
      ],
      dicas: ["Os coeficientes de fornecedor começam com `C(fornecedor)[T.`; filtre-os em `modelo.params` e limpe os nomes.", "`modelo.conf_int()` é um DataFrame com uma linha por coeficiente.", "Para prever, monte um DataFrame com as mesmas colunas da fórmula: `pd.DataFrame({'distancia_km': [800], 'peso_kg': [100], 'modal': ['rodoviário'], 'fornecedor': ['Delta Papéis']})`."],
      solucao: r`
import pandas as pd
import statsmodels.formula.api as smf
df = pd.read_csv("entregas.csv")

modelo = smf.ols("dias_entrega ~ distancia_km + peso_kg + C(modal) + C(fornecedor)", data=df).fit()
r2 = modelo.rsquared_adj

prefixo = "C(fornecedor)[T."
coefs = {k[len(prefixo):-1]: v for k, v in modelo.params.items() if k.startswith(prefixo)}
piores = pd.Series(coefs).sort_values(ascending=False).index[:2].tolist()
ic_delta = tuple(modelo.conf_int().loc["C(fornecedor)[T.Delta Papéis]"])

def pedido(fornecedor):
    return pd.DataFrame({"distancia_km": [800], "peso_kg": [100], "modal": ["rodoviário"], "fornecedor": [fornecedor]})

previsao = modelo.predict(pedido("Delta Papéis")).iloc[0]
previsao_alfa = modelo.predict(pedido("Alfa Embalagens")).iloc[0]
print(round(r2, 3), piores, [round(x, 2) for x in ic_delta])
print(round(previsao, 1), round(previsao_alfa, 1))
`,
      comentario: "A diferença entre as duas previsões é exatamente o coeficiente da Delta: num modelo linear sem interações, mudar só o fornecedor desloca a previsão sempre pelo mesmo valor.",
    },
    {
      id: "previsao-demanda",
      titulo: "Previsões de base para a demanda",
      enunciado: [
        "Separe a série: `treino` com os dias até 2024-12-01 e `teste` com os dias a partir de 2024-12-02 (30 dias).",
        "Crie duas previsões para o período de teste, cada uma como Series com o mesmo índice de `teste`:",
        "- `prev_ingenua`: todos os dias iguais ao último valor do treino;\n- `prev_sazonal`: para cada dia, a média das vendas dos 4 últimos dias **do mesmo dia da semana** no treino.",
        "Calcule o erro absoluto médio de cada uma, `mae_ingenua` e `mae_sazonal`, e guarde em `melhor` o nome da melhor (`\"ingênua\"` ou `\"sazonal\"`).",
      ],
      inicial: r`
import numpy as np
import pandas as pd
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")
`,
      testes: [
        ["assert len(treino) == 336 and len(teste) == 30 and str(teste.index[0].date()) == '2024-12-02'", "`treino` até 2024-12-01 e `teste` com os 30 dias seguintes"],
        ["tr = v.loc[:'2024-12-01', 'vendas']\nte = v.loc['2024-12-02':, 'vendas']\nassert (prev_ingenua.index == te.index).all() and (prev_ingenua == tr.iloc[-1]).all()", "`prev_ingenua`: último valor do treino em todos os dias"],
        [r`
esp = pd.Series([tr[tr.index.dayofweek == d.dayofweek].iloc[-4:].mean() for d in te.index], index=te.index)
assert (prev_sazonal.index == te.index).all() and np.allclose(prev_sazonal, esp)
`, "`prev_sazonal`: média dos 4 últimos dias do mesmo dia da semana"],
        [r`
mi, ms = (te - tr.iloc[-1]).abs().mean(), (te - esp).abs().mean()
assert abs(mae_ingenua - mi) < 1e-9 and abs(mae_sazonal - ms) < 1e-9
assert melhor == ("sazonal" if ms < mi else "ingênua"), melhor
`, "Erros médios e a melhor previsão"],
      ],
      dicas: ["`treino = v.loc[:'2024-12-01']` e `teste = v.loc['2024-12-02':]`: o fatiamento por data inclui as pontas.", "Para a sazonal, percorra `teste.index`: filtre o treino com `treino.index.dayofweek == dia.dayofweek` e pegue `.iloc[-4:].mean()`.", "MAE: `(teste['vendas'] - previsao).abs().mean()`."],
      solucao: r`
import numpy as np
import pandas as pd
v = pd.read_csv("vendas_diarias.csv", parse_dates=["data"], index_col="data")

treino = v.loc[:"2024-12-01"]
teste = v.loc["2024-12-02":]
hist = treino["vendas"]

prev_ingenua = pd.Series(hist.iloc[-1], index=teste.index)
prev_sazonal = pd.Series(
    [hist[hist.index.dayofweek == dia.dayofweek].iloc[-4:].mean() for dia in teste.index],
    index=teste.index,
)
mae_ingenua = (teste["vendas"] - prev_ingenua).abs().mean()
mae_sazonal = (teste["vendas"] - prev_sazonal).abs().mean()
melhor = "sazonal" if mae_sazonal < mae_ingenua else "ingênua"
print(round(mae_ingenua, 1), round(mae_sazonal, 1), melhor)
`,
      comentario: "Essa é a régua para qualquer modelo de previsão que você treinar depois: se ele não bater a sazonal ingênua, ainda não está pronto. Na trilha de Machine Learning, você vai usar a mesma lógica com o *baseline*.",
    },
  ],
}));
