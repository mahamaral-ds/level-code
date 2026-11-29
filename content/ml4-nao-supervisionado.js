Ensaio.modulo((r) => ({
  id: "ml4",
  trilha: "ml",
  ordem: 4,
  titulo: "Não supervisionado e projeto de ponta a ponta",
  resumo: "Agrupamento com K-means e silhueta, redução de dimensionalidade com PCA, engenharia de atributos sem vazamento e o ciclo completo de um projeto: do problema de negócio ao modelo salvo e explicado.",
  arquivos: Ensaio.arquivosDS("fornecedores_perf.csv", "entregas.csv", "clientes.csv"),
  licoes: [
    {
      id: "kmeans",
      titulo: "Agrupamento com K-means",
      explicacao: [
        "No **aprendizado não supervisionado** não há alvo. O **agrupamento** (*clustering*) procura grupos de exemplos parecidos entre si: segmentos de clientes, perfis de fornecedores, tipos de pedido.",
        "O **K-means** escolhe k centros e alterna dois passos até estabilizar: atribui cada ponto ao centro mais próximo e move cada centro para a média dos seus pontos. Você escolhe k. Use `n_init=10` para repetir com vários começos e ficar com o melhor, e `random_state` para reproduzir.",
        "Como ele mede **distâncias**, a escala importa muito: sem padronizar, uma coluna em milhares de reais domina outra em dias. Use sempre `StandardScaler` antes.",
        "Para escolher k:\n- o **método do cotovelo** olha a inércia (`inertia_`, a soma das distâncias ao quadrado até o centro), que sempre cai com k: procure o ponto em que ela para de cair muito;\n- a **silhueta** (`silhouette_score`, de −1 a 1) mede o quanto cada ponto está mais perto do próprio grupo que do vizinho. Quanto maior, mais bem separados os grupos.",
        "O resultado só vale alguma coisa quando os grupos são **interpretáveis**: calcule a média de cada variável por grupo e dê nomes de negócio a eles.",
        "O arquivo `fornecedores_perf.csv` tem 48 fornecedores fictícios com volume anual (R$ mil), prazo médio (dias), taxa de atraso, nota de qualidade e preço relativo à média do mercado.",
      ],
      exemplo: r`
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]
print(df[cols].describe().round(2).loc[["mean", "std"]])
Z = StandardScaler().fit_transform(df[cols])

for k in range(2, 7):
    km = KMeans(n_clusters=k, n_init=10, random_state=0).fit(Z)
    print(f"k={k}  inércia = {km.inertia_:6.1f}  silhueta = {silhouette_score(Z, km.labels_):.3f}")

km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(Z)
df["grupo"] = km.labels_
print(df.groupby("grupo")[cols].mean().round(2))
print(df["grupo"].value_counts().sort_index())
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.cluster import KMeans
df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(df[cols])
df["grupo"] = km.labels_
print(df.groupby("grupo")[cols].mean().round(2))
`,
        explicacao: "Sem padronizar, o volume anual (centenas de milhares) domina todas as distâncias, e o agrupamento vira só \"fornecedores grandes, médios e pequenos\". Taxa de atraso e qualidade, em escalas de 0 a 1 e de 0 a 10, praticamente não contam. Padronize com `StandardScaler` para que cada variável pese igual.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Por que padronizar as variáveis antes do K-means?",
          opcoes: ["Porque o K-means não aceita números negativos", "Porque ele usa distâncias, e variáveis com valores maiores dominariam o agrupamento", "Porque deixa o algoritmo supervisionado", "Não é necessário"],
          resposta: 1,
          dicas: ["Como o K-means decide quem é parecido com quem?", "Uma diferença de R$ 100 mil e uma de 2 dias entram na mesma conta de distância.", "Padronizar põe todas as variáveis na mesma escala."],
          comentario: "Qualquer algoritmo baseado em distância (K-means, KNN, DBSCAN) precisa de escala comparável entre as variáveis.",
        },
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
from sklearn.cluster import KMeans
km = KMeans(n_clusters=2, n_init=10, random_state=0).fit([[1], [2], [10], [11]])
print(sorted(km.cluster_centers_.ravel().round(1).tolist()))
`,
          opcoes: ["[1.5, 10.5]", "[1.0, 11.0]", "[2.0, 10.0]", "[6.0, 6.0]"],
          resposta: 0,
          dicas: ["Há dois grupos naturais de pontos.", "O centro de cada grupo é a média dos seus pontos.", "(1 + 2)/2 e (10 + 11)/2."],
          comentario: "O número dos grupos (0 ou 1) é arbitrário e pode mudar entre execuções. Por isso o código ordena os centros antes de imprimir.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para medir a silhueta do agrupamento em 3 grupos.",
          codigo: r`
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]
Z = StandardScaler().fit_transform(df[cols])
km = KMeans(n_clusters=___, n_init=10, random_state=0).fit(Z)
nota = silhouette_score(Z, km.___)
print(round(nota, 3))
`,
          respostas: [["3"], ["labels_"]],
          testes: [["assert km.n_clusters == 3 and abs(nota - silhouette_score(Z, km.labels_)) < 1e-12", "Silhueta do K-means com 3 grupos"]],
          dicas: ["O número de grupos pedido.", "Os rótulos aprendidos terminam com `_`.", "`3` e `labels_`."],
          comentario: "A silhueta compara cada ponto com o próprio grupo e com o grupo vizinho mais próximo, sem precisar de rótulos verdadeiros.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Padronize as 5 variáveis e, para k de 2 a 6, treine `KMeans(n_clusters=k, n_init=10, random_state=0)`. Crie `notas` ({k: silhueta}), `melhor_k` (o de maior silhueta) e `km`, o modelo treinado com `melhor_k`.",
          inicial: r`
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]
`,
          testes: [
            ["Z = StandardScaler().fit_transform(df[cols])\nesp = {k: silhouette_score(Z, KMeans(n_clusters=k, n_init=10, random_state=0).fit(Z).labels_) for k in range(2, 7)}\nassert sorted(notas) == list(range(2, 7)) and all(abs(notas[k] - esp[k]) < 1e-9 for k in esp)", "`notas` com a silhueta para k de 2 a 6, nos dados padronizados"],
            ["assert melhor_k == max(esp, key=esp.get), melhor_k", "`melhor_k` com a maior silhueta"],
            ["assert km.n_clusters == melhor_k and len(km.labels_) == len(df)", "`km` treinado com `melhor_k`"],
          ],
          dicas: ["`Z = StandardScaler().fit_transform(df[cols])`.", "No laço: `rotulos = KMeans(n_clusters=k, n_init=10, random_state=0).fit(Z).labels_` e `silhouette_score(Z, rotulos)`.", "`melhor_k = max(notas, key=notas.get)`."],
          solucao: r`
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]

Z = StandardScaler().fit_transform(df[cols])
notas = {}
for k in range(2, 7):
    rotulos = KMeans(n_clusters=k, n_init=10, random_state=0).fit(Z).labels_
    notas[k] = silhouette_score(Z, rotulos)
melhor_k = max(notas, key=notas.get)
km = KMeans(n_clusters=melhor_k, n_init=10, random_state=0).fit(Z)
print({k: round(v, 3) for k, v in notas.items()}, melhor_k)
`,
          comentario: "A silhueta aponta 3 grupos. Com dados reais, a resposta raramente é tão clara, e a utilidade para o negócio pesa tanto quanto a métrica.",
        },
      ],
    },
    {
      id: "pca",
      titulo: "Redução de dimensionalidade com PCA",
      explicacao: [
        "A **Análise de Componentes Principais** (PCA) cria novas variáveis, os **componentes**, que são combinações das originais. O primeiro componente é a direção de maior variação dos dados, o segundo a de maior variação restante (perpendicular ao primeiro), e assim por diante.",
        "Usos: **visualizar** dados de muitas dimensões num gráfico 2D, **comprimir** atributos correlacionados em poucos componentes e reduzir ruído antes de outro modelo.",
        "`explained_variance_ratio_` diz a fração da variância total que cada componente explica. `PCA(n_components=0.9)` escolhe sozinho quantos componentes são necessários para explicar 90%.",
        "`components_` mostra o peso de cada variável original em cada componente, o que ajuda a interpretá-los (\"o componente 1 é desempenho: atraso alto, qualidade baixa\").",
        "Como o K-means, a PCA depende da escala: padronize antes. E ela é não supervisionada, então não olha o alvo: a direção de maior variação nem sempre é a mais útil para prever.",
      ],
      exemplo: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans

df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]
Z = StandardScaler().fit_transform(df[cols])

pca = PCA().fit(Z)
print("variância explicada:", pca.explained_variance_ratio_.round(3))
print("acumulada:", np.cumsum(pca.explained_variance_ratio_).round(3))
print(pd.DataFrame(pca.components_[:2], columns=cols, index=["PC1", "PC2"]).round(2))

coords = PCA(n_components=2).fit_transform(Z)
grupos = KMeans(n_clusters=3, n_init=10, random_state=0).fit_predict(Z)
fig, ax = plt.subplots(figsize=(5.5, 4))
ax.scatter(coords[:, 0], coords[:, 1], c=grupos, cmap="viridis")
ax.set_xlabel("PC1")
ax.set_ylabel("PC2")
ax.set_title("48 fornecedores em 2 dimensões")
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.decomposition import PCA
df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]
pca = PCA().fit(df[cols])
print(pca.explained_variance_ratio_.round(4))
`,
        explicacao: "Sem padronizar, o primeiro componente explica quase 100% da variância, mas só porque o volume anual tem números enormes. A PCA \"descobriu\" a unidade de medida, não uma estrutura dos dados. Padronize antes, como no experimento.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
import numpy as np
from sklearn.decomposition import PCA
X = [[1, 2], [2, 4], [3, 6], [4, 8]]
print(np.round(PCA().fit(X).explained_variance_ratio_, 2).tolist())
`,
          opcoes: ["[1.0, 0.0]", "[0.5, 0.5]", "[0.8, 0.2]", "[2.0, 1.0]"],
          resposta: 0,
          dicas: ["A segunda coluna é sempre o dobro da primeira.", "Todos os pontos estão sobre uma reta.", "Uma única direção explica toda a variação."],
          comentario: "Variáveis perfeitamente correlacionadas carregam a mesma informação: um único componente basta. É a ideia de comprimir atributos redundantes.",
        },
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Qual afirmação sobre a PCA está correta?",
          opcoes: ["Ela usa o alvo para escolher os componentes mais úteis para prever", "Ela é não supervisionada: encontra as direções de maior variância sem olhar o alvo", "Ela sempre melhora a acurácia de um modelo", "Ela não depende da escala das variáveis"],
          resposta: 1,
          dicas: ["`PCA().fit(X)` recebe y?", "Ela olha só para a variação de X.", "Maior variação não é o mesmo que maior poder de previsão."],
          comentario: "Às vezes a informação que prevê o alvo está num componente de pouca variância, e descartá-lo piora o modelo. Valide sempre com e sem PCA.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para manter só os componentes necessários para explicar 90% da variância.",
          codigo: r`
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "valor_mensal", "chamados_suporte", "atraso_pagamento"]
Z = StandardScaler().fit_transform(df[cols])
pca = PCA(n_components=___).fit(Z)
print(pca.n_components_, pca.explained_variance_ratio_.sum().round(3))
`,
          respostas: [["0.9", "0.90"]],
          testes: [["assert pca.explained_variance_ratio_.sum() >= 0.9 and pca.explained_variance_ratio_[:-1].sum() < 0.9", "O número de componentes deve ser o mínimo para chegar a 90%"]],
          dicas: ["`n_components` aceita um inteiro ou uma fração.", "Uma fração entre 0 e 1 é interpretada como variância a explicar.", "`0.9`."],
          comentario: "Aqui as variáveis são pouco correlacionadas e os 4 componentes são necessários para chegar a 90%: a PCA só comprime bem quando há redundância entre as variáveis.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Padronize as 5 variáveis de `fornecedores_perf.csv` e ajuste uma PCA com todos os componentes. Crie `var_explicada` (o array `explained_variance_ratio_`), `n_90` (o menor número de componentes cuja variância acumulada chega a 90%) e `coords`, a projeção dos fornecedores nos 2 primeiros componentes (formato 48 × 2).",
          inicial: r`
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]
`,
          testes: [
            ["Z = StandardScaler().fit_transform(df[cols])\np = PCA().fit(Z)\nassert np.allclose(var_explicada, p.explained_variance_ratio_)", "`var_explicada` da PCA nos dados padronizados"],
            ["assert n_90 == int(np.argmax(np.cumsum(p.explained_variance_ratio_) >= 0.9) + 1), n_90", "`n_90`: componentes para chegar a 90%"],
            ["assert np.shape(coords) == (48, 2) and np.allclose(np.abs(coords), np.abs(p.transform(Z)[:, :2]))", "`coords`: projeção nos 2 primeiros componentes"],
          ],
          dicas: ["`Z = StandardScaler().fit_transform(df[cols])` e `pca = PCA().fit(Z)`.", "`acum = np.cumsum(var_explicada)`; o primeiro índice com `acum >= 0.9` é `np.argmax(acum >= 0.9)`, e o número de componentes é esse índice + 1.", "`coords = pca.transform(Z)[:, :2]`."],
          solucao: r`
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]

