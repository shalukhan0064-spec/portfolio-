// ---------- Certificate / Offer Letter viewer ----------
var viewerItems = [];
var viewerIndex = 0;

function buildViewerItems(){
  viewerItems = [];
  document.querySelectorAll('.cert-card, .offer-doc').forEach(function(node){
    var m = (node.getAttribute('onclick') || '').match(/,\s*'([^']*)'\s*,\s*'([^']*)'\s*\)\s*$/);
    var img = node.querySelector('img');
    if (m && img) viewerItems.push({ src: img.src, title: m[1], issuer: m[2] });
  });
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

function openCert(src, title, issuer){
  if (!viewerItems.length) buildViewerItems();
  var idx = viewerItems.findIndex(function(it){ return it.src === src; });
  if (idx < 0){
    viewerItems.push({ src: src, title: title, issuer: issuer });
    idx = viewerItems.length - 1;
  }
  showViewerItem(idx);
  document.getElementById('certLightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCert(){
  if (document.fullscreenElement) document.exitFullscreen();
  document.getElementById('certLightbox').classList.remove('open');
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

var lbFull = document.getElementById('lbFull');
if (!document.documentElement.requestFullscreen){
  lbFull.style.display = 'none';          // e.g. iPhone Safari – popup is already full screen
} else {
  lbFull.addEventListener('click', function(){
    if (document.fullscreenElement) document.exitFullscreen();
    else document.getElementById('certLightbox').requestFullscreen();
  });
}

document.addEventListener('keydown', function(e){
  var open = document.getElementById('certLightbox').classList.contains('open');
  if (e.key === 'Escape') closeCert();
  if (open && e.key === 'ArrowLeft') showViewerItem(viewerIndex - 1);
  if (open && e.key === 'ArrowRight') showViewerItem(viewerIndex + 1);
});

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

// ---------- TaskFlow screenshot thumbnails ----------
document.querySelectorAll('.tf-thumbs img').forEach(function(thumb){
  thumb.addEventListener('click', function(){
    document.getElementById('tfMain').src = thumb.src;
    document.querySelectorAll('.tf-thumbs img').forEach(function(i){ i.classList.remove('active'); });
    thumb.classList.add('active');
  });
});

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
