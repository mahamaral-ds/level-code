Ensaio.modulo((r) => ({
  id: "ml1",
  trilha: "ml",
  ordem: 1,
  titulo: "Fundamentos de Machine Learning",
  resumo: "O que é aprendizado de máquina, a interface fit/predict do scikit-learn, separação entre treino e teste, métricas de regressão contra um baseline e pré-processamento sem vazamento de dados.",
  arquivos: Ensaio.arquivosDS("entregas.csv", "clientes.csv"),
  licoes: [
    {
      id: "o-que-e-ml",
      titulo: "O que é Machine Learning",
      explicacao: [
        "**Machine Learning** (aprendizado de máquina) é ajustar um modelo a partir de exemplos, em vez de escrever as regras à mão. Você mostra milhares de entregas com o prazo real e o algoritmo encontra a relação entre as características e o prazo.",
        "- **Aprendizado supervisionado**: cada exemplo tem a resposta certa (o **alvo**, *y*). Se o alvo é um número, é **regressão** (prazo em dias, preço); se é uma categoria, é **classificação** (vai cancelar? vai atrasar?).\n- **Aprendizado não supervisionado**: não há alvo; o objetivo é achar estrutura, como grupos de clientes parecidos ou anomalias.",
        "As colunas usadas para prever são as **features** (atributos), reunidas na matriz **X** (uma linha por exemplo, uma coluna por atributo). O alvo é o vetor **y**.",
        "O **scikit-learn** (`sklearn`) tem a mesma interface para todos os modelos:\n- `modelo = Algoritmo(parâmetros)` cria o modelo;\n- `modelo.fit(X, y)` aprende com os dados;\n- `modelo.predict(X_novo)` prevê;\n- `modelo.score(X, y)` avalia.\n\nTrocar de algoritmo é trocar uma linha.",
        "A primeira importação do scikit-learn demora alguns segundos no navegador. Depois fica rápida.",
      ],
      exemplo: r`
import pandas as pd
from sklearn.linear_model import LinearRegression

df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg"]]     # features: DataFrame (2D)
y = df["dias_entrega"]                  # alvo: Series (1D)
print(X.shape, y.shape)

modelo = LinearRegression()
modelo.fit(X, y)
print("coeficientes:", modelo.coef_.round(5), " intercepto:", round(modelo.intercept_, 2))

novos = pd.DataFrame({"distancia_km": [300, 1500], "peso_kg": [50, 800]})
print("previsões:", modelo.predict(novos).round(1))
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.linear_model import LinearRegression
df = pd.read_csv("entregas.csv")
X = df["distancia_km"]
y = df["dias_entrega"]
LinearRegression().fit(X, y)
`,
        explicacao: "O scikit-learn espera X **bidimensional** (linhas × colunas), mesmo com uma única feature: `Expected 2D array, got 1D array instead`. Use colchetes duplos, `df[['distancia_km']]`, que devolvem um DataFrame com uma coluna. O alvo `y` continua 1D.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Uma empresa quer prever **se** cada cliente vai cancelar o contrato no próximo mês, a partir do histórico de clientes que cancelaram ou não. Que tipo de problema é esse?",
          opcoes: ["Regressão supervisionada", "Classificação supervisionada", "Agrupamento não supervisionado", "Não é um problema de Machine Learning"],
          resposta: 1,
          dicas: ["O histórico traz a resposta certa de cada cliente?", "A resposta é um número ou uma categoria?", "Sim/não é uma categoria."],
          comentario: "Há rótulo (cancelou ou não) e ele é categórico: classificação supervisionada. Prever **quanto** o cliente vai gastar seria regressão.",
        },
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
from sklearn.linear_model import LinearRegression
m = LinearRegression().fit([[1], [2], [3]], [2, 4, 6])
print(round(float(m.predict([[4]])[0]), 1))
`,
          opcoes: ["8.0", "6.0", "4.0", "Erro"],
          resposta: 0,
          dicas: ["O alvo é sempre o dobro da feature.", "A reta aprendida é y = 2x.", "Para x = 4…"],
          comentario: "`predict` sempre recebe uma matriz 2D (aqui, `[[4]]`) e devolve um array, mesmo para um exemplo só.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete o ciclo básico do scikit-learn: treinar e prever.",
          codigo: r`
import pandas as pd
from sklearn.linear_model import LinearRegression
df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg"]]
y = df["dias_entrega"]
modelo = LinearRegression()
modelo.___(X, y)
previsoes = modelo.___(X)
print(previsoes[:5].round(1))
`,
          respostas: [["fit"], ["predict"]],
          testes: [["assert hasattr(modelo, 'coef_') and len(previsoes) == len(df)", "O modelo deve ser treinado e prever uma linha por entrega"]],
          dicas: ["Um método aprende, o outro aplica.", "Depois do treino, o modelo ganha atributos que terminam com `_`, como `coef_`.", "`fit` e `predict`."],
          comentario: "Atributos com `_` no fim (`coef_`, `intercept_`, `feature_importances_`) só existem depois do `fit`. É a convenção do scikit-learn para \"aprendido dos dados\".",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Treine uma `LinearRegression` em `modelo` para prever `dias_entrega` a partir de `distancia_km`, `peso_kg` e `prazo_prometido`. Crie `previsoes` (para todas as entregas) e `previsao_novo`: a previsão (um número) para um pedido de 1200 km, 50 kg e prazo prometido de 5 dias.",
          inicial: r`
import pandas as pd
from sklearn.linear_model import LinearRegression
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["assert list(modelo.feature_names_in_) == ['distancia_km', 'peso_kg', 'prazo_prometido'], list(modelo.feature_names_in_)", "O modelo deve usar distancia_km, peso_kg e prazo_prometido, nessa ordem"],
            ["cols = ['distancia_km', 'peso_kg', 'prazo_prometido']\nm = LinearRegression().fit(df[cols], df['dias_entrega'])\nassert np.allclose(previsoes, m.predict(df[cols]))", "`previsoes` para todas as entregas"],
            ["nv = pd.DataFrame({'distancia_km': [1200], 'peso_kg': [50], 'prazo_prometido': [5]})\nassert abs(float(previsao_novo) - m.predict(nv)[0]) < 1e-9", "`previsao_novo` para 1200 km, 50 kg e prazo de 5 dias"],
          ],
          dicas: ["`X = df[['distancia_km', 'peso_kg', 'prazo_prometido']]`.", "Para o pedido novo, crie um DataFrame com as mesmas colunas: assim o scikit-learn confere os nomes.", "`modelo.predict(novo)[0]` pega o primeiro (e único) valor."],
          solucao: r`
import pandas as pd
from sklearn.linear_model import LinearRegression
df = pd.read_csv("entregas.csv")

X = df[["distancia_km", "peso_kg", "prazo_prometido"]]
y = df["dias_entrega"]
modelo = LinearRegression().fit(X, y)       # fit devolve o próprio modelo
previsoes = modelo.predict(X)

novo = pd.DataFrame({"distancia_km": [1200], "peso_kg": [50], "prazo_prometido": [5]})
previsao_novo = modelo.predict(novo)[0]
print(round(previsao_novo, 2))
`,
          comentario: "Avaliar o modelo nas mesmas entregas usadas para treinar engana: ele já viu as respostas. A próxima lição separa dados de treino e de teste.",
        },
      ],
    },
    {
      id: "treino-teste",
      titulo: "Treino, teste e overfitting",
      explicacao: [
        "O objetivo de um modelo é **generalizar**: acertar em dados que ele nunca viu. Por isso os dados são divididos em **treino** (para ajustar) e **teste** (para avaliar, como uma prova com questões inéditas).",
        "`X_treino, X_teste, y_treino, y_teste = train_test_split(X, y, test_size=0.25, random_state=42)` separa 25% para teste de forma aleatória e reproduzível.",
        "Em classificação com classes desbalanceadas, use `stratify=y` para manter a mesma proporção de cada classe nos dois conjuntos.",
        "**Overfitting** (sobreajuste): o modelo decora os detalhes e o ruído do treino. Ele vai muito bem no treino e mal no teste. **Underfitting**: o modelo é simples demais e vai mal nos dois. A distância entre a nota de treino e a de teste é o termômetro.",
        "O conjunto de teste só deve ser usado **no fim**. Se você ajusta escolhas olhando para ele repetidas vezes, ele deixa de ser inédito. Para escolher modelos e parâmetros, use validação cruzada (módulo 3).",
      ],
      exemplo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor

df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg", "prazo_prometido"]]
y = df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)
print("treino:", X_tr.shape, " teste:", X_te.shape)

