/* Posada del Faro · demo liviana · el haz */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esDesktop = () => matchMedia('(min-width: 768px)').matches;
  const WA = '59897911704';

  /* ---------- Fechas (días como número, en UTC) ---------- */
  const DIA = 864e5;
  const num = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / DIA;
  const fecha = (n) => new Date(n * DIA);
  const SEM = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MESL = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const corta = (n) => { const d = fecha(n); return `${SEM[d.getUTCDay()]} ${d.getUTCDate()} ${MES[d.getUTCMonth()]}`; };
  const larga = (n) => `${corta(n)} ${fecha(n).getUTCFullYear()}`;
  const sinDia = (n) => { const d = fecha(n); return `${d.getUTCDate()} de ${MESL[d.getUTCMonth()].toLowerCase()}`; };
  const hoyLocal = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DIA; };
  const plata = (v) => 'US$ ' + Math.round(v).toLocaleString('es-AR');

  /* ---------- Datos de la posada (su web, relevamiento 21/11/2026) ---------- */
  const CATS = [
    { id: 'S', nombre: 'Superior', desc: 'Las más grandes, casi todas en planta alta, con terraza privada con vista al mar y al atardecer.' },
    { id: 'E', nombre: 'Standard', desc: 'Distintas entre sí: algunas arriba con vista al mar, otras abajo con deck privado.' },
    { id: 'J', nombre: 'Junior', desc: 'En planta baja, con vista a la pileta y al jardín.' },
  ];
  // US$ por habitación por noche, desayuno continental incluido
  const PER = [
    ['2026-10-30', '2026-12-17', { S: 550, E: 420, J: 320 }],
    ['2026-12-18', '2027-01-10', { S: 1390, E: 960, J: 750 }],
    ['2027-01-11', '2027-02-04', { S: 760, E: 490, J: 390 }],
    ['2027-02-05', '2027-02-14', { S: 850, E: 650, J: 450 }],
    ['2027-02-15', '2027-05-03', { S: 500, E: 390, J: 290 }],
  ].map(([a, b, p]) => ({ a: num(a), b: num(b), p }));
  const tarifa = (cat, n) => { const p = PER.find((x) => n >= x.a && n <= x.b); return p ? p.p[cat] : null; };
  const periodo = (n) => PER.findIndex((x) => n >= x.a && n <= x.b);
  const CAMA = 120;
  const NOCHE_VIEJA = num('2026-12-31');
  const CARNAVAL = [num('2027-02-06'), num('2027-02-09')];
  // Ocupación de ejemplo (la demo nunca arranca vacía). Noches [desde, hasta)
  const OCUP = {
    S: [['2026-12-19', '2026-12-23'], ['2027-01-04', '2027-01-09'], ['2027-01-16', '2027-01-20'], ['2027-02-05', '2027-02-12'], ['2027-03-06', '2027-03-09']],
    E: [['2026-12-20', '2026-12-26'], ['2026-12-29', '2027-01-05'], ['2027-01-12', '2027-01-15'], ['2027-02-01', '2027-02-06'], ['2027-03-12', '2027-03-15']],
    J: [['2026-12-12', '2026-12-15'], ['2026-12-24', '2026-12-30'], ['2027-01-08', '2027-01-14'], ['2027-02-13', '2027-02-17']],
  };
  const ocupada = (cat, n) => OCUP[cat].some(([a, b]) => n >= num(a) && n < num(b));

  /* ---------- Estado ---------- */
  const HOY = hoyLocal();
  const primerMes = (() => { const d = fecha(Math.max(HOY, num('2026-12-01'))); return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; })();
  const ULTIMO = { y: 2027, m: 4 }; // mayo 2027: la última tarifa publicada termina el 3 de mayo
  const totalMeses = (ULTIMO.y - primerMes.y) * 12 + ULTIMO.m - primerMes.m + 1;
  const def = { ci: num('2026-12-26'), co: num('2027-01-02') };
  const S = { cat: 'S', ci: null, co: null, mes: 0, cama: false, msg: '', valido: null };
  if (def.ci > HOY) { S.ci = def.ci; S.co = def.co; S.mes = Math.max(0, (2026 - primerMes.y) * 12 + 11 - primerMes.m); }

  function cotizar(cat, ci, co, cama) {
    const noches = co - ci; const grupos = []; let total = 0; let nv = false; let carn = false; let sinTarifa = false; let choca = false;
    for (let n = ci; n < co; n++) {
      const t = tarifa(cat, n); if (t == null) { sinTarifa = true; continue; }
      total += t; if (n === NOCHE_VIEJA) nv = true; if (n >= CARNAVAL[0] && n <= CARNAVAL[1]) carn = true; if (ocupada(cat, n)) choca = true;
      const g = grupos[grupos.length - 1]; if (g && g.precio === t) g.n++; else grupos.push({ precio: t, n: 1 });
    }
    if (cama) total += CAMA * noches;
    const minimo = nv ? 7 : carn ? 4 : 1;
    const pct = nv ? 100 : noches === 1 ? 100 : noches === 2 ? 50 : 40;
    return { noches, grupos, total, nv, carn, minimo, pct, sena: Math.round(total * pct / 100), sinTarifa, choca, ok: !sinTarifa && !choca && noches >= minimo && noches <= 30 };
  }

  /* ================= MOTOR ================= */
  const motor = $('#fechas');
  const elCats = $('.cats', motor), elDesc = $('#cat-desc'), elMeses = $('#cal-meses'), elLey = $('#cal-leyenda');
  const btnPrev = $('[data-mes="-1"]', motor), btnNext = $('[data-mes="1"]', motor);
  const F = { fechas: $('#f-fechas'), linea: $('#f-linea'), total: $('#f-total'), cuenta: $('#f-cuenta'), sena: $('#f-sena'), aviso: $('#f-aviso'), btn: $('#f-reservar') };

  elCats.innerHTML = CATS.map((c) => {
    const desde = Math.min(...PER.filter((p) => p.b >= HOY).map((p) => p.p[c.id]));
    return `<button type="button" class="cat" role="tab" data-cat="${c.id}" aria-selected="false"><b>${c.nombre}</b><small>desde ${plata(desde)}</small></button>`;
  }).join('');
  elCats.addEventListener('click', (e) => { const b = e.target.closest('.cat'); if (!b) return; S.cat = b.dataset.cat; S.msg = ''; pintar(true); });

  const mesesVisibles = () => (esDesktop() ? 2 : 1);
  btnPrev.addEventListener('click', () => { S.mes = Math.max(0, S.mes - 1); pintarMeses(); });
  btnNext.addEventListener('click', () => { S.mes = Math.min(totalMeses - mesesVisibles(), S.mes + 1); pintarMeses(); });

  function tonos(desde, hasta) {
    // tono por período: el más caro, más luz
    const ps = PER.filter((p) => p.b >= desde && p.a <= hasta);
    const orden = [...ps].sort((x, y) => y.p[S.cat] - x.p[S.cat]);
    const map = new Map(); ps.forEach((p) => map.set(p, orden.indexOf(p) === 0 && ps.length > 1 ? 1 : (orden.indexOf(p) === 1 ? 2 : 0)));
    return { ps, map };
  }

  function pintarMeses() {
    const vis = Math.min(mesesVisibles(), totalMeses);
    S.mes = Math.max(0, Math.min(S.mes, totalMeses - vis));
    const meses = [];
    for (let i = 0; i < vis; i++) { const m = primerMes.m + S.mes + i; meses.push({ y: primerMes.y + Math.floor(m / 12), m: m % 12 }); }
    const desde = Date.UTC(meses[0].y, meses[0].m, 1) / DIA;
    const ult = meses[meses.length - 1]; const hasta = Date.UTC(ult.y, ult.m + 1, 0) / DIA;
    const { ps, map } = tonos(desde, hasta);
    elMeses.innerHTML = meses.map(({ y, m }) => {
      const n0 = Date.UTC(y, m, 1) / DIA; const dias = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      const off = (fecha(n0).getUTCDay() + 6) % 7;
      let celdas = '<span></span>'.repeat(off);
      for (let d = 0; d < dias; d++) {
        const n = n0 + d; const t = tarifa(S.cat, n); const p = PER[periodo(n)];
        const pasado = n < HOY; const occ = ocupada(S.cat, n);
        const cls = ['dia'];
        const en = S.ci != null && (S.co != null ? n >= S.ci && n < S.co : n === S.ci);
        if (en) cls.push('en'); if (n === S.ci) cls.push('llega'); if (n === S.co) cls.push('sale'); if (occ) cls.push('ocup');
        const salidaPosible = S.ci != null && S.co == null && n > S.ci && tarifa(S.cat, n - 1) != null;
        const dis = pasado || (t == null && !salidaPosible);
        const etiqueta = `${corta(n)}${t != null ? ', ' + plata(t) + ' la noche' : ''}${occ ? ', ocupada' : ''}`;
        celdas += `<button type="button" class="${cls.join(' ')}" data-n="${n}" data-t="${p ? map.get(p) : 0}" ${dis ? 'disabled' : ''} aria-label="${etiqueta}" aria-pressed="${en}"><b>${d + 1}</b><small>${t != null && !pasado ? t.toLocaleString('es-AR') : ''}</small></button>`;
      }
      for (let k = off + dias; k < 42; k++) celdas += '<span aria-hidden="true"></span>';
      return `<div class="mes"><h3>${MESL[m]} ${y}</h3><div class="mes__sem" aria-hidden="true"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="mes__dias">${celdas}</div></div>`;
    }).join('');
    btnPrev.disabled = S.mes <= 0; btnNext.disabled = S.mes >= totalMeses - vis;
    const tbg = ['rgba(27,49,80,.95)', 'rgba(60,90,134,.95)', 'rgba(40,66,104,.95)'];
    const items = ps.slice(0, 3).map((p) => {
      const a = Math.max(p.a, desde), b = Math.min(p.b, hasta); const fa = fecha(a), fb = fecha(b);
      const rango = fa.getUTCMonth() === fb.getUTCMonth() ? `${fa.getUTCDate()}–${fb.getUTCDate()} ${MES[fb.getUTCMonth()]}` : `${fa.getUTCDate()} ${MES[fa.getUTCMonth()]} – ${fb.getUTCDate()} ${MES[fb.getUTCMonth()]}`;
      const corto = `${fa.getUTCDate()}/${fa.getUTCMonth() + 1}–${fb.getUTCDate()}/${fb.getUTCMonth() + 1}`;
      return `<li><i style="background:${tbg[map.get(p)]}"></i><span><span class="solo-desk">${rango} · ${plata(p.p[S.cat])} la noche</span><span class="solo-celu">${corto} · ${plata(p.p[S.cat])} por noche</span></span></li>`;
    });
    items.push('<li class="ocupado"><i></i><span>Tachado: ocupada<span class="solo-desk"> (ejemplo)</span></span></li>');
    elLey.innerHTML = items.join('');
    requestAnimationFrame(geometriaMotor);
  }

  elMeses.addEventListener('click', (e) => {
    const b = e.target.closest('.dia'); if (!b || b.disabled) return;
    const n = +b.dataset.n; S.msg = '';
    if (S.ci == null || S.co != null || n <= S.ci) {
      if (ocupada(S.cat, n) || tarifa(S.cat, n) == null) { S.msg = 'Esa noche está ocupada.'; pintar(); return; }
      S.ci = n; S.co = null;
    } else {
      let choca = false; for (let k = S.ci; k < n; k++) if (ocupada(S.cat, k)) choca = true;
      if (choca) { S.msg = 'Hay noches ocupadas en el medio.'; pintar(); return; }
      if (n - S.ci > 30) { S.msg = 'Máximo 30 noches por reserva.'; pintar(); return; }
      S.co = n;
    }
    pintar(true);
  });

  function pintarFicha(brillo) {
    const c = CATS.find((x) => x.id === S.cat);
    $$('.cat', elCats).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cat === S.cat)));
    elDesc.textContent = c.desc;
    F.total.classList.remove('cambio');
    let aviso = 'Tocá otro día para cambiar · ocupación de ejemplo'; let alerta = false;
    if (S.ci != null && S.co != null) {
      const q = cotizar(S.cat, S.ci, S.co, S.cama);
      F.fechas.textContent = `${corta(S.ci)}  →  ${corta(S.co)}`;
      F.linea.textContent = `${q.noches} ${q.noches === 1 ? 'noche' : 'noches'} · ${c.nombre} · desayuno incluido`;
      F.total.textContent = plata(q.total);
      F.cuenta.textContent = q.grupos.length === 1 ? `${q.noches} × ${plata(q.grupos[0].precio)}${S.cama ? ' + cama' : ''}` : q.grupos.map((g) => `${g.n} × ${g.precio.toLocaleString('es-AR')}`).join(' + ') + (S.cama ? ' + cama' : '');
      F.sena.textContent = `Seña ${q.pct} %${q.nv ? ' (Año Nuevo)' : ''} · ${plata(q.sena)}`;
      if (q.choca) { aviso = `No está libre en ${c.nombre}: probá otra.`; alerta = true; }
      else if (q.noches < q.minimo) { aviso = `${q.nv ? 'Año Nuevo' : 'Carnaval'} pide ${q.minimo} noches como mínimo.`; alerta = true; }
      F.btn.disabled = !q.ok;
      if (q.ok) S.valido = { cat: S.cat, ci: S.ci, co: S.co };
      if (brillo) { void F.total.offsetWidth; F.total.classList.add('cambio'); }
    } else {
      F.btn.disabled = true;
      F.fechas.textContent = S.ci != null ? `Llegás el ${corta(S.ci)}` : 'Tocá la noche en que llegás';
      F.linea.textContent = S.ci != null ? 'Ahora tocá el día en que te vas' : 'Después, el día en que te vas';
      F.total.textContent = 'US$ —';
      F.cuenta.textContent = `${c.nombre} · desayuno incluido`;
      F.sena.textContent = 'Seña: 40 % desde 3 noches';
    }
    if (S.msg) { aviso = S.msg; alerta = true; }
    F.aviso.textContent = aviso; F.aviso.classList.toggle('alerta', alerta);
  }

  function pintar(brillo) {
    pintarMeses(); pintarFicha(brillo); pintarCuenta();
    if (brillo && !reducido) { motor.classList.remove('destello'); void motor.offsetWidth; motor.classList.add('destello'); }
  }

  /* Haz del motor: sale de la lámpara y cubre el calendario y la ficha */
  const cuna = $('.motor__cuna'), mFaro = $('.motor__faro'), mHalo = $('.motor__halo');
  function geometriaMotor() {
    const r = motor.getBoundingClientRect(); if (!r.width) return;
    const f = mFaro.getBoundingClientRect(); const cal = $('.cal', motor).getBoundingClientRect(); const fi = $('.ficha', motor).getBoundingClientRect();
    const lx = f.left - r.left + f.width / 2, ly = f.top - r.top + f.height * 48 / 224;
    mHalo.style.left = lx + 'px'; mHalo.style.top = ly + 'px';
    const W = r.width, H = r.height; const top = cal.top - r.top - 30; const bot = fi.bottom - r.top + 20;
    const cx = cal.left - r.left - 30, cy = top - 20; const kx = (W - lx) / Math.max(1, cx - lx); const yTop = ly + (cy - ly) * kx;
    const pts = esDesktop() ? [[lx, ly], [W, Math.max(-200, yTop)], [W, H], [cx, H]] : [[lx, ly], [0, top], [0, bot], [W, bot], [W, top]];
    cuna.setAttribute('points', pts.map((p) => p.map(Math.round).join(',')).join(' '));
    const rg = $('#hzr'); rg.setAttribute('cx', Math.round(lx)); rg.setAttribute('cy', Math.round(ly)); rg.setAttribute('r', Math.round(Math.hypot(W, H)));
  }
  addEventListener('resize', () => { pintarMeses(); geometriaHero(); }, { passive: true });

  /* ================= LA CUENTA ================= */
  const T = { cat: $('#t-cat'), fechas: $('#t-fechas'), filas: $('#t-filas'), total: $('#t-total'), senaT: $('#p-sena-t'), senaD: $('#p-sena-d'), cancela: $('#p-cancela') };
  function pintarCuenta() {
    const v = S.valido; if (!v) return;
    const c = CATS.find((x) => x.id === v.cat); const q = cotizar(v.cat, v.ci, v.co, S.cama);
    T.cat.textContent = `${c.nombre} · ${q.noches} ${q.noches === 1 ? 'noche' : 'noches'}`;
    T.fechas.textContent = `${larga(v.ci)} → ${larga(v.co)}`;
    const g = q.grupos.length <= 2 ? q.grupos.map((x) => [`${x.n} ${x.n === 1 ? 'noche' : 'noches'} × ${plata(x.precio)}`, plata(x.n * x.precio)])
      : [[`${q.noches} noches (de ${plata(Math.min(...q.grupos.map((x) => x.precio)))} a ${plata(Math.max(...q.grupos.map((x) => x.precio)))})`, plata(q.total - (S.cama ? CAMA * q.noches : 0))]];
    const filas = [...g, ['Desayuno continental, todos los días', 'incluido'], [S.cama ? `Cama adicional · ${q.noches} × ${plata(CAMA)}` : 'Cama adicional', S.cama ? plata(CAMA * q.noches) : '—']];
    T.filas.innerHTML = filas.map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join('');
    T.total.textContent = plata(q.total);
    T.senaT.textContent = `Para confirmar: seña del ${q.pct} %${q.nv ? ' (Año Nuevo)' : ''}`;
    T.senaD.textContent = `Son ${plata(q.sena)}. La posada te confirma la disponibilidad y te dice cómo pagarla.${q.nv ? ' En Año Nuevo la estadía se paga completa por adelantado y el mínimo es de 7 noches.' : ''}`;
    let canc = `Hasta el ${sinDia(v.ci - 61)} te devuelven el 80 % de la seña; del ${sinDia(v.ci - 60)} al ${sinDia(v.ci - 31)}, el 50 %; desde el ${sinDia(v.ci - 30)} ya no se devuelve. Sin reembolso por salida anticipada.`;
    if (HOY >= v.ci - 30) canc = `Para estas fechas la seña ya no se devuelve (faltan menos de 30 días). Con más anticipación: 80 % hasta 60 días antes y 50 % entre 60 y 31 días. Sin reembolso por salida anticipada.`;
    T.cancela.textContent = canc;
    $$('[data-cama]').forEach((x) => { x.checked = S.cama; });
  }
  $$('[data-cama]').forEach((x) => x.addEventListener('change', () => { S.cama = x.checked; pintarFicha(); pintarCuenta(); pintarResumen(); }));

  /* ================= POPUP DE RESERVA ================= */
  const modal = $('#reserva'), form = $('#r-form'); let antes = null; let scrollY0 = 0;
  const hora = $('#r-hora'); for (let m = 14 * 60; m <= 21 * 60; m += 30) { const o = document.createElement('option'); o.value = `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; o.textContent = o.value + ' hs'; hora.append(o); }
  hora.value = '15:00';
  function pintarResumen() {
    const v = S.valido; if (!v) return; const c = CATS.find((x) => x.id === v.cat); const q = cotizar(v.cat, v.ci, v.co, S.cama);
    $('#r-fechas').textContent = `${larga(v.ci)} → ${larga(v.co)}`;
    $('#r-linea').textContent = `${c.nombre} · ${q.noches} ${q.noches === 1 ? 'noche' : 'noches'} · desayuno incluido${S.cama ? ' · cama adicional' : ''}`;
    $('#r-total').textContent = plata(q.total);
    $('#r-sena').textContent = `Seña para confirmar: ${q.pct} %${q.nv ? ' (Año Nuevo)' : ''} · ${plata(q.sena)}`;
  }
  function abrir(origen) {
    if (!S.valido) { $('#fechas').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' }); return; }
    antes = origen || document.activeElement; pintarResumen(); $('#r-error').textContent = '';
    scrollY0 = scrollY; document.body.style.top = `-${scrollY0}px`; document.body.classList.add('bloqueado');
    modal.hidden = false; flotante.hidden = true;
    setTimeout(() => $('input[name="nombre"]', form).focus({ preventScroll: true }), 60);
  }
  function cerrar() {
    if (modal.hidden) return; modal.hidden = true; document.body.classList.remove('bloqueado'); document.body.style.top = '';
    scrollTo({ top: scrollY0, behavior: 'instant' }); antes?.focus?.({ preventScroll: true }); revisarFlotante();
  }
  $$('[data-abrir-reserva]').forEach((b) => b.addEventListener('click', () => abrir(b)));
  $$('[data-cerrar]', modal).forEach((b) => b.addEventListener('click', cerrar));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  form.huespedes.addEventListener('change', () => { if (form.huespedes.value === '3' && !S.cama) { S.cama = true; pintarFicha(); pintarCuenta(); pintarResumen(); } });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const v = S.valido; const nombre = form.nombre.value.trim();
    if (!nombre) { $('#r-error').textContent = 'Poné tu nombre para que la posada sepa quién escribe.'; form.nombre.focus(); return; }
    const c = CATS.find((x) => x.id === v.cat); const q = cotizar(v.cat, v.ci, v.co, S.cama);
    const txt = [
      'Hola, Posada del Faro. Quiero reservar:',
      `• ${c.nombre} · ${q.noches} ${q.noches === 1 ? 'noche' : 'noches'}${S.cama ? ' · con cama adicional' : ''}`,
      `• Llegada: ${larga(v.ci)} (a eso de las ${form.hora.value} hs)`,
      `• Salida: ${larga(v.co)}`,
      `• Huéspedes: ${form.huespedes.value}`,
      `• Total publicado: ${plata(q.total)} (desayuno incluido)`,
      `• Seña para confirmar: ${q.pct} %${q.nv ? ' (Año Nuevo)' : ''} · ${plata(q.sena)}`,
      form.nota.value.trim() ? `• Nota: ${form.nota.value.trim()}` : '',
      `Soy ${nombre}. ¿Tienen disponibilidad?`,
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
    $('#r-error').textContent = '';
    $('.form__nota', form).textContent = 'Listo: se abrió WhatsApp con tu pedido. Si no se abrió, escribí al +598 97 911 704.';
  });

  /* ================= HERO: EL HAZ ================= */
  const hero = $('#casa'), fotos = $('.hero__fotos', hero), hFaro = $('.hero__faro', hero), vuelta = $('.hero__vuelta', hero);
  const LISTA = {
    d: [['img/d-atardecer-900.webp', 'img/d-atardecer-1440.webp'], ['img/d-gazebo-900.webp', 'img/d-gazebo-1080.webp'], ['img/d-pileta-900.webp', 'img/d-pileta-1080.webp']],
    m: [['img/m-entrada-600.webp', 'img/m-entrada-900.webp'], ['img/m-patio-600.webp', 'img/m-patio-900.webp'], ['img/m-fachada-600.webp', 'img/m-fachada-900.webp']],
  };
  const MIRA = { d: [[.66, .4], [.66, .4], [.7, .36]], m: [[.66, .55], [.7, .5], [.7, .55]] };
  const ALT = { d: ['La casa y la pileta al atardecer', 'El gazebo sobre la pileta', 'La pileta y el deck'], m: ['La entrada con el estanque de nenúfares', 'El patio de las macetas', 'La fachada blanca'] };
  let modo = esDesktop() ? 'd' : 'm'; let idx = 0; let rest = 90, ancho = 32; let girando = false; let tGiro = 0;
  const src = (i) => { const [chica, grande] = LISTA[modo][i]; return innerWidth * (devicePixelRatio || 1) > (modo === 'd' ? 1000 : 700) ? grande : chica; };
  function capa(i) {
    const d = document.createElement('div'); d.className = 'capa';
    const s = src(i); d.innerHTML = `<img class="dim" src="${s}" alt="" width="1440" height="900" decoding="async"><img class="lit" src="${s}" alt="${ALT[modo][i]}" width="1440" height="900" decoding="async">`;
    return d;
  }
  const listaImg = (d) => Promise.all($$('img', d).map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve())));
  function geometriaHero() {
    const r = hero.getBoundingClientRect(), f = hFaro.getBoundingClientRect(); if (!r.width) return;
    const lx = f.left - r.left + f.width / 2, ly = f.top - r.top + f.height * 48 / 224;
    hero.style.setProperty('--lx', lx + 'px'); hero.style.setProperty('--ly', ly + 'px');
    geo = { lx, ly, w: r.width, h: esDesktop() ? r.height : fotos.getBoundingClientRect().height };
    rest = restDe(idx); ancho = esDesktop() ? 34 : 46;
    hero.style.setProperty('--w', ancho + 'deg');
    if (!girando) hero.style.setProperty('--a', rest + 'deg');
    const nuevo = esDesktop() ? 'd' : 'm';
    if (nuevo !== modo) { modo = nuevo; idx = 0; fotos.innerHTML = ''; const c = capa(0); fotos.append(c); marcar(); }
  }
  function marcar() {
    $('em', vuelta).textContent = `vuelta ${idx + 1} de 3`;
    $$('i', vuelta).forEach((x, k) => { x.className = k < idx ? 'ya' : k === idx ? 'ahora' : ''; });
  }
  let geo = { lx: 0, ly: 0, w: 1, h: 1 };
  function restDe(i) { const [fx, fy] = MIRA[modo][i]; return Math.atan2(geo.w * fx - geo.lx, -(geo.h * fy - geo.ly)) * 180 / Math.PI; }
  const suave = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // Una vuelta entera del faro: la foto nueva aparece donde ya pasó la luz
  function vueltaDeFaro(nueva, dur, destino) {
    return new Promise((fin) => {
      girando = true; nueva.classList.add('entrando'); const r0 = rest; const r1 = destino ?? rest;
      const s0 = rest - ancho / 2; nueva.style.setProperty('--s0', s0 + 'deg'); nueva.style.setProperty('--sw', '0deg');
      fotos.append(nueva);
      const t0 = performance.now(); let listo = false;
      const terminar = () => { if (listo) return; listo = true; rest = r1; nueva.classList.remove('entrando'); $$('.capa', fotos).forEach((c) => { if (c !== nueva) c.remove(); }); girando = false; hero.style.setProperty('--a', rest + 'deg'); fin(); };
      const paso = () => {
        if (listo) return; const k = Math.min(1, (performance.now() - t0) / dur); const g = suave(k) * 360;
        hero.style.setProperty('--a', (r0 + g + (r1 - r0) * suave(k)) + 'deg'); nueva.style.setProperty('--sw', Math.min(360, g + ancho) + 'deg');
        if (k < 1) requestAnimationFrame(paso); else terminar();
      };
      requestAnimationFrame(paso);
      setTimeout(terminar, dur + 700); // si la pestaña no pinta (rAF pausado), igual termina
    });
  }
  let heroVisible = true;
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }, { threshold: .05 }).observe(hero);
  function vaiven(t) {
    if (!girando && heroVisible && !reducido && !document.hidden) hero.style.setProperty('--a', (rest + 2.5 * Math.sin(t / 1100)) + 'deg');
    requestAnimationFrame(vaiven);
  }
  async function cicloFotos() {
    if (reducido) return;
    for (;;) {
      await new Promise((r) => setTimeout(r, 6500));
      if (!heroVisible || document.hidden || !modal.hidden) continue;
      const sig = (idx + 1) % 3; const c = capa(sig); await listaImg(c);
      idx = sig; marcar(); await vueltaDeFaro(c, 2600, restDe(sig));
    }
  }

  /* ---------- Intro: se dibuja el faro, se prende y el haz abre la foto ---------- */
  async function intro() {
    geometriaHero();
    const primera = capa(0); const cargada = listaImg(primera);
    if (!html.classList.contains('con-intro')) { await cargada; fotos.append(primera); marcar(); return; }
    const k = esDesktop() ? 1 : .72; const espera = (ms) => new Promise((r) => setTimeout(r, ms * k));
    html.style.setProperty('--t1', (.6 * k) + 's');
    setTimeout(() => html.classList.add('i-dibuja'), 20);
    await espera(600); html.classList.add('i-prende');
    await espera(450);
    await Promise.race([cargada, new Promise((r) => setTimeout(r, 900))]);
    html.classList.add('i-barre'); marcar();
    $$('.hero .linea').forEach((l, i) => l.style.setProperty('--d', i));
    vueltaDeFaro(primera, 800 * k);
    await espera(780); html.classList.add('i-texto');
    await espera(500); html.classList.add('intro-lista');
    setTimeout(() => html.classList.remove('con-intro', 'i-dibuja', 'i-prende', 'i-barre', 'i-texto'), 1200);
    if (document.hidden) html.classList.remove('con-intro');
  }

  /* ---------- Entradas, índice y botón flotante ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; const el = e.target; el.classList.add('visto'); io.unobserve(el);
    setTimeout(() => el.classList.add('listo'), 1400);
  }), { threshold: .18 });
  $$('.rv').forEach((el) => { const hermanos = $$('.rv', el.parentElement); el.style.setProperty('--d', Math.max(0, hermanos.indexOf(el))); io.observe(el); });

  const indice = $('.indice'); const flotante = $('.flotante');
  const vistos = new Map();
  const ioSec = new IntersectionObserver((es) => {
    es.forEach((e) => vistos.set(e.target.id, e.isIntersecting));
    const activa = ['cuenta', 'fechas', 'casa'].find((id) => vistos.get(id));
    $$('a', indice).forEach((a) => a.classList.toggle('activo', a.dataset.sec === activa));
    indice.classList.toggle('claro', activa === 'cuenta'); indice.classList.toggle('oculto', activa === 'casa' || !activa);
    revisarFlotante();
  }, { rootMargin: '-45% 0px -45% 0px' });
  ['casa', 'fechas', 'cuenta'].forEach((id) => ioSec.observe($('#' + id)));
  const ioVer = new IntersectionObserver((es) => { es.forEach((e) => vistos.set('ver-' + e.target.id, e.isIntersecting)); revisarFlotante(); }, { threshold: .02 });
  ioVer.observe(hero); ioVer.observe(motor); const pieCuenta = $('.cuenta__pie'); pieCuenta.id = 'cta-cuenta'; ioVer.observe(pieCuenta);
  function revisarFlotante() { flotante.hidden = !modal.hidden || vistos.get('ver-casa') !== false || vistos.get('ver-fechas') !== false || vistos.get('ver-cta-cuenta') === true; }

  /* ---------- Arranque ---------- */
  pintar();
  (document.fonts?.ready || Promise.resolve()).then(() => { geometriaMotor(); geometriaHero(); });
  intro().then(() => { requestAnimationFrame(vaiven); cicloFotos(); });
})();
