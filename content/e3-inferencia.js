Ensaio.modulo((r) => ({
  id: "e3",
  trilha: "estatistica",
  ordem: 3,
  titulo: "Inferência: amostras, intervalos e testes",
  resumo: "Teorema Central do Limite e erro padrão, intervalos de confiança (t, proporção e bootstrap), testes de hipótese e p-valor, comparação de grupos e testes A/B.",
  arquivos: Ensaio.arquivosDS("entregas.csv", "teste_ab.csv"),
  licoes: [
    {
      id: "amostragem-tcl",
      titulo: "Amostras e o Teorema Central do Limite",
      explicacao: [
        "Quase sempre trabalhamos com uma **amostra** e queremos falar da **população**: a média de 300 entregas estima a média de todas as entregas, passadas e futuras. Outra amostra daria outra média. A **inferência** mede essa incerteza.",
        "A **distribuição amostral** da média é a distribuição das médias que obteríamos repetindo a amostragem muitas vezes. O **Teorema Central do Limite (TCL)** diz que, para amostras razoavelmente grandes, ela é aproximadamente **normal**, mesmo que os dados originais sejam assimétricos.",
        "O desvio dessa distribuição é o **erro padrão**: EP = s / √n. Ele cai com a raiz de n: para reduzir a incerteza pela metade, é preciso **quatro vezes** mais dados.",
        "Simular ajuda a ver: sorteie muitas amostras com reposição, calcule a média de cada uma e faça o histograma das médias.",
      ],
      exemplo: r`
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("entregas.csv")
d = df["dias_entrega"].to_numpy()
print("média:", round(d.mean(), 3), " assimetria:", round(pd.Series(d).skew(), 2))

rng = np.random.default_rng(0)
for n in [5, 30, 120]:
    medias = rng.choice(d, size=(5000, n)).mean(axis=1)
    print(f"n={n:>3}: desvio das médias = {medias.std():.3f}  (s/√n = {d.std() / np.sqrt(n):.3f})")

medias = rng.choice(d, size=(5000, 30)).mean(axis=1)
fig, (a1, a2) = plt.subplots(1, 2, figsize=(9, 3.2))
a1.hist(d, bins=25)
a1.set_title("dados: assimétricos")
a2.hist(medias, bins=40)
a2.set_title("médias de amostras de 30: quase normais")
plt.tight_layout()
`,
      erro: {
        codigo: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
d = df["dias_entrega"]
print("desvio dos dados:", round(d.std(), 2))
print("erro padrão da média:", round(d.std() / len(d), 4))
`,
        explicacao: "O erro padrão divide o desvio pela **raiz** de n, não por n: `d.std() / np.sqrt(len(d))`. Dividir por n faz a incerteza parecer muito menor do que é. Também não confunda os dois conceitos: o desvio descreve a variação **dos dados**; o erro padrão, a variação **da média**.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Os dados têm desvio padrão 20. Qual é a saída?",
          codigo: r`
import math
print(round(20 / math.sqrt(100), 1), round(20 / math.sqrt(400), 1))
`,
          opcoes: ["2.0 1.0", "0.2 0.05", "2.0 0.5", "20.0 20.0"],
          resposta: 0,
          dicas: ["√100 = 10 e √400 = 20.", "EP = s / √n.", "Quadruplicar n divide o erro padrão por 2."],
          comentario: "Mais dados ajudam, mas com retorno decrescente: o erro cai com a raiz de n.",
        },
        {
          tipo: "multipla", nivel: 2,
          enunciado: "O que o Teorema Central do Limite garante?",
          opcoes: ["Que os dados de qualquer variável são normais", "Que a média amostral tem distribuição aproximadamente normal para amostras grandes, qualquer que seja o formato dos dados", "Que a média da amostra é sempre igual à da população", "Que amostras pequenas bastam"],
          resposta: 1,
          dicas: ["O teorema fala de médias, não de valores individuais.", "Os prazos são assimétricos e as médias deles, não.", "A aproximação melhora com n."],
          comentario: "Os dados continuam assimétricos; é a média que se comporta como normal. Por isso intervalos e testes baseados na normal funcionam para médias de amostras grandes.",
        },
        {
          tipo: "completar", nivel: 1,
          enunciado: "Complete para calcular o erro padrão da média dos dias de entrega.",
          codigo: r`
import numpy as np
import pandas as pd
df = pd.read_csv("entregas.csv")
d = df["dias_entrega"]
ep = d.std() / np.___(len(___))
print(round(ep, 3))
`,
          respostas: [["sqrt"], ["d"]],
          testes: [["dd = df['dias_entrega']\nassert abs(ep - dd.std() / np.sqrt(len(dd))) < 1e-12", "EP = desvio / √n"]],
          dicas: ["O erro padrão usa a raiz de n.", "A raiz no NumPy é `np.sqrt`.", "n é o tamanho da Series `d`."],
          comentario: "Com 300 entregas, a média tem uma incerteza de alguns décimos de dia. É isso que vai para o intervalo de confiança.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Simule a distribuição amostral: com `rng = np.random.default_rng(1)`, sorteie (com reposição) 2000 amostras de tamanho 40 dos dias de entrega e guarde a média de cada amostra no array `medias`. Crie também `ep_simulado` (o desvio de `medias`) e `ep_formula` (desvio populacional dos dados, `np.std(d)`, dividido por √40).",
          inicial: r`
import numpy as np
import pandas as pd
df = pd.read_csv("entregas.csv")
d = df["dias_entrega"].to_numpy()
`,
          testes: [
            ["assert np.shape(medias) == (2000,), np.shape(medias)", "`medias` deve ter 2000 valores"],
            ["assert abs(np.mean(medias) - d.mean()) < 0.15", "A média das médias deve ficar perto da média dos dados"],
            ["assert abs(ep_formula - np.std(d) / np.sqrt(40)) < 1e-12", "`ep_formula` = np.std(d) / √40"],
            ["assert abs(ep_simulado - np.std(medias)) < 1e-9 and abs(ep_simulado - ep_formula) < 0.06", "`ep_simulado` deve ser o desvio das médias e ficar perto da fórmula"],
          ],
          dicas: ["`rng.choice(d, size=(2000, 40))` sorteia tudo de uma vez, uma amostra por linha.", "Média de cada linha: `.mean(axis=1)`.", "`ep_simulado = medias.std()`."],
          solucao: r`
import numpy as np
import pandas as pd
df = pd.read_csv("entregas.csv")
d = df["dias_entrega"].to_numpy()

rng = np.random.default_rng(1)
amostras = rng.choice(d, size=(2000, 40))     # com reposição
medias = amostras.mean(axis=1)
ep_simulado = medias.std()
ep_formula = np.std(d) / np.sqrt(40)
print(round(ep_simulado, 3), round(ep_formula, 3))
`,
          comentario: "A simulação confirma a fórmula sem nenhuma suposição sobre o formato dos dados. Essa é a ideia por trás do bootstrap, da próxima lição.",
        },
      ],
    },
    {
      id: "intervalos-confianca",
      titulo: "Intervalos de confiança",
      explicacao: [
        "Um **intervalo de confiança** (IC) dá uma faixa plausível para o valor da população: estimativa ± margem de erro. Para a média, com 95% de confiança: média ± t · EP, em que t vem da distribuição t de Student com n − 1 graus de liberdade (≈ 1,96 para n grande).",
        "Com SciPy: `stats.t.interval(0.95, df=n - 1, loc=media, scale=ep)`.",
        "Para uma **proporção** p̂ (taxa de conversão, de atraso): EP = √(p̂(1 − p̂)/n) e IC ≈ p̂ ± 1,96 · EP.",
        "**Interpretação correta**: se repetíssemos a amostragem muitas vezes, 95% dos intervalos construídos assim conteriam o valor verdadeiro. Não é \"95% de chance de a média estar neste intervalo específico\", embora na prática se fale assim.",
        "O **bootstrap** dispensa fórmulas: reamostre os dados com reposição milhares de vezes, calcule a estatística (média, mediana, qualquer uma) em cada reamostra e pegue os percentis 2,5 e 97,5. Funciona para estatísticas sem fórmula simples, como a mediana.",
      ],
      exemplo: r`
import numpy as np
import pandas as pd
from scipy import stats

df = pd.read_csv("entregas.csv")
d = df["dias_entrega"]
n, media, ep = len(d), d.mean(), d.std() / np.sqrt(len(d))
print("média:", round(media, 2), " IC 95%:", np.round(stats.t.interval(0.95, df=n - 1, loc=media, scale=ep), 2))

ab = pd.read_csv("teste_ab.csv")
a = ab[ab["grupo"] == "A"]["converteu"]
p, n = a.mean(), len(a)
ep = np.sqrt(p * (1 - p) / n)
print("conversão A:", round(p, 3), " IC 95%:", round(p - 1.96 * ep, 3), "a", round(p + 1.96 * ep, 3))

rng = np.random.default_rng(0)
boot = [np.median(rng.choice(d, len(d))) for _ in range(3000)]
print("mediana:", d.median(), " IC bootstrap:", np.percentile(boot, [2.5, 97.5]))
`,
      erro: {
        codigo: r`
import numpy as np
import pandas as pd
df = pd.read_csv("entregas.csv")
d = df["dias_entrega"]
media, desvio = d.mean(), d.std()
print("IC 95%:", round(media - 1.96 * desvio, 2), "a", round(media + 1.96 * desvio, 2))
`,
        explicacao: "Esse intervalo usa o **desvio dos dados**, não o erro padrão. Ele descreve onde cai a maioria das entregas **individuais** (algo como um intervalo de previsão), não a incerteza sobre a **média**. Para o IC da média, use `desvio / np.sqrt(len(d))`, um intervalo bem mais estreito.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
from scipy import stats
print(round(stats.norm.ppf(0.975), 2), round(stats.t.ppf(0.975, 4), 2))
`,
          opcoes: ["1.96 2.78", "1.96 1.96", "1.64 2.13", "2.78 1.96"],
          resposta: 0,
          dicas: ["O primeiro é o valor clássico da normal para 95%.", "A t com poucos graus de liberdade tem caudas mais pesadas.", "Caudas mais pesadas → valor crítico maior."],
          comentario: "Com amostras pequenas (aqui, n = 5), a t alarga o intervalo para compensar a incerteza extra sobre o desvio. Com n grande, t e normal praticamente coincidem.",
        },
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Um relatório diz: \"o prazo médio é de 4,2 dias, IC 95% de 3,8 a 4,6\". Qual afirmação está correta?",
          opcoes: ["95% das entregas levam entre 3,8 e 4,6 dias", "O método usado gera intervalos que contêm a média verdadeira em 95% das amostras", "A média verdadeira é exatamente 4,2", "Há 5% de chance de os dados estarem errados"],
          resposta: 1,
          dicas: ["O intervalo é sobre a média, não sobre entregas individuais.", "A confiança é uma propriedade do método.", "Lembre o erro comum desta lição."],
          comentario: "As entregas variam de 1 a 25 dias; o IC fala só da média. Confundir as duas coisas é um dos erros mais frequentes em relatórios.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete o intervalo de 95% para a taxa de conversão do grupo B.",
          codigo: r`
import numpy as np
import pandas as pd
ab = pd.read_csv("teste_ab.csv")
b = ab[ab["grupo"] == "B"]["converteu"]
p, n = b.mean(), len(b)
ep = np.sqrt(p * (1 - ___) / n)
ic = (p - ___ * ep, p + 1.96 * ep)
print(round(p, 3), np.round(ic, 3))
`,
          respostas: [["p"], ["1.96"]],
          testes: [["bb = ab[ab['grupo'] == 'B']['converteu']\npp = bb.mean()\ne = np.sqrt(pp * (1 - pp) / len(bb))\nassert np.allclose(ic, (pp - 1.96 * e, pp + 1.96 * e))", "IC = p ± 1,96 × √(p(1 − p)/n)"]],
          dicas: ["A variância de uma proporção é p(1 − p).", "O intervalo é simétrico.", "`p` e `1.96`."],
          comentario: "Com mil usuários por grupo, a margem de erro de uma conversão de ~14% é de cerca de 2 pontos percentuais.",
        },
        {
          tipo: "escrever", nivel: 3,
          enunciado: "Faça um IC bootstrap de 95% para a **mediana** dos dias de entrega da Delta Papéis. Use `rng = np.random.default_rng(0)` e 5000 reamostras com reposição (cada uma do tamanho dos dados da Delta). Guarde as medianas no array `boot` e o intervalo na tupla `ic` (percentis 2,5 e 97,5).",
          inicial: r`
import numpy as np
import pandas as pd
df = pd.read_csv("entregas.csv")
delta = df.loc[df["fornecedor"] == "Delta Papéis", "dias_entrega"].to_numpy()
`,
          testes: [
            ["assert np.shape(boot) == (5000,), np.shape(boot)", "`boot` deve ter 5000 medianas"],
            ["assert len(ic) == 2 and np.allclose(ic, np.percentile(boot, [2.5, 97.5]))", "`ic` = percentis 2,5 e 97,5 de `boot`"],
            ["assert ic[0] <= np.median(delta) <= ic[1] and ic[1] - ic[0] < 6", "O intervalo deve conter a mediana observada"],
          ],
          dicas: ["Uma reamostra: `rng.choice(delta, len(delta))`.", "Repita 5000 vezes numa compreensão de lista e transforme em array, ou sorteie uma matriz `(5000, len(delta))` e use `np.median(..., axis=1)`.", "`ic = tuple(np.percentile(boot, [2.5, 97.5]))`."],
          solucao: r`
import numpy as np
import pandas as pd
df = pd.read_csv("entregas.csv")
delta = df.loc[df["fornecedor"] == "Delta Papéis", "dias_entrega"].to_numpy()

rng = np.random.default_rng(0)
reamostras = rng.choice(delta, size=(5000, len(delta)))   # com reposição
boot = np.median(reamostras, axis=1)
ic = tuple(np.percentile(boot, [2.5, 97.5]))
print(np.median(delta), ic)
`,
          comentario: "Com dados discretos (dias inteiros), o bootstrap da mediana fica \"em degraus\". O método é o mesmo para qualquer estatística: troque `np.median` pelo que precisar.",
        },
      ],
    },
    {
      id: "testes-hipotese",
      titulo: "Testes de hipótese e p-valor",
      explicacao: [
        "Um **teste de hipótese** confronta os dados com uma afirmação. A **hipótese nula** (H₀) é a de \"nada de especial\" (o prazo médio é 4 dias, os grupos são iguais); a **alternativa** (H₁) é o que se quer mostrar.",
        "O **p-valor** é a probabilidade de observar um resultado tão extremo quanto o dos dados (ou mais), **supondo H₀ verdadeira**. P-valor pequeno = dados pouco compatíveis com H₀. Compara-se com um nível de significância α escolhido antes, em geral 0,05.",
        "- **Erro tipo I**: rejeitar H₀ verdadeira (falso positivo). Sua probabilidade é α.\n- **Erro tipo II**: não rejeitar H₀ falsa (falso negativo). O **poder** do teste (1 − probabilidade do erro II) cresce com o tamanho da amostra e com o tamanho do efeito.",
        "**Teste t de uma amostra**: `stats.ttest_1samp(dados, valor)` testa se a média é igual a um valor. Use `alternative='greater'` ou `'less'` para hipóteses de um lado só.",
        "Cuidados: p > 0,05 **não prova** H₀ (só não há evidência suficiente). Significância estatística não é importância prática: com dados demais, diferenças minúsculas viram \"significativas\". Sempre reporte o tamanho do efeito junto.",
      ],
      exemplo: r`
import pandas as pd
from scipy import stats

df = pd.read_csv("entregas.csv")
beta = df.loc[df["fornecedor"] == "Beta Insumos", "dias_entrega"]
print("Beta: n =", len(beta), " média =", round(beta.mean(), 2))

# o contrato promete média de 4 dias
res = stats.ttest_1samp(beta, 4)
print("bilateral: t =", round(res.statistic, 2), " p =", round(res.pvalue, 4))
res = stats.ttest_1samp(beta, 4, alternative="greater")
print("H1: média > 4: p =", round(res.pvalue, 4))

alfa = df.loc[df["fornecedor"] == "Alfa Embalagens", "dias_entrega"]
res = stats.ttest_1samp(alfa, 3)
print("Alfa contra 3 dias: média", round(alfa.mean(), 2), " p =", round(res.pvalue, 4))
`,
      erro: {
        codigo: r`
import numpy as np
from scipy import stats
rng = np.random.default_rng(3)
achados = 0
for teste in range(40):
    a, b = rng.normal(0, 1, 30), rng.normal(0, 1, 30)   # grupos iguais de verdade
    if stats.ttest_ind(a, b).pvalue < 0.05:
        achados += 1
print("testes \"significativos\" sem efeito real:", achados, "de 40")
`,
        explicacao: "Os grupos vêm da mesma distribuição, e mesmo assim alguns testes dão p < 0,05: com α = 5%, espera-se 1 falso positivo a cada 20 testes. Testar muitas hipóteses e reportar só as \"significativas\" (*p-hacking*) produz descobertas falsas. Defina a hipótese antes e, com várias comparações, corrija α (por exemplo, Bonferroni: α / número de testes).",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Um teste dá p-valor = 0,03. Qual interpretação está correta?",
          opcoes: ["Há 3% de chance de H₀ ser verdadeira", "Se H₀ fosse verdadeira, resultados tão extremos quanto o observado ocorreriam em cerca de 3% das amostras", "Há 97% de chance de H₁ ser verdadeira", "O efeito é pequeno"],
          resposta: 1,
          dicas: ["O p-valor é calculado supondo H₀ verdadeira.", "Ele não é a probabilidade de uma hipótese.", "Também não diz nada sobre o tamanho do efeito."],
          comentario: "O p-valor é P(dados tão extremos | H₀), e não P(H₀ | dados). Confundir os dois é tão comum que tem nome: a falácia do promotor.",
        },
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
from scipy import stats
res = stats.ttest_1samp([5, 5, 5, 5, 6, 4], 5)
print(res.statistic, res.pvalue)
`,
          opcoes: ["0.0 1.0", "1.0 0.0", "0.0 0.05", "5.0 1.0"],
          resposta: 0,
          dicas: ["Qual é a média dos dados?", "Ela coincide exatamente com o valor testado.", "Sem diferença, t = 0 e o p-valor é o máximo."],
          comentario: "Quando a média observada é exatamente o valor de H₀, não há evidência nenhuma contra ela: p = 1.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para testar, com α = 0,05, se a média de dias da Alfa Embalagens é diferente de 3.",
          codigo: r`
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")
alfa = df.loc[df["fornecedor"] == "Alfa Embalagens", "dias_entrega"]
res = stats.ttest_1samp(alfa, ___)
rejeita = res.pvalue < ___
print(round(alfa.mean(), 2), round(res.pvalue, 4), rejeita)
`,
          respostas: [["3"], ["0.05"]],
          testes: [["assert abs(res.pvalue - stats.ttest_1samp(alfa, 3).pvalue) < 1e-12 and rejeita == (res.pvalue < 0.05)", "Teste contra 3 dias com α = 0,05"]],
          dicas: ["O segundo argumento é o valor da hipótese nula.", "Rejeita-se H₀ quando o p-valor fica abaixo de α.", "`3` e `0.05`."],
          comentario: "Antes de olhar o p-valor, olhe a média: o teste diz se a diferença é maior do que o acaso explicaria, mas é você que decide se ela importa.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "O contrato da Beta Insumos promete prazo médio de **até** 4 dias. Teste H₀: média = 4 contra H₁: média > 4 (unilateral). Crie `t` e `p` (estatística e p-valor) e `conclusao`, com o texto `\"rejeita\"` se p < 0,05 ou `\"não rejeita\"` caso contrário.",
          inicial: r`
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")
beta = df.loc[df["fornecedor"] == "Beta Insumos", "dias_entrega"]
`,
          testes: [
            ["res = stats.ttest_1samp(beta, 4, alternative='greater')\nassert abs(t - res.statistic) < 1e-9 and abs(p - res.pvalue) < 1e-9, (t, p)", "`t` e `p` do teste unilateral (alternative='greater')"],
            ["assert conclusao == ('rejeita' if res.pvalue < 0.05 else 'não rejeita'), conclusao", "`conclusao` coerente com o p-valor"],
          ],
          dicas: ["`stats.ttest_1samp(beta, 4, alternative='greater')`.", "O resultado tem `.statistic` e `.pvalue`.", "Uma expressão condicional resolve a conclusão."],
          solucao: r`
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")
beta = df.loc[df["fornecedor"] == "Beta Insumos", "dias_entrega"]

res = stats.ttest_1samp(beta, 4, alternative="greater")
t, p = res.statistic, res.pvalue
conclusao = "rejeita" if p < 0.05 else "não rejeita"
print(round(beta.mean(), 2), round(t, 2), round(p, 4), conclusao)
`,
          comentario: "Um teste unilateral só faz sentido se a direção foi decidida antes de olhar os dados. Escolher o lado depois de ver o resultado infla os falsos positivos.",
        },
      ],
    },
    {
      id: "comparar-grupos",
      titulo: "Comparar grupos e testes A/B",
      explicacao: [
        "Para comparar **médias de dois grupos**, use o teste t de duas amostras. Prefira a versão de **Welch**, `stats.ttest_ind(a, b, equal_var=False)`, que não supõe variâncias iguais.",
        "Com dados muito assimétricos ou poucos casos, o teste de **Mann-Whitney** (`stats.mannwhitneyu`) compara as distribuições pelos ranks, sem supor normalidade.",
        "Para **proporções** ou variáveis categóricas, use o **qui-quadrado de independência** sobre a tabela cruzada: `chi2, p, gl, esperado = stats.chi2_contingency(pd.crosstab(...))`. Ele testa se as linhas e as colunas são independentes.",
        "Um **teste A/B** é um experimento: usuários são sorteados para a versão A (controle) ou B (nova) e se compara uma métrica, como a conversão. Por causa do sorteio, uma diferença significativa pode ser atribuída à mudança. É a forma mais segura de passar de correlação para causalidade.",
        "Reporte o **efeito** (diferença ou *lift* = B/A − 1) com o p-valor ou, melhor ainda, com um intervalo de confiança.",
      ],
      exemplo: r`
import pandas as pd
from scipy import stats

df = pd.read_csv("entregas.csv")
aereo = df.loc[df["modal"] == "aéreo", "dias_entrega"]
rodo = df.loc[df["modal"] == "rodoviário", "dias_entrega"]
print("médias:", round(aereo.mean(), 2), round(rodo.mean(), 2))
print("Welch:", stats.ttest_ind(aereo, rodo, equal_var=False))
print("Mann-Whitney p:", round(stats.mannwhitneyu(aereo, rodo).pvalue, 6))

tabela = pd.crosstab(df["fornecedor"], df["atrasou"])
chi2, p, gl, esp = stats.chi2_contingency(tabela)
print("atraso × fornecedor: qui² =", round(chi2, 1), " gl =", gl, " p =", p)

ab = pd.read_csv("teste_ab.csv")
conv = ab.groupby("grupo")["converteu"].mean()
print(conv.round(3))
print("lift:", round((conv["B"] / conv["A"] - 1) * 100, 1), "%")
print("p:", round(stats.chi2_contingency(pd.crosstab(ab["grupo"], ab["converteu"]))[1], 4))
`,
      erro: {
        codigo: r`
import pandas as pd
from scipy import stats
ab = pd.read_csv("teste_ab.csv")
a = ab.loc[ab["grupo"] == "A", "valor_compra"]
b = ab.loc[ab["grupo"] == "B", "valor_compra"]
print(stats.ttest_ind(a, b, equal_var=False))
`,
        explicacao: "O resultado é `nan`: `valor_compra` só existe para quem comprou, e os outros têm valor ausente (NaN), que contamina o cálculo. Retire os ausentes com `.dropna()` ou passe `nan_policy='omit'`. E pense no que está comparando: o ticket médio de **quem comprou**, que é outra pergunta além da conversão.",
      },
      exercicios: [
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Num teste A/B, você quer saber se a **taxa de conversão** de B é diferente da de A. Qual teste é o adequado?",
          opcoes: ["Teste t de uma amostra", "Qui-quadrado (ou teste de proporções) sobre a tabela grupo × converteu", "Correlação de Pearson", "Regressão linear"],
          resposta: 1,
          dicas: ["A variável comparada é sim/não.", "São duas proporções.", "Monte uma tabela 2 × 2."],
          comentario: "Para métricas binárias (converteu, atrasou, cancelou), qui-quadrado ou teste z de proporções. Para métricas contínuas (ticket médio), teste t de Welch.",
        },
        {
          tipo: "corrigir", nivel: 2,
          enunciado: "O código compara os dias de entrega do aéreo e do rodoviário, mas usa o teste t que supõe variâncias iguais, e os desvios dos grupos são bem diferentes. Troque pela versão de Welch.",
          inicial: r`
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")
aereo = df.loc[df["modal"] == "aéreo", "dias_entrega"]
rodo = df.loc[df["modal"] == "rodoviário", "dias_entrega"]
res = stats.ttest_ind(aereo, rodo)
p = res.pvalue
print(round(aereo.std(), 2), round(rodo.std(), 2), p)
`,
          testes: [["assert abs(p - stats.ttest_ind(aereo, rodo, equal_var=False).pvalue) < 1e-15, p", "Use o teste de Welch (`equal_var=False`)"]],
          dicas: ["O teste é o mesmo, com um parâmetro a mais.", "O parâmetro diz se as variâncias são iguais.", "`equal_var=False`."],
          solucao: r`
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")
aereo = df.loc[df["modal"] == "aéreo", "dias_entrega"]
rodo = df.loc[df["modal"] == "rodoviário", "dias_entrega"]
res = stats.ttest_ind(aereo, rodo, equal_var=False)   # Welch
p = res.pvalue
print(round(aereo.std(), 2), round(rodo.std(), 2), p)
`,
          comentario: "O teste de Welch é um bom padrão: quando as variâncias são parecidas, ele dá quase o mesmo resultado; quando não são, ele protege você.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para testar se a taxa de atraso depende do fornecedor.",
          codigo: r`
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")
tabela = pd.___(df["fornecedor"], df["atrasou"])
chi2, p, gl, esperado = stats.___(tabela)
print(round(chi2, 1), gl, p < 0.05)
`,
          respostas: [["crosstab"], ["chi2_contingency"]],
          testes: [["assert tabela.shape == (6, 2) and gl == 5 and p < 0.05", "Tabela 6 × 2, 5 graus de liberdade e p bem abaixo de 0,05"]],
          dicas: ["A tabela de contagens cruzadas vem do pandas.", "A função do SciPy recebe a tabela de contagens (não normalizada).", "`crosstab` e `chi2_contingency`."],
          comentario: "Graus de liberdade = (linhas − 1) × (colunas − 1) = 5 × 1. O p-valor minúsculo confirma o que o perfil de fornecedores já mostrava.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Analise a conversão do teste A/B. Crie `conv` (Series com a taxa de conversão por grupo), `lift` (aumento relativo de B sobre A em %, com 1 casa), `p` (p-valor do qui-quadrado sobre a tabela grupo × converteu, com a correção padrão) e `significativo` (True se p < 0,05).",
          inicial: r`
import pandas as pd
from scipy import stats
ab = pd.read_csv("teste_ab.csv")
`,
          testes: [
            ["cv = ab.groupby('grupo')['converteu'].mean()\nassert np.allclose(conv.sort_index(), cv)", "`conv` com a taxa de conversão de A e B"],
            ["assert lift == round((cv['B'] / cv['A'] - 1) * 100, 1), lift", "`lift` = (B/A − 1) × 100, com 1 casa"],
            ["pp = stats.chi2_contingency(pd.crosstab(ab['grupo'], ab['converteu']))[1]\nassert abs(p - pp) < 1e-12 and significativo == (pp < 0.05)", "`p` do qui-quadrado e `significativo` coerente"],
          ],
          dicas: ["`ab.groupby('grupo')['converteu'].mean()`.", "`lift = round((conv['B'] / conv['A'] - 1) * 100, 1)`.", "`stats.chi2_contingency(pd.crosstab(ab['grupo'], ab['converteu']))` devolve 4 valores; o p-valor é o segundo."],
          solucao: r`
import pandas as pd
from scipy import stats
ab = pd.read_csv("teste_ab.csv")

conv = ab.groupby("grupo")["converteu"].mean()
lift = round((conv["B"] / conv["A"] - 1) * 100, 1)
tabela = pd.crosstab(ab["grupo"], ab["converteu"])
chi2, p, gl, esperado = stats.chi2_contingency(tabela)
significativo = p < 0.05
print(conv.round(3))
print(lift, round(p, 4), significativo)
`,
          comentario: "Um lift de dezenas de por cento parece enorme, mas vem de taxas pequenas (pontos percentuais). Reporte as duas coisas: a diferença absoluta e a relativa.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "relatorio-ab",
      titulo: "Relatório do teste A/B",
      enunciado: [
        "O time de produto quer saber se lança a versão B do checkout. Analise `teste_ab.csv`.",
        "Crie `resumo`, um DataFrame com o grupo no índice e as colunas `usuarios`, `conversoes`, `taxa` (conversão em %, com 2 casas) e `ticket_medio` (média de `valor_compra` entre quem comprou).",
        "Crie `p_conversao` (qui-quadrado sobre grupo × converteu), `p_ticket` (teste t de Welch sobre `valor_compra` de quem comprou, A contra B) e `ic_diferenca`: uma tupla com o IC 95% da diferença de conversão B − A, em proporção, usando EP = √(pA(1 − pA)/nA + pB(1 − pB)/nB).",
        "Por fim, `decisao`: `\"lançar B\"` se a conversão de B for maior com p < 0,05, ou `\"manter A\"` caso contrário.",
      ],
      inicial: r`
import numpy as np
import pandas as pd
from scipy import stats
ab = pd.read_csv("teste_ab.csv")
`,
      testes: [
        ["assert list(resumo.columns) == ['usuarios', 'conversoes', 'taxa', 'ticket_medio'], list(resumo.columns)", "Colunas: usuarios, conversoes, taxa e ticket_medio"],
        [r`
g = ab.groupby("grupo")
assert (resumo.loc[["A", "B"], "usuarios"] == g.size()).all() and (resumo.loc[["A", "B"], "conversoes"] == g["converteu"].sum()).all()
assert np.allclose(resumo.loc[["A", "B"], "taxa"], (g["converteu"].mean() * 100).round(2))
assert np.allclose(resumo.loc[["A", "B"], "ticket_medio"], g["valor_compra"].mean())
`, "Valores do `resumo` corretos para A e B"],
        [r`
assert abs(p_conversao - stats.chi2_contingency(pd.crosstab(ab["grupo"], ab["converteu"]))[1]) < 1e-12
va = ab.loc[ab["grupo"] == "A", "valor_compra"].dropna()
vb = ab.loc[ab["grupo"] == "B", "valor_compra"].dropna()
assert abs(p_ticket - stats.ttest_ind(va, vb, equal_var=False).pvalue) < 1e-12
`, "`p_conversao` (qui-quadrado) e `p_ticket` (Welch, sem os ausentes)"],
        [r`
pa, pb = g["converteu"].mean()["A"], g["converteu"].mean()["B"]
na, nb = g.size()["A"], g.size()["B"]
e = np.sqrt(pa * (1 - pa) / na + pb * (1 - pb) / nb)
assert len(ic_diferenca) == 2 and np.allclose(ic_diferenca, (pb - pa - 1.96 * e, pb - pa + 1.96 * e))
assert decisao == ("lançar B" if (pb > pa and p_conversao < 0.05) else "manter A"), decisao
`, "`ic_diferenca` e `decisao` corretos"],
      ],
      dicas: ["`ab.groupby('grupo').agg(usuarios=('usuario', 'count'), conversoes=('converteu', 'sum'), taxa=('converteu', 'mean'), ticket_medio=('valor_compra', 'mean'))`: a média do pandas já ignora NaN.", "Para o Welch, separe `valor_compra` de cada grupo com `.dropna()`.", "Diferença: `pb - pa`; intervalo: diferença ± 1,96 × EP."],
      solucao: r`
import numpy as np
import pandas as pd
from scipy import stats
ab = pd.read_csv("teste_ab.csv")

resumo = ab.groupby("grupo").agg(
    usuarios=("usuario", "count"),
    conversoes=("converteu", "sum"),
    taxa=("converteu", "mean"),
    ticket_medio=("valor_compra", "mean"),   # média ignora os NaN (quem não comprou)
)
resumo["taxa"] = (resumo["taxa"] * 100).round(2)

p_conversao = stats.chi2_contingency(pd.crosstab(ab["grupo"], ab["converteu"]))[1]
va = ab.loc[ab["grupo"] == "A", "valor_compra"].dropna()
vb = ab.loc[ab["grupo"] == "B", "valor_compra"].dropna()
p_ticket = stats.ttest_ind(va, vb, equal_var=False).pvalue

pa, pb = resumo.loc["A", "conversoes"] / resumo.loc["A", "usuarios"], resumo.loc["B", "conversoes"] / resumo.loc["B", "usuarios"]
ep = np.sqrt(pa * (1 - pa) / resumo.loc["A", "usuarios"] + pb * (1 - pb) / resumo.loc["B", "usuarios"])
ic_diferenca = (pb - pa - 1.96 * ep, pb - pa + 1.96 * ep)
decisao = "lançar B" if (pb > pa and p_conversao < 0.05) else "manter A"

print(resumo.round(2))
print("p conversão:", round(p_conversao, 4), " p ticket:", round(p_ticket, 3))
print("IC da diferença:", np.round(ic_diferenca, 4), "→", decisao)
`,
      comentario: "B converte mais e o ticket de quem compra não muda de forma significativa: o ganho vem de mais gente comprando, não de compras maiores. Esse é o tipo de leitura que transforma um p-valor numa recomendação.",
    },
    {
      id: "ic-fornecedores",
      titulo: "Intervalos de confiança por fornecedor",
      enunciado: [
        "Para cada fornecedor, calcule o IC 95% (distribuição t) da média de `dias_entrega`.",
        "Crie `ic`, um DataFrame com o fornecedor no índice e as colunas `n`, `media`, `inferior` e `superior`, ordenado por `media` crescente.",
        "Crie também `claramente_melhores`: a lista (em ordem alfabética) dos fornecedores cujo limite **superior** fica abaixo do limite **inferior** da Delta Papéis, ou seja, sem sobreposição de intervalos.",
      ],
      inicial: r`
import numpy as np
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")
`,
      testes: [
        ["assert list(ic.columns) == ['n', 'media', 'inferior', 'superior'], list(ic.columns)", "Colunas: n, media, inferior e superior"],
        [r`
esp = {}
for f, g in df.groupby("fornecedor"):
    d = g["dias_entrega"]
    lo, hi = stats.t.interval(0.95, df=len(d) - 1, loc=d.mean(), scale=d.std() / np.sqrt(len(d)))
    esp[f] = (len(d), d.mean(), lo, hi)
esp = pd.DataFrame(esp, index=["n", "media", "inferior", "superior"]).T
assert ic.index.tolist() == esp.sort_values("media").index.tolist(), ic.index.tolist()
assert np.allclose(ic.loc[esp.index].astype(float).to_numpy(), esp.astype(float).to_numpy())
`, "Intervalos t corretos e ordem por média crescente"],
        ["lim = esp.loc['Delta Papéis', 'inferior']\nassert claramente_melhores == sorted(esp.index[esp['superior'] < lim].tolist()), claramente_melhores", "`claramente_melhores`: superior abaixo do inferior da Delta, em ordem alfabética"],
      ],
      dicas: ["Percorra `for f, g in df.groupby('fornecedor')` e use `stats.t.interval(0.95, df=n - 1, loc=media, scale=ep)`.", "Monte uma lista de dicionários e transforme em DataFrame com `pd.DataFrame(linhas).set_index('fornecedor')`.", "Para a lista: `ic.index[ic['superior'] < ic.loc['Delta Papéis', 'inferior']]`."],
      solucao: r`
import numpy as np
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")

linhas = []
for fornecedor, g in df.groupby("fornecedor"):
    d = g["dias_entrega"]
    n, media = len(d), d.mean()
    inf, sup = stats.t.interval(0.95, df=n - 1, loc=media, scale=d.std() / np.sqrt(n))
    linhas.append({"fornecedor": fornecedor, "n": n, "media": media, "inferior": inf, "superior": sup})

ic = pd.DataFrame(linhas).set_index("fornecedor").sort_values("media")
limite = ic.loc["Delta Papéis", "inferior"]
claramente_melhores = sorted(ic.index[ic["superior"] < limite].tolist())
print(ic.round(2))
print(claramente_melhores)
`,
      comentario: "Intervalos que não se sobrepõem indicam diferença significativa. O contrário não vale: intervalos que se sobrepõem um pouco ainda podem esconder uma diferença significativa, e para isso existe o teste de duas amostras.",
    },
  ],
}));