for nome, m in [("regressão linear", LinearRegression()), ("árvore sem limite", DecisionTreeRegressor(random_state=0))]:
    m.fit(X_tr, y_tr)
    print(f"{nome:18} R² treino = {m.score(X_tr, y_tr):.3f}   R² teste = {m.score(X_te, y_te):.3f}")
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
df = pd.read_csv("entregas.csv")
X_tr, X_te, y_tr, y_te = train_test_split(df[["distancia_km"]], df["dias_entrega"], test_size=0.25)
print(X_te.index[:5].tolist())
`,
        explicacao: "Sem `random_state`, cada execução sorteia uma divisão diferente, e as métricas mudam sem que nada no modelo tenha mudado. Rode duas vezes e compare os índices. Fixe a semente (`random_state=42`) para que comparações entre modelos sejam justas e reproduzíveis.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
from sklearn.model_selection import train_test_split
a, b = train_test_split(list(range(10)), test_size=0.3, random_state=0)
print(len(a), len(b))
`,
          opcoes: ["7 3", "3 7", "10 3", "7 7"],
          resposta: 0,
          dicas: ["30% de 10 itens vão para o teste.", "A primeira saída é a parte de treino.", "Treino primeiro, teste depois."],
          comentario: "Com X e y, a ordem é `X_treino, X_teste, y_treino, y_teste`: cada entrada gera um par (treino, teste).",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Um modelo acerta 99% no treino e 61% no teste. Qual é o diagnóstico mais provável?",
          opcoes: ["Underfitting: o modelo é simples demais", "Overfitting: o modelo decorou o treino e não generaliza", "O modelo está ótimo", "O conjunto de teste está errado"],
          resposta: 1,
          dicas: ["Compare as duas notas.", "Ir muito bem nos dados vistos e mal nos novos…", "…é sinal de memorização."],
          comentario: "Para reduzir o overfitting: um modelo mais simples, regularização, mais dados ou atributos menos ruidosos.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Os clientes que cancelam são cerca de 30%. Complete a divisão para manter essa proporção no treino e no teste.",
          codigo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