Z = StandardScaler().fit_transform(df[cols])
pca = PCA().fit(Z)
var_explicada = pca.explained_variance_ratio_
acumulada = np.cumsum(var_explicada)
n_90 = int(np.argmax(acumulada >= 0.9) + 1)
coords = pca.transform(Z)[:, :2]
print(var_explicada.round(3), acumulada.round(3), n_90)
`,
          comentario: "O primeiro componente sozinho explica mais da metade da variação: as 5 variáveis andam muito juntas, porque os perfis de fornecedor são bem marcados.",
        },
      ],
    },
    {
      id: "engenharia-atributos",
      titulo: "Engenharia de atributos e vazamento",
      explicacao: [
        "Os melhores ganhos de um modelo costumam vir de **atributos melhores**, não de algoritmos mais sofisticados. Engenharia de atributos é transformar o conhecimento do negócio em colunas:\n- **datas**: mês, dia da semana, fim de mês, dias desde o último pedido (`df['data'].dt.month`, `.dt.dayofweek`);\n- **razões**: valor por kg, chamados por mês de contrato;\n- **indicadores**: `(df['modal'] == 'aéreo').astype(int)`;\n- **histórico agregado**: a taxa de atraso **passada** do fornecedor.",
        "**Vazamento pelo alvo** (*target leakage*): um atributo que só é conhecido depois do resultado, ou que é calculado a partir dele. Exemplos: usar `dias_entrega` para prever `atrasou`, ou a \"data de cancelamento\" para prever cancelamento. O modelo fica perfeito no teste e inútil na prática.",
        "Agregados do alvo (como a taxa de atraso do fornecedor) precisam ser calculados **só com o treino** ou só com o passado de cada linha. Calculados com a base inteira, eles carregam a resposta do teste para dentro do modelo.",
        "A pergunta que evita quase todo vazamento: **\"no momento em que vou fazer a previsão, eu já teria este dado?\"**",
      ],
      exemplo: r`
