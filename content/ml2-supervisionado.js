Ensaio.modulo((r) => ({
  id: "ml2",
  trilha: "ml",
  ordem: 2,
  titulo: "Modelos supervisionados",
  resumo: "Regressão linear com regularização (Ridge e Lasso), regressão logística e probabilidades, árvores de decisão e ensembles (Random Forest e Gradient Boosting).",
  arquivos: Ensaio.arquivosDS("entregas.csv", "clientes.csv"),
  licoes: [
    {
      id: "regularizacao",
      titulo: "Regressão linear e regularização",
      explicacao: [
        "A `LinearRegression` encontra um coeficiente por feature (`coef_`) e um intercepto (`intercept_`). Com muitas features, correlacionadas ou ruidosas, os coeficientes podem crescer demais e o modelo passa a se ajustar ao ruído (overfitting).",
        "A **regularização** penaliza coeficientes grandes, trocando um pouco de ajuste no treino por mais estabilidade:\n- **Ridge** (L2): encolhe todos os coeficientes na direção de zero.\n- **Lasso** (L1): pode zerar coeficientes, fazendo seleção de variáveis automaticamente.",
        "O parâmetro `alpha` controla a força da penalidade: `alpha` → 0 volta à regressão comum; `alpha` grande demais deixa tudo perto de zero (underfitting). Ele é um **hiperparâmetro**: uma escolha sua, não algo aprendido dos dados.",
        "Como a penalidade depende do tamanho dos coeficientes, que depende da escala de cada feature, **padronize antes de regularizar**. `make_pipeline(StandardScaler(), Ridge(alpha=1.0))` encadeia os dois passos num só objeto com `fit` e `predict`.",
      ],
      exemplo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression, Ridge, Lasso

df = pd.read_csv("entregas.csv")
X = pd.get_dummies(df[["distancia_km", "peso_kg", "valor_pedido", "prazo_prometido", "modal", "fornecedor", "uf"]], drop_first=True, dtype=int)
y = df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)
print(X.shape[1], "features")

for nome, reg in [("linear", LinearRegression()), ("ridge", Ridge(alpha=10)), ("lasso", Lasso(alpha=0.1))]:
    m = make_pipeline(StandardScaler(), reg).fit(X_tr, y_tr)
    coefs = m[-1].coef_
    print(f"{nome:7} R² teste = {m.score(X_te, y_te):.3f}   coeficientes zerados = {(coefs == 0).sum()}")

lasso = make_pipeline(StandardScaler(), Lasso(alpha=0.1)).fit(X_tr, y_tr)
print(pd.Series(lasso[-1].coef_, index=X.columns).round(3)[lambda s: s != 0])
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.linear_model import Lasso
df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg", "prazo_prometido"]]
m = Lasso(alpha=1.0).fit(X, df["dias_entrega"])
print(pd.Series(m.coef_, index=X.columns))
`,
        explicacao: "Sem padronizar, o Lasso penaliza as features de forma desigual: a distância (em centenas de km) tem um coeficiente minúsculo e quase não é penalizada, enquanto o prazo prometido (de 2 a 10 dias) tem um coeficiente maior e é o primeiro a ser zerado. A seleção fica dependendo da **unidade de medida**, não da importância. Use `make_pipeline(StandardScaler(), Lasso(...))`.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Qual é a principal diferença prática entre Ridge e Lasso?",
          opcoes: ["O Ridge é só para classificação", "O Lasso pode zerar coeficientes (selecionando variáveis); o Ridge só os encolhe", "O Lasso não tem hiperparâmetros", "O Ridge exige dados sem ausentes e o Lasso não"],
          resposta: 1,
          dicas: ["Os dois penalizam coeficientes grandes.", "A penalidade L1 favorece soluções com zeros.", "Pense em qual deles serve para escolher variáveis."],
          comentario: "Com muitas features e poucas realmente úteis, o Lasso ajuda a simplificar. Com features correlacionadas, o Ridge costuma ser mais estável. O `ElasticNet` combina os dois.",
        },
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
from sklearn.linear_model import Lasso
X = [[1, 2], [2, 1], [3, 4], [4, 3]]
y = [1, 2, 3, 4]
print(Lasso(alpha=1000).fit(X, y).coef_.tolist())
`,
          opcoes: ["[0.0, 0.0]", "[1.0, 0.0]", "[0.5, 0.5]", "[1000.0, 1000.0]"],
          resposta: 0,
          dicas: ["`alpha` controla a força da penalidade.", "Com uma penalidade enorme, qualquer coeficiente custa caro demais.", "O modelo prefere prever só a média."],
          comentario: "Com `alpha` gigante, todos os coeficientes vão a zero e o modelo vira um baseline pela média. É o extremo do underfitting.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete o pipeline que padroniza as features e ajusta um Ridge com `alpha=10`.",
          codigo: r`
import pandas as pd
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg", "prazo_prometido"]]
modelo = make_pipeline(___(), Ridge(alpha=___))
modelo.fit(X, df["dias_entrega"])
print(modelo[-1].coef_.round(3))
`,
          respostas: [["StandardScaler"], ["10", "10.0"]],
          testes: [["assert type(modelo[0]).__name__ == 'StandardScaler' and modelo[-1].alpha == 10", "Pipeline com StandardScaler e Ridge(alpha=10)"]],
          dicas: ["O primeiro passo padroniza.", "O nome da classe já foi importado.", "`StandardScaler` e `10`."],
          comentario: "`modelo[-1]` acessa o último passo do pipeline (o Ridge) e `modelo[0]`, o primeiro.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Compare o Ridge com `alpha` em [0.1, 1, 10, 100, 1000], sempre num pipeline com `StandardScaler`. Crie `resultados`, um dicionário {alpha: R² no teste}, e `melhor_alpha`, o alpha com o maior R².",
          inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
df = pd.read_csv("entregas.csv")
X = pd.get_dummies(df[["distancia_km", "peso_kg", "valor_pedido", "prazo_prometido", "modal", "fornecedor", "uf"]], drop_first=True, dtype=int)
y = df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)
`,
          testes: [
            ["esp = {a: make_pipeline(StandardScaler(), Ridge(alpha=a)).fit(X_tr, y_tr).score(X_te, y_te) for a in [0.1, 1, 10, 100, 1000]}\nassert sorted(resultados) == sorted(esp) and all(abs(resultados[a] - esp[a]) < 1e-9 for a in esp)", "`resultados` com o R² de teste para cada alpha"],
            ["assert melhor_alpha == max(esp, key=esp.get), melhor_alpha", "`melhor_alpha` deve ter o maior R²"],
          ],
          dicas: ["Percorra a lista de alphas e, para cada um, ajuste `make_pipeline(StandardScaler(), Ridge(alpha=a))`.", "Guarde `modelo.score(X_te, y_te)` no dicionário.", "`max(resultados, key=resultados.get)` devolve a chave com o maior valor."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
df = pd.read_csv("entregas.csv")
X = pd.get_dummies(df[["distancia_km", "peso_kg", "valor_pedido", "prazo_prometido", "modal", "fornecedor", "uf"]], drop_first=True, dtype=int)
y = df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)

resultados = {}
for alpha in [0.1, 1, 10, 100, 1000]:
    modelo = make_pipeline(StandardScaler(), Ridge(alpha=alpha)).fit(X_tr, y_tr)
    resultados[alpha] = modelo.score(X_te, y_te)
melhor_alpha = max(resultados, key=resultados.get)
print({a: round(v, 3) for a, v in resultados.items()}, melhor_alpha)
`,
          comentario: "Escolher o alpha olhando o teste já é usar o teste para decidir: com o tempo ele deixa de ser inédito. O jeito certo é a validação cruzada, no próximo módulo.",
        },
      ],
    },
    {
      id: "regressao-logistica",
      titulo: "Regressão logística",
      explicacao: [
        "Apesar do nome, a **regressão logística** é um modelo de **classificação**. Ela calcula uma combinação linear das features, z = b₀ + b₁x₁ + …, e a transforma numa probabilidade com a função **sigmoide**: p = 1 / (1 + e⁻ᶻ), que vai de 0 a 1.",
        "`LogisticRegression` tem dois tipos de saída:\n- `predict_proba(X)`: as probabilidades de cada classe. A coluna `[:, 1]` é a probabilidade da classe 1 (cancelar, atrasar).\n- `predict(X)`: a classe prevista, usando o **limiar** de 0,5.",
        "O limiar não precisa ser 0,5. Se perder um cliente custa muito mais do que oferecer um desconto, vale agir a partir de 30% de risco: `(proba >= 0.3).astype(int)`.",
        "A **acurácia** (fração de acertos, `modelo.score`) deve ser comparada com o baseline da classe majoritária: se 70% dos clientes não cancelam, prever \"não cancela\" para todos já acerta 70%.",
        "Dicas práticas: padronize as features e use `max_iter=1000` se aparecer o aviso de convergência. Os coeficientes indicam a direção do efeito: positivo aumenta a chance da classe 1.",
      ],
      exemplo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X, y = df[cols], df["cancelou"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
print("coeficientes:", dict(zip(cols, modelo[-1].coef_[0].round(2))))
proba = modelo.predict_proba(X_te)[:, 1]
print("primeiras probabilidades:", proba[:5].round(2))
print("acurácia:", round(modelo.score(X_te, y_te), 3), " baseline:", round(1 - y_te.mean(), 3))
print("alertas com limiar 0,5:", (proba >= 0.5).sum(), " com 0,3:", (proba >= 0.3).sum())
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
X = df[["meses_contrato", "chamados_suporte"]]
m = LogisticRegression().fit(X, df["cancelou"])
print(m.predict_proba(X)[:3])
risco = m.predict_proba(X)[:, 0]
print("maior risco:", risco.max().round(2))
`,
        explicacao: "`predict_proba` devolve uma coluna por classe, na ordem de `modelo.classes_` (aqui `[0, 1]`). A coluna 0 é a probabilidade de **não** cancelar. Para o risco de cancelamento, use `[:, 1]`. Cada linha soma 1, então é fácil inverter sem perceber.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
import math
def sigmoide(z):
    return 1 / (1 + math.exp(-z))
print(round(sigmoide(0), 2), round(sigmoide(2), 3))
`,
          opcoes: ["0.5 0.881", "0.0 0.5", "1.0 2.0", "0.5 0.119"],
          resposta: 0,
          dicas: ["e⁰ = 1.", "1 / (1 + 1) = 0,5.", "Para z = 2, e⁻² ≈ 0,135."],
          comentario: "z = 0 corresponde a 50%: o limiar padrão de classificação. Quanto maior z, mais perto de 1.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Para um cliente, `modelo.predict_proba(x)` devolve `[[0.28, 0.72]]`, com `classes_ = [0, 1]` (1 = cancela). Como ler?",
          opcoes: ["28% de chance de cancelar", "72% de chance de cancelar, segundo o modelo", "O cliente cancelou 72 vezes", "O modelo acertou 72%"],
          resposta: 1,
          dicas: ["As colunas seguem a ordem de `classes_`.", "A segunda coluna é a classe 1.", "A classe 1 é cancelar."],
          comentario: "Probabilidades permitem priorizar: ligar primeiro para os clientes de maior risco, em vez de tratar todos os \"1\" igualmente.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para classificar como risco os clientes com probabilidade de cancelar a partir de 30%.",
          codigo: r`
import pandas as pd
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
X = df[["meses_contrato", "chamados_suporte", "atraso_pagamento"]]
m = LogisticRegression(max_iter=1000).fit(X, df["cancelou"])
proba = m.predict_proba(X)[:, ___]
risco = (proba >= ___).astype(int)
print(risco.sum(), m.predict(X).sum())
`,
          respostas: [["1"], ["0.3"]],
          testes: [["assert np.allclose(proba, m.predict_proba(X)[:, 1]) and (risco == (proba >= 0.3)).all()", "Probabilidade da classe 1 e limiar de 0,3"]],
          dicas: ["A coluna da classe \"cancela\".", "O limiar pedido é 30%.", "`1` e `0.3`."],
          comentario: "Baixar o limiar aumenta o número de alertas: você pega mais clientes que vão cancelar, mas também incomoda mais clientes que ficariam. O módulo 3 mede esse equilíbrio.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Treine uma regressão logística (num pipeline com `StandardScaler`, `max_iter=1000`) em `modelo` para prever `cancelou` com as colunas de `cols`. Crie `acuracia` (no teste), `acuracia_base` (acurácia de prever sempre a classe majoritária do treino, medida no teste) e `prob_cliente`: a probabilidade de cancelar do cliente descrito em `novo`.",
          inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
novo = pd.DataFrame({"meses_contrato": [3], "chamados_suporte": [4], "atraso_pagamento": [1], "valor_mensal": [95.0]})
`,
          testes: [
            ["m = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)\nassert abs(acuracia - m.score(X_te, y_te)) < 1e-9, acuracia", "`acuracia` do modelo no teste"],
            ["maj = y_tr.mode()[0]\nassert abs(acuracia_base - (y_te == maj).mean()) < 1e-9, acuracia_base", "`acuracia_base`: prever sempre a classe majoritária"],
            ["assert abs(float(prob_cliente) - m.predict_proba(novo)[0, 1]) < 1e-9, prob_cliente", "`prob_cliente`: probabilidade da classe 1 para `novo`"],
          ],
          dicas: ["`modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)`.", "A classe majoritária do treino é `y_tr.mode()[0]`; compare com `y_te`.", "`modelo.predict_proba(novo)[0, 1]`."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
novo = pd.DataFrame({"meses_contrato": [3], "chamados_suporte": [4], "atraso_pagamento": [1], "valor_mensal": [95.0]})

modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
acuracia = modelo.score(X_te, y_te)
acuracia_base = (y_te == y_tr.mode()[0]).mean()
prob_cliente = modelo.predict_proba(novo)[0, 1]
print(round(acuracia, 3), round(acuracia_base, 3), round(prob_cliente, 3))
`,
          comentario: "Um cliente novo, com muitos chamados e pagamento atrasado, tem risco alto. O ganho de acurácia sobre o baseline parece modesto, e por isso as métricas do módulo 3 contam uma história mais completa.",
        },
      ],
    },
    {
      id: "arvores",
      titulo: "Árvores de decisão",
      explicacao: [
        "Uma **árvore de decisão** faz perguntas em sequência (\"chamados > 2?\", \"meses de contrato ≤ 12?\") até chegar a uma folha com a previsão. A cada divisão, ela escolhe a pergunta que mais separa as classes (medida pela impureza de **Gini** ou pela entropia).",
        "Vantagens: captura relações não lineares e interações, não precisa de padronização, é fácil de explicar (`export_text`) e mostra a importância de cada feature (`feature_importances_`).",
        "Desvantagem: sem limite, a árvore cresce até decorar o treino (overfitting). Os principais controles são `max_depth` (profundidade máxima), `min_samples_leaf` (mínimo de exemplos por folha) e `max_leaf_nodes`.",
        "`DecisionTreeClassifier` para classificação e `DecisionTreeRegressor` para regressão. Fixe `random_state` para resultados reproduzíveis.",
      ],
      exemplo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text

df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])

