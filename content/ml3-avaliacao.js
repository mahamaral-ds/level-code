Ensaio.modulo((r) => ({
  id: "ml3",
  trilha: "ml",
  ordem: 3,
  titulo: "Avaliação, validação e pipelines",
  resumo: "Matriz de confusão, precisão, recall e F1, curva ROC e escolha do limiar pelo custo, validação cruzada, pipelines com ColumnTransformer e busca de hiperparâmetros com GridSearchCV.",
  arquivos: Ensaio.arquivosDS("clientes.csv"),
  licoes: [
    {
      id: "metricas-classificacao",
      titulo: "Métricas de classificação",
      explicacao: [
        "A **matriz de confusão** separa os acertos e os erros de um classificador binário:\n- **VP** (verdadeiro positivo): previu 1 e era 1;\n- **FP** (falso positivo, ou alarme falso): previu 1 e era 0;\n- **FN** (falso negativo): previu 0 e era 1, o caso que escapou;\n- **VN** (verdadeiro negativo): previu 0 e era 0.\n\nNo scikit-learn, `confusion_matrix(y_real, y_prev)` devolve `[[VN, FP], [FN, VP]]`.",
        "- **Acurácia** = (VP + VN) / total. Engana com classes desbalanceadas.\n- **Precisão** = VP / (VP + FP): dos que o modelo apontou, quantos eram mesmo positivos? Importa quando o alarme falso custa caro.\n- **Recall** (sensibilidade) = VP / (VP + FN): dos positivos reais, quantos o modelo pegou? Importa quando deixar escapar custa caro.\n- **F1**: média harmônica de precisão e recall, que resume as duas num número.",
        "Funções: `accuracy_score`, `precision_score`, `recall_score`, `f1_score` e `classification_report`, que mostra tudo de uma vez.",
        "Com 1% de fraudes, um modelo que nunca acusa fraude tem 99% de acurácia e 0% de recall. Por isso, em problemas desbalanceados, olhe precisão e recall.",
      ],
      exemplo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, classification_report, precision_score, recall_score

df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
prev = modelo.predict(X_te)

print(confusion_matrix(y_te, prev))
print(classification_report(y_te, prev, target_names=["fica", "cancela"]))
prev_03 = (modelo.predict_proba(X_te)[:, 1] >= 0.3).astype(int)
print("limiar 0,5: precisão", round(precision_score(y_te, prev), 2), " recall", round(recall_score(y_te, prev), 2))
print("limiar 0,3: precisão", round(precision_score(y_te, prev_03), 2), " recall", round(recall_score(y_te, prev_03), 2))
`,
      erro: {
        codigo: r`
from sklearn.metrics import precision_score, recall_score
real = [1, 1, 0, 0, 0, 0]
prev = [1, 0, 0, 0, 1, 1]
print(precision_score(prev, real), recall_score(prev, real))
`,
        explicacao: "Os argumentos foram invertidos: as métricas esperam `(y_real, y_previsto)`. Trocados, a precisão vira recall e vice-versa, e o código roda sem nenhum erro. Escreva sempre com nomes, `precision_score(y_true=real, y_pred=prev)`, quando houver dúvida. O certo aqui dá precisão 1/3 e recall 1/2.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
from sklearn.metrics import confusion_matrix, precision_score, recall_score
real = [1, 1, 1, 0, 0, 0, 0, 0]
prev = [1, 1, 0, 1, 0, 0, 0, 0]
print(confusion_matrix(real, prev).tolist())
print(round(precision_score(real, prev), 3), round(recall_score(real, prev), 3))
`,
          opcoes: ["[[4, 1], [1, 2]]\n0.667 0.667", "[[2, 1], [1, 4]]\n0.667 0.667", "[[4, 1], [1, 2]]\n0.75 0.75", "[[4, 1], [1, 2]]\n0.5 0.667"],
          resposta: 0,
          dicas: ["Conte VN, FP, FN e VP: a matriz é [[VN, FP], [FN, VP]].", "VP = 2, FP = 1, FN = 1, VN = 4.", "Precisão = 2/3; recall = 2/3."],
          comentario: "A primeira linha é a classe real 0 e a segunda, a classe real 1. As colunas são as previsões.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Num sistema antifraude, 1% das transações são fraudes. Um modelo que responde sempre \"não é fraude\" tem 99% de acurácia. Que métrica revela que ele é inútil?",
          opcoes: ["A própria acurácia", "O recall da classe fraude, que é zero", "O número de linhas do teste", "O R²"],
          resposta: 1,
          dicas: ["Quantas fraudes ele pega?", "Dos positivos reais, que fração foi detectada?", "Essa fração é o recall."],
          comentario: "Em classes raras, a acurácia mede basicamente o tamanho da classe majoritária. Recall e precisão da classe rara contam a história real.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete com as funções de precisão e recall.",
          codigo: r`
from sklearn.metrics import ___, ___
real = [1, 1, 1, 0, 0, 0]
prev = [1, 0, 1, 1, 0, 0]
precisao = precision_score(real, prev)
recall = recall_score(real, prev)
print(round(precisao, 3), round(recall, 3))
`,
          respostas: [["precision_score"], ["recall_score"]],
          testes: [["assert abs(precisao - 2 / 3) < 1e-9 and abs(recall - 2 / 3) < 1e-9", "Precisão e recall de 2/3"]],
          dicas: ["O código já usa as duas funções; falta importá-las.", "Os nomes seguem o padrão `<métrica>_score`.", "`precision_score` e `recall_score`."],
          comentario: "Todas as métricas do `sklearn.metrics` seguem o padrão `função(y_real, y_previsto)`.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Com o modelo já treinado, crie `matriz` (a matriz de confusão no teste, com o limiar padrão), `precisao`, `recall` e `f1`. Depois, com limiar de 0,3 sobre `predict_proba`, crie `recall_03`.",
          inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
`,
          testes: [
            ["pv = modelo.predict(X_te)\nassert np.array_equal(np.asarray(matriz), confusion_matrix(y_te, pv))", "`matriz` no teste, com o limiar padrão"],
            ["assert abs(precisao - precision_score(y_te, pv)) < 1e-9 and abs(recall - recall_score(y_te, pv)) < 1e-9 and abs(f1 - f1_score(y_te, pv)) < 1e-9", "`precisao`, `recall` e `f1` corretos"],
            ["p3 = (modelo.predict_proba(X_te)[:, 1] >= 0.3).astype(int)\nassert abs(recall_03 - recall_score(y_te, p3)) < 1e-9 and recall_03 > recall", "`recall_03` com limiar 0,3 (maior que o recall padrão)"],
          ],
          dicas: ["`prev = modelo.predict(X_te)` e depois `confusion_matrix(y_te, prev)`.", "As outras métricas recebem os mesmos dois argumentos.", "`prev_03 = (modelo.predict_proba(X_te)[:, 1] >= 0.3).astype(int)`."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)

prev = modelo.predict(X_te)
matriz = confusion_matrix(y_te, prev)
precisao = precision_score(y_te, prev)
recall = recall_score(y_te, prev)
f1 = f1_score(y_te, prev)
prev_03 = (modelo.predict_proba(X_te)[:, 1] >= 0.3).astype(int)
recall_03 = recall_score(y_te, prev_03)
print(matriz)
print(round(precisao, 3), round(recall, 3), round(f1, 3), round(recall_03, 3))
`,
          comentario: "Baixar o limiar aumenta o recall e, em geral, diminui a precisão. Qual ponto escolher depende do custo de cada erro, o tema da próxima lição.",
        },
      ],
    },
    {
      id: "roc-limiar",
      titulo: "Curva ROC, AUC e escolha do limiar",
      explicacao: [
        "Cada limiar gera uma matriz de confusão diferente. A **curva ROC** mostra todos ao mesmo tempo: no eixo x, a taxa de falsos positivos (FP / negativos reais); no eixo y, a taxa de verdadeiros positivos (o recall).",
        "A **AUC** (área sob a curva ROC) resume a capacidade do modelo de **ordenar** os casos: é a probabilidade de um positivo sorteado ao acaso receber uma nota maior que um negativo sorteado ao acaso. 0,5 = acaso; 1,0 = ordenação perfeita. Ela não depende de limiar.",
        "`roc_auc_score(y_real, probabilidades)`: passe as **probabilidades** (`predict_proba(X)[:, 1]`), não as classes. `roc_curve` devolve os pontos para o gráfico, e `RocCurveDisplay.from_predictions` desenha.",
        "**Escolher o limiar pelo custo**: se cada cliente perdido (FN) custa R$ 500 e cada desconto oferecido sem necessidade (FP) custa R$ 50, teste vários limiares e fique com o de menor custo total, 500·FN + 50·FP. O melhor limiar raramente é 0,5.",
      ],
      exemplo: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, roc_curve, confusion_matrix

df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
proba = modelo.predict_proba(X_te)[:, 1]
print("AUC:", round(roc_auc_score(y_te, proba), 3))

for limiar in [0.2, 0.3, 0.5, 0.7]:
    vn, fp, fn, vp = confusion_matrix(y_te, (proba >= limiar).astype(int)).ravel()
    print(f"limiar {limiar}: VP={vp:2} FP={fp:2} FN={fn:2}  custo = R$ {500 * fn + 50 * fp:,}")

fpr, tpr, _ = roc_curve(y_te, proba)
fig, ax = plt.subplots(figsize=(4.5, 4.5))
ax.plot(fpr, tpr, label="logística")
ax.plot([0, 1], [0, 1], "--", color="gray", label="acaso")
ax.set_xlabel("taxa de falsos positivos")
ax.set_ylabel("recall")
ax.legend()
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
df = pd.read_csv("clientes.csv")
X = df[["meses_contrato", "chamados_suporte", "atraso_pagamento"]]
m = LogisticRegression(max_iter=1000).fit(X, df["cancelou"])
print("AUC com classes:", round(roc_auc_score(df["cancelou"], m.predict(X)), 3))
print("AUC com probabilidades:", round(roc_auc_score(df["cancelou"], m.predict_proba(X)[:, 1]), 3))
`,
        explicacao: "Com `predict`, o modelo entrega só 0 ou 1 e a curva ROC vira um único ponto: a AUC calculada assim é bem menor e não mede a ordenação. A AUC precisa das **notas contínuas** (`predict_proba(X)[:, 1]` ou `decision_function`). O código não dá erro, o que torna o engano perigoso.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
from sklearn.metrics import roc_auc_score
print(roc_auc_score([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8]))
`,
          opcoes: ["0.75", "1.0", "0.5", "0.25"],
          resposta: 0,
          dicas: ["Compare cada positivo com cada negativo: são 2 × 2 = 4 pares.", "O positivo de nota 0,8 supera os dois negativos.", "O de 0,35 supera o 0,1, mas não o 0,4: 3 de 4 pares."],
          comentario: "A AUC é a fração de pares (positivo, negativo) ordenados corretamente. Ela só olha a ordem das notas, não os valores.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Um modelo tem AUC de 0,50 no teste. O que isso significa?",
          opcoes: ["Ele acerta metade dos casos, o que é bom", "Ele ordena os casos como se fosse ao acaso: não distingue positivos de negativos", "Ele é perfeito", "O limiar está em 0,5"],
          resposta: 1,
          dicas: ["A AUC é a chance de um positivo ter nota maior que um negativo.", "Uma moeda acertaria essa comparação 50% das vezes.", "0,5 é a diagonal da curva ROC."],
          comentario: "AUC abaixo de 0,5 indica um modelo que ordena ao contrário (às vezes um rótulo invertido no código).",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete o cálculo da AUC no teste.",
          codigo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
m = LogisticRegression(max_iter=1000).fit(X_tr, y_tr)
proba = m.___(X_te)[:, 1]
auc = roc_auc_score(___, proba)
print(round(auc, 3))
`,
          respostas: [["predict_proba"], ["y_te"]],
          testes: [["assert abs(auc - roc_auc_score(y_te, m.predict_proba(X_te)[:, 1])) < 1e-12 and auc > 0.65", "AUC com as probabilidades do teste"]],
          dicas: ["A AUC precisa de notas contínuas.", "O primeiro argumento são os rótulos reais.", "`predict_proba` e `y_te`."],
          comentario: "A AUC é a métrica mais usada para comparar classificadores binários, justamente por não depender de limiar.",
        },
        {
          tipo: "escrever", nivel: 3,
          enunciado: "Cada cliente que cancela sem ser abordado custa R$ 500 (FN); cada abordagem desnecessária custa R$ 50 (FP). Para os limiares `np.round(np.arange(0.1, 0.91, 0.05), 2)`, calcule o custo total no teste e guarde em `custos` (dicionário {limiar: custo}). Crie `melhor_limiar` (o de menor custo; em empate, o menor limiar) e `custo_minimo`.",
          inicial: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
proba = modelo.predict_proba(X_te)[:, 1]
`,
          testes: [
            [r`
esp = {}
for t in np.round(np.arange(0.1, 0.91, 0.05), 2):
    vn, fp, fn, vp = confusion_matrix(y_te, (proba >= t).astype(int), labels=[0, 1]).ravel()
    esp[float(t)] = 500 * fn + 50 * fp
assert len(custos) == len(esp) and all(abs(custos[k] - esp[k]) < 1e-9 for k in esp)
`, "`custos` com o custo de cada limiar (500 por FN e 50 por FP)"],
            ["mn = min(esp.values())\nassert abs(melhor_limiar - min(k for k in esp if esp[k] == mn)) < 1e-9 and custo_minimo == mn", "`melhor_limiar` e `custo_minimo` corretos"],
          ],
          dicas: ["Para cada limiar t: `prev = (proba >= t).astype(int)`.", "`vn, fp, fn, vp = confusion_matrix(y_te, prev, labels=[0, 1]).ravel()`: o `labels` garante a matriz 2 × 2 mesmo se uma classe não for prevista.", "`melhor_limiar = min(custos, key=custos.get)` devolve o primeiro limiar com o menor custo."],
          solucao: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
proba = modelo.predict_proba(X_te)[:, 1]

custos = {}
for limiar in np.round(np.arange(0.1, 0.91, 0.05), 2):
    prev = (proba >= limiar).astype(int)
    vn, fp, fn, vp = confusion_matrix(y_te, prev, labels=[0, 1]).ravel()
    custos[float(limiar)] = 500 * fn + 50 * fp
melhor_limiar = min(custos, key=custos.get)
custo_minimo = custos[melhor_limiar]
print(melhor_limiar, custo_minimo, "| limiar 0,5:", custos[0.5])
`,
          comentario: "Como perder um cliente custa 10 vezes mais que um desconto, compensa abordar muita gente: o melhor limiar fica bem abaixo de 0,5. Em produção, escolha o limiar com dados de validação, não com o teste final.",
        },
      ],
    },
    {
      id: "validacao-cruzada",
      titulo: "Validação cruzada",
      explicacao: [
        "Uma única divisão treino/teste depende da sorte: outra semente daria outra nota. A **validação cruzada k-fold** divide os dados em k partes (*folds*): treina em k − 1 e avalia na que sobrou, repetindo k vezes até cada parte ter sido avaliação uma vez. O resultado são k notas; reporte a **média e o desvio**.",
        "`cross_val_score(modelo, X, y, cv=5, scoring='roc_auc')` faz tudo em uma linha. Para classificação, `StratifiedKFold(n_splits=5, shuffle=True, random_state=0)` mantém a proporção das classes em cada fold.",
        "Use a validação cruzada para **comparar modelos e escolher hiperparâmetros**, e guarde um conjunto de teste final, intocado, para a nota que vai no relatório.",
        "Em séries temporais, a validação cruzada comum vaza o futuro para o passado. Use `TimeSeriesSplit`, que sempre treina no passado e testa no futuro.",
        "Os valores de `scoring` são nomes como `'accuracy'`, `'roc_auc'`, `'f1'`, `'r2'` e `'neg_mean_absolute_error'`. Erros aparecem com sinal negativo porque o scikit-learn sempre maximiza.",
      ],
      exemplo: r`
import pandas as pd
from sklearn.model_selection import cross_val_score, StratifiedKFold, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X, y = df[cols], df["cancelou"]
modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))

print("uma divisão por semente:")
for s in range(5):
    a, b, c, d = train_test_split(X, y, test_size=0.25, random_state=s, stratify=y)
    print(" semente", s, "acurácia =", round(modelo.fit(a, c).score(b, d), 3))

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
notas = cross_val_score(modelo, X, y, cv=cv, scoring="roc_auc")
print("AUC por fold:", notas.round(3))
print(f"AUC = {notas.mean():.3f} ± {notas.std():.3f}")
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.model_selection import cross_val_score
from sklearn.linear_model import LinearRegression
df = pd.read_csv("clientes.csv")
X, y = df[["meses_contrato", "chamados_suporte"]], df["valor_mensal"]
mae = cross_val_score(LinearRegression(), X, y, cv=5, scoring="neg_mean_absolute_error")
print("MAE médio:", mae.mean())
`,
        explicacao: "O MAE saiu negativo. Não é erro: o scikit-learn sempre maximiza a nota, então as métricas de erro vêm com o sinal trocado (`neg_...`). Para relatar, inverta: `-mae.mean()`. Quem esquece costuma escolher o modelo errado, achando que \"o maior é o melhor\".",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Na validação cruzada com 5 folds, quantas vezes cada exemplo é usado para **avaliar** o modelo?",
          opcoes: ["Nenhuma", "Exatamente uma", "Cinco", "Depende da sorte"],
          resposta: 1,
          dicas: ["Os dados são divididos em 5 partes sem sobreposição.", "Cada rodada avalia em uma parte diferente.", "Cada parte é avaliação uma única vez."],
          comentario: "Cada exemplo é avaliado uma vez e usado no treino 4 vezes. Assim, todos os dados contribuem tanto para treinar quanto para avaliar.",
        },
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
from sklearn.model_selection import KFold
tamanhos = [len(teste) for _, teste in KFold(n_splits=5).split(list(range(10)))]
print(tamanhos)
`,
          opcoes: ["[2, 2, 2, 2, 2]", "[8, 8, 8, 8, 8]", "[5, 5]", "[10]"],
          resposta: 0,
          dicas: ["`split` gera pares (índices de treino, índices de teste).", "O código mede o tamanho da parte de teste.", "10 itens em 5 folds."],
          comentario: "Cada rodada treina em 8 itens e testa em 2. Sem `shuffle=True`, os folds são blocos consecutivos, o que é ruim se os dados estiverem ordenados.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete a validação cruzada estratificada de 5 folds, medindo a AUC.",
          codigo: r`
import pandas as pd
from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
X, y = df[["meses_contrato", "chamados_suporte", "atraso_pagamento"]], df["cancelou"]
cv = StratifiedKFold(n_splits=___, shuffle=True, random_state=0)
notas = cross_val_score(LogisticRegression(max_iter=1000), X, y, cv=cv, scoring="___")
print(notas.round(3), round(notas.mean(), 3))
`,
          respostas: [["5"], ["roc_auc"]],
          testes: [["assert len(notas) == 5 and 0.6 < notas.mean() < 1", "5 notas de AUC"]],
          dicas: ["O número de folds pedido.", "O nome da métrica de área sob a curva ROC no scikit-learn.", "`5` e `roc_auc`."],
          comentario: "Sempre reporte o desvio junto com a média: ele mostra o quanto a nota varia de uma amostra para outra.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Compare, por validação cruzada (`StratifiedKFold(n_splits=5, shuffle=True, random_state=0)` e `scoring='roc_auc'`), uma regressão logística (num pipeline com `StandardScaler`, `max_iter=1000`) e uma `RandomForestClassifier(n_estimators=200, min_samples_leaf=5, random_state=0)`. Crie `notas`, um dicionário {`\"logistica\"`: AUC média, `\"floresta\"`: AUC média}, e `melhor`.",
          inicial: r`
import pandas as pd
from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X, y = df[cols], df["cancelou"]
`,
          testes: [
            [r`
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
el = cross_val_score(make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)), X, y, cv=cv, scoring="roc_auc").mean()
ef = cross_val_score(RandomForestClassifier(n_estimators=200, min_samples_leaf=5, random_state=0), X, y, cv=cv, scoring="roc_auc").mean()
assert sorted(notas) == ["floresta", "logistica"] and abs(notas["logistica"] - el) < 1e-9 and abs(notas["floresta"] - ef) < 1e-9, notas
`, "`notas` com a AUC média de cada modelo"],
            ["assert melhor == ('logistica' if el >= ef else 'floresta'), melhor", "`melhor` deve ser o de maior AUC média"],
          ],
          dicas: ["Crie o `cv` uma vez e use nos dois modelos, para comparar nos mesmos folds.", "`cross_val_score(modelo, X, y, cv=cv, scoring='roc_auc').mean()`.", "`melhor = max(notas, key=notas.get)`."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X, y = df[cols], df["cancelou"]

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
modelos = {
    "logistica": make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)),
    "floresta": RandomForestClassifier(n_estimators=200, min_samples_leaf=5, random_state=0),
}
notas = {nome: cross_val_score(m, X, y, cv=cv, scoring="roc_auc").mean() for nome, m in modelos.items()}
melhor = max(notas, key=notas.get)
print({k: round(v, 3) for k, v in notas.items()}, melhor)
`,
          comentario: "Usar os mesmos folds para todos os modelos torna a comparação justa: as diferenças vêm dos modelos, não da sorte na divisão.",
        },
      ],
    },
    {
      id: "pipelines",
      titulo: "Pipelines e busca de hiperparâmetros",
      explicacao: [
        "Um **Pipeline** encadeia pré-processamento e modelo num único objeto. `fit` ajusta cada passo em sequência, só com os dados recebidos; `predict` aplica os mesmos passos aos dados novos. Na validação cruzada, o pré-processamento é refeito dentro de cada fold, o que **elimina o vazamento**.",
        "O **ColumnTransformer** aplica transformações diferentes a grupos de colunas. Ele recebe uma lista de trios (nome, transformação, colunas): por exemplo, imputação pela mediana e padronização para as numéricas, e `OneHotEncoder` para as categóricas. Colocado como primeiro passo de um `Pipeline`, seguido do modelo, ele forma um objeto único que vai dos dados crus à previsão (veja o experimento).",
        "O **GridSearchCV** testa todas as combinações de uma grade de hiperparâmetros com validação cruzada e fica com a melhor. Os parâmetros de um passo do pipeline são nomeados `passo__parametro`: `{'modelo__C': [0.01, 0.1, 1, 10]}`.",
        "Depois do `fit`, `busca.best_params_` traz a melhor combinação, `busca.best_score_` a nota média da validação cruzada e `busca.best_estimator_` o pipeline já retreinado com todos os dados de treino. A própria `busca` tem `predict` e `predict_proba`.",
      ],
      exemplo: r`