df = pd.read_csv("clientes.csv")
X = df[["meses_contrato", "chamados_suporte"]]
y = df["cancelou"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=___)
print(round(y_tr.mean(), 3), round(y_te.mean(), 3))
`,
          respostas: [["y"]],
          testes: [["assert abs(y_tr.mean() - y_te.mean()) < 0.01 and len(y_te) == 150", "As proporções de cancelamento no treino e no teste devem ser quase iguais"]],
          dicas: ["O parâmetro recebe os rótulos cuja proporção deve ser mantida.", "É o alvo.", "`y`."],
          comentario: "Sem estratificação, um teste pequeno pode sair com muito mais (ou muito menos) cancelamentos do que a base, e a métrica fica distorcida.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Separe as entregas em treino e teste (`test_size=0.25`, `random_state=42`), usando `distancia_km`, `peso_kg` e `prazo_prometido` para prever `dias_entrega`. Treine uma `LinearRegression` em `modelo` e crie `r2_treino` e `r2_teste` com `modelo.score`.",
          inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg", "prazo_prometido"]]
y = df["dias_entrega"]
`,
          testes: [
            ["a, b, c, d = train_test_split(X, y, test_size=0.25, random_state=42)\nm = LinearRegression().fit(a, c)\nassert abs(r2_teste - m.score(b, d)) < 1e-9, r2_teste", "`r2_teste` com a divisão pedida (test_size=0.25, random_state=42)"],
            ["assert abs(r2_treino - m.score(a, c)) < 1e-9, r2_treino", "`r2_treino` no conjunto de treino"],
            ["assert modelo.n_features_in_ == 3", "`modelo` treinado com as 3 features"],
          ],
          dicas: ["`X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)`.", "Treine só com o treino: `modelo = LinearRegression().fit(X_tr, y_tr)`.", "`modelo.score(X_te, y_te)` devolve o R² no teste."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg", "prazo_prometido"]]
y = df["dias_entrega"]

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)
modelo = LinearRegression().fit(X_tr, y_tr)
r2_treino = modelo.score(X_tr, y_tr)
r2_teste = modelo.score(X_te, y_te)
print(round(r2_treino, 3), round(r2_teste, 3))
`,
          comentario: "Com um modelo linear e poucas features, treino e teste ficam próximos: pouco overfitting. Mas R² não diz se o erro é aceitável em dias, e é isso que a próxima lição mede.",
        },
      ],
    },
    {
      id: "metricas-regressao",
      titulo: "Métricas de regressão e baseline",
      explicacao: [
        "Métricas de regressão comparam previsões com valores reais:\n- **MAE** (erro absoluto médio): o erro típico, na unidade do alvo (\"erramos em média 1,3 dia\"). Fácil de explicar.\n- **RMSE** (raiz do erro quadrático médio): também na unidade do alvo, mas penaliza mais os erros grandes.\n- **R²**: fração da variação explicada. 0 equivale a prever sempre a média; pode ficar negativo se o modelo for pior que isso.",
        "No scikit-learn: `mean_absolute_error(y_real, y_prev)`, `mean_squared_error` (tire a raiz para o RMSE) e `r2_score`. A ordem é sempre (real, previsto).",
        "Uma métrica sozinha não diz se o modelo é bom. Compare com um **baseline**: o modelo mais simples possível. `DummyRegressor(strategy='mean')` prevê sempre a média do treino; `strategy='median'` prevê a mediana.",
        "Se o seu modelo não bate o baseline com folga, ele não está aprendendo nada útil, por mais sofisticado que seja.",
      ],
      exemplo: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg", "prazo_prometido"]]
y = df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)

for nome, m in [("baseline (média)", DummyRegressor(strategy="mean")), ("regressão linear", LinearRegression())]:
    p = m.fit(X_tr, y_tr).predict(X_te)
    mae = mean_absolute_error(y_te, p)
    rmse = np.sqrt(mean_squared_error(y_te, p))
    print(f"{nome:18} MAE = {mae:.2f}  RMSE = {rmse:.2f}  R² = {r2_score(y_te, p):.3f}")
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
df = pd.read_csv("entregas.csv")
X, y = df[["distancia_km", "prazo_prometido"]], df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)
m = LinearRegression().fit(X_tr, y_tr)
print("MAE:", round(mean_absolute_error(y_tr, m.predict(X_tr)), 3))
`,
        explicacao: "A métrica foi calculada no **treino**. Ela mede o quanto o modelo se ajustou aos dados que já viu, não o quanto vai acertar em entregas novas. Reporte sempre a métrica do **teste**: `mean_absolute_error(y_te, m.predict(X_te))`. Com modelos flexíveis, a diferença entre as duas é enorme.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