for prof in [1, 2, 3, 5, 8, None]:
    a = DecisionTreeClassifier(max_depth=prof, random_state=0).fit(X_tr, y_tr)
    print(f"max_depth={str(prof):4}  treino = {a.score(X_tr, y_tr):.3f}  teste = {a.score(X_te, y_te):.3f}  folhas = {a.get_n_leaves()}")

arvore = DecisionTreeClassifier(max_depth=2, random_state=0).fit(X_tr, y_tr)
print(export_text(arvore, feature_names=cols))
print(pd.Series(arvore.feature_importances_, index=cols).round(3))
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.tree import DecisionTreeClassifier
df = pd.read_csv("clientes.csv")
X = df[["meses_contrato", "plano"]]
DecisionTreeClassifier().fit(X, df["cancelou"])
`,
        explicacao: "No scikit-learn, as árvores também exigem números: `could not convert string to float: 'básico'`. Codifique as categorias antes (one-hot ou `OrdinalEncoder`, que cabe bem em árvores porque elas só fazem comparações do tipo ≤). O modelo não descobre sozinho o que \"básico\" significa.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
from sklearn.tree import DecisionTreeClassifier
arvore = DecisionTreeClassifier(random_state=0).fit([[1], [2], [10], [11]], [0, 0, 1, 1])
print(arvore.predict([[3], [9]]).tolist(), arvore.get_depth())
`,
          opcoes: ["[0, 1] 1", "[0, 0] 1", "[1, 1] 2", "[0, 1] 2"],
          resposta: 0,
          dicas: ["Uma única pergunta separa as duas classes.", "O corte fica no meio do caminho entre 2 e 10.", "3 fica abaixo do corte e 9, acima."],
          comentario: "A árvore corta em 6 (o ponto médio entre 2 e 10), com uma única divisão (profundidade 1).",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Uma árvore sem limite de profundidade chega a 100% de acurácia no treino e 68% no teste. O que fazer primeiro?",
          opcoes: ["Aumentar a profundidade", "Limitar a complexidade (por exemplo, `max_depth` ou `min_samples_leaf`) e comparar no teste", "Usar o treino como teste", "Remover o `random_state`"],
          resposta: 1,
          dicas: ["100% no treino é sinal de memorização.", "Que parâmetros controlam o tamanho da árvore?", "Uma árvore menor generaliza melhor."],
          comentario: "Podar a árvore troca acertos decorados no treino por acertos reais no teste. Ensembles, na próxima lição, resolvem isso de outro jeito.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para listar as features da árvore em ordem decrescente de importância.",
          codigo: r`
import pandas as pd
from sklearn.tree import DecisionTreeClassifier
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
arvore = DecisionTreeClassifier(max_depth=4, random_state=0).fit(df[cols], df["cancelou"])
imp = pd.Series(arvore.___, index=cols).sort_values(ascending=___)
print(imp.round(3))
`,
          respostas: [["feature_importances_"], ["False"]],
          testes: [["assert list(imp.index) == list(pd.Series(arvore.feature_importances_, index=cols).sort_values(ascending=False).index) and abs(imp.sum() - 1) < 1e-9", "Importâncias em ordem decrescente (somam 1)"]],
          dicas: ["O atributo aprendido termina com `_`.", "Ele se chama importâncias das features, em inglês.", "Decrescente: `ascending=False`."],
          comentario: "A importância mede quanto cada feature reduziu a impureza nas divisões. Ela mostra onde o modelo se apoia, mas não diz em que direção a variável age.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Para `max_depth` de 1 a 10, treine uma `DecisionTreeClassifier(max_depth=p, random_state=0)` e guarde a acurácia de treino e de teste nos dicionários `acc_treino` e `acc_teste` ({profundidade: acurácia}). Crie `melhor_prof`: a profundidade com a maior acurácia de teste (em caso de empate, a menor).",
          inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
