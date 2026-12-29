// Site fictício da oficina: orçamento por parte da bicicleta e agendamento simulado. Nada é enviado.
(() => {
  const EN = document.documentElement.lang === "en";
  const tx = (pt, en) => (EN ? en : pt);
  const $ = (id) => document.getElementById(id);
  const criar = (tag, texto, classe) => {
    const e = document.createElement(tag);
    if (texto != null) e.textContent = texto;
    if (classe) e.className = classe;
    return e;
  };
  const PARTES = {
    freios: { nome: tx("Freios", "Brakes"), sinal: tx("Chia, raspa ou demora para parar.", "They squeal, rub or take too long to stop."), servico: tx("Regular freios", "Adjust brakes"), preco: 60, min: 30 },
    marchas: { nome: tx("Marchas", "Gears"), sinal: tx("A marcha pula, demora ou não entra.", "They skip, lag or will not shift."), servico: tx("Regular marchas", "Adjust gears"), preco: 70, min: 40 },
    pneus: { nome: tx("Pneus", "Tires"), sinal: tx("Furou ou murcha de um dia para o outro.", "One is flat or goes soft overnight."), servico: tx("Trocar câmara de ar", "Change inner tube"), preco: 45, min: 20 },
    corrente: { nome: tx("Corrente", "Chain"), sinal: tx("Faz barulho, está seca ou cai.", "It is noisy, dry or falls off."), servico: tx("Limpar e lubrificar corrente", "Clean and oil the chain"), preco: 80, min: 45 },
    guidao: { nome: tx("Guidão", "Handlebar"), sinal: tx("Está torto, duro ou com folga.", "It is crooked, stiff or loose."), servico: tx("Tirar folga do guidão", "Tighten the handlebar"), preco: 50, min: 30 },
    selim: { nome: tx("Selim", "Saddle"), sinal: tx("Dói depois de pouco tempo pedalando.", "It hurts after a short ride."), servico: tx("Ajustar altura e posição", "Adjust height and position"), preco: 30, min: 15 },
  };
  const PLANOS = {
    rapida: { nome: tx("Revisão rápida", "Quick tune-up"), preco: 90, min: 60, inclui: ["freios", "marchas"] },
    completa: { nome: tx("Revisão completa", "Full tune-up"), preco: 220, min: 150, inclui: ["freios", "marchas", "corrente", "guidao"] },
  };
  const real = (v) => "R$ " + v;
  const tempo = (m) => {
    const h = Math.floor(m / 60), r = m % 60;
    return [h && (h === 1 ? tx("1 hora", "1 hour") : tx(`${h} horas`, `${h} hours`)), r && tx(`${r} minutos`, `${r} minutes`)].filter(Boolean).join(tx(" e ", " and "));
  };

  let aberta = "freios", plano = null, dia = null, hora = null, pronto = null;
  const itens = new Set();
  const bike = $("bike");
  const incluida = (p) => plano && PLANOS[plano].inclui.includes(p);

  Object.entries(PARTES).forEach(([id, p]) => {
    const b = criar("button", p.nome);
    b.type = "button";
    b.dataset.id = id;
    b.addEventListener("click", () => { aberta = id; mostrar(); });
    $("partes").append(b);
  });
  // tocar no desenho faz o mesmo que os botões
  bike.addEventListener("click", (e) => {
    const g = e.target.closest("[data-parte]");
    if (g) { aberta = g.dataset.parte; mostrar(); }
  });

  function mostrar() {
    const p = PARTES[aberta];
    bike.querySelectorAll("[data-parte]").forEach((g) => {
      g.classList.toggle("ativa", g.dataset.parte === aberta);
      g.classList.toggle("escolhida", itens.has(g.dataset.parte));
    });
    [...$("partes").children].forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.id === aberta);
      b.classList.toggle("escolhida", itens.has(b.dataset.id) || !!incluida(b.dataset.id));
    });
    const b = criar("button", incluida(aberta) ? tx("Já está na revisão", "Already in the tune-up") : itens.has(aberta) ? tx("Tirar do orçamento", "Remove from quote") : tx("Colocar no orçamento", "Add to quote"), "botao");
    b.type = "button";
    b.disabled = !!incluida(aberta);
    b.addEventListener("click", () => {
      const g = bike.querySelector(`[data-parte="${aberta}"]`);
      g.classList.remove("pop");
      if (itens.has(aberta)) itens.delete(aberta);
      else { itens.add(aberta); void g.getBoundingClientRect(); g.classList.add("pop"); }
      mudou();
      $("parte").querySelector("button").focus();
    });
    const preco = criar("p", null, "preco");
    preco.append(criar("strong", real(p.preco)), " ", tempo(p.min));
    const total = criar("p", null, "total"), r = resumo();
    if (r.linhas.length) {
      const a = criar("a", tx("Agendar", "Book"));
      a.href = "#agendar";
      total.append(tx(`Orçamento: ${real(r.total)}. `, `Quote: ${real(r.total)}. `), a);
    }
    $("parte").replaceChildren(criar("p", p.sinal, "sinal"), criar("p", p.servico, "servico"), preco, b, total);
  }

  function resumo() {
    const linhas = [];
    let total = 0, min = 0;
    if (plano) { linhas.push([PLANOS[plano].nome, PLANOS[plano].preco]); total += PLANOS[plano].preco; min += PLANOS[plano].min; }
    itens.forEach((i) => { linhas.push([PARTES[i].servico, PARTES[i].preco, i]); total += PARTES[i].preco; min += PARTES[i].min; });
    return { linhas, total, min };
  }

  document.querySelectorAll("[data-plano]").forEach((b) => b.addEventListener("click", () => {
    plano = plano === b.dataset.plano ? null : b.dataset.plano;
    if (plano) PLANOS[plano].inclui.forEach((i) => itens.delete(i));
    mudou();
  }));

  // próximos dias de funcionamento, a partir de amanhã; alguns horários já aparecem ocupados
  const LINGUA = EN ? "en-US" : "pt-BR";
  const dias = [];
  for (let d = new Date(), i = 0; dias.length < 6; i++) {
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    const feriado = ["1/1", "25/12"].includes(`${d.getDate()}/${d.getMonth() + 1}`);
    if (d.getDay() && !feriado) dias.push(d);
  }
  const opcao = (texto, marcada, ao, fechada) => {
    const b = criar("button", texto);
    b.type = "button";
    b.setAttribute("aria-pressed", !!marcada);
    b.disabled = !!fechada;
    b.addEventListener("click", ao);
    return b;
  };
  const porExtenso = (d) => d.toLocaleDateString(LINGUA, { weekday: "long", day: "numeric", month: "long" });
  const relogio = (h) => (EN ? `${h > 12 ? h - 12 : h} ${h >= 12 ? "pm" : "am"}` : `${h}h`);
  const focar = (id, i) => $(id).children[i].focus();
  function agenda() {
    $("dias").replaceChildren(...dias.map((d, i) => {
      const b = opcao("", dia === i, () => { dia = i; hora = null; mudou(); focar("dias", i); });
      b.append(criar("small", d.toLocaleDateString(LINGUA, { weekday: "short" }).replace(".", "")), criar("b", d.getDate()));
      b.setAttribute("aria-label", porExtenso(d));
      return b;
    }));
    if (dia === null) return $("horas").replaceChildren(criar("p", tx("Escolha um dia para ver os horários.", "Choose a day to see the times.")));
    const horas = dias[dia].getDay() === 6 ? [9, 10, 11] : [9, 10, 11, 14, 15, 16];
    $("horas").replaceChildren(...horas.map((h, i) => {
      const cheio = (dias[dia].getDate() * 7 + h * 3) % 5 === 0;
      const b = opcao(relogio(h), hora === h, () => { hora = h; mudou(); focar("horas", i); }, cheio);
      if (cheio) b.setAttribute("aria-label", `${relogio(h)}, ${tx("ocupado", "taken")}`);
      return b;
    }));
  }

  function recibo() {
    const r = resumo(), alvo = $("recibo");
    alvo.classList.toggle("carimbado", !!pronto);
    if (pronto) {
      const outro = criar("button", tx("Fazer outro agendamento", "Make another booking"), "ligacao");
      outro.type = "button";
      outro.addEventListener("click", () => { pronto = plano = dia = hora = null; itens.clear(); $("form").reset(); mudou(); $("dias").firstChild.focus(); });
      const t = criar("h3", tx(`Tudo certo, ${pronto}!`, `All set, ${pronto}!`));
      t.tabIndex = -1;
      alvo.replaceChildren(t, criar("p", tx(`Sua visita ficou para ${porExtenso(dias[dia])}, às ${relogio(hora)}.`, `Your visit is on ${porExtenso(dias[dia])}, at ${relogio(hora)}.`)),
        lista(r, false), criar("p", tx("Este é um exemplo: nenhum agendamento foi feito de verdade.", "This is an example: no real booking was made."), "miudo"), outro);
      return;
    }
    alvo.replaceChildren(criar("h3", tx("Seu orçamento", "Your quote")));
    if (!r.linhas.length) {
      const a = criar("a", tx("Escolher na bicicleta", "Choose on the bike"));
      a.href = "#orcamento";
      alvo.append(criar("p", tx("Ainda está vazio. Toque numa parte da bicicleta ou escolha uma revisão.", "It is still empty. Tap a part of the bike or choose a tune-up.")), a);
      return;
    }
    alvo.append(lista(r, true));
    if (dia !== null) alvo.append(criar("p", porExtenso(dias[dia]) + (hora ? tx(`, às ${relogio(hora)}`, `, at ${relogio(hora)}`) : ""), "quando"));
  }
  function lista(r, editar) {
    const dl = criar("ul");
    r.linhas.forEach(([n, v, id]) => {
      const li = criar("li");
      li.append(criar("span", n), criar("b", real(v)));
      if (editar) {
        const x = criar("button", tx("Tirar", "Remove"), "ligacao");
        x.type = "button";
        x.setAttribute("aria-label", tx(`Tirar ${n}`, `Remove ${n}`));
        x.addEventListener("click", () => { id ? itens.delete(id) : (plano = null); mudou(); const s = $("recibo").querySelector("button, a"); if (s) s.focus({ preventScroll: true }); });
        li.append(x);
      }
      dl.append(li);
    });
    const t = criar("li", null, "soma");
    t.append(criar("span", tx("Total", "Total")), criar("b", real(r.total)));
    const f = document.createDocumentFragment();
    f.append(dl, criar("p", r.min <= 90 ? tx(`Cerca de ${tempo(r.min)}. Pronta no mesmo dia.`, `About ${tempo(r.min)}. Ready the same day.`) : tx(`Cerca de ${tempo(r.min)}. Pronta no dia seguinte.`, `About ${tempo(r.min)}. Ready the next day.`)));
    dl.append(t);
    return f;
  }

  function mudou() {
    document.querySelectorAll("[data-plano]").forEach((b) => {
      const sim = plano === b.dataset.plano;
      b.textContent = sim ? tx("Escolhida", "Selected") : tx("Escolher", "Choose");
      b.setAttribute("aria-pressed", sim);
      b.setAttribute("aria-label", `${b.textContent}: ${PLANOS[b.dataset.plano].nome}`);
    });
    $("form").inert = !!pronto;
    $("erro").textContent = "";
    mostrar(); agenda(); recibo();
  }

  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = $("nome").value.trim();
    const falta = !resumo().linhas.length ? tx("Escolha pelo menos um serviço, na bicicleta ou nas revisões.", "Choose at least one service, on the bike or from the tune-ups.")
      : dia === null ? tx("Escolha um dia.", "Choose a day.") : hora === null ? tx("Escolha um horário.", "Choose a time.") : !nome ? tx("Escreva seu nome.", "Enter your name.") : "";
    if (falta) {
      $("erro").textContent = falta;
      if (!nome && dia !== null && hora !== null) $("nome").focus();
      return;
    }
    pronto = nome;
    mudou();
    const t = $("recibo").querySelector("h3");
    t.focus({ preventScroll: true });
    t.scrollIntoView({ block: "center" });
  });

  // aberto agora, pelo relógio de São Paulo
  const sp = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  const s = sp.getDay(), h = sp.getHours(), ate = s === 0 ? 0 : s === 6 ? 13 : 18, abre = h >= 9 && h < ate;
  $("agora").textContent = abre ? tx(`Aberto agora, até as ${ate}h`, `Open now, until ${relogio(ate)}`) : tx("Fechado agora", "Closed now");
  $("agora").classList.toggle("aberto", abre);

  // antes e depois: duas cópias da mesma bicicleta
  const LAMA = "M300 262c18-6 30 6 26 20s-22 18-34 8-8-24 8-28ZM548 330c16-8 34 2 30 18s-26 14-36 6-6-20 6-24ZM440 226c10-6 22 0 20 10s-16 12-24 6-4-12 4-16ZM350 398c14-8 30 0 28 14s-24 14-32 6-6-16 4-20ZM610 262c12-4 20 4 18 14s-16 10-22 4-4-14 4-18ZM690 300c12-6 22 2 20 14s-18 12-24 4 0-16 4-18ZM130 300c12-8 26 0 24 12s-18 16-28 8-6-16 4-20ZM862 330c14-6 26 4 22 16s-20 12-28 4-4-16 6-20Z";
  document.querySelectorAll(".lado").forEach((l) => {
    const c = bike.cloneNode(true);
    c.removeAttribute("id");
    c.querySelectorAll("[data-parte]").forEach((g) => { g.removeAttribute("data-parte"); g.removeAttribute("class"); });
    if (l.classList.contains("suja")) {
      const m = document.createElementNS("http://www.w3.org/2000/svg", "path");
      m.setAttribute("d", LAMA); m.setAttribute("class", "lama");
      c.append(m);
    }
    l.append(c);
  });
  const comparar = $("comparar");
  comparar.querySelector("input").addEventListener("input", (e) => comparar.style.setProperty("--v", e.target.value + "%"));

  // a rolagem monta a bicicleta; em telas muito baixas ou sem movimento, ela já aparece montada
  const raiz = document.documentElement, cena = $("abertura"), palco = cena.firstElementChild;
  const pecas = [...bike.querySelectorAll(".peca")], frase = $("frase"), pergunta = $("orcamento"), painel = $("painel");
  const pode = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 35rem)");
  const entre = (v) => Math.max(0, Math.min(1, v));
  const suave = (t) => 1 - (1 - t) ** 3;
  let espera = false;
  const topo = () => cena.getBoundingClientRect().top + scrollY;
  const alcance = () => cena.offsetHeight - innerHeight;
  function rolar() {
    espera = false;
    if (!pode.matches) return;
    const p = entre((scrollY - topo()) / alcance());
    pecas.forEach((g) => g.style.setProperty("--s", (1 - suave(entre((p - 0.03 - g.dataset.o * 0.018) / 0.34))).toFixed(4)));
    const a = 1 - entre((p - 0.14) / 0.12), b = entre((p - 0.3) / 0.12), anda = Math.max(0, p - 0.5);
    palco.style.setProperty("--a", a);
    palco.style.setProperty("--b", b);
    palco.style.setProperty("--anda", (p * 0.8 + anda * 5).toFixed(4));
    palco.style.setProperty("--giro", anda * 900 + "deg");
    palco.classList.toggle("desmontada", p < 0.42);
    frase.classList.toggle("longe", a < 0.5);
    pergunta.classList.toggle("longe", b < 0.5);
    painel.classList.toggle("longe", b < 0.5);
  }
  const pedir = () => { if (!espera) { espera = true; requestAnimationFrame(rolar); } };
  const montar = (jeito) => scrollTo({ top: topo() + alcance() * 0.62, behavior: jeito });
  const ligar = () => {
    raiz.classList.toggle("rola", pode.matches);
    if (!pode.matches) pecas.forEach((g) => g.style.removeProperty("--s"));
    rolar();
  };
  pode.addEventListener("change", ligar);
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir);
  // todo link para o orçamento leva à bicicleta já montada
  document.addEventListener("click", (e) => {
    if (pode.matches && e.target.closest('a[href="#orcamento"]')) { e.preventDefault(); montar("smooth"); $("partes").firstChild.focus({ preventScroll: true }); }
  });
  painel.addEventListener("focusin", () => { if (pode.matches && painel.classList.contains("longe")) montar("instant"); });
  frase.addEventListener("focusin", () => { if (pode.matches && frase.classList.contains("longe")) scrollTo({ top: topo(), behavior: "instant" }); });
  ligar();
  mudou();
})();