import pandas as pd
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps"]
cat = ["plano", "regiao"]
X, y = df[num + cat], df["cancelou"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

pre = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat),
])
pipe = Pipeline([("pre", pre), ("modelo", LogisticRegression(max_iter=1000))])

busca = GridSearchCV(pipe, {"modelo__C": [0.01, 0.1, 1, 10]}, cv=5, scoring="roc_auc")
busca.fit(X_tr, y_tr)
print("melhor C:", busca.best_params_, " AUC (validação cruzada):", round(busca.best_score_, 3))
print("AUC no teste:", round(roc_auc_score(y_te, busca.predict_proba(X_te)[:, 1]), 3))
print(pd.DataFrame(busca.cv_results_)[["param_modelo__C", "mean_test_score", "std_test_score"]].round(3))
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.model_selection import GridSearchCV
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
X, y = df[["meses_contrato", "chamados_suporte"]], df["cancelou"]
pipe = Pipeline([("escala", StandardScaler()), ("modelo", LogisticRegression())])
GridSearchCV(pipe, {"C": [0.1, 1, 10]}, cv=5).fit(X, y)
`,
        explicacao: "Dentro de um pipeline, o parâmetro precisa do nome do passo: `Invalid parameter 'C' for estimator Pipeline`. Escreva `{'modelo__C': [0.1, 1, 10]}`, com **dois** sublinhados entre o nome do passo e o parâmetro. Para ver todos os nomes válidos: `pipe.get_params().keys()`.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Por que colocar o `StandardScaler` dentro do pipeline, em vez de aplicá-lo antes da validação cruzada?",
          opcoes: ["Porque fica mais rápido", "Porque assim a média e o desvio são recalculados só com o treino de cada fold, sem vazar informação dos dados de avaliação", "Porque o GridSearchCV não aceita dados padronizados", "Não faz diferença"],
          resposta: 1,
          dicas: ["Pense no que o scaler aprende no `fit`.", "Na validação cruzada, cada fold tem uma parte de avaliação.", "A parte de avaliação não deveria influenciar o treino."],
          comentario: "O pipeline garante que cada fold simula fielmente o uso real: aprender tudo com o passado e aplicar no novo.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete a grade para testar o parâmetro `C` do passo `modelo` e rode a busca.",
          codigo: r`