import pandas as pd

df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["mes"] = df["data"].dt.month
df["dia_semana"] = df["data"].dt.dayofweek
df["valor_por_kg"] = df["valor_pedido"] / df["peso_kg"]
df["eh_aereo"] = (df["modal"] == "aéreo").astype(int)
df["km_por_dia_prometido"] = df["distancia_km"] / df["prazo_prometido"]
print(df[["data", "mes", "dia_semana", "valor_por_kg", "eh_aereo", "km_por_dia_prometido"]].head().round(1))

# histórico do fornecedor calculado só com o passado de cada pedido
df = df.sort_values("data")
df["taxa_atraso_passada"] = (
    df.groupby("fornecedor")["atrasou"]
      .transform(lambda s: s.shift(1).expanding().mean())
)
print(df[["data", "fornecedor", "atrasou", "taxa_atraso_passada"]].tail(6).round(2))
`,
      erro: {
        codigo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
df = pd.read_csv("entregas.csv")
X = df[["distancia_km", "peso_kg", "dias_entrega"]]
X_tr, X_te, y_tr, y_te = train_test_split(X, df["atrasou"], test_size=0.25, random_state=42)
print("acurácia:", DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr).score(X_te, y_te))
`,
        explicacao: "Uma acurácia quase perfeita deveria acender o alerta: `dias_entrega` só é conhecido **depois** da entrega, e `atrasou` é calculado a partir dele. O modelo aprendeu a regra de cálculo, não a prever. Resultados bons demais são, com muita frequência, vazamento.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Você quer prever, no momento da venda, se um cliente vai cancelar em 3 meses. Qual destes atributos causa **vazamento**?",
          opcoes: ["Meses de contrato até a data da venda", "Número de chamados de suporte nos últimos 30 dias", "Motivo do cancelamento informado pelo cliente", "Plano contratado"],
          resposta: 2,
          dicas: ["Quais informações existem no momento da venda?", "Um dos atributos só existe para quem já cancelou.", "O motivo do cancelamento é registrado depois do cancelamento."],
          comentario: "O motivo do cancelamento só é preenchido para quem cancelou, então praticamente revela o alvo. Na base de treino o modelo parece genial; em produção, o campo está sempre vazio.",
        },
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída? (1º de março de 2024 foi uma sexta-feira.)",
          codigo: r`
import pandas as pd
d = pd.to_datetime(pd.Series(["2024-03-01"]))
print(d.dt.month[0], d.dt.dayofweek[0])
`,
          opcoes: ["3 4", "3 5", "1 4", "3 6"],
          resposta: 0,
          dicas: ["Março é o mês 3.", "Em `dayofweek`, segunda-feira = 0.", "Sexta-feira = 4."],
          comentario: "Dia da semana e mês capturam sazonalidades; para modelos lineares, vale transformá-los em categorias (one-hot), já que \"domingo = 6\" não é \"três vezes quinta\".",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para criar o valor por kg e o mês do pedido.",
          codigo: r`
import pandas as pd
df = pd.read_csv("entregas.csv", parse_dates=["data"])
df["valor_por_kg"] = df["valor_pedido"] / df["___"]
df["mes"] = df["data"].dt.___
print(df[["valor_por_kg", "mes"]].head(3).round(2))
`,
          respostas: [["peso_kg"], ["month"]],
          testes: [["assert np.allclose(df['valor_por_kg'], df['valor_pedido'] / df['peso_kg']) and df['mes'].between(1, 12).all() and df['mes'].nunique() == 12", "`valor_por_kg` e `mes` (1 a 12)"]],
          dicas: ["A coluna de peso termina com `_kg`.", "O acessor `.dt` tem atributos em inglês.", "`peso_kg` e `month`."],
          comentario: "`parse_dates` na leitura já entrega a coluna como data. Sem isso, `.dt` dá erro porque a coluna é texto.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Monte o DataFrame `X` para prever `atrasou` **sem vazamento**, com: `distancia_km`, `peso_kg`, `prazo_prometido`, `mes` (do pedido), `eh_aereo` (1 se o modal for aéreo) e uma coluna 0/1 para cada fornecedor (`pd.get_dummies(df['fornecedor'], prefix='forn', dtype=int)`). Crie também `y`.",
          inicial: r`
import pandas as pd
df = pd.read_csv("entregas.csv", parse_dates=["data"])
`,
          testes: [
            ["assert not {'dias_entrega', 'atrasou', 'pedido'} & set(X.columns), list(X.columns)", "X não pode ter dias_entrega, atrasou nem pedido"],
            ["assert {'distancia_km', 'peso_kg', 'prazo_prometido', 'mes', 'eh_aereo'} <= set(X.columns)", "X deve ter distancia_km, peso_kg, prazo_prometido, mes e eh_aereo"],
            ["assert sorted(c for c in X.columns if c.startswith('forn_')) == sorted('forn_' + f for f in df['fornecedor'].unique())", "Uma coluna `forn_...` por fornecedor"],
            ["assert X.shape[0] == 300 and (X['eh_aereo'] == (df['modal'] == 'aéreo')).all() and (X['mes'] == df['data'].dt.month).all() and (y == df['atrasou']).all()", "Valores de eh_aereo, mes e y corretos"],
            ["assert all(pd.api.types.is_numeric_dtype(t) for t in X.dtypes)", "Todas as colunas de X devem ser numéricas"],
          ],
          dicas: ["Comece com `X = df[['distancia_km', 'peso_kg', 'prazo_prometido']].copy()`.", "`X['mes'] = df['data'].dt.month` e `X['eh_aereo'] = (df['modal'] == 'aéreo').astype(int)`.", "Junte as colunas de fornecedor com `pd.concat([X, pd.get_dummies(...)], axis=1)`."],
          solucao: r`
import pandas as pd
df = pd.read_csv("entregas.csv", parse_dates=["data"])

X = df[["distancia_km", "peso_kg", "prazo_prometido"]].copy()
X["mes"] = df["data"].dt.month
X["eh_aereo"] = (df["modal"] == "aéreo").astype(int)
X = pd.concat([X, pd.get_dummies(df["fornecedor"], prefix="forn", dtype=int)], axis=1)
y = df["atrasou"]
print(X.columns.tolist())
print(X.head(3))
`,
          comentario: "`.copy()` evita o aviso `SettingWithCopyWarning`: sem ele, o pandas não sabe se você quer alterar uma cópia ou o DataFrame original.",
        },
      ],
    },
    {
      id: "projeto-ponta-a-ponta",
      titulo: "Do problema ao modelo em produção",
      explicacao: [
        "Um projeto de ciência de dados segue um ciclo (o CRISP-DM é a versão mais conhecida):",
        "- **Entender o negócio**: qual decisão o modelo vai apoiar? Qual métrica de negócio importa (lucro, clientes retidos, horas economizadas)?\n- **Entender e preparar os dados**: análise exploratória, qualidade, vazamento.\n- **Modelar**: um baseline primeiro, depois modelos melhores, com validação cruzada.\n- **Avaliar**: métricas no teste, traduzidas para o negócio, e interpretação.\n- **Implantar e monitorar**: salvar o pipeline, servir previsões e acompanhar se o desempenho se mantém.",
        "**Interpretar** o modelo: `permutation_importance` embaralha uma coluna de cada vez e mede quanto a métrica piora. Funciona com qualquer modelo e com o pipeline inteiro, sobre os dados de teste.",
        "**Salvar** o pipeline treinado com `joblib.dump(pipe, 'modelo.joblib')` (ou `pickle`) e carregar com `joblib.load`. Salve o pipeline completo, com o pré-processamento; só o modelo não basta.",
        "**Monitorar**: o mundo muda (*drift*). Clientes, preços e fornecedores de hoje não são os do treino. Acompanhe a métrica em produção e a distribuição das features, e retreine quando piorar.",
      ],
      exemplo: r`
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.inspection import permutation_importance

df = pd.read_csv("clientes.csv")
num = ["meses_contrato", "valor_mensal", "uso_mensal_h", "chamados_suporte", "atraso_pagamento", "nps"]
cat = ["plano", "regiao"]
X_tr, X_te, y_tr, y_te = train_test_split(df[num + cat], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
pre = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat),
])
pipe = Pipeline([("pre", pre), ("modelo", LogisticRegression(max_iter=1000))]).fit(X_tr, y_tr)

imp = permutation_importance(pipe, X_te, y_te, scoring="roc_auc", n_repeats=10, random_state=0)
print(pd.Series(imp.importances_mean, index=X_te.columns).sort_values(ascending=False).round(3))

joblib.dump(pipe, "modelo_churn.joblib")
carregado = joblib.load("modelo_churn.joblib")
novo = pd.DataFrame([{"meses_contrato": 2, "valor_mensal": 95, "uso_mensal_h": 8, "chamados_suporte": 5,
                      "atraso_pagamento": 1, "nps": 3, "plano": "básico", "regiao": "Sul"}])
print("risco do cliente novo:", round(carregado.predict_proba(novo)[0, 1], 3))
`,
      erro: {
        codigo: r`
import pickle
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "valor_mensal"]
esc = StandardScaler().fit(df[cols])
modelo = LogisticRegression().fit(esc.transform(df[cols]), df["cancelou"])
pickle.dump(modelo, open("modelo.pkl", "wb"))

# meses depois, em outro programa:
m = pickle.load(open("modelo.pkl", "rb"))
print(m.predict_proba(pd.DataFrame({"meses_contrato": [2], "valor_mensal": [95.0]}).to_numpy())[0, 1])
`,
        explicacao: "Só o modelo foi salvo; o scaler ficou para trás. O programa novo passa dados **sem padronizar** para um modelo treinado com dados padronizados, e a probabilidade sai errada **sem nenhum erro**. Salve o pipeline inteiro (pré-processamento + modelo) num único arquivo.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "A diretoria pede \"um modelo de Machine Learning para reduzir cancelamentos\". Qual deve ser o primeiro passo?",
          opcoes: ["Treinar um Gradient Boosting com todas as colunas disponíveis", "Entender a decisão que o modelo vai apoiar (quem abordar, com que oferta, a que custo) e como o sucesso será medido", "Coletar mais dados", "Escolher a biblioteca"],
          resposta: 1,
          dicas: ["Um modelo serve para apoiar uma decisão.", "Sem saber a decisão, como escolher a métrica e o limiar?", "Comece pelo problema, não pela ferramenta."],
          comentario: "Saber que a ação é uma campanha de retenção com custo por contato define o alvo, a métrica (lucro, como no desafio do módulo anterior) e até quais dados fazem sentido.",
        },
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Um modelo de previsão de demanda tinha MAE de 12 unidades no teste. Seis meses depois da implantação, o erro médio em produção é de 30. A causa mais provável e a ação certa são:",
          opcoes: ["O modelo \"cansou\"; basta reiniciar o servidor", "Mudança nos dados (*drift*): o comportamento mudou desde o treino; investigar as features e retreinar com dados recentes", "O teste estava errado; ignorar", "Trocar a métrica para RMSE"],
          resposta: 1,
          dicas: ["O modelo não mudou; o que pode ter mudado?", "Clientes, preços e sazonalidade mudam com o tempo.", "Monitorar e retreinar faz parte do ciclo."],
          comentario: "Modelos em produção precisam de monitoramento como qualquer sistema: métricas, alertas e uma rotina de retreino.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete o cálculo da importância por permutação no conjunto de teste.",
          codigo: r`
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import ___
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
rf = RandomForestClassifier(n_estimators=100, min_samples_leaf=5, random_state=0).fit(X_tr, y_tr)
res = permutation_importance(rf, X_te, y_te, scoring="roc_auc", n_repeats=5, random_state=0)
imp = pd.Series(res.___, index=cols).sort_values(ascending=False)
print(imp.round(3))
`,
          respostas: [["permutation_importance"], ["importances_mean"]],
          testes: [["assert list(imp.index) == list(pd.Series(res.importances_mean, index=cols).sort_values(ascending=False).index) and imp.max() > 0", "Importâncias médias por permutação, em ordem decrescente"]],
          dicas: ["A função já é usada mais abaixo; falta importá-la.", "O resultado tem a média e o desvio das importâncias nas repetições.", "`permutation_importance` e `importances_mean`."],
          comentario: "Ao contrário de `feature_importances_`, a importância por permutação é medida nos dados de teste e na métrica que interessa, o que a torna mais confiável.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Salve o pipeline `pipe` no arquivo `modelo.joblib` com `joblib`, carregue-o de volta em `carregado` e crie `iguais`: True se as probabilidades do modelo carregado para `X_te` forem iguais às do original.",
          inicial: r`
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
pipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)
`,
          testes: [
            ["import os\nassert os.path.exists('modelo.joblib')", "O arquivo `modelo.joblib` deve existir"],
            ["assert type(carregado).__name__ == 'Pipeline' and carregado is not pipe", "`carregado` deve ser o pipeline lido do arquivo"],
            ["assert iguais is True or iguais == True\nassert np.allclose(carregado.predict_proba(X_te), pipe.predict_proba(X_te))", "`iguais` deve ser True"],
            ["assert 'joblib.dump' in _src and 'joblib.load' in _src", "Use `joblib.dump` e `joblib.load`"],
          ],
          dicas: ["`joblib.dump(pipe, 'modelo.joblib')`.", "`carregado = joblib.load('modelo.joblib')`.", "`iguais = bool(np.allclose(carregado.predict_proba(X_te), pipe.predict_proba(X_te)))`."],
          solucao: r`
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
df = pd.read_csv("clientes.csv")
cols = ["meses_contrato", "chamados_suporte", "atraso_pagamento", "valor_mensal"]
X_tr, X_te, y_tr, y_te = train_test_split(df[cols], df["cancelou"], test_size=0.25, random_state=42, stratify=df["cancelou"])
pipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)

joblib.dump(pipe, "modelo.joblib")
carregado = joblib.load("modelo.joblib")
iguais = bool(np.allclose(carregado.predict_proba(X_te), pipe.predict_proba(X_te)))
print(iguais)
`,
          comentario: "Arquivos salvos com `joblib` ou `pickle` dependem da versão do scikit-learn: registre a versão junto com o modelo. E nunca carregue um arquivo desses de fonte desconhecida, porque ele pode executar código.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "segmentar-fornecedores",
      titulo: "Segmentação de fornecedores",
      enunciado: [
        "A área de compras quer tratar fornecedores de forma diferente conforme o perfil. Agrupe os 48 fornecedores de `fornecedores_perf.csv` em **3 grupos** com K-means (`n_init=10, random_state=0`) sobre as 5 variáveis padronizadas.",
        "Crie a coluna `grupo` em `df` com o rótulo de cada fornecedor e `perfil`, um DataFrame com a média das 5 variáveis por grupo (grupo no índice).",
        "Crie `estrategicos`: a lista (em ordem alfabética) dos fornecedores do grupo com o **maior volume anual médio**, e `criticos`: a lista dos fornecedores do grupo com a **maior taxa de atraso média**.",
      ],
      inicial: r`
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]
`,
      testes: [
        ["assert df['grupo'].nunique() == 3 and len(df) == 48", "`df['grupo']` com 3 grupos"],
        [r`
Z = StandardScaler().fit_transform(df[cols])
lab = KMeans(n_clusters=3, n_init=10, random_state=0).fit(Z).labels_
from sklearn.metrics import adjusted_rand_score
assert adjusted_rand_score(lab, df["grupo"]) > 0.999
`, "Os grupos devem vir do K-means pedido, nos dados padronizados"],
        ["esp = df.groupby('grupo')[cols].mean()\nassert list(perfil.columns) == cols and np.allclose(perfil.loc[esp.index, cols], esp)", "`perfil`: média das 5 variáveis por grupo"],
        ["g = esp['volume_anual'].idxmax()\nassert estrategicos == sorted(df.loc[df['grupo'] == g, 'fornecedor']), estrategicos", "`estrategicos`: fornecedores do grupo de maior volume médio"],
        ["g2 = esp['taxa_atraso'].idxmax()\nassert criticos == sorted(df.loc[df['grupo'] == g2, 'fornecedor']), criticos", "`criticos`: fornecedores do grupo de maior taxa de atraso média"],
      ],
      dicas: ["`Z = StandardScaler().fit_transform(df[cols])` e `df['grupo'] = KMeans(...).fit(Z).labels_`.", "`perfil = df.groupby('grupo')[cols].mean()`.", "O grupo de maior volume é `perfil['volume_anual'].idxmax()`; filtre `df` por ele e use `sorted(...)`."],
      solucao: r`
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
df = pd.read_csv("fornecedores_perf.csv")
cols = ["volume_anual", "prazo_medio", "taxa_atraso", "nota_qualidade", "preco_relativo"]

Z = StandardScaler().fit_transform(df[cols])
df["grupo"] = KMeans(n_clusters=3, n_init=10, random_state=0).fit(Z).labels_
perfil = df.groupby("grupo")[cols].mean()

g_volume = perfil["volume_anual"].idxmax()
g_atraso = perfil["taxa_atraso"].idxmax()
estrategicos = sorted(df.loc[df["grupo"] == g_volume, "fornecedor"])
criticos = sorted(df.loc[df["grupo"] == g_atraso, "fornecedor"])
print(perfil.round(2))
print("estratégicos:", estrategicos)
print("críticos:", criticos)
`,
      comentario: "Os três perfis têm leitura de negócio direta: os **estratégicos** (grande volume, pontuais e com boa qualidade, um pouco mais caros), os **críticos** (pequenos, lentos, atrasam muito) e os de **preço** (volume médio e mais baratos). Cada um pede uma política de compras diferente.",
    },
    {
      id: "projeto-churn",
      titulo: "Projeto final: modelo de cancelamento",
      enunciado: [
        "Feche o ciclo completo num problema de cancelamento de clientes. Use `train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)`, com X = todas as colunas de `clientes.csv` menos `cliente` e `cancelou`.",
        "1. Crie pelo menos **um atributo novo** em X antes de dividir (por exemplo, `chamados_por_mes` = chamados / meses de contrato). Ele não pode usar `cancelou`.\n2. Monte `pipe`: um `Pipeline` com `ColumnTransformer` e o modelo que preferir, ajustado no treino.\n3. Crie `auc` (no teste, maior que 0,75) e `auc_base`: a AUC de um `DummyClassifier(strategy='prior')` no mesmo teste.\n4. Crie `top_risco`: a lista com os códigos (`cliente`) dos 10 clientes do teste com maior probabilidade de cancelar, do maior risco para o menor.",
        "Deixe disponíveis `X_te` e `y_te`.",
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
from sklearn.dummy import DummyClassifier
from sklearn.metrics import roc_auc_score
df = pd.read_csv("clientes.csv")
`,
      testes: [
        ["orig = set(df.columns) - {'cliente', 'cancelou'}\nnovas = set(X_te.columns) - orig\nassert novas and 'cancelou' not in X_te.columns and 'cliente' not in X_te.columns, list(X_te.columns)", "X deve ter pelo menos um atributo novo, sem `cancelou` e sem `cliente`"],
        ["_, _, _, yt = train_test_split(df, df['cancelou'], test_size=0.25, random_state=42, stratify=df['cancelou'])\nassert list(y_te.index) == list(yt.index)", "Use a divisão estratificada pedida"],
        ["assert type(pipe).__name__ == 'Pipeline' and any(type(s).__name__ == 'ColumnTransformer' for _, s in pipe.steps)", "`pipe` deve ser um Pipeline com ColumnTransformer"],
        ["pr = pipe.predict_proba(X_te)[:, 1]\nassert abs(auc - roc_auc_score(y_te, pr)) < 1e-12 and auc > 0.75, auc", "`auc` do pipeline no teste, acima de 0,75"],
        ["assert abs(auc_base - 0.5) < 1e-9", "`auc_base` do DummyClassifier (que deve dar 0,5)"],
        ["esp = df.loc[X_te.index, 'cliente'].to_numpy()[np.argsort(-pr, kind='stable')[:10]].tolist()\nassert list(top_risco) == esp, top_risco", "`top_risco`: os 10 clientes de maior risco, em ordem"],
      ],
      dicas: ["`X = df.drop(columns=['cliente', 'cancelou'])` e `X['chamados_por_mes'] = X['chamados_suporte'] / X['meses_contrato']`.", "O índice de `X_te` aponta para as linhas de `df`: `df.loc[X_te.index, 'cliente']` traz os códigos.", "Ordene com `np.argsort(-proba, kind='stable')[:10]`."],
      solucao: r`
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.dummy import DummyClassifier
from sklearn.metrics import roc_auc_score
df = pd.read_csv("clientes.csv")

# 1. atributos (só com informação disponível antes do cancelamento)
X = df.drop(columns=["cliente", "cancelou"])
X["chamados_por_mes"] = X["chamados_suporte"] / X["meses_contrato"]
X["contrato_novo"] = (X["meses_contrato"] <= 6).astype(int)
y = df["cancelou"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

# 2. pipeline
cat = ["plano", "regiao"]
num = [c for c in X.columns if c not in cat]
pre = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat),
])
pipe = Pipeline([("pre", pre), ("modelo", LogisticRegression(C=0.3, max_iter=1000))]).fit(X_tr, y_tr)

# 3. avaliação contra o baseline
proba = pipe.predict_proba(X_te)[:, 1]
auc = roc_auc_score(y_te, proba)
base = DummyClassifier(strategy="prior").fit(X_tr, y_tr)
auc_base = roc_auc_score(y_te, base.predict_proba(X_te)[:, 1])

# 4. lista de ação para o time de retenção
ordem = np.argsort(-proba, kind="stable")[:10]
top_risco = df.loc[X_te.index, "cliente"].to_numpy()[ordem].tolist()
print("AUC:", round(auc, 3), " baseline:", auc_base)
print(top_risco)
`,
      comentario: "Você percorreu o ciclo inteiro: atributos com sentido de negócio, pipeline sem vazamento, comparação com baseline e uma lista de ação. O próximo passo, num projeto real, seria levar `top_risco` ao time de retenção e medir o resultado com um teste A/B, juntando o que você aprendeu nas trilhas de Estatística e de Machine Learning.",
    },
  ],
}));