from sklearn.metrics import mean_absolute_error, mean_squared_error
real = [3, 5, 8]
prev = [2, 5, 10]
print(mean_absolute_error(real, prev), round(mean_squared_error(real, prev), 3))
`,
          opcoes: ["1.0 1.667", "1.0 1.0", "3.0 5.0", "1.667 1.0"],
          resposta: 0,
          dicas: ["Erros: 1, 0 e 2.", "MAE = (1 + 0 + 2) / 3.", "MSE = (1 + 0 + 4) / 3."],
          comentario: "O erro de 2 pesa o dobro no MAE e o quádruplo no MSE. Por isso o RMSE é mais sensível a erros grandes.",
        },
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Em previsão de prazo, errar por 10 dias é muito pior do que errar dez vezes por 1 dia. Qual métrica reflete melhor essa preocupação?",
          opcoes: ["MAE", "RMSE", "Acurácia", "Número de previsões"],
          resposta: 1,
          dicas: ["Uma das métricas eleva os erros ao quadrado.", "Erro de 10 vira 100; dez erros de 1 somam 10.", "Erros grandes pesam mais no RMSE."],
          comentario: "Escolher a métrica é uma decisão de negócio: ela deve refletir o custo real de cada tipo de erro.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete o baseline que prevê sempre a **mediana** do treino.",
          codigo: r`