import pandas as pd
from sklearn.model_selection import GridSearchCV
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
X, y = df[["meses_contrato", "chamados_suporte", "atraso_pagamento"]], df["cancelou"]
pipe = Pipeline([("escala", StandardScaler()), ("modelo", LogisticRegression(max_iter=1000))])
grade = {"___": [0.01, 0.1, 1, 10]}
busca = GridSearchCV(pipe, grade, cv=5, scoring="roc_auc").___(X, y)
print(busca.best_params_)
`,
          respostas: [["modelo__C"], ["fit"]],
          testes: [["assert 'modelo__C' in busca.best_params_ and len(busca.cv_results_['params']) == 4", "Grade com `modelo__C` (4 valores) e busca ajustada"]],
          dicas: ["Nome do passo + dois sublinhados + nome do parâmetro.", "O passo da regressão logística se chama `modelo`.", "`modelo__C` e `fit`."],
          comentario: "`C` é o inverso da força da regularização na regressão logística: C pequeno = regularização forte.",
        },
        {
          tipo: "corrigir", nivel: 2,
          enunciado: "A busca dá erro por causa do nome do parâmetro. Corrija.",
          inicial: r`
import pandas as pd
from sklearn.model_selection import GridSearchCV
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier
df = pd.read_csv("clientes.csv")
X, y = df[["meses_contrato", "chamados_suporte", "atraso_pagamento"]], df["cancelou"]
pipe = Pipeline([("escala", StandardScaler()), ("arvore", DecisionTreeClassifier(random_state=0))])
busca = GridSearchCV(pipe, {"arvore_max_depth": [2, 3, 4, 6]}, cv=5, scoring="roc_auc")
busca.fit(X, y)
print(busca.best_params_)
`,
          testes: [["assert set(busca.best_params_) == {'arvore__max_depth'} and len(busca.cv_results_['params']) == 4", "A busca deve testar `arvore__max_depth` com 4 valores"]],
          dicas: ["Leia a mensagem: o parâmetro não foi encontrado no pipeline.", "Entre o nome do passo e o do parâmetro vão dois sublinhados.", "`arvore__max_depth`."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import GridSearchCV
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier
df = pd.read_csv("clientes.csv")
X, y = df[["meses_contrato", "chamados_suporte", "atraso_pagamento"]], df["cancelou"]
pipe = Pipeline([("escala", StandardScaler()), ("arvore", DecisionTreeClassifier(random_state=0))])
busca = GridSearchCV(pipe, {"arvore__max_depth": [2, 3, 4, 6]}, cv=5, scoring="roc_auc")
busca.fit(X, y)
print(busca.best_params_)
`,
          comentario: "O `StandardScaler` é inútil para árvores, mas inofensivo. Ele está aqui só para mostrar o padrão de nomes num pipeline com vários passos.",
        },
        {
          tipo: "escrever", nivel: 3,
          enunciado: "Monte `pipe`: um `Pipeline` com um `ColumnTransformer` (numéricas: imputação pela mediana + `StandardScaler`; categóricas: `OneHotEncoder(handle_unknown='ignore')`) seguido de uma `LogisticRegression(max_iter=1000)`. Ajuste no treino e crie `auc_teste`.",
          inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps"]
cat = ["plano", "regiao"]
X_tr, X_te, y_tr, y_te = train_test_split(df[num + cat], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
`,
          testes: [
            ["assert type(pipe).__name__ == 'Pipeline' and type(pipe.steps[0][1]).__name__ == 'ColumnTransformer' and type(pipe.steps[-1][1]).__name__ == 'LogisticRegression'", "`pipe` = ColumnTransformer + LogisticRegression"],
            ["assert hasattr(pipe.steps[-1][1], 'coef_') and pipe.steps[-1][1].coef_.shape[1] == 14", "O pipeline deve ser ajustado: 6 numéricas + 8 colunas one-hot"],
            ["assert abs(auc_teste - roc_auc_score(y_te, pipe.predict_proba(X_te)[:, 1])) < 1e-12 and auc_teste > 0.7", "`auc_teste` no teste"],
          ],
          dicas: ["`pre = ColumnTransformer([('num', make_pipeline(SimpleImputer(strategy='median'), StandardScaler()), num), ('cat', OneHotEncoder(handle_unknown='ignore'), cat)])`.", "`pipe = Pipeline([('pre', pre), ('modelo', LogisticRegression(max_iter=1000))])` e depois `pipe.fit(X_tr, y_tr)`.", "O pipeline recebe o DataFrame bruto, com ausentes e texto."],
          solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps"]
cat = ["plano", "regiao"]
X_tr, X_te, y_tr, y_te = train_test_split(df[num + cat], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])

pre = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat),
])
pipe = Pipeline([("pre", pre), ("modelo", LogisticRegression(max_iter=1000))])
pipe.fit(X_tr, y_tr)
auc_teste = roc_auc_score(y_te, pipe.predict_proba(X_te)[:, 1])
print(round(auc_teste, 3))
`,
          comentario: "Esse pipeline recebe dados crus, com ausentes e texto, e entrega probabilidades. É o formato que se coloca em produção: um único objeto que sabe preparar os dados e prever.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "pipeline-completo",
      titulo: "Pipeline com busca de hiperparâmetros",
      enunciado: [
        "Monte um pipeline completo para prever `cancelou`, com `ColumnTransformer` para as colunas numéricas (`num`) e categóricas (`cat`), e escolha o modelo com `GridSearchCV`.",
        "A busca deve usar `cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=0)`, `scoring='roc_auc'` e testar **pelo menos dois modelos ou quatro combinações** de hiperparâmetros (dica: a grade pode ser uma lista de dicionários, um por modelo, trocando o passo `modelo`).",
        "Deixe disponíveis `busca` (ajustada no treino), `auc_cv` (`busca.best_score_`) e `auc_teste` (AUC da `busca` no teste), que deve passar de 0,75.",
      ],
      inicial: r`
import pandas as pd
from sklearn.model_selection import train_test_split, GridSearchCV, StratifiedKFold
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score
df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps"]
cat = ["plano", "regiao"]
X_tr, X_te, y_tr, y_te = train_test_split(df[num + cat], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
`,
      testes: [
        ["assert type(busca).__name__ == 'GridSearchCV' and hasattr(busca, 'best_estimator_')", "`busca` deve ser um GridSearchCV ajustado"],
        ["assert len(busca.cv_results_['params']) >= 4 and busca.scoring == 'roc_auc' and busca.n_splits_ == 5", "Pelo menos 4 combinações, AUC e 5 folds"],
        ["assert type(busca.best_estimator_).__name__ == 'Pipeline' and any(type(s).__name__ == 'ColumnTransformer' for _, s in busca.best_estimator_.steps)", "O estimador deve ser um Pipeline com ColumnTransformer"],
        ["assert abs(auc_cv - busca.best_score_) < 1e-12 and abs(auc_teste - roc_auc_score(y_te, busca.predict_proba(X_te)[:, 1])) < 1e-12", "`auc_cv` e `auc_teste` corretos"],
        ["assert auc_teste > 0.75, auc_teste", "A AUC no teste deve passar de 0,75"],
      ],
      dicas: ["Comece pelo `pre` do exercício anterior e um `Pipeline([('pre', pre), ('modelo', LogisticRegression(max_iter=1000))])`.", "Grade com dois modelos: `[{'modelo': [LogisticRegression(max_iter=1000)], 'modelo__C': [0.1, 1, 10]}, {'modelo': [RandomForestClassifier(random_state=0)], 'modelo__min_samples_leaf': [3, 10]}]`.", "`busca = GridSearchCV(pipe, grade, cv=cv, scoring='roc_auc').fit(X_tr, y_tr)`."],
      solucao: r`
import pandas as pd
from sklearn.model_selection import train_test_split, GridSearchCV, StratifiedKFold
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score
df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps"]
cat = ["plano", "regiao"]
X_tr, X_te, y_tr, y_te = train_test_split(df[num + cat], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])

pre = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat),
])
pipe = Pipeline([("pre", pre), ("modelo", LogisticRegression(max_iter=1000))])
grade = [
    {"modelo": [LogisticRegression(max_iter=1000)], "modelo__C": [0.03, 0.1, 1, 10]},
    {"modelo": [RandomForestClassifier(n_estimators=150, random_state=0)], "modelo__min_samples_leaf": [3, 10]},
]
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
busca = GridSearchCV(pipe, grade, cv=cv, scoring="roc_auc").fit(X_tr, y_tr)

auc_cv = busca.best_score_
auc_teste = roc_auc_score(y_te, busca.predict_proba(X_te)[:, 1])
print(busca.best_params_)
print("AUC validação cruzada:", round(auc_cv, 3), " AUC teste:", round(auc_teste, 3))
`,
      comentario: "A nota da validação cruzada guiou a escolha; a do teste confirma, uma única vez, que ela se sustenta em dados inéditos. Se as duas ficarem muito distantes, desconfie de vazamento ou de uma escolha feita olhando o teste.",
    },
    {
      id: "campanha-retencao",
      titulo: "Limiar que maximiza o lucro da campanha",
      enunciado: [
        "Uma campanha de retenção oferece um desconto aos clientes apontados pelo modelo. Cada abordagem custa R$ 80. Se o cliente ia cancelar, a abordagem o retém em 40% dos casos, preservando R$ 600 de margem.",
        "Lucro para um limiar: 0,4 × 600 × VP − 80 × (VP + FP), em que VP e FP são contados no teste.",
        "Usando o `pipe` já treinado, calcule o lucro para os limiares `np.round(np.arange(0.05, 0.96, 0.05), 2)`. Crie `lucros` ({limiar: lucro}), `limiar` (o de maior lucro; em empate, o menor), `lucro` (o máximo) e `contatados` (quantos clientes do teste seriam abordados com esse limiar).",
      ],
      inicial: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps"]
cat = ["plano", "regiao"]
X_tr, X_te, y_tr, y_te = train_test_split(df[num + cat], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
pre = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat),
])
pipe = Pipeline([("pre", pre), ("modelo", LogisticRegression(max_iter=1000))]).fit(X_tr, y_tr)
`,
      testes: [
        [r`
