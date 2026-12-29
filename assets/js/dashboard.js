// Dashboard fictício. Todos os números são inventados e gerados aqui, sempre iguais.
(() => {
  // cada texto tem a versão em português e em inglês; a página define qual vale
  const EN = document.documentElement.lang === "en", LINGUA = EN ? "en-US" : "pt-BR";
  const tx = (pt, en) => (EN ? en : pt);
  const MESES = tx("jan fev mar abr mai jun jul ago set out nov dez", "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec").split(" ");
  const MESES_INTEIROS = tx("Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro", "January February March April May June July August September October November December").split(" ");
  const LOJAS = [
    { nome: "Centro", peso: 1, ticket: 168, ritmo: 1.03, meta: 1.1 },
    { nome: "Jardim", peso: 0.72, ticket: 184, ritmo: 0.95, meta: 1.08 },
    { nome: "Estação", peso: 0.55, ticket: 151, ritmo: 1.01, meta: 1.06 },
  ];
  // parte da venda de cada loja que cabe a cada pessoa, e parte da meta
  const EQUIPE = [
    { nome: "Ana", loja: 0, parte: 0.37, meta: 0.34 }, { nome: "Bruno", loja: 0, parte: 0.34, meta: 0.33 }, { nome: "Carla", loja: 0, parte: 0.29, meta: 0.33 },
    { nome: "Diego", loja: 1, parte: 0.54, meta: 0.5 }, { nome: "Elisa", loja: 1, parte: 0.46, meta: 0.5 },
    { nome: "Fábio", loja: 2, parte: 0.47, meta: 0.5 }, { nome: "Gina", loja: 2, parte: 0.53, meta: 0.5 },
  ];
  const CATEGORIAS = [
    { nome: tx("Móveis", "Furniture"), base: 92000, alta: 0.07, pico: 10 },
    { nome: tx("Cama e banho", "Bed and bath"), base: 41000, alta: 0.12, pico: 11 },
    { nome: tx("Iluminação", "Lighting"), base: 23000, alta: 0.18, pico: 6 },
    { nome: tx("Cozinha", "Kitchen"), base: 19000, alta: 0.03, pico: 9 },
    { nome: tx("Decoração", "Decor"), base: 9000, alta: -0.04, pico: 0 },
  ];
  // vendas por dia e estoque em cada loja
  const PRODUTOS = [
    { nome: tx("Luminária de mesa", "Table lamp"), cat: 2, dia: [6, 4, 3], estoque: [22, 30, 8] },
    { nome: tx("Jogo de toalhas", "Towel set"), cat: 1, dia: [9, 5, 6], estoque: [40, 61, 20] },
    { nome: tx("Almofada lisa", "Plain cushion"), cat: 4, dia: [7, 8, 3], estoque: [90, 35, 48] },
    { nome: tx("Conjunto de potes", "Container set"), cat: 3, dia: [5, 4, 4], estoque: [160, 90, 70] },
    { nome: tx("Estante baixa", "Low bookcase"), cat: 0, dia: [1, 1, 1], estoque: [34, 12, 41] },
  ];

  const $ = (id) => document.getElementById(id);
  const real = new Intl.NumberFormat(LINGUA, { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const realExato = new Intl.NumberFormat(LINGUA, { style: "currency", currency: "BRL" });
  const inteiro = new Intl.NumberFormat(LINGUA, { maximumFractionDigits: 0 });
  const umaCasa = new Intl.NumberFormat(LINGUA, { maximumFractionDigits: 1 });
  const pct = (v) => new Intl.NumberFormat(LINGUA, { style: "percent", maximumFractionDigits: 1 }).format(v);
  const pct0 = (v) => new Intl.NumberFormat(LINGUA, { style: "percent" }).format(v);
  const mil = (v) => (v % 1000 ? umaCasa : inteiro).format(v / 1000) + tx(" mil", "k");
  const soma = (l) => l.reduce((a, b) => a + b, 0);
  const comparar = (agora, antes) => {
    const v = agora / antes - 1;
    return `${pct(Math.abs(v))} ${v >= 0 ? tx("acima de", "above") : tx("abaixo de", "below")} 2025`;
  };

  // variação fixa entre -4% e +4%, para os meses não ficarem iguais
  const variacao = (a, b, c, d) => {
    const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + d * 19.3) * 43758.5453;
    return 0.96 + (x - Math.floor(x)) * 0.08;
  };
  const receita = (ano, mes, loja, cat) => {
    const c = CATEGORIAS[cat];
    const estacao = 1 + 0.26 * Math.cos(((mes - c.pico) / 12) * 2 * Math.PI);
    return c.base * LOJAS[loja].peso * estacao * (ano ? (1 + c.alta) * LOJAS[loja].ritmo : 1) * variacao(ano, mes, loja, cat);
  };

  const criar = (tag, texto, classe) => {
    const e = document.createElement(tag);
    if (texto != null) e.textContent = texto;
    if (classe) e.className = classe;
    return e;
  };
  const svg = (tag, attrs, texto) => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (texto != null) e.textContent = texto;
    return e;
  };
  const tabela = (id, titulos, linhas) => {
    const cab = criar("thead"), corpo = criar("tbody"), tr = criar("tr");
    titulos.forEach((t) => { const th = criar("th", t); th.scope = "col"; tr.append(th); });
    cab.append(tr);
    linhas.forEach((l) => {
      const r = criar("tr");
      l.forEach((c) => { const td = criar("td"); td.append(c); r.append(td); });
      corpo.append(r);
    });
    $(id).replaceChildren(cab, corpo);
  };

  let serie = [];

  function desenharLinha() {
    const alvo = $("linha"), L = alvo.clientWidth, A = 280;
    if (!L || !serie.length) return;
    const m = { e: 62, d: 12, t: 14, b: 30 };
    const maximo = Math.max(...serie.flatMap((p) => [p.agora, p.antes]));
    const passo = [1000, 2500, 5000, 10000, 25000, 50000, 100000, 200000].find((p) => maximo / p <= 5) || 200000;
    const topo = Math.ceil(maximo / passo) * passo;
    const x = (i) => m.e + (i * (L - m.e - m.d)) / (serie.length - 1);
    const y = (v) => A - m.b - (v / topo) * (A - m.t - m.b);
    const g = svg("svg", { viewBox: `0 0 ${L} ${A}`, height: A, role: "img", tabindex: 0,
      "aria-label": tx("Receita por mês em 2026 e 2025. Use as setas para ver cada mês, ou abra a tabela abaixo.", "Revenue by month in 2026 and 2025. Use the arrow keys to see each month, or open the table below.") });
    for (let v = 0; v <= topo; v += passo) {
      g.append(svg("line", { x1: m.e, x2: L - m.d, y1: y(v), y2: y(v), stroke: "#f0dbe4" }));
      g.append(svg("text", { x: m.e - 10, y: y(v) + 4, "text-anchor": "end" }, v ? mil(v) : "0"));
    }
    const pular = L < 420 && serie.length > 6 ? 2 : 1;
    serie.forEach((p, i) => { if (i % pular === 0) g.append(svg("text", { x: x(i), y: A - 8, "text-anchor": "middle" }, p.mes)); });
    const traco = (campo, cor) => g.append(svg("path", { fill: "none", stroke: cor, "stroke-width": 2, "stroke-linejoin": "round",
      d: serie.map((p, i) => `${i ? "L" : "M"}${x(i)} ${y(p[campo])}`).join("") }));
    traco("antes", "#8c8088");
    traco("agora", "#a3195b");
    const guia = svg("g", { visibility: "hidden" });
    const reta = svg("line", { y1: m.t, y2: A - m.b, stroke: "#4a0b34" });
    const p1 = svg("circle", { r: 5, fill: "#8c8088", stroke: "#fff", "stroke-width": 2 });
    const p2 = svg("circle", { r: 5, fill: "#a3195b", stroke: "#fff", "stroke-width": 2 });
    guia.append(reta, p1, p2);
    g.append(guia);
    const dica = criar("div", null, "dica");
    dica.hidden = true;
    dica.setAttribute("aria-live", "polite");
    alvo.replaceChildren(g, dica);

    let atual = serie.length - 1;
    const mostrar = (i) => {
      atual = Math.max(0, Math.min(serie.length - 1, i));
      const p = serie[atual];
      reta.setAttribute("x1", x(atual)); reta.setAttribute("x2", x(atual));
      p1.setAttribute("cx", x(atual)); p1.setAttribute("cy", y(p.antes));
      p2.setAttribute("cx", x(atual)); p2.setAttribute("cy", y(p.agora));
      guia.setAttribute("visibility", "visible");
      dica.replaceChildren(criar("span", p.mes), criar("b", `${real.format(p.agora)} ${tx("em", "in")} 2026`), criar("span", `${real.format(p.antes)} ${tx("em", "in")} 2025`));
      dica.hidden = false;
      const w = dica.offsetWidth, direita = x(atual) + 12;
      dica.style.left = Math.max(0, direita + w > L ? x(atual) - w - 12 : direita) + "px";
      dica.style.top = A - m.b - dica.offsetHeight - 8 + "px";
    };
    const esconder = () => { guia.setAttribute("visibility", "hidden"); dica.hidden = true; };
    const doMouse = (e) => {
      const px = e.clientX - g.getBoundingClientRect().left;
      mostrar(Math.round(((px - m.e) / (L - m.e - m.d)) * (serie.length - 1)));
    };
    g.addEventListener("pointermove", doMouse);
    g.addEventListener("pointerdown", doMouse);
    g.addEventListener("pointerleave", esconder);
    g.addEventListener("focus", () => { if (g.matches(":focus-visible")) mostrar(atual); });
    g.addEventListener("blur", esconder);
    g.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (d) { e.preventDefault(); mostrar(atual + d); }
    });
  }

  const situacao = (v) => (v >= 1 ? ["ok", tx("● Meta batida", "● Target met")] : v >= 0.95 ? ["baixo", tx("◆ Quase lá", "◆ Almost there")] : ["critico", tx("▲ Abaixo", "▲ Below")]);

  // barras com o traço da meta; todas usam a mesma escala, de 0 a 125%
  const alvos = (id, itens) => $(id).replaceChildren(...itens.map((p) => {
    const d = criar("div", null, "alvo"), t = criar("span"), v = p.agora / p.meta, [c, s] = situacao(v);
    t.append(criar("strong", p.nome), criar("span", s, `est est-${c}`), criar("b", pct0(v)));
    const trilho = criar("div", null, "meta"), i = criar("i");
    i.style.width = Math.min(100, v * 80) + "%";
    trilho.append(i, criar("b"));
    d.append(t, trilho, criar("span", `${real.format(p.agora)} ${tx("de", "of")} ${real.format(p.meta)}${p.extra ? `, ${p.extra}` : ""}`, "menor"));
    return d;
  }));

  let planilha = [];

  function atualizar() {
    const [ini, fim] = $("periodo").value.split("-").map(Number);
    const lojas = $("loja").value === "todas" ? [0, 1, 2] : [Number($("loja").value)];
    const cat = $("categoria").value;
    const cats = cat === "todas" ? CATEGORIAS.map((_, k) => k) : [Number(cat)];
    const meses = MESES.map((_, i) => i).slice(ini, fim);
    const total = (ano, ms, ls, cs) => soma(ms.map((m) => soma(ls.map((l) => soma(cs.map((k) => receita(ano, m, l, k)))))));
    const metaDe = (l) => total(0, meses, [l], cats) * LOJAS[l].meta;
    $("limpar").hidden = $("periodo").value === "0-12" && $("loja").value === "todas" && cat === "todas";

    // destaque
    serie = meses.map((i) => ({ mes: MESES[i], agora: total(1, [i], lojas, cats), antes: total(0, [i], lojas, cats) }));
    const agora = soma(serie.map((p) => p.agora)), antes = soma(serie.map((p) => p.antes)), meta = soma(lojas.map(metaDe));
    const vendas = (ano) => soma(lojas.map((l) => total(ano, meses, [l], cats) / (LOJAS[l].ticket * (ano ? 1.03 : 1))));
    const v1 = vendas(1), v0 = vendas(0);
    $("n-receita").textContent = real.format(agora);
    $("n-receita-v").textContent = comparar(agora, antes);
    $("meta-barra").style.width = Math.min(100, (agora / meta) * 80) + "%";
    $("n-meta").textContent = tx(`${pct(agora / meta)} da meta de ${real.format(meta)}`, `${pct(agora / meta)} of the ${real.format(meta)} target`);
    $("n-vendas").textContent = inteiro.format(v1);
    $("n-vendas-v").textContent = comparar(v1, v0);
    $("n-ticket").textContent = realExato.format(agora / v1);
    $("n-ticket-v").textContent = comparar(agora / v1, antes / v0);

    // categorias: sempre todas, para poder trocar o filtro na própria barra
    const porCat = CATEGORIAS.map((c, k) => ({ nome: c.nome, k: String(k), agora: total(1, meses, lojas, [k]), antes: total(0, meses, lojas, [k]) })).sort((a, b) => b.agora - a.agora);
    const foco = document.activeElement && document.activeElement.dataset.k;
    $("barras").replaceChildren(...porCat.map((c) => {
      const d = criar("button", null, "barra"), t = criar("span"), b = criar("i");
      d.type = "button";
      d.dataset.k = c.k;
      d.setAttribute("aria-pressed", cat === c.k);
      if (cat !== "todas" && cat !== c.k) d.classList.add("fora");
      t.append(criar("span", c.nome), criar("b", real.format(c.agora)));
      b.style.width = (c.agora / porCat[0].agora) * 100 + "%";
      d.append(t, b, criar("small", comparar(c.agora, c.antes)));
      d.addEventListener("click", () => { $("categoria").value = cat === c.k ? "todas" : c.k; atualizar(); });
      return d;
    }));
    if (foco) document.querySelector(`#barras [data-k="${foco}"]`).focus();

    // lojas e equipe
    const porLoja = LOJAS.map((l, i) => ({ nome: l.nome, agora: total(1, meses, [i], cats), meta: metaDe(i), i })).filter((l) => lojas.includes(l.i));
    alvos("lojas", porLoja);
    const pessoas = EQUIPE.map((p, i) => {
      const l = porLoja.find((x) => x.i === p.loja);
      if (!l) return null;
      const colegas = EQUIPE.filter((x) => x.loja === p.loja);
      const peso = (x) => x.parte * soma(meses.map((m) => variacao(9, m, x.loja, x.nome.length + x.parte * 10)));
      return { nome: p.nome, extra: l.nome, agora: (l.agora * peso(p)) / soma(colegas.map(peso)), meta: l.meta * p.meta };
    }).filter(Boolean).sort((a, b) => b.agora / b.meta - a.agora / a.meta);
    alvos("equipe", pessoas);

    // estoque
    const estoque = PRODUTOS.filter((p) => cats.includes(p.cat)).map((p) => {
      const q = soma(lojas.map((l) => p.estoque[l])), d = soma(lojas.map((l) => p.dia[l]));
      return { nome: p.nome, q, d, dias: Math.floor(q / d), comprar: Math.max(0, d * 30 - q) };
    }).sort((a, b) => a.dias - b.dias);
    tabela("t-estoque", tx("Produto|Em estoque|Vendas por dia|Dura|Comprar|Situação", "Product|In stock|Sales per day|Lasts|Buy|Status").split("|"), estoque.map((p) => {
      const [c, t] = p.dias < 5 ? ["critico", tx("▲ Repor já", "▲ Restock now")] : p.dias < 10 ? ["baixo", tx("◆ Repor em breve", "◆ Restock soon")] : ["ok", tx("● Em dia", "● Good")];
      return [p.nome, inteiro.format(p.q), inteiro.format(p.d), `${p.dias} ${tx("dias", "days")}`, p.comprar ? inteiro.format(p.comprar) : tx("Nada", "None"), criar("span", t, `est est-${c}`)];
    }));

    // leitura em frases, calculada com os mesmos números
    const frases = [], cresceu = [...porCat].sort((a, b) => b.agora / b.antes - a.agora / a.antes)[0];
    if (cat === "todas") frases.push([cresceu.nome, `${tx("foi a categoria que mais cresceu", "was the fastest-growing category")}: ${comparar(cresceu.agora, cresceu.antes)}.`]);
    const melhor = [...serie].sort((a, b) => b.agora - a.agora)[0];
    frases.push([MESES_INTEIROS[MESES.indexOf(melhor.mes)], `${tx("teve a maior receita do período", "had the highest revenue of the period")}: ${real.format(melhor.agora)}.`]);
    const atras = [...porLoja].sort((a, b) => a.agora / a.meta - b.agora / b.meta)[0];
    if (atras.agora < atras.meta) frases.push([atras.nome, tx(`ficou ${real.format(atras.meta - atras.agora)} abaixo da meta.`, `was ${real.format(atras.meta - atras.agora)} short of its target.`)]);
    else frases.push([atras.nome, tx("bateu a meta.", "met its target.")]);
    if (estoque[0].dias < 10) frases.push([estoque[0].nome, tx(`acaba em ${estoque[0].dias} dias. Compre ${estoque[0].comprar} unidades para ter um mês de estoque.`, `runs out in ${estoque[0].dias} days. Buy ${estoque[0].comprar} units to have one month of stock.`)]);
    $("leitura").replaceChildren(...frases.map(([a, b]) => { const li = criar("li"); li.append(criar("strong", a), ` ${b}`); return li; }));

    const linhas = (l, k) => l.map((p) => [p[k], real.format(p.agora), real.format(p.antes), (p.agora >= p.antes ? "+" : "−") + pct(Math.abs(p.agora / p.antes - 1))]);
    tabela("t-linha", [tx("Mês", "Month"), "2026", "2025", tx("Variação", "Change")], linhas(serie, "mes"));
    tabela("t-barras", [tx("Categoria", "Category"), "2026", "2025", tx("Variação", "Change")], linhas(porCat, "nome"));

    planilha = [tx("Mês|Loja|Categoria|Receita 2026|Receita 2025", "Month|Store|Category|Revenue 2026|Revenue 2025").split("|")];
    meses.forEach((m) => lojas.forEach((l) => cats.forEach((k) => planilha.push([MESES[m], LOJAS[l].nome, CATEGORIAS[k].nome, receita(1, m, l, k), receita(0, m, l, k)]))));
    desenharLinha();
  }

  CATEGORIAS.forEach((c, k) => $("categoria").append(new Option(c.nome, k)));
  $("filtros").addEventListener("change", atualizar);
  $("filtros").addEventListener("submit", (e) => e.preventDefault());
  $("limpar").addEventListener("click", () => { $("filtros").reset(); atualizar(); $("periodo").focus(); });
  $("baixar").addEventListener("click", () => {
    const num = (v) => (typeof v === "number" ? v.toFixed(2).replace(".", tx(",", ".")) : v);
    const csv = "\uFEFF" + planilha.map((l) => l.map(num).join(tx(";", ","))).join("\r\n");
    const a = criar("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = tx("vendas-ficticias.csv", "made-up-sales.csv");
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  let largura = 0;
  new ResizeObserver(([e]) => {
    if (Math.abs(e.contentRect.width - largura) > 1) { largura = e.contentRect.width; desenharLinha(); }
  }).observe($("linha"));
  atualizar();
})();
