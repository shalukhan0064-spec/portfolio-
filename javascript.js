// ---------- Certificate / Offer Letter lightbox ----------
function openCert(src, title, issuer){
  document.getElementById('lightboxImg').src = src;
  document.getElementById('lightboxTitle').innerHTML = title;
  document.getElementById('lightboxIssuer').innerHTML = issuer;
  document.getElementById('certLightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCert(){
  document.getElementById('certLightbox').classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', function(e){
  if (e.key === 'Escape') closeCert();
});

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
