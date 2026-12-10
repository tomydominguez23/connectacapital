/* Catálogo base de proyectos (origen: connectacapital.cl y sitios de las inmobiliarias). */
const fotos = (base, n, extra) => (extra || [base + '.jpg']).concat(Array.from({ length: n }, (_, i) => base + '-' + (i + 2) + '.jpg')).map((f) => 'assets/' + f);
window.PROYECTOS = [
  { id: 'casa-bustamante', nombre: 'Casa Bustamante', inmo: 'Exxacon', comuna: 'Ñuñoa', zona: 'RM', uf: 3956, tipos: ['Estudio', '1D', '2D'], entrega: 'Inmediata', entregaTxt: 'Entrega inmediata',
    desc: 'Frente al Parque Bustamante, a pasos de Barrio Italia y Metro Irarrázaval. Estudio desde 20 m², 1D desde 30 m² y 2D desde 45 m².', amen: ['Lobby y conserjería', 'Co-work', 'Gimnasio', 'Quinchos panorámicos', 'Lavandería', 'Bicicleteros'],
    fotos: ['casa-bustamante.jpg', 'casa-patio.jpg', 'casa-lobby.jpg', 'casa-bustamante-4.jpg', 'casa-bustamante-5.jpg', 'casa-bustamante-6.jpg', 'casa-bustamante-7.jpg'].map((f) => 'assets/' + f), ficha: 'proyecto.html' },
  { id: 'eco-egana', nombre: 'Eco Egaña', inmo: 'Fundamenta', comuna: 'Ñuñoa', zona: 'RM', uf: 3868, tipos: ['Estudio', '1D', '2D'], entrega: '2027', entregaTxt: '2° sem. 2027',
    desc: 'A pasos de Plaza Egaña, con excelente conectividad y entorno residencial.', amen: [], fotos: fotos('eco-egana', 1) },
  { id: 'los-barbechos', nombre: 'Los Barbechos', inmo: 'Por confirmar', comuna: 'Las Condes', zona: 'RM', uf: 4945, tipos: ['1D', '2D'], entrega: '2027', entregaTxt: 'Entrega futura',
    desc: 'Av. Las Condes 7350, esquina Los Barbechos. Piscina panorámica.', amen: ['Piscina panorámica'], fotos: fotos('los-barbechos', 0) },
  { id: 'vima', nombre: 'ViMA', inmo: 'Ingevec', comuna: 'La Florida', zona: 'RM', uf: 2590, tipos: ['1D', '2D', '3D'], entrega: '2026', entregaTxt: '2° sem. 2026',
    desc: 'Sector residencial consolidado, con gran conectividad y vida de barrio.', amen: ['Lobby', 'Sala común', 'Gimnasio'], fotos: fotos('vima', 3) },
  { id: 'eco-quilin', nombre: 'Eco Quilín', inmo: 'Fundamenta', comuna: 'Macul', zona: 'RM', uf: 2402, tipos: ['Estudio', '1D', '2D'], entrega: '2026', entregaTxt: '2° sem. 2026',
    desc: 'A pasos de Metro Quilín y de la futura Línea 8, en un sector en pleno desarrollo.', amen: [], fotos: fotos('eco-quilin', 2) },
  { id: 'carmen-marin', nombre: 'Carmen Marín', inmo: 'Norte Verde', comuna: 'Santiago Centro', zona: 'RM', uf: 2490, tipos: ['Estudio', '1D', '2D'], entrega: '2026', entregaTxt: '2° sem. 2026',
    desc: 'Cercanía al Metro, servicios y alta demanda de arriendo.', amen: ['Plaza elevada'], fotos: fotos('carmen-marin', 4) },
  { id: 'tempus', nombre: 'Tempus', inmo: 'Procasa', comuna: 'Ciudad Empresarial', zona: 'RM', uf: 3587, tipos: ['Estudio', '1D', '2D'], entrega: '2026', entregaTxt: '2° sem. 2026',
    desc: 'Nuevo polo de oficinas y servicios, conectado al futuro teleférico.', amen: [], fotos: fotos('tempus', 0) },
  { id: 'parque-maranon', nombre: 'Parque Marañón', inmo: 'RVC', comuna: 'Viña del Mar', zona: 'Costa', uf: 2620, tipos: ['2D', '3D'], entrega: '2026', entregaTxt: '2° sem. 2026',
    desc: 'Altos de Viña, entorno residencial tranquilo y conexión rápida con la Ruta 68.', amen: ['Gimnasio', 'Quinchos con vista'], fotos: fotos('parque-maranon', 4) },
  { id: 'playa-penuelas', nombre: 'Playa Peñuelas', inmo: 'Norte Verde', comuna: 'Coquimbo', zona: 'Costa', uf: 3190, tipos: ['1D', '2D'], entrega: '2027', entregaTxt: '2° sem. 2028',
    desc: 'Av. Peñuelas 118, a un minuto caminando de la playa.', amen: ['Piscina panorámica', 'Quinchos', 'Hall de acceso'], fotos: fotos('playa-penuelas', 5) }
].map((p) => Object.assign({ fuente: 'Web Connecta', estado: 'Publicado', fecha: '2026-11-27' }, p));

/* Utilidades compartidas entre el marketplace y el portal del cliente */
window.CC = {
  LS: { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } },
  esc: (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  fmt: (x) => Math.round(Number(x) || 0).toLocaleString('es-CL'),
  enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec(s) { try { return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return null; } },
  dividendo(credUf, tasa, plazo, uf) { const r = tasa / 100 / 12, n = plazo * 12; return n > 0 ? (r > 0 ? credUf * uf * r / (1 - Math.pow(1 + r, -n)) : credUf * uf / n) : 0; },
  todos() { return window.PROYECTOS.concat(this.LS.get('cc_proyectos', [])); },
  foto(p, i) { const f = (p.fotos || [])[i || 0]; return f ? '<img src="' + this.esc(f) + '" alt="' + this.esc(p.nombre) + '">' : '<div class="ph">' + this.esc(p.nombre) + '</div>'; }
};
