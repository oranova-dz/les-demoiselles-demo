/* ==========================================================
   Les Demoiselles — boutique démo · conçue par Oranova
   ========================================================== */
(() => {
  const D = window.LD;
  try { // réglages de l'espace boutique (prix / disponibilité)
    const ps = JSON.parse(localStorage.getItem("ld_prods")) || {};
    D.products = D.products.filter(p => (ps[p.id] || {}).on !== false).map(p => ps[p.id]?.price ? { ...p, price: ps[p.id].price } : p);
  } catch {}

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const byId = Object.fromEntries(D.products.map(p => [p.id, p]));
  const catName = id => D.categories.find(c => c.id === id).name;
  const fmt = n => n.toLocaleString("fr-FR").replace(/ | /g, " ") + " DA";
  const img = id => `img/photos/${id}.webp`;
  const focus = { p01: "50% 30%", p02: "50% 40%", p03: "48% 38%", p05: "50% 40%", p09: "45% 45%", p10: "55% 40%", p12: "50% 45%", p13: "45% 35%", p14: "50% 45%" };
  const lowSize = id => D.sizes[(parseInt(id.slice(1), 10) * 3) % 4];
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  let cart = store.get("ld_cart", []).filter(l => byId[l.id]);
  let favs = store.get("ld_fav", []).filter(id => byId[id]);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = () => innerWidth > 900;
  const G = window.gsap;
  const touch = matchMedia("(hover: none), (pointer: coarse)").matches;
  if (G) {
    G.registerPlugin(ScrollTrigger);
    // phones: the address bar hiding/showing fires resize events — never recalculate for those
    ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: "visibilitychange,DOMContentLoaded,load" });
    G.ticker.lagSmoothing(0); // keep animation timing exact even if the phone drops frames
  }

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && G && !reduce && !touch) {
    lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on("scroll", ScrollTrigger.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  }
  const lockScroll = on => { document.body.classList.toggle("lock", on); lenis && (on ? lenis.stop() : lenis.start()); };
  const scrollTo = t => {
    if (lenis) return lenis.scrollTo(t, { offset: typeof t === "string" ? -70 : 0, duration: 1.6 });
    const y = typeof t === "string" ? ($(t) ? $(t).getBoundingClientRect().top + window.scrollY - 64 : 0) : t;
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };
  ["#pp", "#cartBody", "#coBox", "#search", "#mmenu"].forEach(s => $(s)?.setAttribute("data-lenis-prevent", ""));

  /* ---------- Icons ---------- */
  const I = {
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 001.8-1.2 2.2 2.2 0 00.1-1.3c0-.1-.2-.2-.4-.3z"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><path d="M2 6h12v10H2zM14 9h4l4 4v3h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="18" cy="17.5" r="1.8"/></svg>',
    cash: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12"/><circle cx="12" cy="12" r="2.6"/></svg>'
  };

  /* ==========================================================
     RENDER
     ========================================================== */
  // Collections list
  $("#colsList").innerHTML = D.categories.map((c, i) => {
    const n = D.products.filter(p => p.cat === c.id).length;
    const [a, ...b] = c.name.split(" ");
    return `<li><a href="#boutique" data-filter="${c.id}" data-img="${c.img}" data-cursor="Voir">
      <b>0${i + 1}</b><h3>${a}${b.length ? ` <em>${b.join(" ")}</em>` : ""}</h3><span class="n">${n} pièces</span><img class="thumb" src="${c.img}" alt="" loading="lazy"></a></li>`;
  }).join("");
  $("#colsFloat").innerHTML = D.categories.map(c => `<img src="${c.img}" alt="">`).join("");

  // Product grid
  let filter = "all", sort = "new";
  const card = p => `
    <article class="card" data-id="${p.id}">
      <div class="card__media" data-open="${p.id}" data-cursor="Voir" style="--fo:${focus[p.id] || "50% 32%"}">
        ${p.old ? `<span class="card__tag sale">−${Math.round((1 - p.price / p.old) * 100)} %</span>` : p.tag ? `<span class="card__tag">${p.tag}</span>` : ""}
        <button class="card__fav ${favs.includes(p.id) ? "on" : ""}" data-fav="${p.id}" aria-label="Ajouter ${p.name} aux favoris">${I.heart}</button>
        <img class="main" src="${img(p.id)}" alt="${p.name} — ${p.color}" loading="lazy">
        <img class="alt" src="${img(p.id)}" alt="" loading="lazy">
        <div class="card__sizes"><span>Ajout rapide</span>${D.sizes.map(s => `<button data-quick="${p.id}" data-size="${s}" aria-label="Ajouter ${p.name} taille ${s}">${s}</button>`).join("")}</div>
      </div>
      <div class="card__info">
        <div><h3 data-open="${p.id}">${p.name}</h3><small><i style="background:${p.hex}"></i>${p.color}</small></div>
        <div class="price ${p.old ? "sale" : ""}"><span>${fmt(p.price)}</span>${p.old ? `<s>${fmt(p.old)}</s>` : ""}</div>
      </div>
    </article>`;
  const edito = `<a class="edito-tile" href="#lookbook" data-cursor="Lookbook"><img src="img/photos/wide/h2.webp" alt="" loading="lazy"><div><span class="label label--light">( Le vestiaire de saison )</span><h3>Des neutres<br><em>qui durent</em></h3><span class="link-light ul">Voir le lookbook</span></div></a>`;
  const list = () => {
    let l = D.products.filter(p => filter === "all" || (filter === "promo" ? p.old : p.cat === filter));
    if (sort === "asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "desc") l = [...l].sort((a, b) => b.price - a.price);
    return l;
  };
  $$("#filters button").forEach(b => { const f = b.dataset.f; b.querySelector("sup").textContent = D.products.filter(p => f === "all" || (f === "promo" ? p.old : p.cat === f)).length; });
  const renderGrid = animate => {
    const grid = $("#grid");
    const draw = () => {
      const l = list();
      const cards = l.map(card);
      if (filter === "all" && sort === "new" && cards.length > 6) cards.splice(4, 0, edito);
      grid.innerHTML = cards.length ? cards.join("") : `<p class="empty">Aucune pièce pour le moment.</p>`;
      if (G && animate) G.fromTo(grid.children, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: .05 });
      if (G) ScrollTrigger.refresh();
    };
    if (G && animate && grid.children.length) G.to(grid.children, { opacity: 0, y: -16, duration: .35, stagger: .015, ease: "power2.in", onComplete: draw });
    else draw();
  };
  const setFilter = f => { filter = f; $$("#filters button").forEach(b => b.classList.toggle("on", b.dataset.f === f)); renderGrid(true); };
  $("#filters").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setFilter(b.dataset.f); });
  $("#sort").addEventListener("change", e => { sort = e.target.value; renderGrid(true); });
  renderGrid(false);

  // Reviews
  $("#revStage").innerHTML = D.reviews.map((r, i) => `<blockquote class="rev" data-i="${i}" ${i ? 'style="visibility:hidden"' : ""}><q>${r.t}</q><cite>${r.n} — cliente vérifiée</cite></blockquote>`).join("");

  /* ==========================================================
     STATE: favourites, cart, toast
     ========================================================== */
  const updateBadges = pop => {
    const n = cart.reduce((s, l) => s + l.qty, 0);
    $("#cartCount").textContent = n; $("#favCount").textContent = favs.length;
    if (pop) { const b = $(pop === "fav" ? "#favCount" : "#cartCount"); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
  };
  let tt;
  const toast = (id, msg) => {
    const t = $("#toast");
    t.innerHTML = `${id ? `<img src="${img(id)}" alt="">` : ""}<span>${msg}</span>`;
    t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2800);
  };
  const toggleFav = id => {
    favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
    store.set("ld_fav", favs);
    $$(`[data-fav="${id}"]`).forEach(b => { b.classList.toggle("on", favs.includes(id)); G && G.fromTo(b, { scale: .6 }, { scale: 1, duration: .8, ease: "elastic.out(1,.4)" }); });
    updateBadges("fav");
    if (favs.includes(id)) toast(id, "Ajouté à vos favoris");
  };
  const flyTo = src => {
    if (!G || !src || reduce) return;
    const a = src.getBoundingClientRect(), b = $("#openCart").getBoundingClientRect();
    const c = src.cloneNode(); c.removeAttribute("class");
    Object.assign(c.style, { position: "fixed", left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px", objectFit: "cover", zIndex: 96, pointerEvents: "none" });
    document.body.appendChild(c);
    G.to(c, { left: b.left + b.width / 2 - 14, top: b.top + b.height / 2 - 18, width: 28, height: 36, duration: 1, ease: "expo.inOut", onComplete: () => { c.remove(); updateBadges("cart"); } });
  };
  const addToCart = (id, size, qty = 1, src) => {
    const l = cart.find(x => x.id === id && x.size === size);
    l ? (l.qty += qty) : cart.push({ id, size, qty });
    store.set("ld_cart", cart);
    if (src && G && !reduce) flyTo(src); else updateBadges("cart");
    toast(id, `${byId[id].name} · taille ${size} ajoutée au panier`);
  };
  const subtotal = () => cart.reduce((s, l) => s + byId[l.id].price * l.qty, 0);

  /* ==========================================================
     OVERLAYS
     ========================================================== */
  const veil = $("#veil");
  const layers = ["#cart", "#pp", "#coModal", "#search", "#mmenu"];
  const isOpen = () => layers.some(s => $(s).classList.contains("on"));
  const open = (sel, withVeil = true) => {
    layers.forEach(s => s !== sel && $(s).classList.remove("on"));
    $(sel).classList.add("on"); veil.classList.toggle("on", withVeil); lockScroll(true);
    $("#mega").classList.remove("on");
  };
  const closeAll = () => {
    layers.forEach(s => $(s).classList.remove("on")); veil.classList.remove("on"); lockScroll(false);
    $("#burger").setAttribute("aria-label", "Ouvrir le menu"); $("#burger span").textContent = "Menu";
    $("#hdr").classList.remove("menu");
    setHdrTheme();
  };
  veil.addEventListener("click", closeAll);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });

  /* ---------- Product page ---------- */
  let sel = { size: null, qty: 1 }, curId = null;
  const openProduct = id => {
    const p = byId[id]; if (!p) return;
    curId = id; sel = { size: null, qty: 1 };
    const low = lowSize(id);
    const more = [...D.products.filter(x => x.cat === p.cat && x.id !== id), ...D.products.filter(x => x.cat !== p.cat)].slice(0, 4);
    $("#ppIn").innerHTML = `
      <div class="pp__bar"><nav>Boutique / ${catName(p.cat)} / <b>${p.name}</b></nav><button class="x" data-close aria-label="Fermer la fiche"></button></div>
      <div class="pp__grid">
        <div class="pp__gal">
          <figure data-zoom><img src="${img(id)}" alt="${p.name} — ${p.color}"></figure>
          <figure class="d1" data-zoom><img src="${img(id)}" alt="Détail ${p.name}"></figure>
          <figure class="d2" data-zoom><img src="${img(id)}" alt="Matière ${p.name}"></figure>
        </div>
        <div class="pp__info"><div class="pp__sticky">
          <span class="label">${catName(p.cat)}${p.tag ? " — " + p.tag : ""}</span>
          <h1>${p.name}</h1>
          <p class="pp__price ${p.old ? "sale" : ""}"><span>${fmt(p.price)}</span>${p.old ? `<s>${fmt(p.old)}</s>` : ""}</p>
          <p class="pp__desc">${p.desc}</p>
          <div class="opt"><span>Couleur — ${p.color}</span></div>
          <div class="sw-row"><i style="background:${p.hex}"></i></div>
          <div class="opt"><span>Taille</span><button data-guide>Guide des tailles</button></div>
          <div class="sizes" id="sizes">${D.sizes.map(s => `<button data-size="${s}" class="${s === low ? "low" : ""}">${s}</button>`).join("")}</div>
          <p class="stock" id="stock">Sélectionnez votre taille</p>
          <div class="pp__row">
            <div class="qty"><button data-q="-1" aria-label="Diminuer la quantité">−</button><span id="pq">1</span><button data-q="1" aria-label="Augmenter la quantité">+</button></div>
            <button class="btn btn--dark" id="addBtn" data-cursor="Ajouter"><span>Ajouter au panier</span></button>
          </div>
          <a class="pp__wa" target="_blank" rel="noopener" href="https://wa.me/${D.phone}?text=${encodeURIComponent(`Bonjour Les Demoiselles, je suis intéressée par « ${p.name} » (${fmt(p.price)}). Est-ce disponible ?`)}">${I.wa} Une question ? WhatsApp</a>
          <div class="eta">${I.truck}<div><b style="font-weight:400">Livraison estimée</b><br><span style="color:var(--muted)">Oran : demain · Autres wilayas : 48 à 72 h · Offerte dès ${fmt(D.freeShip)}</span></div></div>
          <div class="acc">
            <details open><summary>Description</summary><p>${p.desc} Coloris ${p.color.toLowerCase()}. Le mannequin porte une taille M.</p></details>
            <details><summary>Livraison &amp; paiement</summary><p>À domicile ou en point relais partout en Algérie. Paiement en espèces à la réception. Un conseiller vous appelle pour confirmer avant l'envoi.</p></details>
            <details><summary>Échanges</summary><p>Vous avez 7 jours pour échanger votre taille, en boutique ou par livreur. Pièce non portée, avec étiquette.</p></details>
            <details><summary>Entretien</summary><p>Lavage délicat à 30°, séchage à plat, repassage doux sur l'envers.</p></details>
          </div>
        </div></div>
      </div>
      <section class="pp__more"><span class="label">( Vous aimerez aussi )</span><h2>Complétez <em>le look</em></h2><div class="grid">${more.map(card).join("")}</div></section>`;
    open("#pp", false);
    $("#pp").scrollTop = 0;
    if (G) {
      G.fromTo("#ppIn .pp__info .pp__sticky > *", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: .04, delay: .45 });
      G.fromTo("#ppIn .pp__gal figure:first-child img", { scale: 1.25 }, { scale: 1, duration: 1.8, ease: "expo.out", delay: .2 });
    }
    $$("#ppIn [data-zoom]").forEach(f => {
      const im = f.querySelector("img"), base = getComputedStyle(im).transform;
      f.addEventListener("mousemove", e => { const r = f.getBoundingClientRect(); im.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; im.style.transform = "scale(2.4)"; });
      f.addEventListener("mouseleave", () => { im.style.transform = ""; im.style.transformOrigin = ""; });
    });
  };
  $("#pp").addEventListener("click", e => {
    const s = e.target.closest("#sizes [data-size]");
    if (s) {
      sel.size = s.dataset.size; $$("#sizes button").forEach(b => b.classList.toggle("on", b === s));
      $("#stock").innerHTML = s.classList.contains("low") ? `<b>Plus que 2 pièces</b> en taille ${sel.size}` : `Taille ${sel.size} — en stock, expédiée sous 24 h`;
    }
    const q = e.target.closest("[data-q]");
    if (q) { sel.qty = Math.max(1, Math.min(9, sel.qty + +q.dataset.q)); $("#pq").textContent = sel.qty; }
    if (e.target.closest("#addBtn")) {
      if (!sel.size) { const z = $("#sizes"); z.classList.remove("shake"); void z.offsetWidth; z.classList.add("shake"); $("#stock").innerHTML = "<b>Choisissez votre taille</b> pour continuer"; return; }
      addToCart(curId, sel.size, sel.qty, $("#ppIn .pp__gal img"));
      setTimeout(openCart, 1000);
    }
  });

  /* ---------- Cart drawer ---------- */
  let drawerMode = "cart";
  const renderCart = () => {
    const body = $("#cartBody"), foot = $("#cartFoot"), bar = $("#shipBar");
    if (drawerMode === "fav") {
      $("#drawerTitle").textContent = `Favoris (${favs.length})`; bar.style.display = "none";
      body.innerHTML = favs.length ? favs.map((id, i) => { const p = byId[id]; return `
        <div class="li" style="animation-delay:${i * .06}s"><img src="${img(id)}" alt=""><div><h4>${p.name}</h4><small>${p.color}</small><button class="btn btn--line" style="height:38px;padding:0 16px;margin-top:14px" data-open="${id}"><span>Voir</span></button></div>
        <div class="price">${fmt(p.price)}<button class="rm" data-fav="${id}">Retirer</button></div></div>`; }).join("")
        : `<div class="cart-empty"><h4>Aucun favori</h4><p>Touchez le cœur sur une pièce pour la garder ici.</p></div>`;
      foot.innerHTML = `<a class="btn btn--dark btn--block" href="#boutique"><span>Continuer mes achats</span></a>`;
      return;
    }
    const n = cart.reduce((s, l) => s + l.qty, 0);
    $("#drawerTitle").textContent = `Panier (${n})`;
    const st = subtotal(), left = D.freeShip - st;
    bar.style.display = cart.length ? "" : "none";
    bar.innerHTML = `${left > 0 ? `Plus que <b style="font-weight:500">${fmt(left)}</b> pour la livraison offerte` : "La livraison vous est <b style='font-weight:500'>offerte</b>."}<div class="bar"><i style="transform:scaleX(${Math.min(1, st / D.freeShip)})"></i></div>`;
    const ups = D.products.filter(p => !cart.some(l => l.id === p.id)).slice(5, 8);
    body.innerHTML = cart.length ? cart.map((l, i) => { const p = byId[l.id]; return `
      <div class="li" style="animation-delay:${i * .06}s"><img src="${img(l.id)}" alt=""><div><h4>${p.name}</h4><small>${p.color} — Taille ${l.size}</small>
      <div class="qty"><button data-cq="${i}" data-d="-1" aria-label="Diminuer">−</button><span>${l.qty}</span><button data-cq="${i}" data-d="1" aria-label="Augmenter">+</button></div></div>
      <div class="price">${fmt(p.price * l.qty)}<button class="rm" data-rm="${i}">Retirer</button></div></div>`; }).join("") +
      `<div class="upsell"><h5>Pour compléter</h5><div>${ups.map(p => `<button data-open="${p.id}"><img src="${img(p.id)}" alt="">${p.name}</button>`).join("")}</div></div>`
      : `<div class="cart-empty"><h4>Votre panier est vide</h4><p>Laissez-vous tenter par la nouvelle collection.</p></div>`;
    foot.innerHTML = cart.length
      ? `<div class="total"><span>Sous-total</span><b>${fmt(st)}</b></div><small>Livraison calculée selon votre wilaya · paiement à la livraison</small><button class="btn btn--dark btn--block" id="toCheckout" data-cursor="Go"><span>Commander</span></button>`
      : `<a class="btn btn--dark btn--block" href="#boutique"><span>Découvrir la boutique</span></a>`;
  };
  const openCart = () => { drawerMode = "cart"; renderCart(); open("#cart"); };
  const openFav = () => { drawerMode = "fav"; renderCart(); open("#cart"); };
  $("#openCart").addEventListener("click", openCart);
  $("#openFav").addEventListener("click", openFav);
  $("#mFav").addEventListener("click", openFav);
  $("#cart").addEventListener("click", e => {
    const q = e.target.closest("[data-cq]");
    if (q) { const l = cart[+q.dataset.cq]; l.qty += +q.dataset.d; if (l.qty < 1) cart.splice(+q.dataset.cq, 1); store.set("ld_cart", cart); renderCart(); updateBadges(); }
    const r = e.target.closest("[data-rm]");
    if (r) { cart.splice(+r.dataset.rm, 1); store.set("ld_cart", cart); renderCart(); updateBadges(); }
    if (e.target.closest("[data-fav]")) setTimeout(renderCart, 10);
    if (e.target.closest("#toCheckout")) openCheckout();
  });

  /* ---------- Checkout ---------- */
  const openCheckout = () => {
    const opts = D.wilayas.map((w, i) => `<option value="${w}" ${w === "Oran" ? "selected" : ""}>${String(i + 1).padStart(2, "0")} — ${w}</option>`).join("");
    $("#coBox").innerHTML = `
      <button class="x" data-close aria-label="Fermer"></button>
      <form class="co" id="coForm" novalidate>
        <div class="co__form">
          <span class="label">( Commande )</span>
          <h2>Vos informations</h2>
          <p>Aucun paiement en ligne&nbsp;: vous réglez au livreur, à la réception.</p>
          <div class="two">
            <label class="field"><span>Nom et prénom</span><input name="name" autocomplete="name" required><em>Indiquez votre nom complet</em></label>
            <label class="field"><span>Téléphone</span><input name="phone" type="tel" inputmode="tel" placeholder="05 / 06 / 07 …" autocomplete="tel" required><em>Ex. 0555 12 34 56</em></label>
          </div>
          <div class="two">
            <label class="field"><span>Wilaya</span><select name="wilaya">${opts}</select></label>
            <label class="field"><span>Commune</span><input name="commune" required><em>Indiquez votre commune</em></label>
          </div>
          <div class="opt" style="margin-top:6px"><span>Mode de livraison</span></div>
          <div class="modes">
            <label class="mode"><input type="radio" name="mode" value="Domicile" checked><b>À domicile</b><small>24 — 72 h</small><em data-m="0"></em></label>
            <label class="mode"><input type="radio" name="mode" value="Stop-desk"><b>Point relais</b><small>Retrait au bureau</small><em data-m="1"></em></label>
          </div>
          <label class="field" id="addrField"><span>Adresse</span><textarea name="address" placeholder="Quartier, rue, n°…"></textarea></label>
          <div class="cod">${I.cash}<div><b style="font-weight:500">Paiement à la livraison</b><br>Un conseiller vous appelle pour confirmer avant l'envoi.</div></div>
          <button class="btn btn--dark btn--block" type="submit" data-cursor="Valider"><span>Confirmer la commande — <b id="coTotal" style="font-weight:400"></b></span></button>
        </div>
        <div class="co__sum">
          <h3>Récapitulatif</h3>
          ${cart.map(l => { const p = byId[l.id]; return `<div class="co__item"><img src="${img(l.id)}" alt=""><div><b>${p.name}</b><small>Taille ${l.size} × ${l.qty}</small></div><span>${fmt(p.price * l.qty)}</span></div>`; }).join("")}
          <div class="co__lines"><div><span>Sous-total</span><span>${fmt(subtotal())}</span></div><div><span>Livraison</span><span id="coShip"></span></div><div class="grand"><span>Total</span><span id="coGrand"></span></div></div>
        </div>
      </form>`;
    open("#coModal");
    const f = $("#coForm");
    const calc = () => {
      const s = D.ship(f.wilaya.value), st = subtotal(), free = st >= D.freeShip;
      $$("[data-m]", f).forEach(em => em.textContent = free ? "Offerte" : fmt(s[+em.dataset.m]));
      const mi = f.mode.value === "Domicile" ? 0 : 1, sh = free ? 0 : s[mi];
      $("#coShip").textContent = sh ? fmt(sh) : "Offerte";
      $("#coGrand").textContent = $("#coTotal").textContent = fmt(st + sh);
      $("#addrField").style.display = mi ? "none" : "";
      return sh;
    };
    f.addEventListener("change", calc); calc();
    f.addEventListener("submit", e => {
      e.preventDefault();
      const checks = [["name", f.name.value.trim().length > 2], ["phone", /^0[5-7]\d{8}$/.test(f.phone.value.replace(/\s/g, ""))], ["commune", f.commune.value.trim().length > 1]];
      checks.forEach(([n, ok]) => f[n].closest(".field").classList.toggle("err", !ok));
      const bad = checks.find(c => !c[1]); if (bad) { f[bad[0]].focus(); return; }
      const sh = calc(), st = subtotal();
      const orders = store.get("ld_orders", []);
      const ref = "LD-" + String(1043 + orders.length);
      const order = { ref, date: new Date().toISOString(), name: f.name.value.trim(), phone: f.phone.value.trim(), wilaya: f.wilaya.value, commune: f.commune.value.trim(), address: f.address.value.trim(), mode: f.mode.value, items: cart.map(l => ({ ...l, name: byId[l.id].name, price: byId[l.id].price })), subtotal: st, ship: sh, total: st + sh, status: "Nouvelle" };
      orders.unshift(order); store.set("ld_orders", orders);
      const msg = `Bonjour Les Demoiselles ! Commande ${ref}\n` + order.items.map(i => `• ${i.name} (${i.size}) ×${i.qty}`).join("\n") + `\nTotal : ${fmt(order.total)}\n${order.name} — ${order.wilaya}, ${order.commune}`;
      cart = []; store.set("ld_cart", cart); updateBadges();
      $("#coBox").innerHTML = `<button class="x" data-close aria-label="Fermer"></button>
        <div class="done"><svg class="tick" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><path d="M31 52l13 13 26-29"/></svg>
        <span class="label">Merci ${order.name.split(" ")[0]}</span><h2>Commande <em>reçue</em></h2>
        <p>Nous vous appelons très vite au <b style="font-weight:500;color:var(--ink)">${order.phone}</b> pour confirmer la livraison.</p>
        <span class="ref">N° ${ref} — ${fmt(order.total)}</span>
        <div class="btns"><a class="btn btn--dark" target="_blank" rel="noopener" href="https://wa.me/${D.phone}?text=${encodeURIComponent(msg)}"><span>Suivre sur WhatsApp</span></a><button class="btn btn--line" data-close><span>Continuer</span></button></div></div>`;
      if (G) G.from(".done > *", { y: 24, opacity: 0, stagger: .07, duration: 1, ease: "expo.out", delay: .3 });
    });
  };

  /* ---------- Size guide ---------- */
  const openGuide = () => {
    $("#coBox").innerHTML = `<button class="x" data-close aria-label="Fermer"></button>
      <div class="done guide" style="text-align:left;max-width:680px"><span class="label">( Guide des tailles )</span><h2>Trouver <em>la bonne taille</em></h2>
      <table><tr><th>Taille</th><th>FR</th><th>Poitrine</th><th>Taille</th><th>Hanches</th></tr>
      ${[["S", "36", "84–88", "66–70", "92–96"], ["M", "38", "88–92", "70–74", "96–100"], ["L", "40", "92–96", "74–78", "100–104"], ["XL", "42", "96–102", "78–84", "104–110"]].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}
      </table><p>Mesures en centimètres. Entre deux tailles&nbsp;? Écrivez-nous sur WhatsApp, on vous conseille.</p></div>`;
    open("#coModal");
  };

  /* ---------- Search ---------- */
  const doSearch = q => {
    q = q.trim().toLowerCase();
    const l = D.products.filter(p => !q || `${p.name} ${p.color} ${catName(p.cat)} ${p.desc}`.toLowerCase().includes(q)).slice(0, 10);
    $("#searchRes").innerHTML = l.length ? l.map(p => `<button data-open="${p.id}"><img src="${img(p.id)}" alt="">${p.name}<br><span style="color:var(--muted)">${fmt(p.price)}</span></button>`).join("") : `<p style="color:var(--muted)">Aucun résultat pour « ${q} ».</p>`;
  };
  const openSearch = () => { open("#search"); doSearch(""); setTimeout(() => $("#searchInput").focus(), 500); };
  $("#openSearch").addEventListener("click", openSearch);
  $("#mSearch").addEventListener("click", openSearch);
  $("#searchInput").addEventListener("input", e => doSearch(e.target.value));
  $(".search__hint").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (b) { $("#searchInput").value = b.dataset.q; doSearch(b.dataset.q); } });

  /* ---------- Mobile menu ---------- */
  $("#burger").addEventListener("click", () => {
    if ($("#mmenu").classList.contains("on")) return closeAll();
    open("#mmenu", false);
    $("#burger").setAttribute("aria-label", "Fermer le menu"); $("#burger span").textContent = "Fermer";
    hdr.classList.remove("on-hero"); hdr.classList.add("menu");
    if (G) G.fromTo("#mmenu .mmenu__links a", { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: .06, duration: 1, ease: "expo.out", delay: .35 });
  });

  /* ---------- Mega menu ---------- */
  const mega = $("#mega"); let mt;
  $$("[data-mega]").forEach(a => a.addEventListener("mouseenter", () => { if (desktop()) { clearTimeout(mt); mega.classList.add("on"); } }));
  [mega, ...$$("[data-mega]")].forEach(el => el.addEventListener("mouseleave", () => { mt = setTimeout(() => mega.classList.remove("on"), 220); }));
  mega.addEventListener("mouseenter", () => clearTimeout(mt));

  /* ---------- Global clicks ---------- */
  document.addEventListener("click", e => {
    const t = e.target;
    const fav = t.closest("[data-fav]"); if (fav) { e.preventDefault(); e.stopPropagation(); return toggleFav(fav.dataset.fav); }
    const quick = t.closest("[data-quick]");
    if (quick) { e.stopPropagation(); return addToCart(quick.dataset.quick, quick.dataset.size, 1, quick.closest(".card").querySelector("img.main")); }
    const op = t.closest("[data-open]"); if (op) { e.preventDefault(); return openProduct(op.dataset.open); }
    const lk = t.closest(".look__item"); if (lk && !dragMoved) return openProduct(lk.dataset.id);
    if (t.closest("[data-close]")) return closeAll();
    if (t.closest("[data-guide]")) { e.preventDefault(); return openGuide(); }
    const a = t.closest('a[href^="#"]');
    if (a) {
      e.preventDefault();
      const h = a.getAttribute("href");
      const go = () => { if (a.dataset.filter) setFilter(a.dataset.filter); scrollTo(h === "#top" || h === "#" ? 0 : h); };
      if (isOpen()) { closeAll(); setTimeout(go, 500); } else { mega.classList.remove("on"); go(); }
    }
  });
  $("#newsForm").addEventListener("submit", e => { e.preventDefault(); e.target.reset(); toast(null, "Bienvenue dans le cercle des Demoiselles"); });
  updateBadges();

  /* ==========================================================
     HEADER behaviour
     ========================================================== */
  const hdr = $("#hdr");
  let lastY = 0;
  const setHdrTheme = () => {
    const y = scrollY, heroH = $("#hero").offsetHeight;
    const overHero = y < heroH - 70 && !isOpen();
    hdr.classList.toggle("on-hero", overHero);
    hdr.classList.toggle("solid", !overHero);
    if (!isOpen() && y > heroH && y > lastY + 4) { hdr.classList.add("hide"); $("#mega").classList.remove("on"); }
    else if (y < lastY - 4 || y < heroH) hdr.classList.remove("hide");
    $(".wa-float").classList.toggle("on", y > heroH * .6);
    lastY = y;
  };
  addEventListener("scroll", setHdrTheme, { passive: true }); setHdrTheme();

  /* ---------- Footer curtain ---------- */
  const setFtr = () => {
    const f = $("#ftr"); f.classList.remove("static");
    const h = f.offsetHeight, curtain = innerWidth > 600 && h < innerHeight - 20;
    f.classList.toggle("static", !curtain);
    document.documentElement.style.setProperty("--ftrH", curtain ? h + "px" : "0px");
  };
  setFtr();
  let lastW = innerWidth, rT;
  addEventListener("resize", () => {
    if (innerWidth === lastW) return; // height-only change = mobile address bar
    lastW = innerWidth; clearTimeout(rT);
    rT = setTimeout(() => { setFtr(); G && ScrollTrigger.refresh(); }, 250);
  });

  /* ==========================================================
     NO-ANIMATION FALLBACK
     ========================================================== */
  let dragMoved = false;
  if (!G || reduce) {
    $("#intro").remove(); lockScroll(false);
    $$(".rv").forEach(e => { e.style.opacity = 1; e.style.transform = "none"; });
    $$(".manif__text .mw").forEach(w => w.style.opacity = 1);
    $(".zoom__content").style.opacity = 1; $("#zoomMask").style.display = "none";
    return;
  }

  /* ==========================================================
     MOTION
     ========================================================== */
  // --- helpers: split into words / chars
  const splitWords = el => {
    const walk = node => [...node.childNodes].map(n => {
      if (n.nodeType === 3) return n.textContent.split(/(\s+)/).map(w => w.trim() ? `<span class="w"><span>${w}</span></span>` : w).join("");
      if (n.tagName === "BR") return "<br>";
      return `<${n.tagName.toLowerCase()}>${walk(n)}</${n.tagName.toLowerCase()}>`;
    }).join("");
    el.innerHTML = walk(el);
    return $$(".w > span", el);
  };
  $$(".split").forEach(h => {
    const ws = splitWords(h);
    G.from(ws, { yPercent: 110, rotate: 4, duration: 1.4, ease: "expo.out", stagger: .06, scrollTrigger: { trigger: h, start: "top 88%" } });
  });
  const heroWords = $$(".hero__title").map(h => splitWords(h));

  // --- cursor
  const cur = $("#cursor"), curL = $("#cursorLabel");
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    const xTo = G.quickTo(cur, "x", { duration: .45, ease: "power3" }), yTo = G.quickTo(cur, "y", { duration: .45, ease: "power3" });
    addEventListener("mousemove", e => { cur.classList.add("on"); xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.addEventListener("mouseover", e => {
      const t = e.target.closest("[data-cursor]");
      if (t && !e.target.closest("button:not([data-cursor]), .card__sizes, .card__fav")) { curL.textContent = t.dataset.cursor; cur.classList.add("big"); }
      else cur.classList.remove("big");
    });
    document.addEventListener("mouseleave", () => cur.classList.remove("on"));
  }

  // --- magnetic buttons
  if (matchMedia("(hover:hover)").matches) $$(".btn, .revs__ctrl button").forEach(b => {
    b.addEventListener("mousemove", e => { const r = b.getBoundingClientRect(); G.to(b, { x: (e.clientX - r.left - r.width / 2) * .18, y: (e.clientY - r.top - r.height / 2) * .3, duration: .6, ease: "power3.out" }); });
    b.addEventListener("mouseleave", () => G.to(b, { x: 0, y: 0, duration: 1, ease: "elastic.out(1,.35)" }));
  });

  // --- hero slider
  const slides = $$(".slide"), titles = $$(".hero__title"), dots = $$("#heroNav button");
  let cur_i = 0, busy = false, prog;
  const runProgress = () => {
    prog && prog.kill();
    $$("#heroNav u").forEach((u, i) => G.set(u, { scaleX: i < cur_i ? 1 : 0 }));
    prog = G.fromTo(dots[cur_i].querySelector("u"), { scaleX: 0 }, { scaleX: 1, duration: 6.5, ease: "none", onComplete: () => go((cur_i + 1) % slides.length) });
  };
  const go = i => {
    if (busy || i === cur_i) return; busy = true;
    const from = cur_i; cur_i = i;
    dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
    const tl = G.timeline({ onComplete: () => { slides[from].classList.remove("is-on"); G.set(slides[from], { clipPath: "inset(0 0 100% 0)", zIndex: "" }); busy = false; } });
    G.set(slides[i], { zIndex: 2 }); G.set(slides[from], { zIndex: 1 }); slides[i].classList.add("is-on");
    tl.fromTo(slides[i], { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.5, ease: "expo.inOut" })
      .fromTo(slides[i].querySelector("img"), { scale: 1.35, yPercent: 8 }, { scale: 1.08, yPercent: 0, duration: 2.2, ease: "expo.out" }, 0)
      .to(slides[from].querySelector("img"), { yPercent: -10, duration: 1.5, ease: "expo.inOut" }, 0)
      .to(heroWords[from], { yPercent: -110, duration: .8, ease: "expo.in", stagger: .03 }, 0)
      .add(() => { titles[from].classList.remove("is-on"); titles[i].classList.add("is-on"); }, .8)
      .fromTo(heroWords[i], { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: .05 }, .85)
      .add(() => G.set(slides[from].querySelector("img"), { yPercent: 0 }));
    runProgress();
  };
  dots.forEach((d, k) => d.addEventListener("click", () => go(k)));

  // --- big logo → header
  const brand = $("#brand");
  const brandImg = brand.querySelector("img");
  const baseH = () => desktop() ? 56 : 42;
  const bigH = () => Math.min(baseH() * (desktop() ? 3.6 : 2.5), innerHeight * .24);
  // logo drawn at its big size and scaled DOWN (sharp, and no layout work while scrolling)
  const sizeLogo = () => { brandImg.style.height = bigH() + "px"; };
  sizeLogo(); ScrollTrigger.addEventListener("refreshInit", sizeLogo);
  G.set(brandImg, { xPercent: -50, transformOrigin: "50% 0" });
  G.fromTo(brand, { y: () => innerHeight * (desktop() ? .15 : .19) }, { y: 0, ease: "none", immediateRender: true, scrollTrigger: { start: 0, end: () => innerHeight * .55, scrub: touch ? true : .6, invalidateOnRefresh: true } });
  G.fromTo(brandImg, { scale: 1 }, { scale: () => baseH() / bigH(), ease: "none", immediateRender: true, scrollTrigger: { start: 0, end: () => innerHeight * .55, scrub: touch ? true : .6, invalidateOnRefresh: true } });
  G.to(".hero__slides", { yPercent: 18, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true } });
  G.to(".hero__content", { yPercent: -40, opacity: 0, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "70% top", scrub: true } });

  // --- intro
  G.set(heroWords.flat(), { yPercent: 110 });
  G.set([".hero__eyebrow", ".hero__cta", ".hero__nav", ".hero__scroll"], { opacity: 0, y: 20 });
  G.set(".hero-line", { scaleX: 0 });
  G.set([".hdr__nav", ".hdr__tools"], { opacity: 0, y: -16 });
  G.set(brand, { opacity: 0 });
  G.set("#introFrame", { xPercent: -50, yPercent: -50 });
  G.set("#introFrame img.last", { objectPosition: "50% 30%" });
  const frameImgs = $$("#introFrame img"), count = { v: 0 };
  const intro = G.timeline({ delay: .2 });
  intro.to(count, { v: 100, duration: 2.6, ease: "power2.inOut", onUpdate: () => { $("#introCount").textContent = String(Math.round(count.v)).padStart(3, "0"); } }, 0)
    .from([".intro__top span", ".intro__bottom span"], { yPercent: 100, opacity: 0, duration: 1, ease: "expo.out", stagger: .08 }, 0);
  frameImgs.forEach((im, k) => intro.to(im, { clipPath: "inset(0% 0 0 0)", duration: .55, ease: "expo.inOut" }, .15 + k * .3));
  intro.set(".slide.is-on img", { scale: 1.08 })
    .to("#introFrame", { width: () => innerWidth, height: () => innerHeight, duration: 1.4, ease: "expo.inOut" }, "+=.15")
    .to("#introFrame img.last", { scale: 1.08, duration: 1.4, ease: "expo.inOut" }, "<")
    .to([".intro__top", ".intro__bottom"], { opacity: 0, duration: .5 }, "<")
    .set("#intro", { background: "transparent" })
    .add(() => { $("#intro").remove(); lockScroll(false); runProgress(); })
    .to(brand, { opacity: 1, duration: 1.2, ease: "power2.out" })
    .to(".hero-line", { scaleX: 1, duration: 1.2, ease: "expo.inOut" }, "<")
    .to(".hero__eyebrow", { opacity: 1, y: 0, duration: 1, ease: "expo.out" }, "<")
    .to(heroWords[0], { yPercent: 0, duration: 1.5, ease: "expo.out", stagger: .07 }, "<.1")
    .to([".hero__cta", ".hero__nav", ".hero__scroll"], { opacity: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: .1 }, "<.4")
    .to([".hdr__nav", ".hdr__tools"], { opacity: 1, y: 0, duration: 1, ease: "expo.out" }, "<");

  // --- manifesto word light-up
  const mText = $("#manif");
  const mw = [];
  [...mText.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (!w.trim()) { frag.append(w); return; } const s = document.createElement("span"); s.className = "mw"; s.textContent = w; frag.append(s); mw.push(s); });
      n.replaceWith(frag);
    } else if (n.classList?.contains("pill")) { n.classList.add("mw"); mw.push(n); }
  });
  G.to(mw, { opacity: 1, stagger: .1, ease: "none", scrollTrigger: { trigger: mText, start: "top 78%", end: "bottom 45%", scrub: true } });
  $$(".manif .pill img").forEach(im => G.from(im, { scale: 1.6, ease: "none", scrollTrigger: { trigger: im, start: "top bottom", end: "bottom 40%", scrub: true } }));

  // --- collections floating image
  const fl = $("#colsFloat"), flImgs = $$("img", fl);
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    const fx = G.quickTo(fl, "x", { duration: .7, ease: "power3" }), fy = G.quickTo(fl, "y", { duration: .7, ease: "power3" });
    let px = 0;
    $("#colsList").addEventListener("mousemove", e => {
      fx(e.clientX - fl.offsetWidth / 2); fy(e.clientY - fl.offsetHeight / 2);
      G.to(fl, { rotate: G.utils.clamp(-12, 12, (e.clientX - px) * .6), duration: .6, ease: "power3" }); px = e.clientX;
    });
    $$("#colsList a").forEach((a, k) => a.addEventListener("mouseenter", () => flImgs.forEach((im, j) => im.classList.toggle("on", j === k))));
    $("#colsList").addEventListener("mouseenter", () => G.to(fl, { opacity: 1, scale: 1, duration: .6, ease: "expo.out" }));
    $("#colsList").addEventListener("mouseleave", () => G.to(fl, { opacity: 0, scale: .6, duration: .5, ease: "expo.out" }));
  }
  G.from("#colsList li", { yPercent: 60, opacity: 0, duration: 1.3, ease: "expo.out", stagger: .08, scrollTrigger: { trigger: "#colsList", start: "top 85%" } });

  // --- reveals
  ScrollTrigger.batch(".rv", { start: "top 90%", onEnter: b => G.to(b, { opacity: 1, y: 0, duration: 1.3, ease: "expo.out", stagger: .08, overwrite: true }) });
  ScrollTrigger.batch("#grid > *", { start: "top 94%", once: true, onEnter: b => G.fromTo(b, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: "expo.out", stagger: .08 }) });
  $$(".par").forEach(im => G.fromTo(im, { yPercent: -10 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: im.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
  $$(".visit__img, .piece__img").forEach(f => G.from(f, { clipPath: "inset(100% 0 0 0)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: f, start: "top 82%" } }));
  G.from(".piece__img img", { scale: 1.3, duration: 2, ease: "expo.out", scrollTrigger: { trigger: ".piece", start: "top 75%" } });

  // --- zoom text section
  const zt = G.timeline({ scrollTrigger: { trigger: "#zoom", start: "top top", end: "bottom bottom", scrub: .8 } });
  zt.fromTo("#zoomWord", { scale: 1 }, { scale: 26, svgOrigin: "742 420", ease: "power2.in", duration: 1 })
    .fromTo(".zoom__img", { scale: 1.25 }, { scale: 1, ease: "none", duration: 1.3 }, 0)
    .to("#zoomMask", { opacity: 0, duration: .25 }, .7)
    .fromTo(".zoom__content", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .3 }, .95)
    .fromTo(".zoom__content .display", { letterSpacing: "0.04em" }, { letterSpacing: "-0.035em", duration: .3 }, .95);

  // --- lookbook horizontal + drag (desktop)
  const track = $("#lookTrack");
  ScrollTrigger.matchMedia({
    "(min-width: 901px)": () => {
      const dist = () => track.scrollWidth - innerWidth;
      const tw = G.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#lookbook", start: "top top", end: () => "+=" + dist() * 1.1, pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: s => { G.set("#lookBar", { scaleX: s.progress }); $("#lookIdx").textContent = "0" + Math.min(6, 1 + Math.floor(s.progress * 6)); } } });
      $$(".look__item img").forEach(im => G.fromTo(im, { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: im.closest(".look__item"), containerAnimation: tw, start: "left right", end: "center center", scrub: true } }));
      G.from(".look__intro .display", { opacity: 0, x: -60, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: "#lookbook", start: "top 60%" } });
    }
  });
  // drag to scroll on mobile lookbook
  let dx = 0, dsl = 0, down = false;
  track.addEventListener("pointerdown", e => { if (desktop()) return; down = true; dragMoved = false; dx = e.clientX; dsl = track.scrollLeft; });
  addEventListener("pointermove", e => { if (!down) return; if (Math.abs(e.clientX - dx) > 6) dragMoved = true; });
  addEventListener("pointerup", () => { down = false; setTimeout(() => dragMoved = false, 50); });

  // --- reviews slider
  const revs = $$(".rev"); let ri = 0, rTimer;
  const revWords = revs.map(r => splitWords(r.querySelector("q")));
  revs.forEach((r, k) => { if (k) G.set(revWords[k], { yPercent: 110 }); });
  const showRev = n => {
    const from = ri; ri = (n + revs.length) % revs.length; if (from === ri) return;
    G.to(revWords[from], { yPercent: -110, duration: .6, ease: "expo.in", stagger: .012, onComplete: () => G.set(revs[from], { visibility: "hidden" }) });
    G.to(revs[from].querySelector("cite"), { opacity: 0, duration: .4 });
    G.set(revs[ri], { visibility: "visible" });
    G.fromTo(revWords[ri], { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: .02, delay: .55 });
    G.fromTo(revs[ri].querySelector("cite"), { opacity: 0 }, { opacity: 1, duration: .8, delay: 1 });
    $("#revNum").textContent = `0${ri + 1} / 0${revs.length}`;
    clearInterval(rTimer); rTimer = setInterval(() => showRev(ri + 1), 7000);
  };
  $("#revNext").addEventListener("click", () => showRev(ri + 1));
  $("#revPrev").addEventListener("click", () => showRev(ri - 1));
  rTimer = setInterval(() => showRev(ri + 1), 7000);

  // --- footer logo reveal
  G.from(".ftr__logo", { yPercent: 40, opacity: 0, ease: "none", scrollTrigger: { trigger: ".ig", start: "bottom bottom", end: () => "+=" + $("#ftr").offsetHeight, scrub: true } });

  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