`,
          testes: [
            [r`
et, ee = {}, {}
for p in range(1, 11):
    a = DecisionTreeClassifier(max_depth=p, random_state=0).fit(X_tr, y_tr)
    et[p], ee[p] = a.score(X_tr, y_tr), a.score(X_te, y_te)
assert sorted(acc_treino) == list(range(1, 11)) and all(abs(acc_treino[p] - et[p]) < 1e-9 for p in et)
`, "`acc_treino` com as profundidades de 1 a 10"],
            ["assert all(abs(acc_teste[p] - ee[p]) < 1e-9 for p in ee)", "`acc_teste` no conjunto de teste"],
            ["assert melhor_prof == min(p for p in ee if ee[p] == max(ee.values())), melhor_prof", "`melhor_prof`: maior acurácia de teste (a menor profundidade em caso de empate)"],
          ],
          dicas: ["Um laço `for p in range(1, 11)` resolve os dois dicionários.", "A acurácia de treino tende a subir sempre; a de teste sobe e depois cai.", "`max(acc_teste, key=acc_teste.get)` devolve a primeira chave com o maior valor, ou seja, a menor profundidade."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])

acc_treino, acc_teste = {}, {}
for p in range(1, 11):
    arvore = DecisionTreeClassifier(max_depth=p, random_state=0).fit(X_tr, y_tr)
    acc_treino[p] = arvore.score(X_tr, y_tr)
    acc_teste[p] = arvore.score(X_te, y_te)
melhor_prof = max(acc_teste, key=acc_teste.get)
for p in acc_treino:
    print(p, round(acc_treino[p], 3), round(acc_teste[p], 3))
print("melhor:", melhor_prof)
`,
          comentario: "Essa é a curva clássica da complexidade: o treino melhora sempre, o teste melhora até certo ponto e depois piora. O ponto ótimo é onde o modelo para de aprender padrões e começa a decorar ruído.",
        },
      ],
    },
    {
      id: "ensembles",
      titulo: "Ensembles: Random Forest e Gradient Boosting",
      explicacao: [
        "Um **ensemble** combina muitos modelos simples num modelo forte. Com árvores, há duas estratégias principais:",
        "- **Random Forest** (*bagging*): treina centenas de árvores, cada uma numa amostra aleatória dos dados (com reposição) e olhando um subconjunto aleatório de features a cada divisão. A previsão é a média (ou o voto) das árvores. Os erros individuais se cancelam: resultado mais estável e pouco sensível aos hiperparâmetros.\n- **Gradient Boosting** (*boosting*): treina árvores pequenas **em sequência**, cada uma corrigindo os erros das anteriores. Costuma ser o mais preciso em dados tabulares, mas exige mais ajuste (`learning_rate`, `n_estimators`, `max_depth`).",
        "No scikit-learn: `RandomForestClassifier` e `RandomForestRegressor` (parâmetros `n_estimators`, `max_depth`, `min_samples_leaf`), `GradientBoostingClassifier` e `HistGradientBoostingClassifier` (mais rápido e aceita valores ausentes).",
        "Os dois oferecem `feature_importances_`. Para modelos de produção em dados tabulares, bibliotecas como XGBoost e LightGBM seguem a mesma ideia do boosting.",
      ],
      exemplo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier

df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])

