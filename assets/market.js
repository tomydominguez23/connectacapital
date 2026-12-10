(function () {
  const { LS, esc, fmt, enc, dividendo } = CC;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const hoy = () => new Date().toISOString().slice(0, 10);
  const COMUNAS = ['Ñuñoa', 'Las Condes', 'La Florida', 'Macul', 'Santiago Centro', 'Santiago', 'Providencia', 'San Miguel', 'Estación Central', 'Independencia', 'La Cisterna', 'Huechuraba', 'Vitacura', 'Lo Barnechea', 'Maipú', 'Puente Alto', 'Quinta Normal', 'Recoleta', 'San Joaquín', 'Viña del Mar', 'Valparaíso', 'Concón', 'Coquimbo', 'La Serena', 'Concepción', 'Temuco', 'Puerto Varas'];
  const INMOS = ['Exxacon', 'Fundamenta', 'Ingevec', 'Norte Verde', 'Procasa', 'RVC', 'Almagro', 'Paz', 'Imagina', 'Euro', 'Siena', 'Moller', 'Echeverría Izquierdo', 'Socovesa', 'Aconcagua', 'Manquehue', 'Brotec Icafal', 'Sinergia', 'Actual', 'Maestra', 'Deisa', 'Eurocorp', 'Indesa', 'Simonetti', 'Urmeneta'];
  const FUENTES = ['Web Connecta', 'PDF', 'Planilla', 'Google Drive', 'Capitalizarme', 'Otro portal', 'Carga manual'];
  const DEMO = [{ id: 'demo-fernanda', nombre: 'Fernanda Araya', correo: 'fernanda@ejemplo.cl', wsp: '', asesor: 'Diego Lastra', msg: 'Te dejo los tres proyectos que vimos en la reunión para que los revises con calma.', proyectos: ['eco-quilin', 'carmen-marin', 'vima'], fecha: '2026-12-01', demo: true }];

  let custom = LS.get('cc_proyectos', []), clientes = LS.get('cc_clientes', null) || DEMO.slice(), notas = LS.get('cc_notas', {});
  const st = { tab: 'proyectos', q: '', comuna: 'Todas', inmo: 'Todas', tipo: 'Todas', entrega: 'Todas', fuente: 'Todas', ufMax: 0, orden: 'reciente', vista: 'tarjetas', sel: LS.get('cc_sel', []), gi: {}, metodo: 'archivo', borr: null, edit: null };
  const all = () => PROYECTOS.concat(custom), byId = (id) => all().find((p) => p.id === id);
  const save = () => { LS.set('cc_proyectos', custom); LS.set('cc_clientes', clientes); LS.set('cc_notas', notas); LS.set('cc_sel', st.sel); };
  const pub = () => all().filter((p) => p.estado !== 'Pendiente');
  const uniq = (k, arr) => ['Todas'].concat([...new Set(arr.map((p) => p[k]))].sort());
  const opts = (arr, v) => arr.map((o) => `<option value="${esc(o)}"${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('');
  const fuenteChip = (p) => `<span class="chip ${p.fuente === 'Web Connecta' ? 'grey' : 'gold'}">${esc(p.fuente)}</span>`;

  function filtrados() {
    const maxAll = Math.max(...all().map((p) => p.uf)), tope = st.ufMax || maxAll, q = st.q.trim().toLowerCase();
    let r = all().filter((p) => (!q || (p.nombre + ' ' + p.inmo + ' ' + p.comuna).toLowerCase().includes(q)) && (st.comuna === 'Todas' || p.comuna === st.comuna) && (st.inmo === 'Todas' || p.inmo === st.inmo) &&
      (st.tipo === 'Todas' || p.tipos.includes(st.tipo)) && (st.entrega === 'Todas' || p.entrega === st.entrega) && (st.fuente === 'Todas' || p.fuente === st.fuente) && p.uf <= tope);
    const s = { reciente: (a, b) => (b.fecha || '').localeCompare(a.fecha || ''), menor: (a, b) => a.uf - b.uf, mayor: (a, b) => b.uf - a.uf, nombre: (a, b) => a.nombre.localeCompare(b.nombre), entrega: (a, b) => a.entrega.localeCompare(b.entrega) }[st.orden];
    return r.sort(s);
  }

  /* ---------- Render ---------- */
  function render() {
    const pend = custom.filter((p) => p.estado === 'Pendiente').length;
    $('#tabs').innerHTML = [['proyectos', 'Proyectos', all().length], ['cargas', 'Cargar proyectos', pend || ''], ['clientes', 'Cuentas de clientes', clientes.length]].map(([id, l, n]) =>
      `<button type="button" role="tab" aria-selected="${st.tab === id}" data-act="ir" data-tab="${id}">${l}${n !== '' ? `<span class="n">${n}</span>` : ''}</button>`).join('');
    $$('[data-nav]').forEach((a) => a.dataset.nav === st.tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    $('#view').innerHTML = { proyectos: vProyectos, cargas: vCargas, clientes: vClientes }[st.tab]();
  }

  function card(p) {
    const i = st.gi[p.id] || 0, n = (p.fotos || []).length, on = st.sel.includes(p.id);
    const media = n ? `<img src="${esc(p.fotos[i])}" alt="${esc(p.nombre)}, foto ${i + 1} de ${n}">` : `<div class="ph">${esc(p.nombre)}</div>`;
    return `<article class="card${on ? ' sel' : ''}">
<div class="media">${media}<span class="tag l">${esc(p.entregaTxt)}</span><span class="tag r">${esc(p.zona)}</span>
${n > 1 ? `<button type="button" class="gal p" data-act="foto" data-id="${p.id}" data-d="-1" aria-label="Foto anterior de ${esc(p.nombre)}">‹</button><button type="button" class="gal n" data-act="foto" data-id="${p.id}" data-d="1" aria-label="Foto siguiente de ${esc(p.nombre)}">›</button><span class="cnt">${i + 1} / ${n}</span>` : ''}</div>
<div class="body">
<div class="row between" style="align-items:baseline;flex-wrap:nowrap"><h3>${esc(p.nombre)}</h3><div class="uf">UF ${fmt(p.uf)}</div></div>
<div class="meta">${esc(p.inmo)} · ${esc(p.comuna)} · ${esc(p.tipos.join(' · '))}</div>
<div class="row" style="gap:6px">${fuenteChip(p)}${p.estado === 'Pendiente' ? '<span class="chip warn">Pendiente de revisión</span>' : ''}${notas[p.id] ? '<span class="chip">Con guía de venta</span>' : ''}</div>
<p class="desc">${esc(p.desc)}</p>
<div class="int"><div>Stock<strong>${esc(p.stock || '[por cargar]')}</strong></div><div>Bono pie<strong>${esc(p.bono || '[por cargar]')}</strong></div><div>Comisión<strong>${esc(p.comision || '[% por cargar]')}</strong></div></div>
<div class="acts"><button type="button" class="btn sm pri" data-act="ficha" data-id="${p.id}">Ver ficha</button><button type="button" class="btn sm" data-act="cotizar" data-id="${p.id}">Cotizar</button>
<button type="button" class="btn sm" aria-pressed="${on}" data-act="sel" data-id="${p.id}">${on ? 'En selección' : 'Agregar a selección'}</button></div>
</div></article>`;
  }

  function vProyectos() {
    const a = all(), r = filtrados(), maxAll = Math.max(...a.map((p) => p.uf)), tope = st.ufMax || maxAll;
    const kp = [[a.length, 'proyectos cargados'], [new Set(a.map((p) => p.inmo)).size, 'inmobiliarias'], ['UF ' + fmt(Math.min(...a.map((p) => p.uf))), 'valor de entrada'], [a.filter((p) => p.entrega === 'Inmediata').length, 'con entrega inmediata'], [new Set(a.map((p) => p.fuente)).size, 'fuentes de origen']];
    const tabla = `<div class="panel scroll"><table><thead><tr><th>Proyecto</th><th>Inmobiliaria</th><th>Comuna</th><th>Desde</th><th>Tipologías</th><th>Entrega</th><th>Fuente</th><th>Comisión</th><th></th></tr></thead><tbody>${r.map((p) =>
      `<tr><td><strong>${esc(p.nombre)}</strong></td><td>${esc(p.inmo)}</td><td>${esc(p.comuna)}</td><td class="uf" style="font-size:16px">UF ${fmt(p.uf)}</td><td>${esc(p.tipos.join(' · '))}</td><td>${esc(p.entregaTxt)}</td><td>${fuenteChip(p)}</td><td>${esc(p.comision || '—')}</td>
<td><div class="row" style="gap:6px;flex-wrap:nowrap"><button type="button" class="btn sm" data-act="ficha" data-id="${p.id}">Ficha</button><button type="button" class="btn sm" aria-pressed="${st.sel.includes(p.id)}" data-act="sel" data-id="${p.id}">${st.sel.includes(p.id) ? 'En selección' : 'Seleccionar'}</button></div></td></tr>`).join('')}</tbody></table></div>`;
    return `<div class="kpis">${kp.map(([v, l]) => `<div class="kpi"><strong>${v}</strong>${l}</div>`).join('')}</div>
<div class="panel filters">
<label class="fld" style="flex:2 1 220px">Buscar<input type="search" id="q" value="${esc(st.q)}" placeholder="Nombre, inmobiliaria o comuna"></label>
<label class="fld">Comuna<select data-f="comuna">${opts(uniq('comuna', a), st.comuna)}</select></label>
<label class="fld">Inmobiliaria<select data-f="inmo">${opts(uniq('inmo', a), st.inmo)}</select></label>
<label class="fld">Tipología<select data-f="tipo">${opts(['Todas', 'Estudio', '1D', '2D', '3D'], st.tipo)}</select></label>
<label class="fld">Entrega<select data-f="entrega">${opts(['Todas', 'Inmediata', '2026', '2027'], st.entrega)}</select></label>
<label class="fld">Fuente<select data-f="fuente">${opts(uniq('fuente', a), st.fuente)}</select></label>
<label class="fld" style="flex:2 1 220px">Valor máximo: UF ${fmt(tope)}<input type="range" id="ufmax" min="2400" max="${Math.ceil(maxAll / 100) * 100}" step="100" value="${tope}"></label>
<label class="fld">Ordenar por<select data-f="orden"><option value="reciente"${st.orden === 'reciente' ? ' selected' : ''}>Más recientes</option><option value="menor"${st.orden === 'menor' ? ' selected' : ''}>Menor valor</option><option value="mayor"${st.orden === 'mayor' ? ' selected' : ''}>Mayor valor</option><option value="nombre"${st.orden === 'nombre' ? ' selected' : ''}>Nombre</option><option value="entrega"${st.orden === 'entrega' ? ' selected' : ''}>Entrega más próxima</option></select></label>
<button type="button" class="btn sm" data-act="limpiar">Limpiar</button>
</div>
<div class="row between"><div style="font-size:15px"><strong id="nres">${r.length}</strong> <span class="muted">proyectos coinciden con tus filtros</span></div>
<div class="row" style="gap:6px"><button type="button" class="btn sm" aria-pressed="${st.vista === 'tarjetas'}" data-act="vista" data-v="tarjetas">Tarjetas</button><button type="button" class="btn sm" aria-pressed="${st.vista === 'tabla'}" data-act="vista" data-v="tabla">Tabla</button></div></div>
${r.length ? (st.vista === 'tabla' ? tabla : `<div class="cards">${r.map(card).join('')}</div>`) : '<div class="empty">Ningún proyecto coincide con estos filtros. Sube el valor máximo o limpia los filtros.</div>'}
${st.sel.length ? `<div class="selbar"><div><strong>${st.sel.length} ${st.sel.length === 1 ? 'proyecto' : 'proyectos'} en la selección:</strong> ${st.sel.map((id) => esc((byId(id) || {}).nombre || '')).join(', ')}</div>
<div class="row" style="gap:8px"><button type="button" class="btn sm gold" data-act="crear-desde-sel">Crear cuenta de cliente</button><button type="button" class="btn sm" data-act="comparar">Comparar</button><button type="button" class="btn sm" data-act="vaciar">Vaciar</button></div></div>` : ''}`;
  }

  /* ---------- Cargar proyectos ---------- */
  const METODOS = [['archivo', 'Subir PDF', 'Brochure o ficha en PDF. El sistema lee el texto y propone los datos.'], ['planilla', 'Subir planilla', 'Archivo CSV exportado desde Excel o Google Sheets, con varios proyectos a la vez.'],
    ['drive', 'Link de Google Drive', 'Pega el link de la carpeta o archivo donde está el material.'], ['portal', 'Capitalizarme u otro portal', 'Pega el link de la ficha del proyecto en el portal de origen.'], ['manual', 'Carga manual', 'Escribe los datos directamente.']];
  function formProyecto(b) {
    const t = (k) => (b.tipos || []).includes(k) ? ' checked' : '';
    return `<form id="fp" class="panel" style="display:flex;flex-direction:column;gap:14px">
<div class="row between"><h2 style="font-size:20px">${st.edit ? 'Editar proyecto' : 'Datos del proyecto'}</h2>${b._auto ? '<span class="chip">Datos detectados automáticamente: revísalos</span>' : ''}</div>
<div class="grid3"><label class="fld">Nombre del proyecto<input name="nombre" required value="${esc(b.nombre || '')}"></label><label class="fld">Inmobiliaria<input name="inmo" required list="l-inmo" value="${esc(b.inmo || '')}"></label><label class="fld">Comuna<input name="comuna" required list="l-com" value="${esc(b.comuna || '')}"></label>
<label class="fld">Zona<select name="zona">${opts(['RM', 'Costa', 'Regiones'], b.zona || 'RM')}</select></label><label class="fld">Valor desde (UF)<input name="uf" type="number" min="1" required value="${esc(b.uf || '')}"></label><label class="fld">Entrega<select name="entrega">${opts(['Inmediata', '2026', '2027', '2028 o después'], b.entregaSel || 'Inmediata')}</select></label>
<label class="fld">Stock disponible<input name="stock" value="${esc(b.stock || '')}" placeholder="Ej.: 12 unidades"></label><label class="fld">Bono pie<input name="bono" value="${esc(b.bono || '')}" placeholder="Ej.: 10%"></label><label class="fld">Comisión<input name="comision" value="${esc(b.comision || '')}" placeholder="Ej.: 2%"></label></div>
<div><div class="fld" style="margin-bottom:4px">Tipologías</div><div class="checks">${['Estudio', '1D', '2D', '3D'].map((k) => `<label><input type="checkbox" name="tipos" value="${k}"${t(k)}>${k === 'Estudio' ? 'Estudio' : k.replace('D', ' dormitorio') + (k === '1D' ? '' : 's')}</label>`).join('')}</div></div>
<label class="fld">Descripción<textarea name="desc" placeholder="Ubicación, atributos y por qué conviene">${esc(b.desc || '')}</textarea></label>
<div class="grid2"><label class="fld">Link de origen o brochure<input name="link" type="url" value="${esc(b.link || '')}" placeholder="https://"></label><label class="fld">Foto de portada (opcional)<input name="foto" type="file" accept="image/*"></label></div>
<datalist id="l-inmo">${INMOS.map((x) => `<option value="${x}">`).join('')}</datalist><datalist id="l-com">${COMUNAS.map((x) => `<option value="${x}">`).join('')}</datalist>
<div class="row"><button type="submit" class="btn pri">${st.edit ? 'Guardar cambios' : 'Publicar en el marketplace'}</button>${st.edit ? '' : '<button type="button" class="btn" data-act="guardar-pend">Guardar como pendiente de revisión</button>'}<button type="button" class="btn" data-act="cancelar-carga">Cancelar</button><span class="toast" id="fp-msg" role="status"></span></div>
</form>`;
  }
  function vCargas() {
    const m = st.metodo, b = st.borr;
    const paso = { archivo: `<label class="fld">Archivo PDF del proyecto<input type="file" id="in-pdf" accept="application/pdf,.pdf"></label><div class="toast" id="pdf-msg" role="status"></div>`,
      planilla: `<label class="fld">Planilla en formato CSV<input type="file" id="in-csv" accept=".csv,text/csv"></label><div class="note">Columnas esperadas, en este orden: <strong>nombre; inmobiliaria; comuna; uf; tipologías; entrega</strong>. Ejemplo de fila: <code>Edificio Lyon; Almagro; Providencia; 4200; 1D 2D; 2027</code>. Desde Excel: Archivo → Guardar como → CSV.</div><div class="toast" id="csv-msg" role="status"></div>`,
      drive: `<label class="fld">Link de Google Drive<input type="url" id="in-link" placeholder="https://drive.google.com/..."></label><button type="button" class="btn" data-act="usar-link" style="align-self:flex-start">Continuar con este link</button><div class="note warn">En la maqueta el link queda guardado como origen del proyecto y los datos se completan a mano. La lectura automática de la carpeta requiere conectar la cuenta de Google de Connecta.</div>`,
      portal: `<label class="fld">Link de la ficha en el portal<input type="url" id="in-link" placeholder="https://www.capitalizarme.com/..."></label><button type="button" class="btn" data-act="usar-link" style="align-self:flex-start">Continuar con este link</button><div class="note warn">Capitalizarme y otros portales no entregan sus datos de forma abierta. El link queda como origen para que el vendedor llegue con un clic, y los datos se completan a mano o desde el PDF que el portal permite descargar.</div>`, manual: '' }[m];
    const hist = all().slice().sort((x, y) => (y.fecha || '').localeCompare(x.fecha || ''));
    const cnt = FUENTES.map((f) => [f, all().filter((p) => p.fuente === f).length]).filter((x) => x[1]);
    return `<div class="panel" style="display:flex;flex-direction:column;gap:14px"><h2 style="font-size:20px">¿De dónde viene el proyecto?</h2>
<div class="methods">${METODOS.map(([id, t, d]) => `<button type="button" class="method" aria-pressed="${m === id}" data-act="metodo" data-m="${id}"><strong>${t}</strong><span>${d}</span></button>`).join('')}</div>${paso}</div>
${b || m === 'manual' ? formProyecto(b || {}) : ''}
<div class="kpis">${cnt.map(([f, n]) => `<div class="kpi"><strong>${n}</strong>desde ${esc(f)}</div>`).join('')}</div>
<div class="panel scroll"><h2 style="font-size:20px;margin-bottom:8px">Historial de cargas</h2><table><thead><tr><th>Fecha</th><th>Proyecto</th><th>Inmobiliaria</th><th>Fuente</th><th>Estado</th><th></th></tr></thead><tbody>${hist.map((p) =>
      `<tr><td>${esc(p.fecha || '')}</td><td><strong>${esc(p.nombre)}</strong></td><td>${esc(p.inmo)}</td><td>${fuenteChip(p)}${p.link ? ` <a href="${esc(p.link)}" target="_blank" rel="noopener">abrir origen</a>` : ''}</td><td>${p.estado === 'Pendiente' ? '<span class="chip warn">Pendiente de revisión</span>' : '<span class="chip">Publicado</span>'}</td>
<td>${p.id.startsWith('c') && custom.includes(p) ? `<div class="row" style="gap:6px;flex-wrap:nowrap">${p.estado === 'Pendiente' ? `<button type="button" class="btn sm pri" data-act="publicar" data-id="${p.id}">Publicar</button>` : ''}<button type="button" class="btn sm" data-act="editar" data-id="${p.id}">Editar</button><button type="button" class="btn sm danger" data-act="eliminar" data-id="${p.id}">Eliminar</button></div>` : '<span class="muted" style="font-size:13px">Catálogo base</span>'}</td></tr>`).join('')}</tbody></table></div>`;
  }

  function detectar(txt, archivo) {
    const T = txt.replace(/\s+/g, ' '), low = T.toLowerCase(), b = { _auto: true, tipos: [] };
    const ufs = [...T.matchAll(/UF\s*\.?\s*([0-9]{1,2}[.,][0-9]{3}|[0-9]{4,5})/gi)].map((m) => Number(m[1].replace(/[.,]/g, ''))).concat([...T.matchAll(/([0-9]{1,2}[.,][0-9]{3}|[0-9]{4,5})\s*UF/gi)].map((m) => Number(m[1].replace(/[.,]/g, '')))).filter((n) => n >= 800 && n <= 60000);
    if (ufs.length) b.uf = Math.min(...ufs);
    b.comuna = COMUNAS.find((c) => low.includes(c.toLowerCase())) || ''; b.inmo = INMOS.find((c) => low.includes(c.toLowerCase())) || '';
    if (/estudio|studio/i.test(T)) b.tipos.push('Estudio');
    [1, 2, 3].forEach((n) => { if (new RegExp('\\b' + n + '\\s*(d\\b|dorm)', 'i').test(T)) b.tipos.push(n + 'D'); });
    const an = (T.match(/entrega[^.]{0,40}?(20[2-3][0-9])/i) || [])[1];
    b.entregaSel = /entrega inmediata/i.test(T) ? 'Inmediata' : an ? (Number(an) >= 2028 ? '2028 o después' : an) : 'Inmediata';
    if (['Viña del Mar', 'Valparaíso', 'Concón', 'Coquimbo', 'La Serena'].includes(b.comuna)) b.zona = 'Costa'; else if (['Concepción', 'Temuco', 'Puerto Varas'].includes(b.comuna)) b.zona = 'Regiones';
    b.nombre = ((T.match(/(?:[Pp]royecto\s+|(?=[Ee]dificio|[Cc]ondominio))((?:[Ee]dificio\s+|[Cc]ondominio\s+)?[A-ZÁÉÍÓÚÑ][\wáéíóúñÁÉÍÓÚÑ]+(?:\s+[A-ZÁÉÍÓÚÑ][\wáéíóúñÁÉÍÓÚÑ]+){0,2})/) || [])[1] || '').replace(/\s+(Inmobiliaria|Constructora|Av|Avenida|Calle)$/, '') || archivo.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
    b.desc = T.slice(0, 220).trim();
    return b;
  }
  function leerPdf(file) {
    const msg = $('#pdf-msg'); msg.textContent = 'Leyendo el PDF…';
    const fallback = (why) => { st.borr = { nombre: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '), fuente: 'PDF' }; render(); $('#fp-msg').textContent = why; };
    const go = () => file.arrayBuffer().then((buf) => window.pdfjsLib.getDocument({ data: buf }).promise).then(async (pdf) => {
      let txt = ''; for (let i = 1; i <= Math.min(pdf.numPages, 12); i++) { const c = await (await pdf.getPage(i)).getTextContent(); txt += ' ' + c.items.map((x) => x.str).join(' '); }
      if (txt.trim().length < 40) return fallback('El PDF no trae texto legible (parece escaneado). Completa los datos a mano.');
      st.borr = Object.assign(detectar(txt, file.name), { fuente: 'PDF' }); render(); $('#fp').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(() => fallback('No se pudo leer el PDF. Completa los datos a mano.'));
    if (window.pdfjsLib) return go();
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; go(); }; s.onerror = () => fallback('Sin conexión al lector de PDF. Completa los datos a mano.'); document.head.appendChild(s);
  }
  function leerCsv(file) {
    file.text().then((t) => {
      const rows = t.split(/\r?\n/).map((l) => l.split(/[;,\t]/).map((c) => c.trim().replace(/^"|"$/g, ''))).filter((r) => r.length >= 4 && r[0]);
      let n = 0;
      rows.forEach((r, i) => { const uf = Number(String(r[3]).replace(/[^\d]/g, '')); if (!uf || (i === 0 && /nombre/i.test(r[0]))) return;
        const tipos = ['Estudio', '1D', '2D', '3D'].filter((k) => new RegExp(k === 'Estudio' ? 'estudio' : k, 'i').test(r[4] || '')), e = r[5] || '';
        const ent = /inmediata/i.test(e) ? 'Inmediata' : (e.match(/20\d\d/) || ['2027'])[0];
        custom.push({ id: 'c' + Date.now() + n, nombre: r[0], inmo: r[1] || 'Por confirmar', comuna: r[2] || 'Por confirmar', zona: 'RM', uf, tipos: tipos.length ? tipos : ['1D'], entrega: Number(ent) >= 2027 ? '2027' : ent, entregaTxt: ent === 'Inmediata' ? 'Entrega inmediata' : 'Entrega ' + ent, desc: '', fotos: [], fuente: 'Planilla', estado: 'Pendiente', fecha: hoy() }); n++; });
      save(); render(); $('#csv-msg').textContent = n ? n + (n === 1 ? ' proyecto cargado' : ' proyectos cargados') + ' como pendientes de revisión. Revísalos en el historial.' : 'No se encontraron filas válidas. Revisa el orden de las columnas.';
    });
  }
  function fotoData(file) {
    return new Promise((res) => { if (!file) return res(null); const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.75)); };
      img.onerror = () => res(null); img.src = url; });
  }
  async function guardarProyecto(estado) {
    const f = $('#fp'); if (!f.reportValidity()) return;
    const d = new FormData(f), tipos = d.getAll('tipos'), e = d.get('entrega'), foto = await fotoData(d.get('foto') && d.get('foto').size ? d.get('foto') : null);
    const fuente = (st.borr && st.borr.fuente) || { archivo: 'PDF', drive: 'Google Drive', portal: 'Otro portal', manual: 'Carga manual', planilla: 'Planilla' }[st.metodo];
    const p = { nombre: d.get('nombre').trim(), inmo: d.get('inmo').trim(), comuna: d.get('comuna').trim(), zona: d.get('zona'), uf: Number(d.get('uf')), tipos: tipos.length ? tipos : ['1D'], entrega: e === '2028 o después' ? '2027' : e, entregaTxt: e === 'Inmediata' ? 'Entrega inmediata' : 'Entrega ' + e,
      desc: d.get('desc').trim(), stock: d.get('stock').trim(), bono: d.get('bono').trim(), comision: d.get('comision').trim(), link: d.get('link').trim(), fuente, estado, fecha: hoy() };
    if (st.edit) { const o = custom.find((x) => x.id === st.edit); Object.assign(o, p, { fotos: foto ? [foto] : o.fotos, fuente: o.fuente, estado: o.estado }); }
    else custom.push(Object.assign(p, { id: 'c' + Date.now(), fotos: foto ? [foto] : [] }));
    st.borr = null; st.edit = null; save();
    if (estado === 'Publicado') { st.tab = 'proyectos'; st.orden = 'reciente'; location.hash = ''; }
    render(); window.scrollTo({ top: 0 });
  }

  /* ---------- Cuentas de clientes ---------- */
  const linkCliente = (c) => new URL('cliente.html#' + enc({ n: c.nombre, a: c.asesor, m: c.msg, k: c.id, p: c.proyectos.map((id) => { const p = byId(id); return p && custom.includes(p) ? { nombre: p.nombre, inmo: p.inmo, comuna: p.comuna, uf: p.uf, tipos: p.tipos, entregaTxt: p.entregaTxt, desc: p.desc, id: p.id } : id; }) }), location.href).href;
  function vClientes() {
    const selChips = st.sel.map((id) => `<span class="chip">${esc((byId(id) || {}).nombre || id)}<button type="button" data-act="sel" data-id="${id}" aria-label="Quitar ${esc((byId(id) || {}).nombre || '')}">×</button></span>`).join('');
    return `<div class="note">Después de la reunión, crea una cuenta para el cliente con los proyectos que vieron. Recibe un link a su propio portal, donde puede revisarlos con calma, compararlos y marcar cuáles le interesan. El cliente no ve stock, comisiones ni datos internos.</div>
<form id="fc" class="panel" style="display:flex;flex-direction:column;gap:14px"><h2 style="font-size:20px">Crear cuenta de cliente</h2>
<div class="grid2"><label class="fld">Nombre del cliente<input name="nombre" required placeholder="Ej.: Fernanda Araya"></label><label class="fld">Correo<input name="correo" type="email" placeholder="cliente@correo.cl"></label>
<label class="fld">WhatsApp del cliente<input name="wsp" type="tel" placeholder="+56 9 1234 5678"></label><label class="fld">Asesor a cargo<input name="asesor" required value="Diego Lastra"></label></div>
<label class="fld">Mensaje de bienvenida<textarea name="msg">Te dejo los proyectos que vimos en la reunión para que los revises con calma. Cualquier duda, escríbeme.</textarea></label>
<div><div class="fld" style="margin-bottom:6px">Proyectos para este cliente</div><div class="row" style="gap:6px">${selChips || '<span class="muted" style="font-size:14px">Aún no hay proyectos elegidos.</span>'}
<select id="addsel" aria-label="Agregar proyecto" style="height:44px;border:1px solid #BEB7A9;border-radius:8px;padding:0 10px;font-size:14px;background:#fff"><option value="">+ Agregar proyecto</option>${pub().filter((p) => !st.sel.includes(p.id)).map((p) => `<option value="${p.id}">${esc(p.nombre)} · UF ${fmt(p.uf)}</option>`).join('')}</select></div></div>
<div class="row"><button type="submit" class="btn pri">Crear cuenta y generar link</button><span class="toast" id="fc-msg" role="status"></span></div></form>
<div class="panel scroll"><h2 style="font-size:20px;margin-bottom:8px">Cuentas creadas</h2>${clientes.length ? `<table><thead><tr><th>Cliente</th><th>Proyectos</th><th>Creada</th><th>Respuestas del cliente</th><th></th></tr></thead><tbody>${clientes.map((c) => {
      const r = LS.get('cc_cli_' + c.id, {}), si = Object.values(r).filter((x) => x.r === 'si').length, du = Object.values(r).filter((x) => x.r === 'du').length, no = Object.values(r).filter((x) => x.r === 'no').length;
      const resp = si + du + no ? `${si ? `<span class="chip">${si} le interesa</span> ` : ''}${du ? `<span class="chip gold">${du} con dudas</span> ` : ''}${no ? `<span class="chip grey">${no} descartado</span>` : ''}` : '<span class="muted" style="font-size:13px">Aún sin respuestas</span>';
      const wa = 'https://wa.me/' + (c.wsp || '').replace(/[^\d]/g, '') + '?text=' + encodeURIComponent('Hola ' + c.nombre.split(' ')[0] + ', te comparto tu portal de Connecta Capital con los proyectos que vimos: ' + linkCliente(c));
      return `<tr><td><strong>${esc(c.nombre)}</strong>${c.demo ? ' <span class="chip warn">Ejemplo</span>' : ''}<div class="muted" style="font-size:13px">${esc(c.correo || '')}</div></td><td>${c.proyectos.map((id) => esc((byId(id) || {}).nombre || 'Eliminado')).join(', ')}</td><td>${esc(c.fecha)}</td><td>${resp}</td>
<td><div class="row" style="gap:6px"><a class="btn sm pri" href="${esc(linkCliente(c))}" target="_blank" rel="noopener">Ver como cliente</a><button type="button" class="btn sm" data-act="copiar" data-id="${c.id}">Copiar link</button><a class="btn sm wa" href="${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="btn sm danger" data-act="borrar-cli" data-id="${c.id}">Eliminar</button></div></td></tr>`; }).join('')}</tbody></table>` : '<div class="empty">Todavía no hay cuentas de clientes.</div>'}</div>
<div class="note warn">Maqueta: el link ya trae la selección del cliente y funciona en cualquier dispositivo, pero las respuestas del cliente solo se ven aquí si usa este mismo navegador. En la versión final el cliente entra con correo y clave, y sus respuestas llegan al CRM.</div>`;
  }

  /* ---------- Diálogos ---------- */
  const dlg = $('#dlg'), din = $('#dlgin');
  const abrir = (h, narrow) => { dlg.className = narrow ? 'narrow' : ''; din.innerHTML = '<button type="button" class="x" data-act="cerrar" aria-label="Cerrar">×</button>' + h; if (!dlg.open) dlg.showModal(); };
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  function ficha(id, k) {
    const p = byId(id), n = (p.fotos || []).length; k = k || 0;
    abrir(`<div class="eyebrow">${esc(p.inmo)} · ${esc(p.comuna)}</div><div class="row between"><h2 style="font-size:30px">${esc(p.nombre)}</h2><div class="uf" style="font-size:28px">Desde UF ${fmt(p.uf)}</div></div>
<div class="media" style="height:340px;border-radius:14px;overflow:hidden">${n ? `<img src="${esc(p.fotos[k])}" alt="${esc(p.nombre)}, foto ${k + 1} de ${n}">` : `<div class="ph">${esc(p.nombre)}</div>`}<span class="tag l">${esc(p.entregaTxt)}</span></div>
${n > 1 ? `<div class="thumbs">${p.fotos.map((f, i) => `<button type="button" aria-pressed="${i === k}" data-act="ficha" data-id="${p.id}" data-k="${i}" aria-label="Ver foto ${i + 1}"><img src="${esc(f)}" alt=""></button>`).join('')}</div>` : ''}
<div class="row" style="gap:6px">${fuenteChip(p)}${p.tipos.map((t) => `<span class="chip grey">${t}</span>`).join('')}${(p.amen || []).map((a) => `<span class="chip">${esc(a)}</span>`).join('')}</div>
<p style="margin:0;font-size:15px;line-height:1.55" class="muted">${esc(p.desc || 'Sin descripción cargada.')}</p>
<div class="int"><div>Stock<strong>${esc(p.stock || '[por cargar]')}</strong></div><div>Bono pie<strong>${esc(p.bono || '[por cargar]')}</strong></div><div>Comisión<strong>${esc(p.comision || '[% por cargar]')}</strong></div></div>
<label class="fld">Guía de venta para el equipo: cómo explicarlo, a quién le sirve y qué objeciones aparecen<textarea id="nota" placeholder="Ej.: ideal para primera inversión; el dividendo se cubre con el arriendo si el pie es de 20%.">${esc(notas[p.id] || '')}</textarea></label>
<div class="row"><button type="button" class="btn pri" data-act="guardar-nota" data-id="${p.id}">Guardar guía</button><button type="button" class="btn" data-act="cotizar" data-id="${p.id}">Cotizar</button><button type="button" class="btn" aria-pressed="${st.sel.includes(p.id)}" data-act="sel" data-id="${p.id}" data-keep="1">${st.sel.includes(p.id) ? 'En selección' : 'Agregar a selección'}</button>
${p.ficha ? `<a class="btn" href="${p.ficha}">Ficha pública y 3D</a>` : ''}${p.link ? `<a class="btn" href="${esc(p.link)}" target="_blank" rel="noopener">Abrir origen</a>` : ''}<span class="toast" id="nota-msg" role="status"></span></div>`);
  }
  function cotizar(id) {
    const p = byId(id);
    abrir(`<div class="eyebrow">Cotización para un lead</div><h2 style="font-size:26px">${esc(p.nombre)}</h2>
<div class="grid2"><label class="fld">Nombre del lead<input id="c-lead" placeholder="Ej.: Fernanda Araya"></label><label class="fld">Precio lista (UF)<input id="c-uf" type="number" value="${p.uf}"></label><label class="fld">Descuento (%)<input id="c-desc" type="number" value="0"></label><label class="fld">Pie (%)<input id="c-pie" type="number" value="20"></label>
<label class="fld">Cuotas de pie<input id="c-cuo" type="number" value="24"></label><label class="fld">Valor UF ($)<input id="c-vuf" type="number" value="40000"></label><label class="fld">Tasa anual (%)<input id="c-tasa" type="number" step="0.1" value="4.5"></label><label class="fld">Plazo (años)<input id="c-plazo" type="number" value="30"></label></div>
<div class="out"><div class="hi">Precio final<strong id="c-fin"></strong></div><div class="hi">Dividendo estimado<strong id="c-div"></strong></div><div>Pie total<strong id="c-pt"></strong></div><div>Cuota de pie mensual<strong id="c-cp"></strong></div></div>
<div class="row"><a id="c-wa" class="btn wa" href="#" target="_blank" rel="noopener">Enviar por WhatsApp</a><button type="button" class="btn" data-act="copiar-cot">Copiar resumen</button><span class="toast" id="c-toast" role="status"></span></div><p class="muted" style="margin:0;font-size:12px">Valores referenciales, sujetos a confirmación de la inmobiliaria y evaluación bancaria.</p>`, true);
    const g = (i) => Number($('#' + i).value) || 0;
    const run = () => { const fin = g('c-uf') * (1 - g('c-desc') / 100), pie = fin * g('c-pie') / 100, cu = Math.max(1, g('c-cuo')), dv = dividendo(fin - pie, g('c-tasa'), g('c-plazo'), g('c-vuf'));
      $('#c-fin').textContent = 'UF ' + fmt(fin); $('#c-div').textContent = '$' + fmt(dv); $('#c-pt').textContent = 'UF ' + fmt(pie) + ' · $' + fmt(pie * g('c-vuf')); $('#c-cp').textContent = '$' + fmt(pie * g('c-vuf') / cu) + ' × ' + cu;
      const lead = $('#c-lead').value.trim();
      st.cot = 'Hola' + (lead ? ' ' + lead.split(' ')[0] : '') + ', te envío la cotización de ' + p.nombre + ':\n• Precio: UF ' + fmt(fin) + (g('c-desc') ? ' (incluye ' + g('c-desc') + '% de descuento)' : '') + '\n• Pie ' + g('c-pie') + '%: UF ' + fmt(pie) + ' en ' + cu + ' cuotas de $' + fmt(pie * g('c-vuf') / cu) + '\n• Dividendo estimado: $' + fmt(dv) + ' a ' + g('c-plazo') + ' años\nValores referenciales, sujetos a confirmación. — Connecta Capital';
      $('#c-wa').href = 'https://wa.me/?text=' + encodeURIComponent(st.cot); };
    $$('input', din).forEach((i) => i.addEventListener('input', run)); run();
  }
  function comparar() {
    const ps = st.sel.map(byId).filter(Boolean), fila = (l, f) => `<tr><th>${l}</th>${ps.map((p) => `<td>${f(p)}</td>`).join('')}</tr>`;
    abrir(`<div class="eyebrow">Comparador interno</div><h2 style="font-size:26px">Selección lado a lado</h2><div class="scroll"><table><tbody>${fila('Proyecto', (p) => `<strong>${esc(p.nombre)}</strong>`)}${fila('Desde', (p) => `<span class="uf" style="font-size:17px">UF ${fmt(p.uf)}</span>`)}${fila('Inmobiliaria', (p) => esc(p.inmo))}${fila('Comuna', (p) => esc(p.comuna))}${fila('Tipologías', (p) => esc(p.tipos.join(' · ')))}${fila('Entrega', (p) => esc(p.entregaTxt))}${fila('Stock', (p) => esc(p.stock || '—'))}${fila('Bono pie', (p) => esc(p.bono || '—'))}${fila('Comisión', (p) => esc(p.comision || '—'))}${fila('Fuente', fuenteChip)}</tbody></table></div>`);
  }
  const copiar = (txt, el) => (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { el.textContent = 'Copiado.'; }, () => { el.textContent = 'No se pudo copiar aquí.'; });

  /* ---------- Eventos ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, id = b.dataset.id;
    if (a === 'ir') { st.tab = b.dataset.tab; history.replaceState(null, '', st.tab === 'proyectos' ? location.pathname : '#' + st.tab); render(); }
    else if (a === 'foto') { const n = byId(id).fotos.length; st.gi[id] = ((st.gi[id] || 0) + Number(b.dataset.d) + n) % n; render(); }
    else if (a === 'sel') { st.sel = st.sel.includes(id) ? st.sel.filter((x) => x !== id) : st.sel.concat([id]); save(); render(); if (b.dataset.keep) ficha(id); }
    else if (a === 'vaciar') { st.sel = []; save(); render(); }
    else if (a === 'vista') { st.vista = b.dataset.v; render(); }
    else if (a === 'limpiar') { Object.assign(st, { q: '', comuna: 'Todas', inmo: 'Todas', tipo: 'Todas', entrega: 'Todas', fuente: 'Todas', ufMax: 0, orden: 'reciente' }); render(); }
    else if (a === 'ficha') ficha(id, Number(b.dataset.k) || 0);
    else if (a === 'cotizar') cotizar(id);
    else if (a === 'comparar') comparar();
    else if (a === 'cerrar') dlg.close();
    else if (a === 'guardar-nota') { const v = $('#nota').value.trim(); if (v) notas[id] = v; else delete notas[id]; save(); render(); $('#nota-msg').textContent = 'Guía guardada.'; }
    else if (a === 'copiar-cot') copiar(st.cot, $('#c-toast'));
    else if (a === 'metodo') { st.metodo = b.dataset.m; st.borr = null; st.edit = null; render(); }
    else if (a === 'usar-link') { const v = $('#in-link').value.trim(); if (!/^https?:\/\//.test(v)) { $('#in-link').focus(); return; } st.borr = { link: v, fuente: st.metodo === 'drive' ? 'Google Drive' : /capitalizarme/i.test(v) ? 'Capitalizarme' : 'Otro portal' }; render(); $('#fp').scrollIntoView({ behavior: 'smooth' }); }
    else if (a === 'guardar-pend') guardarProyecto('Pendiente');
    else if (a === 'cancelar-carga') { st.borr = null; st.edit = null; render(); }
    else if (a === 'publicar') { byId(id).estado = 'Publicado'; save(); render(); }
    else if (a === 'editar') { const p = byId(id); st.edit = id; st.borr = Object.assign({}, p, { entregaSel: p.entrega === 'Inmediata' ? 'Inmediata' : p.entrega }); render(); $('#fp').scrollIntoView({ behavior: 'smooth' }); }
    else if (a === 'eliminar') { custom = custom.filter((p) => p.id !== id); st.sel = st.sel.filter((x) => x !== id); save(); render(); }
    else if (a === 'crear-desde-sel') { st.tab = 'clientes'; history.replaceState(null, '', '#clientes'); render(); window.scrollTo({ top: 0 }); $('#fc [name=nombre]').focus(); }
    else if (a === 'copiar') { const c = clientes.find((x) => x.id === id); copiar(linkCliente(c), $('#fc-msg')); }
    else if (a === 'borrar-cli') { clientes = clientes.filter((x) => x.id !== id); save(); render(); }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'q') { st.q = t.value; const pos = t.selectionStart; render(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); }
    else if (t.id === 'ufmax') { st.ufMax = Number(t.value); render(); $('#ufmax').focus(); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.f) { st[t.dataset.f] = t.value; render(); }
    else if (t.id === 'in-pdf' && t.files[0]) leerPdf(t.files[0]);
    else if (t.id === 'in-csv' && t.files[0]) leerCsv(t.files[0]);
    else if (t.id === 'addsel' && t.value) { st.sel.push(t.value); save(); const keep = new FormData($('#fc')); render(); ['nombre', 'correo', 'wsp', 'asesor', 'msg'].forEach((k) => { $('#fc [name=' + k + ']').value = keep.get(k); }); }
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'fp') guardarProyecto(st.edit ? null : 'Publicado');
    else if (e.target.id === 'fc') { const d = new FormData(e.target);
      if (!st.sel.length) { $('#fc-msg').textContent = 'Agrega al menos un proyecto.'; return; }
      clientes.unshift({ id: 'k' + Date.now(), nombre: d.get('nombre').trim(), correo: d.get('correo').trim(), wsp: d.get('wsp').trim(), asesor: d.get('asesor').trim(), msg: d.get('msg').trim(), proyectos: st.sel.slice(), fecha: hoy() });
      st.sel = []; save(); render(); $('#fc-msg').textContent = 'Cuenta creada. El link está en la lista de abajo.'; }
  });
  const ruta = () => { const h = location.hash.slice(1); st.tab = ['cargas', 'clientes'].includes(h) ? h : 'proyectos'; render(); };
  window.addEventListener('hashchange', ruta); ruta();
})();
