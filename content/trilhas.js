/* Trilhas do Level Code. Para criar uma trilha nova, acrescente uma entrada aqui. */
Ensaio.trilha({
  id: "python",
  ordem: 1,
  titulo: "Python",
  linguagem: "python",
  resumo: "A base de tudo: do básico à orientação a objetos e testes, e depois NumPy, pandas e gráficos para trabalhar com dados.",
});

Ensaio.trilha({
  id: "sql",
  ordem: 2,
  titulo: "SQL",
  linguagem: "sql",
  resumo: "Consultas, agregações, junções, subconsultas, funções de janela e modelagem, num banco fictício de compras (SQLite).",
});

Ensaio.trilha({
  id: "visualizacao",
  ordem: 3,
  titulo: "Visualização de dados",
  linguagem: "python",
  antes: "Python até o módulo 7 (Python para dados).",
  resumo: "Gráficos que respondem perguntas: matplotlib, gráficos do pandas e seaborn, a escolha do gráfico certo, gráficos estatísticos e facetas, e design e storytelling para comunicar resultados.",
});

Ensaio.trilha({
  id: "estatistica",
  ordem: 4,
  titulo: "Estatística",
  linguagem: "python",
  antes: "Python até o módulo 7 (Python para dados).",
  resumo: "Estatística descritiva e análise exploratória, probabilidade e distribuições, intervalos de confiança, testes de hipótese e testes A/B, regressão e séries temporais, com NumPy, pandas, SciPy e statsmodels.",
});

Ensaio.trilha({
  id: "ml",
  ordem: 5,
  titulo: "Machine Learning",
  linguagem: "python",
  antes: "Python para dados e a trilha de Estatística.",
  resumo: "Aprendizado de máquina com scikit-learn: treino e teste, pré-processamento, regressão e classificação, árvores e ensembles, métricas, validação cruzada, pipelines, agrupamento, PCA e um projeto de ponta a ponta.",
});

Ensaio.trilha({
  id: "linux",
  ordem: 6,
  titulo: "Linux e terminal",
  linguagem: "shell",
  resumo: "Navegar, organizar e processar arquivos pela linha de comando, permissões, processos e scripts de automação, num terminal simulado.",
});

Ensaio.trilha({
  id: "git",
  ordem: 7,
  titulo: "Git e GitHub",
  linguagem: "shell",
  resumo: "Versionar projetos com Git (commits, branches, merge, desfazer mudanças) e colaborar no GitHub com push, pull, pull requests e issues.",
});

/*
 * Rota recomendada para se tornar cientista de dados: etapas em ordem, com os módulos de cada uma.
 * Etapas com `paralela: true` podem ser estudadas a qualquer momento.
 */
Ensaio.rota = [
  {
    id: "python",
    titulo: "Programar em Python",
    texto: "A linguagem principal da ciência de dados: variáveis, estruturas, funções, módulos, objetos e testes.",
    modulos: ["m1", "m2", "m3", "m4", "m5", "m6"],
  },
  {
    id: "dados",
    titulo: "Manipular dados",
    texto: "NumPy, pandas e gráficos para limpar, combinar e resumir dados, e SQL para buscá-los num banco.",
    modulos: ["m7", "s1", "s2", "s3", "s4", "s5"],
  },
  {
    id: "visualizacao",
    titulo: "Visualizar e comunicar",
    texto: "Escolher o gráfico certo, explorar dados com matplotlib e seaborn e contar uma história clara com eles.",
    modulos: ["v1", "v2", "v3", "v4"],
  },
  {
    id: "estatistica",
    titulo: "Estatística",
    texto: "Descrever dados, medir incerteza, testar hipóteses, rodar testes A/B e ajustar regressões.",
    modulos: ["e1", "e2", "e3", "e4"],
  },
  {
    id: "ml",
    titulo: "Machine Learning",
    texto: "Treinar, avaliar e ajustar modelos com scikit-learn, até um projeto completo de ponta a ponta.",
    modulos: ["ml1", "ml2", "ml3", "ml4"],
  },
  {
    id: "ferramentas",
    titulo: "Ferramentas de trabalho",
    texto: "Terminal, Git e GitHub e tópicos avançados de Python (desempenho, APIs, organização de projetos). Estude em paralelo, quando quiser.",
    modulos: ["l1", "l2", "l3", "l4", "g1", "g2", "g3", "g4", "m8"],
    paralela: true,
  },
];