modelos = {
    "árvore": DecisionTreeClassifier(random_state=0),
    "random forest": RandomForestClassifier(n_estimators=200, min_samples_leaf=3, random_state=0),
    "gradient boosting": GradientBoostingClassifier(random_state=0),
}
for nome, m in modelos.items():
    m.fit(X_tr, y_tr)
    print(f"{nome:18} treino = {m.score(X_tr, y_tr):.3f}  teste = {m.score(X_te, y_te):.3f}")
rf = modelos["random forest"]
print(pd.Series(rf.feature_importances_, index=cols).sort_values(ascending=False).round(3))
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42)
for _ in range(3):
    print(RandomForestClassifier(n_estimators=20).fit(X_tr, y_tr).score(X_te, y_te))
`,
        explicacao: "Sem `random_state`, a Random Forest sorteia amostras e features diferentes a cada execução, e a acurácia muda sem que nada tenha mudado. Comparar modelos assim é comparar sorte. Fixe `random_state` e, para decisões importantes, use validação cruzada, que mede a variação de forma honesta.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Qual frase descreve corretamente a diferença entre Random Forest e Gradient Boosting?",
          opcoes: ["A Random Forest treina árvores independentes em paralelo e faz a média; o Boosting treina árvores em sequência, cada uma corrigindo os erros das anteriores", "As duas são iguais, só mudam de nome", "O Boosting usa uma única árvore profunda", "A Random Forest só serve para regressão"],
          resposta: 0,
          dicas: ["Bagging: amostras aleatórias e independentes.", "Boosting: cada etapa olha para os erros da etapa anterior.", "Uma é paralela; a outra é sequencial."],
          comentario: "Bagging reduz a variância (instabilidade) e boosting reduz o viés (erros sistemáticos). Por isso o boosting costuma ganhar quando bem ajustado.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Por que uma Random Forest costuma generalizar melhor do que uma única árvore profunda?",
          opcoes: ["Porque cada árvore vê todos os dados e todas as features", "Porque a média de muitas árvores diferentes cancela os erros individuais, reduzindo o overfitting", "Porque ela não usa aleatoriedade", "Porque ela é mais rápida"],
          resposta: 1,
          dicas: ["Cada árvore isolada erra de um jeito.", "A aleatoriedade torna as árvores diferentes entre si.", "Média de erros diferentes tende a se cancelar."],
          comentario: "É a \"sabedoria das multidões\": muitos palpites independentes, cada um imperfeito, dão uma média melhor que qualquer palpite individual.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para criar uma Random Forest com 300 árvores e resultado reproduzível.",
          codigo: r`
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
rf = RandomForestClassifier(n_estimators=___, random_state=___)
rf.fit(df[cols], df["cancelou"])
print(len(rf.estimators_))
`,
          respostas: [["300"], ["0", "42", "1", "7", "123"]],
          testes: [["assert len(rf.estimators_) == 300 and rf.random_state is not None", "300 árvores e `random_state` fixo"]],
          dicas: ["O número de árvores é `n_estimators`.", "Qualquer inteiro serve como semente.", "`300` e, por exemplo, `0`."],
          comentario: "Mais árvores quase nunca pioram a Random Forest, só deixam o treino mais lento. A partir de algumas centenas, o ganho costuma ser pequeno.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Compare três modelos no mesmo treino e teste: `DecisionTreeClassifier(random_state=0)`, `RandomForestClassifier(n_estimators=200, min_samples_leaf=3, random_state=0)` e `GradientBoostingClassifier(random_state=0)`. Crie `acc`, um dicionário com as chaves `\"arvore\"`, `\"floresta\"` e `\"boosting\"` e a acurácia de teste de cada um, e `melhor`, a chave do mais preciso.",
          inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
