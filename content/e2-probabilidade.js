Ensaio.modulo((r) => ({
  id: "e2",
  trilha: "estatistica",
  ordem: 2,
  titulo: "Probabilidade e distribuições",
  resumo: "Probabilidade por simulação, probabilidade condicional e teorema de Bayes, distribuições binomial, de Poisson e normal com scipy.stats, e simulação de Monte Carlo.",
  arquivos: Ensaio.arquivosDS("entregas.csv"),
  licoes: [
    {
      id: "probabilidade-simulacao",
      titulo: "Probabilidade e simulação",
      explicacao: [
        "Uma **probabilidade** é um número entre 0 e 1 que mede a chance de um evento. Uma forma prática de entendê-la é a frequência de longo prazo: repetindo um experimento muitas vezes, a proporção de vezes em que o evento acontece se aproxima da probabilidade (a **lei dos grandes números**).",
        "Regras essenciais:\n- **Complemento**: P(não A) = 1 − P(A).\n- **Eventos independentes**: P(A e B) = P(A) × P(B).\n- **União**: P(A ou B) = P(A) + P(B) − P(A e B).",
        "O truque do complemento resolve muitas perguntas de \"pelo menos um\": a chance de **pelo menos um** atraso em 3 entregas independentes, cada uma com 20% de risco, é 1 − 0,8³.",
        "Para **simular**, use o gerador moderno do NumPy com uma semente fixa (resultados reproduzíveis): `rng = np.random.default_rng(42)`. Depois, `rng.random(n)` (números entre 0 e 1), `rng.integers(1, 7, n)` (dados de 6 faces) e `rng.choice(opcoes, n)`.",
        "Simular é uma ferramenta de verdade em ciência de dados: quando a conta exata é difícil, um milhão de sorteios dá uma boa aproximação em menos de um segundo.",
      ],
      exemplo: r`
import numpy as np

rng = np.random.default_rng(42)

# lei dos grandes números: proporção de caras se aproxima de 0,5
for n in [10, 100, 10_000, 1_000_000]:
    caras = rng.random(n) < 0.5
    print(n, caras.mean())

# pelo menos um atraso em 3 entregas (p = 0,2 cada)
exato = 1 - 0.8 ** 3
sim = (rng.random((100_000, 3)) < 0.2).any(axis=1).mean()
print("exato:", round(exato, 3), " simulado:", round(sim, 3))

# soma de dois dados
d1, d2 = rng.integers(1, 7, 100_000), rng.integers(1, 7, 100_000)
print("P(soma = 7) ≈", round((d1 + d2 == 7).mean(), 3), " exato:", round(6 / 36, 3))
`,
      erro: {
        codigo: r`
import numpy as np
print(np.random.default_rng().random(3))
print(np.random.default_rng().random(3))
`,
        explicacao: "Sem semente, cada execução sorteia números diferentes, e ninguém consegue reproduzir o seu resultado (nem você amanhã). Em análises e modelos, fixe a semente: `np.random.default_rng(42)`. Para obter sorteios diferentes dentro do mesmo programa, reutilize o mesmo `rng` em vez de criar um novo a cada vez.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Cada entrega atrasa com probabilidade 0,2, de forma independente. Qual é a saída?",
          codigo: r`
p_atraso = 0.2
p_nenhum = (1 - p_atraso) ** 3
print(round(p_nenhum, 3), round(1 - p_nenhum, 3))
`,
          opcoes: ["0.512 0.488", "0.6 0.4", "0.008 0.992", "0.488 0.512"],
          resposta: 0,
          dicas: ["Nenhum atraso: as três chegam no prazo.", "Independentes: multiplique 0,8 × 0,8 × 0,8.", "\"Pelo menos um\" é o complemento de \"nenhum\"."],
          comentario: "Mesmo com 20% de risco por entrega, a chance de pelo menos um atraso em três já passa de 48%. Riscos pequenos se acumulam.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "O que diz a lei dos grandes números?",
          opcoes: ["Que eventos raros nunca acontecem", "Que, com muitas repetições, a frequência observada de um evento se aproxima da sua probabilidade", "Que depois de muitas caras a coroa fica mais provável", "Que amostras grandes são sempre normais"],
          resposta: 1,
          dicas: ["Pense na proporção de caras em 10 e em 1 milhão de lançamentos.", "A moeda não tem memória.", "A lei fala da média de longo prazo."],
          comentario: "A opção da coroa \"devida\" é a falácia do jogador: lançamentos independentes não se compensam. O que acontece é a proporção se estabilizar à medida que n cresce.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete a simulação: 100 mil pedidos, cada um com 3% de chance de vir com defeito. Estime a taxa de defeito.",
          codigo: r`
import numpy as np
rng = np.random.default_rng(___)
defeito = rng.random(100_000) ___ 0.03
taxa = defeito.mean()
print(round(taxa, 4))
`,
          respostas: [["0", "1", "42", "7", "123"], ["<"]],
          testes: [
            ["assert defeito.dtype == bool and len(defeito) == 100_000", "`defeito` deve ser um array booleano com 100 mil sorteios"],
            ["assert abs(taxa - 0.03) < 0.003, taxa", "A taxa simulada deve ficar perto de 3%"],
          ],
          dicas: ["Qualquer número inteiro serve como semente.", "`rng.random()` sorteia entre 0 e 1; quantos ficam abaixo de 0,03?", "A semente (por exemplo, 42) e o sinal `<`."],
          comentario: "A média de um array booleano é a proporção de `True`, o mesmo truque que você usou com máscaras no NumPy.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Estime por simulação a probabilidade de a soma de dois dados ser **pelo menos 10**. Use `rng = np.random.default_rng(0)`, 200 mil lançamentos e guarde o resultado em `estimativa`. Calcule também `exato`, contando as combinações das 36 possíveis.",
          inicial: r`
import numpy as np
`,
          testes: [
            ["assert abs(exato - 6 / 36) < 1e-9, exato", "`exato`: há 6 combinações com soma ≥ 10 (4+6, 5+5, 5+6, 6+4, 6+5, 6+6)"],
            ["assert abs(estimativa - 1 / 6) < 0.005, estimativa", "`estimativa` deve ficar perto de 0,167"],
            ["assert 'default_rng' in _src and 'integers' in _src", "Use `np.random.default_rng` e `rng.integers`"],
          ],
          dicas: ["`d1 = rng.integers(1, 7, 200_000)`: o limite superior não entra.", "`estimativa = (d1 + d2 >= 10).mean()`.", "Para o exato, percorra os pares: `sum(1 for a in range(1, 7) for b in range(1, 7) if a + b >= 10) / 36`."],
          solucao: r`
import numpy as np

rng = np.random.default_rng(0)
d1 = rng.integers(1, 7, 200_000)
d2 = rng.integers(1, 7, 200_000)
estimativa = (d1 + d2 >= 10).mean()

exato = sum(1 for a in range(1, 7) for b in range(1, 7) if a + b >= 10) / 36
print(round(estimativa, 4), round(exato, 4))
`,
          comentario: "Simular e conferir com a conta exata quando ela é possível é um bom hábito: dá confiança para usar a simulação nos casos em que não há fórmula.",
        },
      ],
    },
    {
      id: "condicional-bayes",
      titulo: "Probabilidade condicional e Bayes",
      explicacao: [
        "**Probabilidade condicional**: P(A | B) é a chance de A **sabendo que** B aconteceu: P(A | B) = P(A e B) / P(B). Em dados, é a proporção calculada só dentro do grupo B.",
        "No pandas, `df.loc[df['modal'] == 'aéreo', 'atrasou'].mean()` é P(atraso | aéreo). Uma tabela cruzada normalizada mostra todas de uma vez: `pd.crosstab(df['modal'], df['atrasou'], normalize='index')`.",
        "Cuidado com a ordem: P(atraso | Delta) é diferente de P(Delta | atraso). A primeira é \"quanto a Delta atrasa\"; a segunda é \"que parte dos atrasos vem da Delta\".",
        "**Teorema de Bayes** inverte a condição: P(A | B) = P(B | A) · P(A) / P(B). Exemplo clássico: um teste de qualidade acusa 90% das peças com defeito, mas também dá alarme falso em 5% das boas. Se só 1% das peças tem defeito, um alarme indica defeito em apenas ~15% dos casos, porque as peças boas são muito mais numerosas.",
        "Dois eventos são **independentes** quando P(A | B) = P(A): saber de B não muda a chance de A.",
      ],
      exemplo: r`
import pandas as pd

df = pd.read_csv("entregas.csv")
print("P(atraso) =", round(df["atrasou"].mean(), 3))
print("P(atraso | aéreo) =", round(df.loc[df["modal"] == "aéreo", "atrasou"].mean(), 3))
print()
print(pd.crosstab(df["fornecedor"], df["atrasou"], normalize="index").round(2))
print()
atrasadas = df[df["atrasou"] == 1]
print("De onde vêm os atrasos:")
print(atrasadas["fornecedor"].value_counts(normalize=True).round(2))

# Bayes: alarme de qualidade
p_def = 0.01
p_alarme_def = 0.90
p_alarme_bom = 0.05
p_alarme = p_alarme_def * p_def + p_alarme_bom * (1 - p_def)
print("P(defeito | alarme) =", round(p_alarme_def * p_def / p_alarme, 3))
`,
      erro: {
        codigo: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
# queria: "que parte das entregas da Delta atrasa?"
p = (df["atrasou"] == 1).sum() / (df["fornecedor"] == "Delta Papéis").sum()
print(round(p, 2))
`,
        explicacao: "O numerador conta **todos** os atrasos, de todos os fornecedores, e o resultado nem é uma probabilidade (passa de 1). Para P(atraso | Delta), filtre primeiro o grupo e depois calcule a proporção dentro dele: `df.loc[df['fornecedor'] == 'Delta Papéis', 'atrasou'].mean()`.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
p_def = 0.01          # peças com defeito
sens = 0.90           # P(alarme | defeito)
falso = 0.05          # P(alarme | peça boa)
p_alarme = sens * p_def + falso * (1 - p_def)
print(round(sens * p_def / p_alarme, 3))
`,
          opcoes: ["0.154", "0.9", "0.01", "0.5"],
          resposta: 0,
          dicas: ["Numerador: 0,9 × 0,01 = 0,009.", "Denominador: 0,009 + 0,05 × 0,99 = 0,0585.", "0,009 / 0,0585."],
          comentario: "Mesmo um teste \"90% certeiro\" erra muito quando o evento é raro. Esse raciocínio vale para fraudes, doenças e alertas de monitoramento.",
        },
        {
          tipo: "multipla", nivel: 2,
          enunciado: "Numa base de entregas, P(atraso) = 0,22 e P(atraso | aéreo) = 0,22. O que se pode concluir?",
          opcoes: ["O aéreo causa atrasos", "Atraso e modal parecem independentes: saber que é aéreo não muda a chance de atraso", "O aéreo nunca atrasa", "Os números estão errados"],
          resposta: 1,
          dicas: ["Compare a probabilidade com e sem a condição.", "Se forem iguais, a condição não trouxe informação.", "Essa é a definição de independência."],
          comentario: "Independência é P(A | B) = P(A). Na prática, os números raramente são idênticos; um teste de qui-quadrado (no módulo de inferência) diz se a diferença é maior do que o acaso explicaria.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para montar a tabela de P(atrasou | modal), com uma linha por modal somando 1.",
          codigo: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
tabela = pd.crosstab(df["___"], df["atrasou"], normalize="___")
print(tabela.round(3))
`,
          respostas: [["modal"], ["index"]],
          testes: [
            ["assert list(tabela.index) == sorted(df['modal'].unique())", "As linhas devem ser os modais"],
            ["assert np.allclose(tabela.sum(axis=1), 1)", "Cada linha deve somar 1 (`normalize='index'`)"],
          ],
          dicas: ["O primeiro argumento vira as linhas da tabela.", "A condição fica nas linhas.", "Normalizar por `'index'` faz cada linha somar 1; `'columns'` faria cada coluna somar 1."],
          comentario: "`normalize='index'` responde \"dado o modal, qual a chance de atraso?\". `'columns'` responderia \"dado que atrasou, de qual modal era?\".",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "Calcule `p_atraso` (P(atraso) geral), `p_atraso_delta` (P(atraso | fornecedor = Delta Papéis)) e `p_delta_atraso` (P(fornecedor = Delta Papéis | atraso)). Depois confirme o teorema de Bayes: crie `bayes` = P(atraso | Delta) · P(Delta) / P(atraso), que deve dar o mesmo que `p_delta_atraso`.",
          inicial: r`
import pandas as pd
df = pd.read_csv("entregas.csv")
`,
          testes: [
            ["assert abs(p_atraso - df['atrasou'].mean()) < 1e-9", "`p_atraso` = proporção de entregas atrasadas"],
            ["delta = df['fornecedor'] == 'Delta Papéis'\nassert abs(p_atraso_delta - df.loc[delta, 'atrasou'].mean()) < 1e-9", "`p_atraso_delta`: proporção de atrasos entre as entregas da Delta"],
            ["assert abs(p_delta_atraso - delta[df['atrasou'] == 1].mean()) < 1e-9", "`p_delta_atraso`: proporção de entregas da Delta entre as atrasadas"],
            ["assert abs(bayes - p_delta_atraso) < 1e-9", "`bayes` deve coincidir com `p_delta_atraso`"],
          ],
          dicas: ["`delta = df['fornecedor'] == 'Delta Papéis'` é uma máscara útil.", "P(atraso | Delta): `df.loc[delta, 'atrasou'].mean()`; P(Delta | atraso): `delta[df['atrasou'] == 1].mean()`.", "P(Delta) = `delta.mean()`."],
          solucao: r`
import pandas as pd
df = pd.read_csv("entregas.csv")

delta = df["fornecedor"] == "Delta Papéis"
atrasou = df["atrasou"] == 1

p_atraso = atrasou.mean()
p_atraso_delta = atrasou[delta].mean()      # dentro da Delta
p_delta_atraso = delta[atrasou].mean()      # dentro dos atrasos
bayes = p_atraso_delta * delta.mean() / p_atraso
print(round(p_atraso, 3), round(p_atraso_delta, 3), round(p_delta_atraso, 3), round(bayes, 3))
`,
          comentario: "A Delta atrasa metade das entregas, mas responde por cerca de um terço dos atrasos. As duas frases são verdadeiras e respondem a perguntas diferentes.",
        },
      ],
    },
    {
      id: "discretas",
      titulo: "Distribuições discretas: binomial e Poisson",
      explicacao: [
        "Uma **distribuição de probabilidade** descreve todos os valores possíveis de uma variável e a chance de cada um. Duas distribuições discretas (de contagens) aparecem o tempo todo:",
        "- **Binomial(n, p)**: número de sucessos em n tentativas independentes, cada uma com probabilidade p. Ex.: quantas de 20 entregas vão atrasar. Média n·p.\n- **Poisson(λ)**: número de eventos num intervalo quando eles ocorrem a uma taxa média λ. Ex.: chamados de suporte por dia, pedidos urgentes por hora. Média e variância iguais a λ.",
        "O módulo `scipy.stats` tem todas elas com a mesma interface:\n- `pmf(k)`: P(X = k);\n- `cdf(k)`: P(X ≤ k);\n- `sf(k)`: P(X > k), igual a 1 − cdf;\n- `ppf(q)`: o menor k com P(X ≤ k) ≥ q (o quantil);\n- `rvs(size, random_state)`: sorteios;\n- `mean()` e `std()`.",
        "Exemplo: `stats.binom.pmf(2, 10, 0.2)` é a chance de exatamente 2 atrasos em 10 entregas. `stats.poisson.sf(6, 4)` é a chance de mais de 6 chamados num dia com média 4.",
      ],
      exemplo: r`
from scipy import stats
import numpy as np

n, p = 10, 0.2
print("P(X = 2):", round(stats.binom.pmf(2, n, p), 4))
print("P(X <= 2):", round(stats.binom.cdf(2, n, p), 4))
print("P(X > 4):", round(stats.binom.sf(4, n, p), 4))
print("média e desvio:", stats.binom.mean(n, p), round(stats.binom.std(n, p), 3))
print()
for k in range(0, 9):
    barra = "#" * int(stats.poisson.pmf(k, 4) * 100)
    print(k, barra)
print("capacidade para 95% dos dias:", stats.poisson.ppf(0.95, 4))
print("sorteios:", stats.poisson.rvs(4, size=10, random_state=1))
`,
      erro: {
        codigo: r`
from scipy import stats
# "chance de 3 ou mais atrasos em 10 entregas"
print(round(stats.binom.sf(3, 10, 0.2), 4))
`,
        explicacao: "`sf(k)` é P(X > k), **estritamente** maior. Para \"3 ou mais\" (X ≥ 3), use `sf(2, 10, 0.2)` ou `1 - cdf(2, 10, 0.2)`. Em distribuições discretas, a diferença entre > e ≥ muda a resposta; confira sempre com um caso pequeno.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 2,
          enunciado: "Qual é a saída?",
          codigo: r`
from scipy import stats
print(round(stats.binom.pmf(2, 4, 0.5), 4), stats.binom.mean(10, 0.3))
`,
          opcoes: ["0.375 3.0", "0.5 3.0", "0.25 0.3", "0.375 0.3"],
          resposta: 0,
          dicas: ["Exatamente 2 caras em 4 moedas: há 6 sequências possíveis entre 16.", "6/16 = 0,375.", "A média da binomial é n × p."],
          comentario: "`pmf` dá a probabilidade de um valor exato; a média 3,0 vem de 10 × 0,3.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "Qual distribuição é a mais natural para modelar o **número de pedidos urgentes que chegam por hora**, sabendo que a média é de 3 por hora?",
          opcoes: ["Binomial", "Poisson", "Normal", "Uniforme"],
          resposta: 1,
          dicas: ["É uma contagem de eventos num intervalo de tempo.", "Não há um número fixo de tentativas.", "Você conhece a taxa média."],
          comentario: "Contagens por intervalo com taxa média conhecida pedem Poisson. A binomial exige um número fixo n de tentativas.",
        },
        {
          tipo: "completar", nivel: 2,
          enunciado: "Complete para calcular a probabilidade de **no máximo 2** atrasos num lote de 10 entregas, com 20% de chance de atraso em cada uma.",
          codigo: r`
from scipy import stats
p = stats.binom.___(2, ___, 0.2)
print(round(p, 4))
`,
          respostas: [["cdf"], ["10"]],
          testes: [["assert abs(p - 0.6777995264) < 1e-6, p", "P(X ≤ 2) com n = 10 e p = 0,2 é ≈ 0,678"]],
          dicas: ["\"No máximo 2\" é P(X ≤ 2).", "A função acumulada é a `cdf`.", "Os argumentos são k, n e p."],
          comentario: "Em 2 de cada 3 lotes haverá até 2 atrasos. O outro terço é o que o planejamento precisa absorver.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "O suporte recebe em média 4 chamados por dia (Poisson). Crie `p_zero` (chance de um dia sem chamados), `p_mais_de_6` (chance de mais de 6 chamados) e `capacidade`: o menor número de chamados por dia que a equipe precisa atender para dar conta de pelo menos 95% dos dias.",
          inicial: r`
from scipy import stats
lam = 4
`,
          testes: [
            ["assert abs(p_zero - stats.poisson.pmf(0, 4)) < 1e-9", "`p_zero` = P(X = 0)"],
            ["assert abs(p_mais_de_6 - stats.poisson.sf(6, 4)) < 1e-9", "`p_mais_de_6` = P(X > 6)"],
            ["assert capacidade == 8, capacidade", "`capacidade` deve ser 8 (o quantil 95%)"],
          ],
          dicas: ["`stats.poisson.pmf(0, lam)`.", "Mais de 6: `sf(6, lam)`.", "O quantil: `stats.poisson.ppf(0.95, lam)`."],
          solucao: r`
from scipy import stats
lam = 4

p_zero = stats.poisson.pmf(0, lam)
p_mais_de_6 = stats.poisson.sf(6, lam)       # P(X > 6)
capacidade = int(stats.poisson.ppf(0.95, lam))
print(round(p_zero, 4), round(p_mais_de_6, 4), capacidade)
`,
          comentario: "Dimensionar pela média (4) deixaria a equipe sobrecarregada em quase 4 de cada 10 dias. Dimensionar por um quantil é o mesmo raciocínio do estoque de segurança.",
        },
      ],
    },
    {
      id: "normal",
      titulo: "A distribuição normal",
      explicacao: [
        "A **normal** (ou gaussiana) é a curva em forma de sino, definida pela média μ e pelo desvio padrão σ. Ela descreve bem muitas medidas que resultam da soma de vários efeitos pequenos (erros de medição, alturas, demanda agregada) e é central na inferência, graças ao Teorema Central do Limite (próximo módulo).",
        "**Regra 68-95-99,7**: cerca de 68% dos valores ficam a 1 desvio da média, 95% a 2 desvios e 99,7% a 3 desvios.",
        "Com `scipy.stats.norm(loc=μ, scale=σ)`:\n- `cdf(x)`: P(X ≤ x);\n- `sf(x)`: P(X > x);\n- `ppf(q)`: o valor que deixa a fração q abaixo;\n- `pdf(x)`: a altura da curva (não é probabilidade).",
        "A **normal padrão** tem μ = 0 e σ = 1; o z-score converte qualquer normal para ela: z = (x − μ) / σ. `stats.norm.ppf(0.975)` ≈ 1,96 é o número mágico dos intervalos de 95%.",
        "Nem tudo é normal: prazos e valores de pedido são assimétricos. Antes de usar fórmulas baseadas na normal, olhe o histograma.",
      ],
      exemplo: r`
from scipy import stats
import numpy as np
import matplotlib.pyplot as plt

demanda = stats.norm(loc=200, scale=30)       # demanda diária
print("P(demanda <= 230):", round(demanda.cdf(230), 4))
print("P(demanda > 260):", round(demanda.sf(260), 4))
print("estoque para 99% dos dias:", round(demanda.ppf(0.99), 1))
for k in [1, 2, 3]:
    print(k, "desvio(s):", round(demanda.cdf(200 + k * 30) - demanda.cdf(200 - k * 30), 4))

x = np.linspace(80, 320, 300)
fig, ax = plt.subplots(figsize=(6, 3.5))
ax.plot(x, demanda.pdf(x))
ax.fill_between(x, demanda.pdf(x), where=x > 260, alpha=0.4, label="P(X > 260)")
ax.set_xlabel("demanda (unidades)")
ax.legend()
`,
      erro: {
        codigo: r`
from scipy import stats
print(stats.norm.cdf(230, 200, 30))
print(stats.norm.cdf(230, 200, 900))
`,
        explicacao: "O terceiro argumento é o **desvio padrão** (`scale`), não a variância. Quem tem a variância (900) precisa tirar a raiz: `scale=30`. Passar 900 cria uma curva achatada e dá probabilidades erradas sem nenhum aviso. Prefira nomear: `stats.norm.cdf(230, loc=200, scale=30)`.",
      },
      exercicios: [
        {
          tipo: "prever", nivel: 1,
          enunciado: "Qual é a saída?",
          codigo: r`
from scipy import stats
print(round(stats.norm.cdf(1.96), 3), round(stats.norm.ppf(0.5), 1))
`,
          opcoes: ["0.975 0.0", "0.95 0.5", "0.025 0.0", "0.975 1.0"],
          resposta: 0,
          dicas: ["Na normal padrão, 95% ficam entre −1,96 e 1,96.", "Sobram 2,5% em cada cauda.", "O valor que deixa metade abaixo é a média, 0."],
          comentario: "1,96 e 0,975 andam juntos: são a base dos intervalos de confiança de 95%.",
        },
        {
          tipo: "multipla", nivel: 1,
          enunciado: "O tempo de separação de um pedido segue uma normal com média 30 minutos e desvio de 5. Aproximadamente que porcentagem dos pedidos leva entre 20 e 40 minutos?",
          opcoes: ["68%", "95%", "99,7%", "50%"],
          resposta: 1,
          dicas: ["Quantos desvios há entre 30 e 40?", "20 e 40 estão a 2 desvios da média.", "Regra 68-95-99,7."],
          comentario: "A 2 desvios da média ficam cerca de 95% dos valores. Os 5% restantes se dividem entre as duas caudas.",
        },
        {
          tipo: "corrigir", nivel: 2,
          enunciado: "A demanda diária segue uma normal com média 30 e desvio 5. O código deveria calcular `p` = P(demanda **acima** de 40), mas o resultado está errado. Corrija.",
          inicial: r`
from scipy import stats
p = stats.norm.cdf(40, loc=30, scale=5)
print(round(p, 4))
`,
          testes: [["assert abs(p - 0.0227501319) < 1e-6, p", "P(X > 40) ≈ 0,0228"]],
          dicas: ["A `cdf` dá a área à esquerda de 40.", "Você quer a área à direita.", "Use `sf` ou `1 - cdf`."],
          solucao: r`
from scipy import stats
p = stats.norm.sf(40, loc=30, scale=5)    # P(X > 40)
print(round(p, 4))
`,
          comentario: "Desenhar a curva e pintar a área pedida antes de escrever o código evita esse erro, que é o mais comum com distribuições.",
        },
        {
          tipo: "escrever", nivel: 2,
          enunciado: "A demanda diária de um item segue uma normal com média 200 e desvio 30 unidades. Crie `p_falta`, a probabilidade de a demanda passar de 260 num dia, e `estoque_99`, a quantidade inteira mínima em estoque para atender a demanda em 99% dos dias (arredonde para cima).",
          inicial: r`
import math
from scipy import stats
`,
          testes: [
            ["assert abs(p_falta - stats.norm.sf(260, 200, 30)) < 1e-9, p_falta", "`p_falta` = P(demanda > 260) ≈ 0,0228"],
            ["assert estoque_99 == 270 and isinstance(estoque_99, int), estoque_99", "`estoque_99` deve ser o inteiro 270"],
          ],
          dicas: ["`stats.norm.sf(260, loc=200, scale=30)`.", "O quantil 99%: `stats.norm.ppf(0.99, loc=200, scale=30)` ≈ 269,8.", "Arredonde para cima com `math.ceil`, que devolve `int`."],
          solucao: r`
import math
from scipy import stats

demanda = stats.norm(loc=200, scale=30)
p_falta = demanda.sf(260)
estoque_99 = math.ceil(demanda.ppf(0.99))
print(round(p_falta, 4), estoque_99)
`,
          comentario: "Esse é o cálculo do estoque de segurança: média + z × desvio, com z = 2,33 para 99% de nível de serviço.",
        },
      ],
    },
  ],
  desafios: [
    {
      id: "atrasos-binomial",
      titulo: "Risco de atraso num lote",
      enunciado: [
        "A Zeta Química vai entregar um lote de 20 pedidos. Use a taxa de atraso histórica dela em `entregas.csv` como probabilidade de atraso de cada pedido e suponha que os pedidos são independentes.",
        "Crie `p` (a taxa histórica de atraso da Zeta), `esperado` (número esperado de atrasos no lote), `p_nenhum` (chance de nenhum atraso), `p_5_ou_mais` (chance de 5 ou mais atrasos) e `p_entre_3_e_6` (chance de 3 a 6 atrasos, incluindo os dois extremos).",
        "Por fim, confira `p_5_ou_mais` por simulação: com `rng = np.random.default_rng(1)`, sorteie 100 mil lotes e guarde a proporção em `simulado`.",
      ],
      inicial: r`
import numpy as np
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")
`,
      testes: [
        ["pz = df.loc[df['fornecedor'] == 'Zeta Química', 'atrasou'].mean()\nassert abs(p - pz) < 1e-9 and abs(esperado - 20 * pz) < 1e-9", "`p` é a taxa histórica da Zeta e `esperado` = 20 × p"],
        ["assert abs(p_nenhum - stats.binom.pmf(0, 20, pz)) < 1e-9", "`p_nenhum` = P(X = 0)"],
        ["assert abs(p_5_ou_mais - stats.binom.sf(4, 20, pz)) < 1e-9, p_5_ou_mais", "`p_5_ou_mais` = P(X ≥ 5) = sf(4)"],
        ["assert abs(p_entre_3_e_6 - (stats.binom.cdf(6, 20, pz) - stats.binom.cdf(2, 20, pz))) < 1e-9, p_entre_3_e_6", "`p_entre_3_e_6` = P(3 ≤ X ≤ 6)"],
        ["assert abs(simulado - p_5_ou_mais) < 0.01, simulado", "`simulado` deve ficar perto do valor exato"],
      ],
      dicas: ["`p = df.loc[df['fornecedor'] == 'Zeta Química', 'atrasou'].mean()`.", "\"5 ou mais\" é P(X > 4): `stats.binom.sf(4, 20, p)`. \"De 3 a 6\" é `cdf(6) − cdf(2)`.", "Na simulação: `rng.binomial(20, p, 100_000)` sorteia o número de atrasos de cada lote."],
      solucao: r`
import numpy as np
import pandas as pd
from scipy import stats
df = pd.read_csv("entregas.csv")

p = df.loc[df["fornecedor"] == "Zeta Química", "atrasou"].mean()
n = 20
esperado = n * p
p_nenhum = stats.binom.pmf(0, n, p)
p_5_ou_mais = stats.binom.sf(4, n, p)                 # P(X > 4) = P(X >= 5)
p_entre_3_e_6 = stats.binom.cdf(6, n, p) - stats.binom.cdf(2, n, p)

rng = np.random.default_rng(1)
lotes = rng.binomial(n, p, 100_000)
simulado = (lotes >= 5).mean()
print(round(p, 3), round(esperado, 2), round(p_nenhum, 5), round(p_5_ou_mais, 3), round(p_entre_3_e_6, 3), round(simulado, 3))
`,
      comentario: "A independência é uma suposição forte: atrasos costumam vir juntos (um caminhão quebrado atrasa vários pedidos). Quando os eventos são correlacionados, a binomial subestima o risco de muitos atrasos.",
    },
    {
      id: "monte-carlo-estoque",
      titulo: "Monte Carlo: estoque para 30 dias",
      enunciado: [
        "Um item tem demanda diária Poisson com média 12 unidades. O estoque atual é de 400 unidades e a próxima reposição chega em 30 dias.",
        "Com `rng = np.random.default_rng(42)`, simule 10 mil cenários de 30 dias. Crie `demanda_total` (array com a demanda somada de cada cenário, 10 mil valores), `p_ruptura` (proporção de cenários em que a demanda passa de 400) e `estoque_95` (o percentil 95 da demanda total: o estoque que atenderia 95% dos cenários).",
        "Para conferir: a soma de Poisson independentes também é Poisson, com média 30 × 12. Guarde em `exato` a probabilidade exata de a demanda passar de 400.",
      ],
      inicial: r`
import numpy as np
from scipy import stats
`,
      testes: [
        ["assert np.shape(demanda_total) == (10_000,), np.shape(demanda_total)", "`demanda_total` deve ter 10 mil cenários"],
        ["assert abs(np.mean(demanda_total) - 360) < 1.5", "A média da demanda total deve ficar perto de 360"],
        ["assert abs(p_ruptura - (np.asarray(demanda_total) > 400).mean()) < 1e-12", "`p_ruptura` = proporção de cenários com demanda acima de 400"],
        ["assert abs(exato - stats.poisson.sf(400, 360)) < 1e-9 and abs(p_ruptura - exato) < 0.006", "`exato` = P(Poisson(360) > 400), e a simulação deve ficar perto dele"],
        ["assert abs(estoque_95 - np.percentile(demanda_total, 95)) < 1e-9", "`estoque_95` = percentil 95 da demanda total"],
      ],
      dicas: ["Sorteie uma matriz de uma vez: `rng.poisson(12, size=(10_000, 30))`, uma linha por cenário.", "Some cada linha com `.sum(axis=1)`.", "`exato = stats.poisson.sf(400, 30 * 12)` e `np.percentile(demanda_total, 95)`."],
      solucao: r`
import numpy as np
from scipy import stats

rng = np.random.default_rng(42)
dias = rng.poisson(12, size=(10_000, 30))     # 10 mil cenários × 30 dias
demanda_total = dias.sum(axis=1)

p_ruptura = (demanda_total > 400).mean()
estoque_95 = np.percentile(demanda_total, 95)
exato = stats.poisson.sf(400, 30 * 12)
print(round(p_ruptura, 4), round(exato, 4), estoque_95)
`,
      comentario: "Monte Carlo brilha quando não existe fórmula: demanda com sazonalidade, prazos de reposição incertos, vários itens. Basta trocar a forma de sortear cada dia e o resto do código continua igual.",
    },
  ],
}));
