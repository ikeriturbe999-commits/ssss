(function () {
  var C = window.CONFIG || {};
  var WA = String(C.whatsapp || "").replace(/\D/g, "");

  var CATS = [
    { slug: "productos", nombre: "Productos", nav: "Productos", desc: "Fotos de tus productos para vender más, listas para tu tienda o redes." },
    { slug: "retratos", nombre: "Retratos", nav: "Retratos", desc: "Retratos naturales para tu perfil, tu marca personal o un recuerdo." },
    { slug: "redes", nombre: "Redes sociales", nav: "Redes sociales", desc: "Contenido para tus redes: fotos que llaman la atención y te hacen crecer." },
    { slug: "eventos", nombre: "Eventos", nav: "Eventos", desc: "Eventos y celebraciones: bodas, fiestas y momentos especiales." },
    { slug: "moda", nombre: "Moda y marcas", nav: "Moda y marcas", desc: "Fotos de moda y campañas para marcas, hechas por mí de principio a fin." },
    { slug: "espacios", nombre: "Espacios", nav: "Espacios", desc: "Fotos de interiores, locales y lugares que quieren verse mejor." },
    { slug: "stock", nombre: "Fotos de stock", nav: "Fotos de stock", desc: "Fotos listas para vender en bancos de imágenes, tomadas con calma y detalle." }
  ];

  var app = document.getElementById("app");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function waLink(msg) {
    if (!WA) return "#/contacto";
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
  }

  function catBySlug(slug) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].slug === slug) return CATS[i];
    return null;
  }

  function getEventos() {
    if (window.PHOTO_EVENTOS && window.PHOTO_EVENTOS.length) return window.PHOTO_EVENTOS;
    if (window.PHOTO_EV && window.PHOTO_EV.length) {
      return [{ id: "posada-lagunillas", nombre: "Posada Lagunillas", lugar: "Lagunillas, Michoacán", fotos: window.PHOTO_EV }];
    }
    return [];
  }
  function eventoById(id) {
    var list = getEventos();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* ---------- image loading ---------- */
  var imgCache = {};
  function probe(src) {
    return new Promise(function (resolve) {
      var im = new Image();
      im.onload = function () { resolve(src); };
      im.onerror = function () { resolve(null); };
      im.src = src;
    });
  }
  function loadFolder(folder, max) {
    var key = folder;
    if (imgCache[key]) return imgCache[key];
    imgCache[key] = (async function () {
      var out = [];
      for (var i = 1; i <= max; i++) {
        var src = "images/" + folder + "/" + i + ".jpg";
        var ok = await probe(src);
        if (!ok) break;
        out.push(src);
      }
      return out;
    })();
    return imgCache[key];
  }

  function placeholder(title, hint) {
    return '<div class="ph"><b>' + esc(title) + '</b><span>' + esc(hint) + '</span><small>Agrega tus fotos</small></div>';
  }

  /* ---------- header & footer ---------- */
  function buildChrome(route) {
    var brand = document.querySelector(".brand");
    if (brand) brand.innerHTML = esc(C.nombre || "Tu Nombre").replace(/\s+(\S+)$/, ' <span>$1</span>');
    var nav = document.querySelector(".header-nav");
    if (nav) {
      nav.innerHTML =
        '<a href="#/inicio" class="' + (route === "inicio" ? "active" : "") + '">Inicio</a>' +
        '<a href="#/sobre-mi" class="' + (route === "sobre-mi" ? "active" : "") + '">Quién soy</a>' +
        '<a href="#/contacto" class="' + (route === "contacto" ? "active" : "") + '">Escríbeme</a>';
    }
    var cats = document.querySelector(".header-cats");
    if (cats) {
      cats.innerHTML = CATS.map(function (c) {
        return '<a href="#/' + c.slug + '" class="' + (route === c.slug ? "active" : "") + '">' + esc(c.nav) + "</a>";
      }).join("");
    }
    var fn = document.querySelector(".footer-name");
    if (fn) fn.textContent = C.nombre || "";
    var fd = document.querySelector(".footer-desc");
    if (fd) fd.textContent = C.descripcion || "";
    var fnav = document.querySelector(".footer-nav");
    if (fnav) {
      fnav.innerHTML =
        '<a href="#/inicio">Inicio</a><a href="#/sobre-mi">Quién soy</a><a href="#/contacto">Escríbeme</a>' +
        CATS.map(function (c) { return '<a href="#/' + c.slug + '">' + esc(c.nav) + "</a>"; }).join("");
    }
    var fc = document.querySelector(".footer-copy");
    if (fc) fc.textContent = "© " + new Date().getFullYear() + " " + (C.nombre || "") + ". Todos los derechos reservados.";
    var wf = document.getElementById("waFloat");
    if (wf) {
      wf.href = waLink("Hola " + (C.nombre || "").split(" ")[0] + ", vi tu sitio y me gustaría información sobre una sesión de fotos.");
      wf.style.display = WA ? "flex" : "none";
    }
  }

  /* ---------- pages ---------- */
  function pageHome() {
    var city = C.ciudad ? " · " + esc(C.ciudad) : "";
    var firstCat = CATS[0].slug;
    return '<div class="page">' +
      '<section class="hero">' +
        '<div class="hero-inner">' +
          '<div class="hero-copy">' +
            '<span class="eyebrow">Fotógrafo profesional' + city + '</span>' +
            '<h1>' + esc(C.nombre || "") + '</h1>' +
            '<p class="hero-desc">' + esc(C.descripcion || "") + '</p>' +
            '<div class="hero-actions">' +
              '<a class="btn btn-primary" href="#/' + firstCat + '">Ver mis trabajos</a>' +
              '<a class="btn btn-ghost" href="#/contacto">Escríbeme</a>' +
            '</div>' +
          '</div>' +
          '<div class="hero-media">' +
            '<div class="hero-photo" id="heroPhoto">' + placeholder("Portada", "images/portada.jpg") + '</div>' +
            '<div class="hero-badge"><strong>Fotografía profesional</strong>Hecho con calma y detalle</div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="strip-outer"><section class="strip">' +
        '<div><h2>¿Listo para tus fotos?</h2><p>Escríbeme hoy y platicamos de tu idea.</p></div>' +
        '<a class="btn btn-dark" href="#/contacto">Escríbeme</a>' +
      '</section></div>' +
    '</div>';
  }

  function pageEventos(cat, gray) {
    var waMsg = "Hola " + (C.nombre || "").split(" ")[0] + ", vi tu sitio y me interesa una sesión de fotos (Eventos). ¿Me das más información?";
    return '<div class="page session ' + (gray ? "theme-gray" : "theme-dark") + '">' +
      '<div class="wrap">' +
        '<a class="back-home" href="#/inicio">← Volver al inicio</a>' +
        '<div class="session-head">' +
          '<div>' +
            '<span class="eyebrow">Tipo de sesión</span>' +
            '<h2>' + esc(cat.nombre) + '</h2>' +
            '<p class="session-desc">' + esc(cat.desc) + '</p>' +
          '</div>' +
          '<span class="session-count" id="count-eventos"></span>' +
        '</div>' +
        '<div class="session-actions">' +
          '<a class="btn ' + (gray ? "btn-dark" : "btn-primary") + '" target="_blank" rel="noopener" href="' + waLink(waMsg) + '">Pedir precio por WhatsApp</a>' +
        '</div>' +
        '<div class="albums" id="albums" style="margin-top:30px"></div>' +
      '</div>' +
    '</div>';
  }

  function pageEvento(ev) {
    var waMsg = "Hola " + (C.nombre || "").split(" ")[0] + ", vi tu sitio y me interesa una sesión de fotos (Eventos: " + ev.nombre + (ev.lugar ? ", " + ev.lugar : "") + "). ¿Me das más información?";
    return '<div class="page session theme-dark">' +
      '<div class="wrap">' +
        '<a class="back-home" href="#/eventos">← Volver a Eventos</a>' +
        '<div class="session-head">' +
          '<div>' +
            '<span class="eyebrow">Evento' + (ev.lugar ? ' · ' + esc(ev.lugar) : '') + '</span>' +
            '<h2>' + esc(ev.nombre) + '</h2>' +
            (ev.desc ? '<p class="session-desc">' + esc(ev.desc) + '</p>' : '') +
          '</div>' +
          '<span class="session-count">' + ev.fotos.length + (ev.fotos.length === 1 ? " foto" : " fotos") + '</span>' +
        '</div>' +
        '<div class="session-actions">' +
          '<a class="btn btn-primary" target="_blank" rel="noopener" href="' + waLink(waMsg) + '">Pedir precio por WhatsApp</a>' +
        '</div>' +
        '<div class="gallery" id="eventoGallery" data-evento="' + esc(ev.id) + '" style="margin-top:30px"></div>' +
        '<div class="session-nav">' +
          '<a href="#/eventos">← Todos los eventos</a>' +
          '<a href="#/contacto">Escríbeme →</a>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function pageSession(cat) {
    if (cat.slug === "eventos") return pageEventos(cat, CATS.indexOf(cat) % 2 === 1);
    var idx = CATS.indexOf(cat);
    var prev = CATS[(idx - 1 + CATS.length) % CATS.length];
    var next = CATS[(idx + 1) % CATS.length];
    var gray = idx % 2 === 1;
    var waMsg = "Hola " + (C.nombre || "").split(" ")[0] + ", vi tu sitio y me interesa una sesión de fotos (" + cat.nombre + "). ¿Me das más información?";
    return '<div class="page session ' + (gray ? "theme-gray" : "theme-dark") + '">' +
      '<div class="wrap">' +
        '<a class="back-home" href="#/inicio">← Volver al inicio</a>' +
        '<div class="session-head">' +
          '<div>' +
            '<span class="eyebrow">Tipo de sesión</span>' +
            '<h2>' + esc(cat.nombre) + '</h2>' +
            '<p class="session-desc">' + esc(cat.desc) + '</p>' +
          '</div>' +
          '<span class="session-count" id="count-' + cat.slug + '"></span>' +
        '</div>' +
        '<div class="session-actions">' +
          '<a class="btn ' + (gray ? "btn-dark" : "btn-primary") + '" target="_blank" rel="noopener" href="' + waLink(waMsg) + '">Pedir precio por WhatsApp</a>' +
        '</div>' +
        '<div class="gallery" id="gallery-' + cat.slug + '" data-slug="' + cat.slug + '" style="margin-top:30px">' +
          placeholder(cat.nombre, "images/" + cat.slug + "/") +
        '</div>' +
        '<div class="session-nav">' +
          '<a href="#/' + prev.slug + '">← Anterior: ' + esc(prev.nav) + '</a>' +
          '<a href="#/' + next.slug + '">Siguiente: ' + esc(next.nav) + ' →</a>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function pageAbout() {
    var tags = ["Alegre", "Honesto", "Responsable", "Tu privacidad primero"];
    return '<div class="page about">' +
      '<div class="about-grid">' +
        '<div class="about-photo" id="aboutPhoto">' + placeholder("Sobre mí", "images/sobre-mi.jpg") + '</div>' +
        '<div class="about-card">' +
          '<span class="eyebrow" style="color:#141414">Quién soy</span>' +
          '<h2>Hola, soy ' + esc(C.nombre || "") + '</h2>' +
          '<p>' + esc(C.sobreMi || C.descripcion || "") + '</p>' +
          '<div class="tags">' + tags.map(function (t) { return "<span>" + t + "</span>"; }).join("") + '</div>' +
          '<a class="btn btn-dark" href="#/contacto">Escríbeme</a>' +
        '</div>' +
      '</div>' +
      '<div class="about-steps">' +
        '<div class="step"><b>01</b><h3>Elige tus fotos</h3><p>Mira cada sección y decide qué necesitas.</p></div>' +
        '<div class="step"><b>02</b><h3>Escríbeme</h3><p>Por WhatsApp o con el formulario. Te respondo directo.</p></div>' +
        '<div class="step"><b>03</b><h3>Recibe tus fotos</h3><p>Acordamos fecha, tomo las fotos y te las entrego editadas.</p></div>' +
      '</div>' +
    '</div>';
  }

  function pageContact() {
    var first = (C.nombre || "").split(" ")[0];
    var waMsg = "Hola " + first + ", vi tu sitio y me gustaría información sobre una sesión de fotos.";
    var tel = WA ? "+" + WA : "";
    var info = [];
    if (WA) info.push('<span>WhatsApp / Llamadas: <a href="tel:+' + WA + '">' + esc(tel) + '</a></span>');
    if (C.correo) info.push('<span>Correo: <a href="mailto:' + esc(C.correo) + '">' + esc(C.correo) + '</a></span>');
    if (C.instagram) info.push('<span>Instagram: <a target="_blank" rel="noopener" href="https://instagram.com/' + esc(String(C.instagram).replace(/^@/, "")) + '">@' + esc(String(C.instagram).replace(/^@/, "")) + '</a></span>');
    if (C.horario) info.push('<span>Horario: ' + esc(C.horario) + '</span>');
    var options = CATS.map(function (c) { return '<option value="' + esc(c.nombre) + '">' + esc(c.nombre) + '</option>'; }).join("");
    return '<div class="page contact">' +
      '<div class="contact-grid">' +
        '<div>' +
          '<span class="eyebrow">Contacto</span>' +
          '<h2>Escríbeme</h2>' +
          '<p class="contact-lead">Cuéntame qué fotos necesitas y te respondo con precio y disponibilidad.</p>' +
          '<div class="contact-buttons">' +
            (WA ? '<a class="btn btn-primary" target="_blank" rel="noopener" href="' + waLink(waMsg) + '">Escribir por WhatsApp</a>' : "") +
            (WA ? '<a class="btn btn-ghost" href="tel:+' + WA + '">Llamar</a>' : "") +
          '</div>' +
          '<div class="contact-info">' + info.join("") + '</div>' +
        '</div>' +
        '<div class="contact-card">' +
          '<h3>O déjame tus datos</h3>' +
          '<p>Te escribo yo en cuanto pueda.</p>' +
          '<form id="contactForm" name="contacto" method="POST" data-netlify="true" netlify>' +
            '<input type="hidden" name="form-name" value="contacto">' +
            '<div class="field"><label for="cf-nombre">Tu nombre</label><input id="cf-nombre" name="nombre" type="text" required autocomplete="name"></div>' +
            '<div class="field"><label for="cf-tel">Tu número de teléfono</label><input id="cf-tel" name="telefono" type="tel" required autocomplete="tel" inputmode="tel"></div>' +
            '<div class="field"><label for="cf-tipo">¿Qué fotos necesitas?</label><select id="cf-tipo" name="necesitas">' + options + '</select></div>' +
            '<button class="btn btn-primary" type="submit" style="width:100%">Enviar por WhatsApp</button>' +
            '<p class="form-note">Al enviar se abre WhatsApp con tu mensaje listo.</p>' +
            '<p class="form-status" id="formStatus" role="status"></p>' +
          '</form>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---------- gallery fill + lightbox ---------- */
  var currentImages = [];
  function renderGallery(g, imgs, alt) {
    currentImages = imgs;
    var html = "";
    if (imgs.length === 1) {
      html = '<div class="shot shot-main" data-i="0"><img src="' + imgs[0] + '" alt="' + esc(alt) + '"></div>';
      g.className = "gallery single";
    } else {
      var rest = imgs.slice(1);
      html = '<div class="shot shot-main" data-i="0"><img src="' + imgs[0] + '" alt="' + esc(alt) + '"></div>' +
        '<div class="shot-stack">' + rest.map(function (src, k) {
          return '<div class="shot" data-i="' + (k + 1) + '"><img src="' + src + '" alt="' + esc(alt) + '"></div>';
        }).join("") + '</div>';
      g.className = "gallery" + (rest.length === 1 ? " grid3" : "");
    }
    g.innerHTML = html;
    Array.prototype.forEach.call(g.querySelectorAll(".shot"), function (el) {
      el.addEventListener("click", function () {
        openLightbox(parseInt(el.getAttribute("data-i"), 10));
      });
    });
  }

  function setupGallery() {
    var g = document.getElementById("gallery-productos") || document.querySelector(".gallery[data-slug]");
    if (!g) return;
    var slug = g.getAttribute("data-slug");
    var cat = catBySlug(slug);
    loadFolder(slug, 30).then(function (imgs) {
      if (imgs.length === 0) return;
      var count = document.getElementById("count-" + slug);
      if (count) count.textContent = imgs.length + (imgs.length === 1 ? " foto" : " fotos");
      renderGallery(g, imgs, cat.nombre);
    });
  }

  function setupAlbums() {
    var box = document.getElementById("albums");
    if (!box) return;
    var evs = getEventos();
    var count = document.getElementById("count-eventos");
    if (count && evs.length) count.textContent = evs.length + (evs.length === 1 ? " evento" : " eventos");
    if (!evs.length) {
      box.innerHTML = '<div class="album-empty">' + placeholder("Eventos", "images/eventos/") + '</div>';
      return;
    }
    box.innerHTML = evs.map(function (ev) {
      return '<a class="album" href="#/evento/' + esc(ev.id) + '">' +
        '<div class="album-cover"><img src="' + ev.fotos[0] + '" alt="' + esc(ev.nombre) + '" loading="lazy"></div>' +
        '<div class="album-info"><b>' + esc(ev.nombre) + '</b>' + (ev.lugar ? '<em class="album-lugar">' + esc(ev.lugar) + '</em>' : '') + '<span>' + ev.fotos.length + (ev.fotos.length === 1 ? " foto" : " fotos") + ' · Ver evento →</span></div>' +
      '</a>';
    }).join("");
  }

  function setupEvento(id) {
    var g = document.getElementById("eventoGallery");
    if (!g) return;
    var ev = eventoById(id);
    if (!ev) { location.hash = "#/eventos"; return; }
    renderGallery(g, ev.fotos, ev.nombre);
  }

  function setupPhotos() {
    var hero = document.getElementById("heroPhoto");
    if (hero) {
      if (window.PHOTO_PORTADA) {
        hero.innerHTML = '<img src="' + window.PHOTO_PORTADA + '" alt="' + esc(C.nombre || "") + '">';
      } else {
        probe("images/portada.jpg").then(function (src) {
          if (src) hero.innerHTML = '<img src="' + src + '" alt="' + esc(C.nombre || "") + '">';
        });
      }
    }
    var about = document.getElementById("aboutPhoto");
    if (about) {
      if (window.PHOTO_SOBRE) {
        about.innerHTML = '<img src="' + window.PHOTO_SOBRE + '" alt="' + esc(C.nombre || "") + '">';
      } else {
        probe("images/sobre-mi.jpg").then(function (src) {
          if (src) about.innerHTML = '<img src="' + src + '" alt="' + esc(C.nombre || "") + '">';
        });
      }
    }
  }

  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector(".lb-img");
  var lbIndex = 0;
  function openLightbox(i) {
    if (!currentImages.length) return;
    lbIndex = (i + currentImages.length) % currentImages.length;
    lbImg.src = currentImages[lbIndex];
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = "";
  }
  function stepLightbox(d) { openLightbox(lbIndex + d); }
  lb.querySelector(".lb-close").addEventListener("click", closeLightbox);
  lb.querySelector(".lb-prev").addEventListener("click", function () { stepLightbox(-1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { stepLightbox(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });
  var touchX = null;
  lb.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) stepLightbox(dx < 0 ? 1 : -1);
    touchX = null;
  });

  /* ---------- contact form ---------- */
  function setupForm() {
    var form = document.getElementById("contactForm");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nombre = form.nombre.value.trim();
      var telefono = form.telefono.value.trim();
      var tipo = form.necesitas.value;
      var status = document.getElementById("formStatus");
      if (!nombre || !telefono) {
        status.textContent = "Escribe tu nombre y tu teléfono.";
        return;
      }
      var first = (C.nombre || "").split(" ")[0];
      var msg = "Hola " + first + ", soy " + nombre + ". Me interesan fotos de " + tipo + ". Mi teléfono es " + telefono + ".";
      // Guardar en Netlify Forms (si el sitio está publicado en Netlify)
      try {
        var body = new URLSearchParams();
        body.append("form-name", "contacto");
        body.append("nombre", nombre);
        body.append("telefono", telefono);
        body.append("necesitas", tipo);
        fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() }).catch(function () {});
      } catch (err) {}
      status.textContent = "Abriendo WhatsApp con tu mensaje…";
      if (WA) window.open(waLink(msg), "_blank", "noopener");
      else window.location.href = "#/contacto";
    });
  }

  /* ---------- router ---------- */
  function route() {
    var h = (location.hash || "#/inicio").replace(/^#\/?/, "");
    var slug = h.split("?")[0] || "inicio";
    var cat = catBySlug(slug);
    currentImages = [];
    if (slug === "inicio" || slug === "") {
      app.innerHTML = pageHome();
      buildChrome("inicio");
      setupPhotos();
    } else if (slug.indexOf("evento/") === 0) {
      var ev = eventoById(slug.slice(7));
      if (!ev) { location.hash = "#/eventos"; return; }
      app.innerHTML = pageEvento(ev);
      buildChrome("eventos");
      setupEvento(ev.id);
    } else if (cat) {
      app.innerHTML = pageSession(cat);
      buildChrome(cat.slug);
      if (cat.slug === "eventos") setupAlbums(); else setupGallery();
    } else if (slug === "sobre-mi") {
      app.innerHTML = pageAbout();
      buildChrome("sobre-mi");
      setupPhotos();
    } else if (slug === "contacto") {
      app.innerHTML = pageContact();
      buildChrome("contacto");
      setupForm();
    } else {
      location.hash = "#/inicio";
      return;
    }
    window.scrollTo(0, 0);
    var evNow = slug.indexOf("evento/") === 0 ? eventoById(slug.slice(7)) : null;
    document.title = (evNow ? evNow.nombre + " · " : cat ? cat.nombre + " · " : slug === "sobre-mi" ? "Quién soy · " : slug === "contacto" ? "Escríbeme · " : "") + (C.nombre || "Fotógrafo profesional");
  }
  window.addEventListener("hashchange", route);
  route();
})();