`,
          testes: [
            [r`
esp = {
    "arvore": DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr).score(X_te, y_te),
    "floresta": RandomForestClassifier(n_estimators=200, min_samples_leaf=3, random_state=0).fit(X_tr, y_tr).score(X_te, y_te),
    "boosting": GradientBoostingClassifier(random_state=0).fit(X_tr, y_tr).score(X_te, y_te),
}
assert sorted(acc) == sorted(esp) and all(abs(acc[k] - esp[k]) < 1e-9 for k in esp), acc
`, "`acc` com a acurácia de teste dos três modelos"],
            ["assert melhor == max(esp, key=esp.get), melhor", "`melhor` deve ser o modelo com maior acurácia"],
          ],
          dicas: ["Monte um dicionário {nome: modelo} e percorra com `.items()`.", "Para cada um: `m.fit(X_tr, y_tr).score(X_te, y_te)`.", "`melhor = max(acc, key=acc.get)`."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])

modelos = {
    "arvore": DecisionTreeClassifier(random_state=0),
    "floresta": RandomForestClassifier(n_estimators=200, min_samples_leaf=3, random_state=0),
    "boosting": GradientBoostingClassifier(random_state=0),
}
acc = {nome: m.fit(X_tr, y_tr).score(X_te, y_te) for nome, m in modelos.items()}
melhor = max(acc, key=acc.get)
print({k: round(v, 3) for k, v in acc.items()}, melhor)
`,
          comentario: "Com 150 clientes no teste, uma diferença de 1 ou 2 pontos de acurácia equivale a 2 ou 3 clientes: pode ser sorte. A validação cruzada, no próximo módulo, dá uma comparação mais confiável.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "classificar-atrasos",
      titulo: "Ranquear o risco de atraso",
      enunciado: [
        "Antes de despachar um pedido, a logística quer saber quais têm mais risco de atrasar, para acompanhá-los de perto. Treine um classificador para `atrasou` usando **apenas informações conhecidas no momento do pedido** (distância, peso, valor, prazo prometido, modal, fornecedor, UF). Nada de `dias_entrega`.",
        "Divida com `train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)` e escolha as features e o modelo. Crie `acuracia` (do modelo no teste) e `acuracia_base` (de prever sempre \"não atrasa\").",
        "Os atrasos dependem muito de acaso, então a acurácia quase não sai do baseline. O valor do modelo está em **ordenar** os pedidos por risco. Crie `proba` (a probabilidade de atraso de cada pedido de `X_te`) e `taxa_top`: a taxa real de atraso entre o quarto dos pedidos de teste com maior `proba` (`len(y_te) // 4` pedidos). Ela deve ser pelo menos 1,5 vez a taxa de atraso do teste inteiro.",
        "Deixe disponíveis `modelo`, `X_te` e `y_te`.",
      ],
      inicial: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
