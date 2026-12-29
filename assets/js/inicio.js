// Gaveta de pastas: o endereço (#projetos, #sobre...) diz qual pasta está aberta.
(() => {
  const gaveta = document.querySelector(".gaveta"), pastas = [...document.querySelectorAll(".pasta")];
  const partes = [...document.querySelectorAll("main > section")], titulo = document.title;
  const dica = document.documentElement.lang === "en" ? "Close folder" : "Fechar pasta";
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  let espera = 0;

  function mostrar(foco) {
    clearTimeout(espera);
    const alvo = document.getElementById(location.hash.slice(1)), k = partes.findIndex((s) => alvo && s.contains(alvo));
    gaveta.className = k < 0 ? "gaveta fechada" : "gaveta aberta";
    pastas.forEach((p, i) => { p.classList.remove("frente-de", "escolhida", "atras"); i === k ? p.setAttribute("aria-current", "page") : p.removeAttribute("aria-current"); p.title = i === k ? dica : ""; });
    partes.forEach((s, i) => s.classList.toggle("mostra", i === k));
    scrollTo({ top: 0, behavior: "instant" });
    if (k < 0) { document.title = titulo; return; }
    const t = partes[k].querySelector("h2");
    document.title = `${t.textContent}, Eduardo Comunale`;
    gaveta.scrollLeft = pastas[k].offsetLeft - gaveta.clientWidth / 3;
    if (foco) t.focus({ preventScroll: true });
    if (alvo !== partes[k]) {
      partes[k].querySelector(".folha").style.animation = "none"; // a animação desloca o destino
      alvo.scrollIntoView({ behavior: "instant" });
    }
  }
  function fechar() {
    if (!location.hash) return;
    history.pushState(null, "", location.pathname);
    mostrar();
  }
  pastas.forEach((p, k) => p.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    // tocar de novo na pasta aberta fecha e volta para a gaveta
    if (p.hasAttribute("aria-current")) { e.preventDefault(); fechar(); return; }
    if (!gaveta.classList.contains("fechada") || calmo.matches) return;
    e.preventDefault();
    gaveta.classList.add("saindo");
    pastas.forEach((x, i) => x.classList.add(i === k ? "escolhida" : i > k ? "frente-de" : "atras"));
    clearTimeout(espera);
    espera = setTimeout(() => { location.hash = p.hash; }, 380);
  }));
  // o título grande da pasta também fecha
  partes.forEach((s) => s.querySelector(".capa-pasta h2").addEventListener("click", fechar));
  addEventListener("hashchange", () => mostrar(true));
  document.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    fechar();
  }));
  addEventListener("popstate", () => { if (!location.hash) mostrar(); });

  // trocar de idioma mantém a mesma pasta aberta
  const idioma = document.querySelector(".idioma a");
  idioma.addEventListener("click", () => { idioma.hash = location.hash; });

  // adesivos: enfeites que dá para arrastar pela gaveta
  document.querySelectorAll(".adesivo").forEach((a) => {
    let x = 0, y = 0, ini = null;
    a.addEventListener("pointerdown", (e) => { ini = [e.clientX - x, e.clientY - y]; a.setPointerCapture(e.pointerId); e.preventDefault(); });
    a.addEventListener("pointermove", (e) => {
      if (!ini) return;
      x = e.clientX - ini[0]; y = e.clientY - ini[1];
      a.style.setProperty("--dx", x + "px"); a.style.setProperty("--dy", y + "px");
    });
    ["pointerup", "pointercancel"].forEach((n) => a.addEventListener(n, () => { ini = null; }));
  });

  // Ferramentas: acende as que foram usadas no projeto escolhido
  const $ = (id) => document.getElementById(id), botoes = [...$("filtro").children], itens = [...$("grupos").querySelectorAll("li")];
  botoes.forEach((b) => b.addEventListener("click", () => {
    const p = b.dataset.p;
    botoes.forEach((x) => x.setAttribute("aria-pressed", x === b));
    $("grupos").dataset.p = p;
    itens.forEach((l) => l.classList.toggle("apagada", !!p && !(l.dataset.em || "").split(" ").includes(p)));
    $("aviso").textContent = p ? `${b.textContent}: ${itens.filter((l) => !l.classList.contains("apagada")).map((l) => l.textContent).join(", ")}` : "";
  }));
  mostrar();
})();