pr = pipe.predict_proba(X_te)[:, 1]
yv = y_te.to_numpy()
esp = {}
for t in np.round(np.arange(0.05, 0.96, 0.05), 2):
    alvo = pr >= t
    vp = int((alvo & (yv == 1)).sum())
    fp = int((alvo & (yv == 0)).sum())
    esp[float(t)] = 0.4 * 600 * vp - 80 * (vp + fp)
assert len(lucros) == len(esp) and all(abs(lucros[k] - esp[k]) < 1e-6 for k in esp), lucros
`, "`lucros` para cada limiar"],
        ["mx = max(esp.values())\nlb = min(k for k in esp if abs(esp[k] - mx) < 1e-9)\nassert abs(limiar - lb) < 1e-9 and abs(lucro - mx) < 1e-6, (limiar, lucro)", "`limiar` e `lucro` máximos"],
        ["assert contatados == int((pr >= lb).sum()), contatados", "`contatados` com o limiar escolhido"],
      ],
      dicas: ["`proba = pipe.predict_proba(X_te)[:, 1]`.", "Para cada limiar: `alvo = proba >= t`, `vp = (alvo & (y_te == 1)).sum()`, `fp = (alvo & (y_te == 0)).sum()`.", "`limiar = max(lucros, key=lucros.get)` devolve o primeiro (menor) limiar com o lucro máximo."],
      solucao: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps"]
cat = ["plano", "regiao"]
X_tr, X_te, y_tr, y_te = train_test_split(df[num + cat], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
pre = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat),
])
pipe = Pipeline([("pre", pre), ("modelo", LogisticRegression(max_iter=1000))]).fit(X_tr, y_tr)

proba = pipe.predict_proba(X_te)[:, 1]
real = y_te.to_numpy()
lucros = {}
for t in np.round(np.arange(0.05, 0.96, 0.05), 2):
    alvo = proba >= t
    vp = (alvo & (real == 1)).sum()
    fp = (alvo & (real == 0)).sum()
    lucros[float(t)] = 0.4 * 600 * vp - 80 * (vp + fp)
limiar = max(lucros, key=lucros.get)
lucro = lucros[limiar]
contatados = int((proba >= limiar).sum())
print(limiar, round(lucro, 2), contatados, "de", len(real))
`,
      comentario: "Abordar todo mundo dá prejuízo; não abordar ninguém dá zero. O modelo cria valor ao concentrar a campanha onde o risco é alto. Essa conta, e não a acurácia, é o que convence a diretoria a usar o modelo.",
    },
  ],
}));