df = pd.read_csv("entregas.csv")
`,
      testes: [
        ["assert not any(c.startswith(('dias_entrega', 'atrasou')) for c in X_te.columns), list(X_te.columns)", "As features não podem incluir dias_entrega nem atrasou"],
        ["_, _, _, yt = train_test_split(df, df['atrasou'], test_size=0.25, random_state=42, stratify=df['atrasou'])\nassert list(y_te.index) == list(yt.index)", "Use a divisão estratificada pedida"],
        ["assert abs(acuracia - modelo.score(X_te, y_te)) < 1e-9 and abs(acuracia_base - (y_te == 0).mean()) < 1e-9", "`acuracia` do modelo e `acuracia_base` de prever sempre 0"],
        ["assert np.allclose(proba, modelo.predict_proba(X_te)[:, 1])", "`proba`: probabilidade da classe 1 para `X_te`"],
        ["k = len(y_te) // 4\nesp = np.asarray(y_te)[np.argsort(-np.asarray(proba), kind='stable')[:k]].mean()\nassert abs(taxa_top - esp) < 1e-9, (taxa_top, esp)", "`taxa_top`: taxa real de atraso no quarto de maior risco"],
        ["assert taxa_top >= 1.5 * y_te.mean(), (taxa_top, y_te.mean())", "O quarto de maior risco deve atrasar pelo menos 1,5 vez mais que a média"],
      ],
      dicas: ["Features que ajudam: distância, peso, prazo prometido, modal e fornecedor, com `pd.get_dummies(..., drop_first=True, dtype=int)`. Colunas sem relação com o atraso (como UF e valor) só acrescentam ruído.", "Uma regressão logística num pipeline com `StandardScaler` funciona bem aqui.", "Ordene os índices pela probabilidade com `np.argsort(-proba, kind='stable')`, pegue os `len(y_te) // 4` primeiros e calcule a média de `y_te` neles."],
      solucao: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("entregas.csv")