import pandas as pd
from sklearn.dummy import DummyRegressor
df = pd.read_csv("entregas.csv")
base = DummyRegressor(strategy="___")
base.fit(df[["distancia_km"]], df["dias_entrega"])
print(base.predict(df[["distancia_km"]][:3]))
`,
          respostas: [["median"]],
          testes: [["assert (base.predict(df[['distancia_km']]) == df['dias_entrega'].median()).all()", "O baseline deve prever sempre a mediana"]],
          dicas: ["As estratégias têm nomes em inglês.", "Média é `mean`.", "Mediana é `median`."],
          comentario: "Para MAE, a mediana é o melhor valor constante; para RMSE, a média. Escolha o baseline coerente com a métrica.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Com a divisão já feita, crie `mae_modelo` (MAE de uma `LinearRegression` no teste), `mae_base` (MAE de um `DummyRegressor(strategy='mean')` no teste) e `ganho`: a redução percentual do erro do modelo em relação ao baseline, com 1 casa.",
          inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error
df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg", "prazo_prometido"]]
y = df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)
`,
          testes: [
            ["mm = mean_absolute_error(y_te, LinearRegression().fit(X_tr, y_tr).predict(X_te))\nassert abs(mae_modelo - mm) < 1e-9, mae_modelo", "`mae_modelo` no conjunto de teste"],
            ["mb = mean_absolute_error(y_te, DummyRegressor().fit(X_tr, y_tr).predict(X_te))\nassert abs(mae_base - mb) < 1e-9, mae_base", "`mae_base` do baseline pela média"],
            ["assert ganho == round((1 - mm / mb) * 100, 1), ganho", "`ganho` = (1 − mae_modelo / mae_base) × 100, com 1 casa"],
          ],
          dicas: ["Treine cada um com `fit(X_tr, y_tr)` e preveja `X_te`.", "`mean_absolute_error(y_te, previsoes)`.", "`ganho = round((1 - mae_modelo / mae_base) * 100, 1)`."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error
df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg", "prazo_prometido"]]
y = df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)

modelo = LinearRegression().fit(X_tr, y_tr)
base = DummyRegressor(strategy="mean").fit(X_tr, y_tr)
mae_modelo = mean_absolute_error(y_te, modelo.predict(X_te))
mae_base = mean_absolute_error(y_te, base.predict(X_te))
ganho = round((1 - mae_modelo / mae_base) * 100, 1)
print(round(mae_modelo, 2), round(mae_base, 2), ganho)
`,
          comentario: "\"O modelo erra 30% menos que prever a média\" é uma frase que qualquer gestor entende. Mostre sempre o modelo ao lado de um baseline.",
        },
      ],
    },
    {
      id: "pre-processamento",
      titulo: "Pré-processamento e vazamento de dados",
      explicacao: [
        "Modelos precisam de números, sem valores ausentes. O pré-processamento transforma os dados brutos nisso:\n- **Valores ausentes**: `SimpleImputer(strategy='median')` preenche com a mediana (ou `'mean'`, `'most_frequent'`, `'constant'`).\n- **Categorias**: `OneHotEncoder` cria uma coluna 0/1 por categoria (*one-hot*). Com `handle_unknown='ignore'`, categorias novas no teste não quebram o modelo.\n- **Escala**: `StandardScaler` deixa cada coluna com média 0 e desvio 1. É essencial para modelos baseados em distância (KNN, K-means) e regularização; árvores não precisam.",
        "Todos os transformadores têm a mesma interface: `fit` aprende os parâmetros (a mediana, as categorias, a média e o desvio), `transform` aplica, e `fit_transform` faz os dois.",
        "**Vazamento de dados** (*data leakage*): usar no treino informação que não estaria disponível na hora de prever. O caso mais comum é ajustar o pré-processamento com **todos** os dados antes de separar o teste: a mediana ou a média passam a conter informação do teste.",
        "A regra: `fit` só no treino; `transform` no treino e no teste. No módulo 3, o `Pipeline` faz isso automaticamente.",
      ],
      exemplo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

df = pd.read_csv("clientes.csv")
print(df.isna().sum()[lambda s: s > 0])
X = df.drop(columns=["cliente", "cancelou"])
y = df["cancelou"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

imp = SimpleImputer(strategy="median").fit(X_tr[["uso_mensal_h", "nps"]])
print("medianas aprendidas no treino:", imp.statistics_)

enc = OneHotEncoder(handle_unknown="ignore", sparse_output=False).fit(X_tr[["plano"]])
print(enc.get_feature_names_out(), enc.transform(X_te[["plano"]])[:3])

esc = StandardScaler().fit(X_tr[["meses_contrato", "valor_mensal"]])
z = esc.transform(X_tr[["meses_contrato", "valor_mensal"]])
print("médias:", z.mean(axis=0).round(6), " desvios:", z.std(axis=0).round(3))
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
X = df[["meses_contrato", "uso_mensal_h", "nps"]]
LogisticRegression().fit(X, df["cancelou"])
`,
        explicacao: "A maioria dos modelos do scikit-learn não aceita valores ausentes: `Input X contains NaN`. Preencha antes com um `SimpleImputer` ajustado no treino, ou use um modelo que lida com NaN, como o `HistGradientBoostingClassifier`. Apagar as linhas com ausentes (`dropna`) também funciona, mas joga dados fora e falha quando um cliente novo chega com um campo vazio.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import numpy as np
