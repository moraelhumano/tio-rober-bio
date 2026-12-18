// Edita las propiedades video e imagen de cada sección.
// Si video está vacío, aparece la imagen. También sirve de respaldo para videos locales que fallan.
// Formatos: Instagram Reels, YouTube, Vimeo, MP4, WebM y Ogg.
const contenidos = [
  {id:'episodio',tipo:'NUNCA ANTES VISTO',titulo:'Episodio 15',texto:'El capítulo que no llegó a YouTube y nadie sabe hasta ahora el por quê. Por fin podrás ver el episodio 15 sin censura.',video:'',imagen:'assets/cap-15.png'},
  {id:'mamas',tipo:'VERÂS COMO FUE EL SHOW EN VIVO',titulo:'Chistes de mamá',texto:'Los Balagardos se enfrentan en una guerra de chistes de mamá desde la CDMX. Se hicieron apuestas y ahora tambiên toca pagarlas.',video:'assets/chistes-mamas.mp4',imagen:'assets/mama-logo.png'},
  {id:'box',tipo:'PELEA DE BOX',titulo:'Ilich vs Kibah',texto:'Un combate de pesos pesados. Dos Balagardos, un ring y una rivalidad que se resuelve a golpes.',video:'assets/ilich-vs-kibah.mp4',imagen:'assets/pelea-logo.png'},
  {id:'gigante',tipo:'DOCUMENTAL',titulo:'La caída de un gigante',texto:'La historia detrás de la legendaria caída de Kibah y la silla que no resistió. Un momento que merece su propio documental.',video:'',imagen:'assets/caida-kibha.png'},
  {id:'vaca',tipo:'ESPECIAL DE STAND UP',titulo:'Desde el cul* de una vaca',texto:'Un especial de comedia de Los Balagardos desde un lugar que no te esperabas. Y más sorpresas durante el live.',video:'assets/culo.mp4',imagen:'assets/culo-logo.png'}
];

function mostrarImagen(frame, item) {
  frame.replaceChildren();
  frame.classList.remove('instagram-frame');
  frame.classList.add('image-frame');

  const poster = document.createElement('img');
  poster.src = item.imagen || 'assets/' + item.id + '.webp';
  poster.alt = item.titulo;
  poster.loading = 'lazy';
  poster.className = 'media-image';
  frame.append(poster);
  return frame;
}

function renderMedia(item) {
  const frame = document.createElement('div');
  frame.className = 'video-frame';

  if (!item.video || !item.video.trim()) {
    return mostrarImagen(frame, item);
  }

  let url;
  try {
    url = new URL(item.video.trim(), location.href);
  } catch {
    return mostrarImagen(frame, item);
  }

  // Permite video local cuando se abre index.html desde el disco.
  const local = location.protocol === 'file:' && url.protocol === 'file:';
  if (!local && !['http:', 'https:'].includes(url.protocol)) {
    return mostrarImagen(frame, item);
  }

  const host = url.hostname.replace(/^www\./, '');
  const parts = url.pathname.split('/').filter(Boolean);
  let embed = '';

  // INSTAGRAM: enlaces con o sin nombre de usuario.
  if (host === 'instagram.com') {
    const index = parts.findIndex(part => ['reel', 'reels', 'p', 'tv'].includes(part));
    if (index !== -1 && parts[index + 1]) {
      const tipo = parts[index] === 'reels' ? 'reel' : parts[index];
      embed = 'https://www.instagram.com/' + tipo + '/' +
              encodeURIComponent(parts[index + 1]) + '/embed/';
      frame.classList.add('instagram-frame');
    }
  }

  // YOUTUBE Y SHORTS
  if (host === 'youtu.be' && parts[0]) {
    embed = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(parts[0]);
  }
  if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
    const id = url.searchParams.get('v') ||
               (['shorts', 'embed', 'live'].includes(parts[0]) ? parts[1] : '');
    if (id) embed = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id);
  }

  // VIMEO
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = parts.find(part => /^\d+$/.test(part));
    if (id) {
      embed = 'https://player.vimeo.com/video/' + id;
      const hash = url.searchParams.get('h') ||
        (parts[0] === id ? parts[1] : '');
      if (hash) embed += '?h=' + encodeURIComponent(hash);
    }
  }

  // Contenido incrustado de plataformas externas.
  if (embed) {
    const iframe = document.createElement('iframe');
    iframe.src = embed;
    iframe.title = 'Video: ' + item.titulo;
    iframe.loading = 'lazy';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    iframe.allowFullscreen = true;
    frame.append(iframe);
    return frame;
  }

  // Archivos de video directos.
  if (/\.(mp4|webm|ogg|ogv)$/i.test(url.pathname)) {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.poster = item.imagen || 'assets/' + item.id + '.webp';
    video.src = url.href;
    video.setAttribute('aria-label', 'Video: ' + item.titulo);
    video.addEventListener('error', () => mostrarImagen(frame, item), {once: true});
    const playButton = document.createElement('button');

playButton.className = 'play-button';
playButton.textContent = '▶ DAR PLAY';

playButton.addEventListener('click', () => {
  video.play().catch(console.error);
});

video.addEventListener('play', () => {
  playButton.hidden = true;
});

video.addEventListener('pause', () => {
  playButton.hidden = false;
});

frame.append(video, playButton);

return frame;
  }

  return mostrarImagen(frame, item);
}

// GENERAR LAS CINCO SECCIONES
const list=document.getElementById('bouts');
contenidos.forEach((item,index)=>{
  const row=document.createElement('article'); row.className='bout'+(index%2?' reverse':''); row.id=item.id;
  const media=renderMedia(item);
  const copy=document.createElement('div'); copy.className='bout-copy';
  const type=document.createElement('p'); type.className='type'; type.textContent=item.tipo;
  const title=document.createElement('h3'); title.textContent=item.titulo;
  const desc=document.createElement('p'); desc.className='desc'; desc.textContent=item.texto;
  copy.append(type,title,desc); row.append(media,copy); list.append(row);
});