X = pd.get_dummies(df[["distancia_km", "peso_kg", "prazo_prometido", "modal", "fornecedor"]], drop_first=True, dtype=int)
y = df["atrasou"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
acuracia = modelo.score(X_te, y_te)
acuracia_base = (y_te == 0).mean()

proba = modelo.predict_proba(X_te)[:, 1]
k = len(y_te) // 4
mais_arriscados = np.argsort(-proba, kind="stable")[:k]
taxa_top = y_te.to_numpy()[mais_arriscados].mean()
print("acurácia:", round(acuracia, 3), " baseline:", round(acuracia_base, 3))
print("atraso no quarto de maior risco:", round(taxa_top, 3), " no teste todo:", round(y_te.mean(), 3))
`,
      comentario: "A acurácia diz que o modelo \"não serve\"; o ranking diz que acompanhar só um quarto dos pedidos pega uma parte bem maior dos atrasos. Escolher a métrica certa para a decisão de negócio é o tema do próximo módulo. E usar `dias_entrega` daria quase 100% de acerto num modelo inútil, porque esse dado só existe depois da entrega.",
    },
    {
      id: "comparar-regressores",
      titulo: "Placar de modelos de prazo",
      enunciado: [
        "Monte um placar de modelos para prever `dias_entrega`, com as mesmas features e a mesma divisão (`test_size=0.25, random_state=42`).",
        "Compare pelo menos estes quatro: `DummyRegressor()` (baseline), `LinearRegression()`, `RandomForestRegressor(n_estimators=200, min_samples_leaf=3, random_state=0)` e `GradientBoostingRegressor(random_state=0)`.",
        "Crie `placar`: um DataFrame com o nome do modelo no índice e as colunas `mae` e `rmse` no teste, ordenado por `mae` crescente. Inclua o baseline com o nome `\"baseline\"`.",
      ],
      inicial: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error
