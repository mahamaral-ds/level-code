"""Gera os conjuntos de dados fictícios das trilhas de Estatística e Machine Learning.
Determinístico (sementes fixas). Saída: content/dados-ds.js
"""
import math, random, sys, json, datetime

saida = sys.argv[1]
dados = {}

# ---------- entregas.csv ----------
rng = random.Random(42)
forn = {
    "Alfa Embalagens": 0.0, "Beta Insumos": 1.0, "Gama Logística": -0.6,
    "Delta Papéis": 2.0, "Épsilon Tech": 0.4, "Zeta Química": 1.4,
}
ufs = ["SP", "SP", "SP", "RJ", "MG", "MG", "PR", "RS", "BA", "PE"]
linhas = ["pedido,data,fornecedor,modal,uf,distancia_km,peso_kg,valor_pedido,prazo_prometido,dias_entrega,atrasou"]
inicio = datetime.date(2024, 1, 2)
for i in range(300):
    f = rng.choice(list(forn))
    modal = "aéreo" if rng.random() < 0.22 else "rodoviário"
    uf = rng.choice(ufs)
    dist = int(min(2900, max(40, rng.lognormvariate(6.4, 0.75))))
    peso = round(min(2500, max(2, rng.lognormvariate(4.3, 1.1))), 1)
    valor = round(max(150, rng.lognormvariate(8.0, 0.9)), 2)
    vel = 1500 if modal == "aéreo" else 380
    base = 1 + dist / vel + 0.0009 * peso
    prazo = int(round(1 + dist / (vel * 1.1))) + 2
    dias = base + forn[f] + rng.gauss(0, 1.1)
    if rng.random() < 0.015:
        dias += rng.randint(12, 20)  # greve, enchente...
    dias = max(1, int(round(dias)))
    data = inicio + datetime.timedelta(days=int(i * 364 / 300))
    linhas.append(f"{5001+i},{data},{f},{modal},{uf},{dist},{peso},{valor},{prazo},{dias},{int(dias > prazo)}")
dados["entregas.csv"] = "\n".join(linhas) + "\n"

# ---------- teste_ab.csv ----------
rng = random.Random(4)
linhas = ["usuario,grupo,converteu,valor_compra"]
for i in range(2000):
    g = "A" if i % 2 == 0 else "B"
    p = 0.10 if g == "A" else 0.135
    c = int(rng.random() < p)
    v = round(rng.lognormvariate(4.9, 0.5), 2) if c else ""
    linhas.append(f"{10001+i},{g},{c},{v}")
dados["teste_ab.csv"] = "\n".join(linhas) + "\n"

# ---------- vendas_diarias.csv ----------
rng = random.Random(11)
linhas = ["data,vendas,promocao"]
d0 = datetime.date(2024, 1, 1)
for t in range(366):
    d = d0 + datetime.timedelta(days=t)
    promo = int(rng.random() < 0.08)
    sazon = {5: -45, 6: -60}.get(d.weekday(), 0)
    v = 220 + 0.18 * t + 25 * math.sin(2 * math.pi * t / 366) + sazon + 70 * promo + rng.gauss(0, 14)
    linhas.append(f"{d},{int(round(v))},{promo}")
dados["vendas_diarias.csv"] = "\n".join(linhas) + "\n"

# ---------- clientes.csv (cancelamento) ----------
rng = random.Random(3)
linhas = ["cliente,plano,regiao,meses_contrato,valor_mensal,uso_mensal_h,chamados_suporte,atraso_pagamento,nps,cancelou"]
for i in range(600):
    plano = rng.choices(["básico", "pro", "empresa"], [0.5, 0.35, 0.15])[0]
    regiao = rng.choice(["Sudeste", "Sudeste", "Sul", "Nordeste", "Centro-Oeste", "Norte"])
    meses = rng.randint(1, 60)
    valor = {"básico": 89, "pro": 189, "empresa": 489}[plano] * rng.uniform(0.9, 1.15)
    uso = max(0.5, rng.gauss({"básico": 18, "pro": 32, "empresa": 55}[plano], 9))
    lam = 1.2
    chamados = 0
    L, k, p = math.exp(-lam), 0, 1.0
    while True:
        p *= rng.random()
        if p <= L:
            break
        k += 1
    chamados = k + (rng.random() < 0.15) * rng.randint(2, 5)
    atraso = int(rng.random() < 0.18)
    nps = max(0, min(10, int(round(rng.gauss(7.5 - 0.6 * chamados, 1.8)))))
    z = (0.2 - 0.055 * meses + 0.45 * chamados + 1.2 * atraso - 0.035 * uso
         + {"básico": 0.5, "pro": 0.0, "empresa": -0.7}[plano] - 0.12 * (nps - 7) + rng.gauss(0, 0.6))
    cancel = int(rng.random() < 1 / (1 + math.exp(-z)))
    uso_txt = "" if rng.random() < 0.05 else f"{uso:.1f}"
    nps_txt = "" if rng.random() < 0.08 else str(nps)
    linhas.append(f"C{1001+i},{plano},{regiao},{meses},{valor:.2f},{uso_txt},{chamados},{atraso},{nps_txt},{cancel}")
dados["clientes.csv"] = "\n".join(linhas) + "\n"

# ---------- fornecedores_perf.csv (segmentação) ----------
rng = random.Random(5)
grupos = [
    # volume (R$ mil), prazo, taxa_atraso, qualidade, preco_relativo
    ((900, 200), (6, 1.2), (0.05, 0.02), (9.0, 0.4), (1.08, 0.04), 14),
    ((120, 40), (18, 3.0), (0.32, 0.06), (6.8, 0.6), (1.02, 0.05), 16),
    ((380, 90), (10, 1.8), (0.14, 0.04), (7.8, 0.5), (0.86, 0.04), 18),
]
linhas = ["fornecedor,volume_anual,prazo_medio,taxa_atraso,nota_qualidade,preco_relativo"]
regs = []
for g in grupos:
    for _ in range(g[5]):
        regs.append((
            max(20, rng.gauss(*g[0])), max(2, rng.gauss(*g[1])), min(0.6, max(0.0, rng.gauss(*g[2]))),
            min(10, rng.gauss(*g[3])), rng.gauss(*g[4]),
        ))
rng.shuffle(regs)
for i, r in enumerate(regs):
    linhas.append(f"F{i+1:02d},{r[0]:.0f},{r[1]:.1f},{r[2]:.3f},{r[3]:.1f},{r[4]:.2f}")
dados["fornecedores_perf.csv"] = "\n".join(linhas) + "\n"

with open(saida, "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Dados fictícios das trilhas de Estatística e Machine Learning.\n"
            " * Gerados por um script com sementes fixas: qualquer semelhança com dados reais é coincidência.\n"
            " * Use nos módulos com arquivos: Ensaio.arquivosDS(\"entregas.csv\", ...). */\n")
    f.write("Ensaio.dados = Object.assign(Ensaio.dados || {}, " + json.dumps(dados, ensure_ascii=False, indent=0) + ");\n")
for k, v in dados.items():
    print(k, v.count("\n") - 1, "linhas", len(v), "bytes")
