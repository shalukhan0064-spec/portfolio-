// ---------- Full-screen viewer (certificates, offer letter, project photos) ----------
var viewerItems = [];
var viewerIndex = 0;
var lightbox = document.getElementById('certLightbox');

function getDocItems(){
  var items = [];
  document.querySelectorAll('.cert-card, .offer-doc').forEach(function(node){
    var m = (node.getAttribute('onclick') || '').match(/,\s*'([^']*)'\s*,\s*'([^']*)'\s*\)\s*$/);
    var img = node.querySelector('img');
    if (m && img) items.push({ src: img.src, title: m[1], issuer: m[2] });
  });
  return items;
}

function showViewerItem(i){
  if (!viewerItems.length) return;
  viewerIndex = (i + viewerItems.length) % viewerItems.length;
  var it = viewerItems[viewerIndex];
  document.getElementById('lightboxImg').src = it.src;
  document.getElementById('lightboxTitle').textContent = it.title;
  document.getElementById('lightboxIssuer').textContent = it.issuer;
  document.getElementById('lbCount').textContent = (viewerIndex + 1) + ' / ' + viewerItems.length;
  document.getElementById('lbDownload').href = it.src;
  document.getElementById('lbDownload').download = it.title.replace(/[^a-z0-9]+/gi, '_') + '.jpg';
  setZoom(false);
  document.getElementById('lbImgWrap').scrollTop = 0;
}

function setZoom(on){
  document.getElementById('lbImgWrap').classList.toggle('zoomed', on);
  document.getElementById('lbZoom').textContent = on ? 'Zoom −' : 'Zoom +';
}

function openViewer(items, index){
  viewerItems = items;
  showViewerItem(index);
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
  // go full screen straight away (must happen inside the click handler)
  if (lightbox.requestFullscreen && !document.fullscreenElement){
    lightbox.requestFullscreen().catch(function(){});
  }
}

// View Certificate / View Offer Letter
function openCert(src, title, issuer){
  var items = getDocItems();
  var idx = items.findIndex(function(it){ return it.src === src; });
  if (idx < 0){
    items.push({ src: src, title: title, issuer: issuer });
    idx = items.length - 1;
  }
  openViewer(items, idx);
}

function closeCert(){
  if (document.fullscreenElement) document.exitFullscreen();
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('lbPrev').addEventListener('click', function(){ showViewerItem(viewerIndex - 1); });
document.getElementById('lbNext').addEventListener('click', function(){ showViewerItem(viewerIndex + 1); });
document.getElementById('lightboxImg').addEventListener('click', function(){
  setZoom(!document.getElementById('lbImgWrap').classList.contains('zoomed'));
});
document.getElementById('lbZoom').addEventListener('click', function(){
  setZoom(!document.getElementById('lbImgWrap').classList.contains('zoomed'));
});
document.getElementById('lbOpen').addEventListener('click', function(){
  // data: URLs can't be opened directly in a new tab, so convert to a blob first
  fetch(viewerItems[viewerIndex].src).then(function(r){ return r.blob(); }).then(function(b){
    window.open(URL.createObjectURL(b), '_blank');
  });
});

// Pressing Esc in full screen exits full screen – close the viewer too
document.addEventListener('fullscreenchange', function(){
  if (!document.fullscreenElement && lightbox.classList.contains('open')) closeCert();
});

document.addEventListener('keydown', function(e){
  var open = lightbox.classList.contains('open');
  if (e.key === 'Escape') closeCert();
  if (open && e.key === 'ArrowLeft') showViewerItem(viewerIndex - 1);
  if (open && e.key === 'ArrowRight') showViewerItem(viewerIndex + 1);
});

// ---------- Project photo galleries ----------
// Click a small photo -> it becomes the big photo.
// Click the big photo -> it opens full screen (use arrows to browse the rest).
function setupGallery(thumbSelector, mainId, projectName){
  var main = document.getElementById(mainId);
  var thumbs = Array.prototype.slice.call(document.querySelectorAll(thumbSelector));
  if (!main || !thumbs.length) return;

  var items = thumbs.map(function(t, i){
    return {
      src: t.src,
      title: projectName + ' — ' + (t.title || 'Photo ' + (i + 1)),
      issuer: 'Project photo ' + (i + 1) + ' of ' + thumbs.length
    };
  });

  function select(i){
    main.src = thumbs[i].src;
    thumbs.forEach(function(t){ t.classList.remove('active'); });
    thumbs[i].classList.add('active');
  }

  thumbs.forEach(function(t, i){
    t.addEventListener('click', function(){ select(i); });
  });

  main.style.cursor = 'zoom-in';
  main.setAttribute('title', 'Click to view full screen');
  main.addEventListener('click', function(){
    var idx = thumbs.findIndex(function(t){ return t.src === main.src; });
    openViewer(items, idx < 0 ? 0 : idx);
  });
}

setupGallery('.gallery-thumbs img', 'galleryMain', 'Bluetooth Controlled Car');
setupGallery('.tf-thumbs img', 'tfMain', 'TaskFlow');

// ---------- Typing animation for the hero name ----------
(function(){
  var h1 = document.querySelector('.hero h1');
  if (!h1) return;
  var text = h1.textContent.trim();
  h1.style.minHeight = h1.offsetHeight + 'px';   // keep layout from jumping
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var typed = document.createElement('span');
  var cursor = document.createElement('span');
  cursor.className = 'typing-cursor';
  h1.setAttribute('aria-label', text);
  h1.textContent = '';
  h1.appendChild(typed);
  h1.appendChild(cursor);

  var i = 0;
  setTimeout(function tick(){
    typed.textContent = text.slice(0, ++i);
    if (i < text.length){
      setTimeout(tick, 110);
    } else {
      cursor.classList.add('done');
    }
  }, 500);
})();

// ---------- Highlight the current section in the navbar ----------
(function(){
  var links = document.querySelectorAll('.nav-links a');
  var targets = [];
  links.forEach(function(a){
    var el = document.querySelector(a.getAttribute('href'));
    if (el) targets.push({ link: a, el: el });
  });

  function setActive(){
    var y = window.scrollY + 140;
    var current = targets[0];
    targets.forEach(function(t){
      if (t.el.getBoundingClientRect().top + window.scrollY <= y) current = t;
    });
    links.forEach(function(a){ a.classList.remove('active'); });
    if (current) current.link.classList.add('active');
  }

  window.addEventListener('scroll', setActive, { passive: true });
  setActive();
})();