from sklearn.preprocessing import StandardScaler
z = StandardScaler().fit_transform([[1], [2], [3]])
print(np.round(z.ravel(), 2).tolist())
`,
          opcoes: ["[-1.22, 0.0, 1.22]", "[-1.0, 0.0, 1.0]", "[0.0, 0.5, 1.0]", "[1.0, 2.0, 3.0]"],
          resposta: 0,
          dicas: ["A média é 2, que vira 0.", "O StandardScaler usa o desvio populacional: √(2/3) ≈ 0,816.", "1 / 0,816 ≈ 1,22."],
          comentario: "Note o desvio populacional (n), como no `np.std`. Se você esperava ±1, estava pensando no desvio amostral √1 = 1.",
        },
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Uma pessoa aplica `StandardScaler().fit_transform(X)` na base inteira e só depois faz o `train_test_split`. Qual é o problema?",
          opcoes: ["Nenhum, o resultado é o mesmo", "Vazamento de dados: a média e o desvio usados na escala incluem informação do conjunto de teste", "O scaler não funciona com dados de teste", "O modelo fica mais lento"],
          resposta: 1,
          dicas: ["De onde vieram a média e o desvio usados na transformação?", "Na vida real, os dados futuros não existem no momento do treino.", "O teste deixa de ser totalmente inédito."],
          comentario: "Com o scaler o efeito costuma ser pequeno, mas com imputação, seleção de variáveis ou codificação pela média do alvo, o vazamento pode inflar muito as métricas.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para codificar `plano` e `regiao` em one-hot sem quebrar quando aparecer uma categoria nova, e para obter os nomes das colunas criadas.",
          codigo: r`