df = pd.read_csv("entregas.csv")
X = pd.get_dummies(df[["distancia_km", "peso_kg", "valor_pedido", "prazo_prometido", "modal", "fornecedor"]], drop_first=True, dtype=int)
y = df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)
`,
      testes: [
        ["assert list(placar.columns) == ['mae', 'rmse'] and len(placar) >= 4 and 'baseline' in placar.index", "Colunas mae e rmse, pelo menos 4 modelos, incluindo o baseline"],
        ["assert placar['mae'].is_monotonic_increasing", "Ordenado por MAE crescente"],
        ["mb = mean_absolute_error(y_te, DummyRegressor().fit(X_tr, y_tr).predict(X_te))\nassert abs(placar.loc['baseline', 'mae'] - mb) < 1e-9", "MAE do baseline correto"],
        ["ml = mean_absolute_error(y_te, LinearRegression().fit(X_tr, y_tr).predict(X_te))\nassert np.isclose(placar['mae'], ml).any()", "O placar deve incluir a regressão linear"],
        ["assert (placar['rmse'] >= placar['mae'] - 1e-9).all() and placar.index[0] != 'baseline'", "RMSE ≥ MAE sempre, e o melhor modelo não pode ser o baseline"],
      ],
      dicas: ["Monte um dicionário {nome: modelo} com os quatro.", "Para cada um: preveja `X_te` e calcule `mean_absolute_error` e `np.sqrt(mean_squared_error(...))`.", "Junte numa lista de dicionários e use `pd.DataFrame(linhas).set_index('modelo').sort_values('mae')`."],
      solucao: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error
df = pd.read_csv("entregas.csv")
X = pd.get_dummies(df[["distancia_km", "peso_kg", "valor_pedido", "prazo_prometido", "modal", "fornecedor"]], drop_first=True, dtype=int)
y = df["dias_entrega"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)

modelos = {
    "baseline": DummyRegressor(),
    "linear": LinearRegression(),
    "random forest": RandomForestRegressor(n_estimators=200, min_samples_leaf=3, random_state=0),
    "gradient boosting": GradientBoostingRegressor(random_state=0),
}
linhas = []
for nome, m in modelos.items():
    p = m.fit(X_tr, y_tr).predict(X_te)
    linhas.append({"modelo": nome, "mae": mean_absolute_error(y_te, p), "rmse": np.sqrt(mean_squared_error(y_te, p))})
placar = pd.DataFrame(linhas).set_index("modelo").sort_values("mae")
print(placar.round(3))
`,
      comentario: "Quando a relação real é quase linear, o modelo linear empata com os ensembles ou ganha deles, além de ser mais fácil de explicar. Modelos complexos não são automaticamente melhores, e o placar é o que decide.",
    },
  ],
}));