import pandas as pd
from sklearn.preprocessing import OneHotEncoder
df = pd.read_csv("clientes.csv")
enc = OneHotEncoder(handle_unknown="___", sparse_output=False)
matriz = enc.fit_transform(df[["plano", "regiao"]])
nomes = enc.___()
print(matriz.shape, nomes)
`,
          respostas: [["ignore"], ["get_feature_names_out"]],
          testes: [
            ["assert matriz.shape == (600, 8)", "3 planos + 5 regiões = 8 colunas"],
            ["assert 'plano_empresa' in list(nomes) and enc.transform(pd.DataFrame({'plano': ['novo'], 'regiao': ['Sul']})).sum() == 1", "Nomes das colunas e categoria desconhecida ignorada"],
          ],
          dicas: ["Uma categoria desconhecida deve virar uma linha de zeros.", "O valor do parâmetro é um verbo em inglês: ignorar.", "O método dos nomes termina com `_out`."],
          comentario: "`pd.get_dummies` é prático para explorar, mas o `OneHotEncoder` guarda as categorias do treino e as reaplica igualzinho nos dados novos, o que é essencial em produção.",
        },
        {
          tipo: "corrigir", nivel: 2,
          enunciado: "O código preenche os ausentes com a mediana, mas ajusta o imputer com a base inteira, vazando informação do teste. Corrija para ajustar só no treino e transformar treino e teste.",
          inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer
df = pd.read_csv("clientes.csv")
X = df[["meses_contrato", "uso_mensal_h", "nps"]]
y = df["cancelou"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
imp = SimpleImputer(strategy="median")
imp.fit(X)
X_tr_imp = imp.transform(X_tr)
X_te_imp = imp.transform(X_te)
print(imp.statistics_)
`,
          testes: [
            ["assert np.allclose(imp.statistics_, X_tr.median()), imp.statistics_", "As medianas do imputer devem vir só do treino"],
            ["assert not np.isnan(X_tr_imp).any() and not np.isnan(X_te_imp).any() and X_te_imp.shape == (150, 3)", "Treino e teste transformados, sem ausentes"],
          ],
          dicas: ["Qual linha usa dados de teste indevidamente?", "O `fit` deve receber só o treino.", "`imp.fit(X_tr)`."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer
df = pd.read_csv("clientes.csv")
X = df[["meses_contrato", "uso_mensal_h", "nps"]]
y = df["cancelou"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
imp = SimpleImputer(strategy="median")
imp.fit(X_tr)                      # aprende só com o treino
X_tr_imp = imp.transform(X_tr)
X_te_imp = imp.transform(X_te)     # aplica o que aprendeu
print(imp.statistics_)
`,
          comentario: "O teste simula o futuro. Tudo o que o modelo aprende, inclusive as medianas usadas para preencher buracos, deve vir do passado.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "baseline-prazo",
      titulo: "Bater o baseline de prazo",
      enunciado: [
        "Construa um modelo de regressão linear para `dias_entrega` que erre bem menos que o baseline.",
        "Use `train_test_split(..., test_size=0.25, random_state=42)` sobre as linhas de `df` (sem embaralhar antes). Você escolhe as features, mas não pode usar `dias_entrega` nem `atrasou` (que é calculada a partir dele). Dica: o modal e o fornecedor ajudam muito; transforme-os em colunas numéricas.",
        "Deixe disponíveis `modelo` (treinado), `X_te` e `y_te` (o teste), `mae_modelo` e `mae_base` (MAE de um `DummyRegressor` pela média, no mesmo teste). O MAE do modelo deve ser pelo menos 25% menor que o do baseline.",
      ],
      inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error
df = pd.read_csv("entregas.csv")
`,
      testes: [
        ["assert not any(c in ('dias_entrega', 'atrasou') or c.startswith('dias_entrega') or c.startswith('atrasou') for c in X_te.columns), list(X_te.columns)", "As features não podem incluir dias_entrega nem atrasou"],
        ["_, _, ytr0, yte0 = train_test_split(df, df['dias_entrega'], test_size=0.25, random_state=42)\nassert list(y_te.index) == list(yte0.index)", "Use a divisão pedida (test_size=0.25, random_state=42)"],
        ["assert abs(mae_modelo - mean_absolute_error(y_te, modelo.predict(X_te))) < 1e-9", "`mae_modelo` deve ser o MAE do `modelo` em `X_te`"],
        ["mb = mean_absolute_error(yte0, [ytr0.mean()] * len(yte0))\nassert abs(mae_base - mb) < 1e-9, mae_base", "`mae_base`: baseline pela média do treino"],
        ["assert mae_modelo <= 0.75 * mb, (mae_modelo, mb)", "O modelo deve errar pelo menos 25% menos que o baseline"],
      ],
      dicas: ["Monte X com `pd.get_dummies(df[['distancia_km', 'peso_kg', 'modal', 'fornecedor']], drop_first=True, dtype=int)`.", "Divida X e y juntos: `X_tr, X_te, y_tr, y_te = train_test_split(X, df['dias_entrega'], test_size=0.25, random_state=42)`.", "O baseline: `DummyRegressor().fit(X_tr, y_tr)`."],
      solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error
df = pd.read_csv("entregas.csv")

X = pd.get_dummies(df[["distancia_km", "peso_kg", "modal", "fornecedor"]], drop_first=True, dtype=int)
y = df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)

modelo = LinearRegression().fit(X_tr, y_tr)
base = DummyRegressor(strategy="mean").fit(X_tr, y_tr)
mae_modelo = mean_absolute_error(y_te, modelo.predict(X_te))
mae_base = mean_absolute_error(y_te, base.predict(X_te))
print(list(X.columns))
print(round(mae_modelo, 2), round(mae_base, 2), f"{1 - mae_modelo / mae_base:.0%} menor")
`,
      comentario: "`get_dummies` antes de dividir não vaza informação (as categorias não dependem do alvo), mas quebra quando surge uma categoria nova. No módulo 3, o `OneHotEncoder` dentro de um `Pipeline` resolve isso.",
    },
    {
      id: "preparar-clientes",
      titulo: "Preparar a base de clientes",
      enunciado: [
        "Prepare `clientes.csv` para modelagem, sem vazamento. Separe com `train_test_split(X_bruto, y, test_size=0.25, random_state=0, stratify=y)`, em que `X_bruto` são todas as colunas menos `cliente` e `cancelou`.",
        "Ajuste **só no treino**: um `SimpleImputer(strategy='median')` para as colunas numéricas e um `OneHotEncoder(handle_unknown='ignore', sparse_output=False)` para `plano` e `regiao`.",
        "Crie `X_tr_final` e `X_te_final`: arrays NumPy com as numéricas imputadas seguidas das colunas one-hot. Deixe disponíveis `imp` e `enc` (ajustados) e `y_tr`, `y_te`.",
      ],
      inicial: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps"]
cat = ["plano", "regiao"]
`,
      testes: [
        ["Xb = df.drop(columns=['cliente', 'cancelou'])\na, b, c, d = train_test_split(Xb, df['cancelou'], test_size=0.25, random_state=0, stratify=df['cancelou'])\nassert list(y_te.index) == list(d.index)", "Divisão estratificada pedida (random_state=0)"],
        ["assert np.allclose(imp.statistics_, a[num].median())", "O imputer deve ter as medianas do treino"],
        ["assert [list(x) for x in enc.categories_] == [sorted(a['plano'].unique()), sorted(a['regiao'].unique())]", "O encoder deve ser ajustado em plano e regiao do treino"],
        ["assert X_tr_final.shape == (450, 14) and X_te_final.shape == (150, 14), (X_tr_final.shape, X_te_final.shape)", "6 numéricas + 3 planos + 5 regiões = 14 colunas"],
        ["assert not np.isnan(X_tr_final.astype(float)).any() and not np.isnan(X_te_final.astype(float)).any()", "Sem valores ausentes"],
        ["assert np.allclose(X_te_final[:, :6], imp.transform(b[num])) and np.allclose(X_te_final[:, 6:], enc.transform(b[cat]))", "Numéricas imputadas seguidas das colunas one-hot"],
      ],
      dicas: ["`X_bruto = df.drop(columns=['cliente', 'cancelou'])` e `y = df['cancelou']`.", "`imp = SimpleImputer(strategy='median').fit(X_tr[num])` e `enc = OneHotEncoder(...).fit(X_tr[cat])`.", "Junte as partes lado a lado com `np.hstack([imp.transform(X_tr[num]), enc.transform(X_tr[cat])])`."],
      solucao: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps"]
cat = ["plano", "regiao"]

X_bruto = df.drop(columns=["cliente", "cancelou"])
y = df["cancelou"]
X_tr, X_te, y_tr, y_te = train_test_split(X_bruto, y, test_size=0.25, random_state=0, stratify=y)

imp = SimpleImputer(strategy="median").fit(X_tr[num])
enc = OneHotEncoder(handle_unknown="ignore", sparse_output=False).fit(X_tr[cat])

def preparar(X):
    return np.hstack([imp.transform(X[num]), enc.transform(X[cat])])

X_tr_final, X_te_final = preparar(X_tr), preparar(X_te)
print(X_tr_final.shape, X_te_final.shape)
print(list(enc.get_feature_names_out()))
`,
      comentario: "A função `preparar` é exatamente o que um `ColumnTransformer` faz, só que à mão. Fazer uma vez à mão ajuda a entender o que a ferramenta automatiza.",
    },
  ],
}));
