/* ==========================================================================
   WebIT — Interaktive Funktionen (Vanilla JavaScript)
   ========================================================================== */

const WEBIT_EMAIL = 'webit.webseiten@gmail.com';
const WEBIT_WHATSAPP_FELIX = '436603723284';
const WEBIT_WHATSAPP_TOBIAS = '436767902656';
const WEBIT_WEB3FORMS_KEY = '2087408a-d773-4ae7-94d2-ff34706dfcd4';

// Externe Google-Sheets-Projektzentrale (komplett getrennt von der Webseite).
// Sobald die Google Apps Script Web-App-URL hier eingetragen ist, landen alle
// Webseiten-Anfragen automatisch zusätzlich in eurer privaten Datenbank:
const WEBIT_DATABASE_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbz0B7zTnQIxs7VUFoESbQqBkrXoo7XdYq4Fjs8xtXspgITQTc-pXBUzRujsC24yXy8rkQ/exec';
const WEBIT_DATABASE_SECRET = 'webit-tirol-2026';

document.addEventListener('DOMContentLoaded', () => {
  initHeaderAndDrawer();
  initHeroBackgroundVideo();
  initScrollReveal();
  initCompareSlider();
  initPortfolioAndModal();
  initRoadmap();
  initOfferAndContact();
  initMobileHeroShowcase();
  initMobileCompactHelpers();
  initLegalModal();
  initYear();
});

/* --------------------------------------------------------------------------
   1. HEADER (inkl. Dark-Wechsel über Kontakt) & MOBILES MENÜ
   -------------------------------------------------------------------------- */
function initHeaderAndDrawer() {
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');
  const navLinks = document.querySelectorAll('.nav-link');
  const contactSec = document.getElementById('kontakt');
  const sections = document.querySelectorAll('main section[id]');

  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 16);
    if (contactSec) {
      const rect = contactSec.getBoundingClientRect();
      header.classList.toggle('is-dark', rect.top <= 74 && drawer.hidden);
    }
  };

  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('resize', updateHeader, { passive: true });
  updateHeader();

  const setDrawer = (open) => {
    drawer.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    document.body.classList.toggle('no-scroll', open);
    updateHeader();
  };

  menuToggle.addEventListener('click', () => setDrawer(drawer.hidden));
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) setDrawer(false);
  });

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((s) => obs.observe(s));
  }
}

/* --------------------------------------------------------------------------
   1B. HERO-HINTERGRUNDVIDEO (STUMM, SANFTER LOOP & AKKUSCHONEND)
   -------------------------------------------------------------------------- */
function initHeroBackgroundVideo() {
  const video = document.getElementById('heroBgVideo');
  const hero = document.getElementById('start');
  if (!video || !hero) return;

  video.muted = true;
  video.defaultMuted = true;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.pause();
    return;
  }

  const safePlay = () => {
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  };

  safePlay();

  // Sanftes Aus-/Einblenden am Loop-Übergang für ruhige Endlosschleife
  video.addEventListener('timeupdate', () => {
    if (!video.duration || Number.isNaN(video.duration)) return;
    const remaining = video.duration - video.currentTime;
    const isNearEdge = remaining < 0.65 || video.currentTime < 0.25;
    video.classList.toggle('is-loop-fading', isNearEdge);
  });

  // Video pausieren, wenn der Hero aus dem Sichtfeld gescrollt wird (spart Akku & Leistung)
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            safePlay();
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.05 }
    );
    obs.observe(hero);
  }
}

/* --------------------------------------------------------------------------
   2. SANFTE SCROLL-ANIMATIONEN
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const obs = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );

  els.forEach((el) => obs.observe(el));
}

/* --------------------------------------------------------------------------
   3. VORHER / NACHHER VERGLEICHS-REGLER
   -------------------------------------------------------------------------- */
function initCompareSlider() {
  const stage = document.getElementById('compareStage');
  const range = document.getElementById('compareRange');
  const status = document.getElementById('compareStatus');
  const pills = document.querySelectorAll('.comp-pill');
  if (!stage || !range) return;

  const setSplit = (value) => {
    const num = Math.min(100, Math.max(0, Number(value)));
    stage.style.setProperty('--pos', `${num}%`);
    stage.classList.toggle('at-edge', num === 0 || num === 100);
    range.value = String(num);

    if (status) {
      if (num >= 85) {
        status.textContent = 'Ansicht: Veraltete Webseite (100 %)';
      } else if (num <= 15) {
        status.textContent = 'Ansicht: Modernes WebIT-Redesign (100 %)';
      } else {
        status.textContent = 'Regler ziehen zum Vergleichen';
      }
    }

    pills.forEach((p) => {
      const target = Number(p.dataset.split);
      p.classList.toggle('active', Math.abs(target - num) <= 10);
    });
  };

  range.addEventListener('input', () => setSplit(range.value));
  pills.forEach((p) => p.addEventListener('click', () => setSplit(p.dataset.split)));
  setSplit(50);
}

/* --------------------------------------------------------------------------
   4. BEISPIEL-DESIGNS (FILTER & MODERNE VORSCHAU-MODALS)
   -------------------------------------------------------------------------- */
const DEMO_SITES = {
  handwerk: {
    title: 'Kronthaler Holz- & Innenausbau',
    tag: 'Handwerk & Bau',
    url: 'kronthaler-holzbau.at',
    render(mount) {
      const tabs = {
        zubau: [
          { t: 'Holz-Zubau & Aufstockung', d: 'Mehr Wohnraum durch passgenaue Vorfertigung und kurze Bauzeit vor Ort.' },
          { t: 'Dachstuhl & Sanierung', d: 'Moderne Wärmedämmung und langlebige Zimmermannsarbeit aus einer Hand.' },
          { t: 'Terrassen & Carports', d: 'Witterungsbeständige Konstruktionen individuell nach Maß gefertigt.' }
        ],
        innen: [
          { t: 'Maßgefertigter Innenausbau', d: 'Hochwertige Wandverkleidungen, Decken und Böden aus heimischem Holz.' },
          { t: 'Treppen & Geländer', d: 'Moderne Holz-Stahl-Kombinationen exakt an Ihren Grundriss angepasst.' },
          { t: 'Objekt- & Ladenbau', d: 'Langlebige Ausstattung für Büros, Gastronomie und Geschäftsräume.' }
        ]
      };
      let active = 'zubau';

      mount.innerHTML = `
        <div class="full-demo fd-handwerk">
          <div class="fd-nav">
            <div class="fd-logo">Kronthaler Holzbau</div>
            <div class="fd-links"><span>Leistungen</span><span>Referenzen</span><span>Über uns</span><span>Kontakt</span></div>
            <span class="fd-cta">Angebot anfragen</span>
          </div>
          <div class="fd-hero">
            <span class="fd-badge">Meisterbetrieb seit 1998 · Tirol &amp; Umgebung</span>
            <h4>Präziser Holzbau und moderner Innenausbau mit Handschlagqualität.</h4>
            <p>Von der ersten Planung bis zur sauberen Montage vor Ort begleiten wir Ihr Bauvorhaben zuverlässig und termintreu.</p>
          </div>
          <div class="fd-section">
            <div class="fd-tabs">
              <button type="button" class="fd-tab active" data-tab="zubau">Holzbau &amp; Dach</button>
              <button type="button" class="fd-tab" data-tab="innen">Innenausbau</button>
            </div>
            <div class="fd-cards" data-cards></div>
          </div>
          <div class="fd-bottom-cta">
            <div>
              <strong>Planen Sie ein Projekt?</strong><br/>
              <span style="font-size:0.84rem;opacity:0.8;">Unverbindliche Besichtigung vor Ort – rufen Sie uns direkt an.</span>
            </div>
            <span class="fd-cta">+43 5372 / 48 310</span>
          </div>
        </div>
      `;

      const update = () => {
        mount.querySelector('[data-cards]').innerHTML = tabs[active]
          .map((item) => `<div class="fd-card"><strong>${item.t}</strong><p>${item.d}</p></div>`)
          .join('');
        mount.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === active));
      };

      mount.querySelectorAll('[data-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          active = b.dataset.tab;
          update();
        });
      });
      update();
    }
  },

  gastronomie: {
    title: 'Röstwerk Tagescafé & Bistro',
    tag: 'Gastronomie & Café',
    url: 'roestwerk-bistro.at',
    render(mount) {
      const menus = {
        morgen: [
          { t: 'Röstwerk Frühstücksgedeck', d: 'Frisches Sauerteigbrot, Bergkäse, Bio-Ei, Aufstrich & Orangensaft', p: '14,20 €' },
          { t: 'Hausgerösteter Cappuccino', d: 'Schonende Trommelröstung, auf Wunsch mit Hafermilch', p: '4,10 €' },
          { t: 'Warmer Zimt- & Kardamomknoten', d: 'Jeden Vormittag frisch gebacken', p: '4,40 €' }
        ],
        mittag: [
          { t: 'Hausgemachte Tagliatelle', d: 'Mit geschmorten Kräuterseitlingen, Parmesan & frischen Kräutern', p: '14,90 €' },
          { t: 'Bunte Bistro-Bowl', d: 'Ofengemüse, Quinoa, Kräuterdip & geröstete Kerne', p: '13,50 €' },
          { t: 'Tagessuppe & Krustenbrot', d: 'Täglich wechselnd aus saisonalen Zutaten', p: '7,20 €' }
        ],
        abend: [
          { t: 'Antipasti- & Käsevariation', d: 'Gereifter Almkäse, Oliven, Chutneys & warmes Gebäck', p: '16,80 €' },
          { t: 'Geschmortes Rindsragout', d: 'Auf cremiger Polenta mit Wurzelgemüse', p: '19,50 €' },
          { t: 'Offene österreichische Weine', d: 'Grüner Veltliner oder Blaufränkisch (0,125 l)', p: '6,40 €' }
        ]
      };
      let current = 'morgen';

      mount.innerHTML = `
        <div class="full-demo fd-gastro">
          <div class="fd-nav">
            <div class="fd-logo">Röstwerk</div>
            <div class="fd-links"><span>Speisekarte</span><span>Mittagstisch</span><span>Öffnungszeiten</span><span>Anfahrt</span></div>
            <span class="fd-cta">Tisch reservieren</span>
          </div>
          <div class="fd-hero">
            <span class="fd-badge">Di–So · 08:00 bis 22:00 Uhr · Sonnige Terrasse</span>
            <h4>Frischer Kaffee am Morgen, feine Küche am Mittag &amp; Abend.</h4>
            <p>Unsere aktuelle Speisekarte direkt übersichtlich am Smartphone – ganz ohne lästiges PDF-Herunterladen.</p>
          </div>
          <div class="fd-section">
            <div class="fd-tabs">
              <button type="button" class="fd-tab active" data-menu="morgen">Frühstück</button>
              <button type="button" class="fd-tab" data-menu="mittag">Mittagstisch</button>
              <button type="button" class="fd-tab" data-menu="abend">Abendkarte</button>
            </div>
            <div class="fd-cards" data-cards></div>
          </div>
          <div class="fd-bottom-cta">
            <div>
              <strong>Tisch für heute oder das Wochenende sichern?</strong><br/>
              <span style="font-size:0.84rem;opacity:0.8;">Schnelle Online-Anfrage oder direkt telefonisch reservieren.</span>
            </div>
            <span class="fd-cta" style="background:#ffffff;color:#1f1916;">Jetzt reservieren</span>
          </div>
        </div>
      `;

      const update = () => {
        mount.querySelector('[data-cards]').innerHTML = menus[current]
          .map(
            (m) => `
            <div class="fd-card">
              <strong>${m.t}</strong>
              <p>${m.d}</p>
              <span class="fd-card-price">${m.p}</span>
            </div>`
          )
          .join('');
        mount.querySelectorAll('[data-menu]').forEach((b) => b.classList.toggle('active', b.dataset.menu === current));
      };

      mount.querySelectorAll('[data-menu]').forEach((b) => {
        b.addEventListener('click', () => {
          current = b.dataset.menu;
          update();
        });
      });
      update();
    }
  },

  praxis: {
    title: 'Praxis Vera — Therapie & Gesundheit',
    tag: 'Praxis & Kanzlei',
    url: 'praxis-vera.at',
    render(mount) {
      mount.innerHTML = `
        <div class="full-demo fd-praxis">
          <div class="fd-nav">
            <div class="fd-logo">Praxis Vera</div>
            <div class="fd-links"><span>Fachbereiche</span><span>Team</span><span>Sprechzeiten</span><span>Anfahrt</span></div>
            <span class="fd-cta">Termin anfragen</span>
          </div>
          <div class="fd-hero">
            <span class="fd-badge">Wahlpraxis &amp; Kassenrückerstattung · Barrierefrei</span>
            <h4>Individuelle Therapie mit Zeit für Ihre Gesundheit.</h4>
            <p>Klare Orientierung, transparente Behandlungsabläufe und unkomplizierte Terminvereinbarung ohne lange Warteschleife.</p>
          </div>
          <div class="fd-section">
            <div class="fd-cards">
              <div class="fd-card">
                <strong>Physiotherapie &amp; Rehabilitation</strong>
                <p>Gezielter Aufbau nach Operationen, Sportverletzungen oder chronischen Gelenkbeschwerden.</p>
              </div>
              <div class="fd-card">
                <strong>Manuelle Osteopathie</strong>
                <p>Ganzheitliche Behandlung bei Rücken-, Nacken- und Haltungsbeschwerden im Alltag.</p>
              </div>
              <div class="fd-card">
                <strong>Ordinationszeiten</strong>
                <p>Mo, Di, Do: 08:00 – 17:00 Uhr<br/>Mi &amp; Fr: 08:00 – 13:00 Uhr<br/>Termine nach Vereinbarung</p>
              </div>
            </div>
          </div>
          <div class="fd-bottom-cta">
            <div>
              <strong>Wunschtermin vereinbaren</strong><br/>
              <span style="font-size:0.84rem;opacity:0.85;">Kostenlose Parkplätze direkt vor der Praxis vorhanden.</span>
            </div>
            <span class="fd-cta" style="background:#ffffff;color:#0f6258;">Online-Termin anfragen</span>
          </div>
        </div>
      `;
    }
  },

  technik: {
    title: 'Voltaire Elektrotechnik & Solar',
    tag: 'Technik & Dienstleister',
    url: 'voltaire-technik.at',
    render(mount) {
      let bill = 200;

      mount.innerHTML = `
        <div class="full-demo fd-technik">
          <div class="fd-nav">
            <div class="fd-logo">Voltaire Technik</div>
            <div class="fd-links"><span>Photovoltaik</span><span>Elektrotechnik</span><span>Wallboxen</span><span>Kontakt</span></div>
            <span class="fd-cta">Angebot anfordern</span>
          </div>
          <div class="fd-hero">
            <span class="fd-badge">Konzessionierter Elektro-Meisterbetrieb</span>
            <h4>Moderne Gebäudetechnik, Photovoltaik &amp; verlässlicher Kundendienst.</h4>
            <p>Saubere Planung und fachgerechte Montage für Eigenheime, Wohnanlagen und Gewerbebetriebe.</p>
          </div>
          <div class="fd-section">
            <div class="fd-calc-box">
              <div>
                <strong>Schnellcheck: Photovoltaik-Ersparnis</strong>
                <p style="font-size:0.85rem;color:#434750;margin-top:4px;">Aktuelle monatliche Stromkosten: <b data-bill>200 €</b></p>
                <input type="range" class="fd-range" min="80" max="420" step="10" value="200" aria-label="Monatliche Stromkosten" data-slider />
              </div>
              <div class="fd-calc-result">
                <span style="font-size:0.76rem;color:#767b87;">Geschätzte Ersparnis pro Jahr</span>
                <strong data-save>ca. 1.820 €</strong>
                <span style="font-size:0.78rem;color:#434750;" data-kwp>Empfohlene Anlage: ca. 8,8 kWp</span>
              </div>
            </div>
          </div>
          <div class="fd-bottom-cta">
            <div>
              <strong>Unverbindliches Angebot gewünscht?</strong><br/>
              <span style="font-size:0.84rem;opacity:0.8;">Wir melden uns kurzfristig zur Besichtigung vor Ort.</span>
            </div>
            <span class="fd-cta">Rückruf anfordern</span>
          </div>
        </div>
      `;

      const slider = mount.querySelector('[data-slider]');
      const update = () => {
        const yearly = Math.round((bill * 12 * 0.76) / 10) * 10;
        const kwp = (bill * 0.038 + 1.2).toFixed(1).replace('.', ',');
        mount.querySelector('[data-bill]').textContent = `${bill} €`;
        mount.querySelector('[data-save]').textContent = `ca. ${yearly.toLocaleString('de-DE')} €`;
        mount.querySelector('[data-kwp]').textContent = `Empfohlene Anlage: ca. ${kwp} kWp`;
      };

      slider.addEventListener('input', (e) => {
        bill = Number(e.target.value);
        update();
      });
      update();
    }
  }
};

function initPortfolioAndModal() {
  // Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach((card) => {
        const show = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('is-visible');
      });

      window.dispatchEvent(new CustomEvent('webit:portfolioFiltered'));
    });
  });

  // Modal
  const modal = document.getElementById('demoModal');
  const closeBtn = document.getElementById('closeDemoModal');
  const titleEl = document.getElementById('demoModalTitle');
  const tagEl = document.getElementById('demoModalTag');
  const urlEl = document.getElementById('demoModalUrl');
  const mountEl = document.getElementById('demoModalMount');
  const deviceFrame = document.getElementById('deviceFrame');
  const deviceBtns = document.querySelectorAll('.device-btn');
  const selectStyleBtn = document.getElementById('selectDemoStyleBtn');

  const designNote = document.getElementById('selectedDesignNote');
  const designTitle = document.getElementById('selectedDesignTitle');
  const designInput = document.getElementById('selectedDesignInput');
  const removeDesignBtn = document.getElementById('removeDesignBtn');

  let activeDemoKey = null;
  let prevFocus = null;

  const setDevice = (mode) => {
    deviceFrame.classList.toggle('is-desktop', mode === 'desktop');
    deviceFrame.classList.toggle('is-mobile', mode === 'mobile');
    deviceBtns.forEach((b) => b.classList.toggle('active', b.dataset.device === mode));
  };

  const openDemo = (key) => {
    const demo = DEMO_SITES[key];
    if (!demo) return;
    activeDemoKey = key;
    prevFocus = document.activeElement;

    titleEl.textContent = demo.title;
    tagEl.textContent = demo.tag;
    urlEl.textContent = demo.url;
    demo.render(mountEl);
    setDevice('desktop');

    modal.hidden = false;
    document.body.classList.add('no-scroll');
    closeBtn.focus();
  };

  const closeDemo = () => {
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (prevFocus) prevFocus.focus();
  };

  document.querySelectorAll('[data-open-demo]').forEach((trigger) => {
    trigger.addEventListener('click', () => openDemo(trigger.dataset.openDemo));
    if (trigger.getAttribute('role') === 'button') {
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDemo(trigger.dataset.openDemo);
        }
      });
    }
  });

  deviceBtns.forEach((btn) => btn.addEventListener('click', () => setDevice(btn.dataset.device)));
  closeBtn.addEventListener('click', closeDemo);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeDemo();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeDemo();
  });

  selectStyleBtn.addEventListener('click', () => {
    const demo = DEMO_SITES[activeDemoKey];
    closeDemo();

    if (demo && designNote && designTitle && designInput) {
      const label = `${demo.title} (${demo.tag})`;
      designTitle.textContent = label;
      designInput.value = label;
      designNote.hidden = false;
    }

    document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('nameInput')?.focus(), 450);
  });

  if (removeDesignBtn) {
    removeDesignBtn.addEventListener('click', () => {
      designNote.hidden = true;
      designInput.value = '';
    });
  }
}

/* --------------------------------------------------------------------------
   5. PROJEKT-FAHRPLAN (OHNE GETRENNTE PERSONEN-ZUSTÄNDIGKEITEN)
   -------------------------------------------------------------------------- */
const ROADMAP_STEPS = [
  {
    title: 'Kurze Abstimmung Ihrer Wünsche & Eckdaten',
    text: 'Nach Ihrer Nachricht oder unserem Gespräch klären wir ganz unkompliziert, was Ihnen optisch gefällt, welche Leistungen auf die Seite sollen und ob bereits Fotos oder eine Domain vorhanden sind.',
    chips: ['Kein Vorbereitungsstress', 'Farben & Stilrichtung klären', 'Klares Angebot vorab'],
    sideLabel: 'Ihr Aufwand',
    sideTitle: 'Wenige Minuten',
    sideText: 'Ein paar Stichpunkte genügen – wir strukturieren und formulieren daraus den kompletten Seiteninhalt.'
  },
  {
    title: 'Gestaltung Ihres ersten modernen Entwurfs',
    text: 'Wir entwerfen das komplette Layout Ihrer Webseite individuell für Ihr Unternehmen. Sie erhalten einen direkten Vorschaulink, über den Sie sich den Entwurf in Ruhe am PC und Smartphone anschauen können.',
    chips: ['Individuelles Design', 'Echte Live-Vorschau', 'Änderungswünsche jederzeit möglich'],
    sideLabel: 'Transparenz',
    sideTitle: 'Vorschau am eigenen Gerät',
    sideText: 'Sie sehen frühzeitig genau, wie Ihre zukünftige Webseite aussieht und wirkt.'
  },
  {
    title: 'Feinschliff, Texte & gründlicher Smartphone-Check',
    text: 'Ihr Feedback arbeiten wir direkt ein. Anschließend optimieren wir Ladezeiten, Lesbarkeit auf allen Bildschirmgrößen sowie Kontaktformular und klickbare Telefon-/E-Mail-Buttons.',
    chips: ['100 % Mobiloptimiert', 'Schnelle Ladezeit', 'Saubere Google-Grundstruktur'],
    sideLabel: 'Qualitätscheck',
    sideTitle: 'Auf Handy & PC geprüft',
    sideText: 'Alle Buttons, Texte und Kontaktwege funktionieren zuverlässig auf jedem Endgerät.'
  },
  {
    title: 'Komplette Ersteinrichtung & startklare Übergabe',
    text: 'Zum Abschluss übernehmen wir die komplette Ersteinrichtung inklusive Domain-Verknüpfung und SSL-Verschlüsselung. Sobald alles online ist, gehört die Webseite ohne laufende Agenturbindung komplett Ihnen.',
    chips: ['Komplette Ersteinrichtung', 'SSL-Schutz inklusive', 'Keine monatlichen Agenturgebühren'],
    sideLabel: 'Ergebnis',
    sideTitle: 'Startklar im Netz',
    sideText: 'Wir richten alles fertig ein – danach liegt die Seite ohne laufenden Agenturvertrag zu 100 % in Ihrer Hand.'
  }
];

function initRoadmap() {
  const tabs = document.querySelectorAll('.rm-tab');
  const content = document.getElementById('roadmapContent');
  if (!content || !tabs.length) return;

  const render = (index) => {
    const s = ROADMAP_STEPS[index];
    if (!s) return;

    tabs.forEach((t, idx) => {
      const active = idx === index;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });

    content.innerHTML = `
      <div>
        <h3 class="rm-detail-title">${s.title}</h3>
        <p class="rm-detail-text">${s.text}</p>
        <div class="rm-tags">
          ${s.chips.map((c) => `<span class="rm-chip">✓ ${c}</span>`).join('')}
        </div>
      </div>
      <div class="rm-side-box">
        <span class="rm-side-label">${s.sideLabel}</span>
        <strong>${s.sideTitle}</strong>
        <p>${s.sideText}</p>
      </div>
    `;
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => render(idx));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        const next = (idx + 1) % ROADMAP_STEPS.length;
        tabs[next].focus();
        render(next);
      } else if (e.key === 'ArrowLeft') {
        const prev = (idx - 1 + ROADMAP_STEPS.length) % ROADMAP_STEPS.length;
        tabs[prev].focus();
        render(prev);
      }
    });
  });

  render(0);
}

/* --------------------------------------------------------------------------
   6. ANGEBOTS-WAHL & KONTAKT-VERSAND (E-MAIL & WHATSAPP OHNE SERVER-ZWANG)
   -------------------------------------------------------------------------- */
function initOfferAndContact() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const offerRadios = form.querySelectorAll('input[name="offer"]');
  const chooseBtns = document.querySelectorAll('.choose-offer-btn');
  const directMailCard = document.getElementById('directMailCard');
  const directWhatsappCard = document.getElementById('directWhatsappCard');
  const sendWhatsappBtn = document.getElementById('sendWhatsappBtn');
  const sendWhatsappTobiasBtn = document.getElementById('sendWhatsappTobiasBtn');
  const successWaLink = document.getElementById('successWaLink');

  const nameInput = document.getElementById('nameInput');
  const companyInput = document.getElementById('companyInput');
  const contactInput = document.getElementById('contactInput');
  const websiteInput = document.getElementById('websiteInput');
  const messageInput = document.getElementById('messageInput');
  const privacyInput = document.getElementById('privacyInput');
  const designInput = document.getElementById('selectedDesignInput');

  const formSuccess = document.getElementById('formSuccess');
  const formSuccessText = document.getElementById('formSuccessText');
  const submitBtn = document.getElementById('submitBtn');
  const submitBtnText = document.getElementById('submitBtnText');

  const getSelectedOffer = () => {
    const checked = form.querySelector('input[name="offer"]:checked');
    return checked ? checked.value : 'Komplett neue Webseite (ab 599 €)';
  };

  const buildMessageText = () => {
    const offer = getSelectedOffer();
    const lines = [
      'Hallo WebIT-Team,',
      '',
      `Gewähltes Angebot: ${offer}`,
      designInput?.value ? `Beispiel-Stil: ${designInput.value}` : null,
      `Name: ${nameInput.value.trim() || '-'}`,
      companyInput.value.trim() ? `Unternehmen: ${companyInput.value.trim()}` : null,
      `Kontakt (Telefon/E-Mail): ${contactInput.value.trim() || '-'}`,
      websiteInput.value.trim() ? `Aktuelle Webseite: ${websiteInput.value.trim()}` : null,
      '',
      'Nachricht:',
      messageInput.value.trim() || 'Ich interessiere mich für das oben genannte Angebot und freue mich über eine kurze Rückmeldung.'
    ].filter(Boolean);

    return lines.join('\n');
  };

  const syncDirectLinks = () => {
    const offer = getSelectedOffer();
    const subject = encodeURIComponent(`Anfrage WebIT: ${offer}`);
    const quickBody = encodeURIComponent(
      `Hallo WebIT-Team,\n\nich interessiere mich für folgendes Angebot: ${offer}.\n\nUnternehmen:\nTelefonnummer:\n\nViele Grüße`
    );

    if (directMailCard) {
      directMailCard.href = `mailto:${WEBIT_EMAIL}?subject=${subject}&body=${quickBody}`;
    }
    if (directWhatsappCard) {
      const waText = encodeURIComponent(`Hallo WebIT-Team, ich interessiere mich für das Angebot „${offer}“ und freue mich auf eine kurze Rückmeldung.`);
      directWhatsappCard.href = `https://wa.me/${WEBIT_WHATSAPP_FELIX}?text=${waText}`;
    }
  };

  offerRadios.forEach((r) => r.addEventListener('change', syncDirectLinks));
  syncDirectLinks();

  // Buttons in den Preiskarten ("Angebot ab 399 € / 599 € auswählen")
  chooseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetOffer = btn.dataset.offer;
      offerRadios.forEach((r) => {
        if (r.value === targetOffer) r.checked = true;
      });
      syncDirectLinks();

      if (messageInput && messageInput.value.trim() === '') {
        messageInput.value = `Hallo WebIT-Team, ich habe mich für das Angebot „${targetOffer}“ entschieden. Bitte meldet euch kurz bei mir bezüglich der nächsten Schritte.`;
      }

      document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => nameInput?.focus(), 450);
    });
  });

  // Fehler beim Tippen zurücksetzen
  [nameInput, contactInput, messageInput].forEach((inp) => {
    inp.addEventListener('input', () => {
      inp.classList.remove('invalid');
      const map = { nameInput: 'nameErr', contactInput: 'contactErr', messageInput: 'messageErr' };
      const errEl = document.getElementById(map[inp.id]);
      if (errEl) errEl.textContent = '';
    });
  });

  privacyInput.addEventListener('change', () => {
    if (privacyInput.checked) document.getElementById('privacyErr').textContent = '';
  });

  // WhatsApp-Direktversand mit Formular-Inhalt (Felix oder Tobias)
  if (sendWhatsappBtn) {
    sendWhatsappBtn.addEventListener('click', () => {
      const text = encodeURIComponent(buildMessageText());
      window.open(`https://wa.me/${WEBIT_WHATSAPP_FELIX}?text=${text}`, '_blank', 'noopener');
    });
  }

  if (sendWhatsappTobiasBtn) {
    sendWhatsappTobiasBtn.addEventListener('click', () => {
      const text = encodeURIComponent(buildMessageText());
      window.open(`https://wa.me/${WEBIT_WHATSAPP_TOBIAS}?text=${text}`, '_blank', 'noopener');
    });
  }

  // Formular absenden über Web3Forms + Google-Sheets-Datenbank (AJAX, kein Outlook nötig)
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameErr = document.getElementById('nameErr');
    const contactErr = document.getElementById('contactErr');
    const messageErr = document.getElementById('messageErr');
    const privacyErr = document.getElementById('privacyErr');

    [nameErr, contactErr, messageErr, privacyErr].forEach((el) => (el.textContent = ''));

    let valid = true;

    if (nameInput.value.trim().length < 2) {
      nameErr.textContent = 'Bitte geben Sie Ihren Namen ein.';
      nameInput.classList.add('invalid');
      valid = false;
    }

    if (contactInput.value.trim().length < 5) {
      contactErr.textContent = 'Bitte geben Sie Ihre Telefonnummer oder E-Mail-Adresse an.';
      contactInput.classList.add('invalid');
      valid = false;
    }

    if (messageInput.value.trim().length < 8) {
      messageErr.textContent = 'Bitte schreiben Sie uns eine kurze Nachricht.';
      messageInput.classList.add('invalid');
      valid = false;
    }

    if (!privacyInput.checked) {
      privacyErr.textContent = 'Bitte stimmen Sie der Datenschutzerklärung zu.';
      valid = false;
    }

    if (!valid) return;

    const plainText = buildMessageText();
    const fallbackMailto = `mailto:${WEBIT_EMAIL}?subject=${encodeURIComponent(`Anfrage WebIT: ${getSelectedOffer()}`)}&body=${encodeURIComponent(plainText)}`;

    // Anfragen direkt über Web3Forms (E-Mail) + Google Sheets (Datenbank) senden
    if (submitBtn) submitBtn.disabled = true;
    if (submitBtnText) submitBtnText.textContent = 'Wird gesendet ...';

    try {
      const payload = {
        access_key: WEBIT_WEB3FORMS_KEY,
        subject: `Neue WebIT-Anfrage: ${getSelectedOffer()}`,
        from_name: 'WebIT Webseite',
        Angebot: getSelectedOffer(),
        Beispiel_Stil: designInput?.value || 'Kein bestimmtes Vorbild',
        Name: nameInput.value.trim(),
        Unternehmen: companyInput.value.trim() || '-',
        Kontakt: contactInput.value.trim(),
        Aktuelle_Webseite: websiteInput.value.trim() || '-',
        Nachricht: messageInput.value.trim()
      };

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || `HTTP ${response.status}`);
      }

      // Optional & unsichtbar im Hintergrund: Anfrage automatisch in die private
      // WebIT-Datenbank (Google Sheets) eintragen, falls die URL hinterlegt ist
      if (WEBIT_DATABASE_WEBHOOK_URL) {
        fetch(WEBIT_DATABASE_WEBHOOK_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            key: WEBIT_DATABASE_SECRET,
            name: nameInput.value.trim(),
            company: companyInput.value.trim() || '-',
            contact: contactInput.value.trim(),
            website: websiteInput.value.trim() || '-',
            offer: getSelectedOffer(),
            design: designInput?.value || 'Kein bestimmtes Vorbild',
            message: messageInput.value.trim()
          })
        }).catch(() => {});
      }

      form.reset();
      syncDirectLinks();
      if (formSuccessText) {
        formSuccessText.textContent = 'Ihre Anfrage wurde erfolgreich per E-Mail übermittelt. Wenn es besonders schnell gehen soll, können Sie uns die Nachricht zusätzlich direkt auf WhatsApp schicken:';
      }
      if (successWaLink) {
        successWaLink.href = `https://wa.me/${WEBIT_WHATSAPP_FELIX}?text=${encodeURIComponent(plainText)}`;
        successWaLink.hidden = false;
      }
      formSuccess.hidden = false;
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch {
      if (formSuccessText) {
        formSuccessText.innerHTML = `Beim Senden gab es ein Verbindungsproblem. Bitte schreiben Sie uns kurz direkt an <a href="${fallbackMailto}" style="color:#ffffff;text-decoration:underline;">${WEBIT_EMAIL}</a> oder per WhatsApp.`;
      }
      if (successWaLink) {
        successWaLink.href = `https://wa.me/${WEBIT_WHATSAPP_FELIX}?text=${encodeURIComponent(plainText)}`;
        successWaLink.hidden = false;
      }
      formSuccess.hidden = false;
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitBtnText) submitBtnText.textContent = 'Per E-Mail absenden';
    }
  });
}

/* --------------------------------------------------------------------------
   7. MOBILE FIXE ANFRAGE-LEISTE BEIM SCROLLEN (NUR SMARTPHONE)
   -------------------------------------------------------------------------- */
function initMobileHeroShowcase() {
  // Fixe untere "Angebot anfragen"-Leiste einblenden, sobald der obere Button aus dem Bild gescrollt ist
  const heroCta = document.getElementById('mobileHeroCta');
  const stickyBar = document.getElementById('mobileStickyBar');
  const contactSection = document.getElementById('kontakt');
  if (!heroCta || !stickyBar) return;

  const stickyLink = stickyBar.querySelector('a');
  const updateStickyBar = () => {
    const isMobile = window.innerWidth <= 640;
    const isOverlayOpen = document.body.classList.contains('no-scroll');
    if (!isMobile || isOverlayOpen) {
      stickyBar.classList.remove('is-visible');
      stickyBar.setAttribute('aria-hidden', 'true');
      if (stickyLink) stickyLink.tabIndex = -1;
      return;
    }

    const ctaRect = heroCta.getBoundingClientRect();
    const heroScrolledPast = ctaRect.bottom < 74;

    let contactVisible = false;
    if (contactSection) {
      const cRect = contactSection.getBoundingClientRect();
      contactVisible = cRect.top < window.innerHeight - 80;
    }

    const shouldShow = heroScrolledPast && !contactVisible;
    stickyBar.classList.toggle('is-visible', shouldShow);
    stickyBar.setAttribute('aria-hidden', String(!shouldShow));
    if (stickyLink) stickyLink.tabIndex = shouldShow ? 0 : -1;
  };

  window.addEventListener('scroll', updateStickyBar, { passive: true });
  window.addEventListener('resize', updateStickyBar, { passive: true });
  updateStickyBar();
}

/* --------------------------------------------------------------------------
   8. MOBILE-KOMPAKT-FUNKTIONEN (NUR AUF SMARTPHONES <= 640px AKTIV)
   -------------------------------------------------------------------------- */
function initMobileCompactHelpers() {
  const isMobile = () => window.matchMedia('(max-width: 640px)').matches;

  // A) "Warum WebIT?" Akkordeon auf dem Handy
  const benefitItems = document.querySelectorAll('#benefitsList .benefit-item');
  benefitItems.forEach((item) => {
    item.addEventListener('click', () => {
      if (!isMobile()) return;
      const wasOpen = item.classList.contains('mobile-open');
      benefitItems.forEach((other) => other.classList.remove('mobile-open'));
      if (!wasOpen) {
        item.classList.add('mobile-open');
      }
    });
  });

  // B) Mobiler Preis-Umschalter (ab 399 € | ab 599 €)
  const priceTabs = document.querySelectorAll('#mobilePriceSwitch .mp-btn');
  const priceCards = document.querySelectorAll('#pricingGrid [data-price-card]');

  priceTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = btn.dataset.priceTab;
      priceTabs.forEach((b) => {
        const active = b.dataset.priceTab === idx;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      priceCards.forEach((card) => {
        const active = card.dataset.priceCard === idx;
        card.classList.toggle('mobile-active', active);
        if (active) card.classList.add('is-visible');
      });
    });
  });

  // C) Wisch-Punkte für Portfolio- und Team-Karussell auf dem Handy
  const bindCarouselDots = (trackId, dotsId, navId, itemSelector) => {
    const track = document.getElementById(trackId);
    const dotsWrap = document.getElementById(dotsId);
    const navWrap = document.getElementById(navId);
    if (!track || !dotsWrap) return;

    const rebuild = () => {
      const visibleItems = Array.from(track.querySelectorAll(itemSelector)).filter(
        (el) => !el.classList.contains('is-hidden')
      );

      track.classList.toggle('single-item', visibleItems.length <= 1);
      if (navWrap) {
        navWrap.style.visibility = visibleItems.length <= 1 ? 'hidden' : 'visible';
      }

      dotsWrap.innerHTML = visibleItems
        .map((_, idx) => `<button type="button" class="c-dot ${idx === 0 ? 'active' : ''}" aria-label="Karte ${idx + 1}"></button>`)
        .join('');

      const dots = dotsWrap.querySelectorAll('.c-dot');
      dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
          visibleItems[idx]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        });
      });

      track.scrollTo({ left: 0 });
    };

    const syncActiveDot = () => {
      const visibleItems = Array.from(track.querySelectorAll(itemSelector)).filter(
        (el) => !el.classList.contains('is-hidden')
      );
      if (visibleItems.length <= 1) return;

      const trackLeft = track.getBoundingClientRect().left;
      let closestIdx = 0;
      let minDist = Infinity;

      visibleItems.forEach((item, idx) => {
        const dist = Math.abs(item.getBoundingClientRect().left - trackLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      dotsWrap.querySelectorAll('.c-dot').forEach((d, idx) => {
        d.classList.toggle('active', idx === closestIdx);
      });
    };

    track.addEventListener('scroll', syncActiveDot, { passive: true });
    rebuild();
    return rebuild;
  };

  const rebuildPortfolio = bindCarouselDots('portfolioGrid', 'portfolioDots', 'portfolioCarouselNav', '.project-card');
  bindCarouselDots('teamGrid', 'teamDots', 'teamCarouselNav', '.team-card');

  window.addEventListener('webit:portfolioFiltered', () => {
    if (rebuildPortfolio) rebuildPortfolio();
  });
}

/* --------------------------------------------------------------------------
   8. IMPRESSUM & DATENSCHUTZ MODAL (MIT ECHTEN WEBIT-KONTAKTDATEN)
   -------------------------------------------------------------------------- */
const LEGAL_CONTENT = {
  impressum: {
    title: 'Impressum',
    html: `
      <h4>Angaben gemäß § 5 ECG &amp; § 25 MedienG</h4>
      <p>
        <strong>WebIT</strong><br />
        Felix Haindl, Laurin Müller, Tobias Bendler, Furkan Aksoy<br />
        Haydnweg 1<br />
        6380 St. Johann in Tirol<br />
        Österreich
      </p>
      <h4>Kontakt</h4>
      <p>
        Telefon: +43 660 3723284<br />
        E-Mail: ${WEBIT_EMAIL}
      </p>
      <h4>Leistungs- &amp; Steuerhinweis</h4>
      <p>
        Erstellung und Ersteinrichtung moderner Unternehmens-Webseiten zu den individuell vereinbarten Konditionen. Umsatzsteuerbefreit aufgrund der Kleinunternehmerregelung (§ 6 Abs. 1 Z 27 UStG).
      </p>
      <p>
        Laufende Drittanbieter-Kosten (insbesondere Domain-Gebühren beim jeweiligen Domain-Provider) sowie die laufende inhaltliche und technische Instandhaltung nach Übergabe obliegen dem jeweiligen Auftraggeber.
      </p>
      <h4>Haftung für Inhalte &amp; Links</h4>
      <p>
        Alle Inhalte dieser Webseite wurden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte sowie für Inhalte externer Links übernehmen wir keine Haftung.
      </p>
    `
  },
  datenschutz: {
    title: 'Datenschutzerklärung',
    html: `
      <h4>1. Verantwortliche</h4>
      <p>
        <strong>WebIT</strong> — Felix Haindl, Laurin Müller, Tobias Bendler, Furkan Aksoy<br />
        Haydnweg 1, 6380 St. Johann in Tirol, Österreich<br />
        E-Mail: ${WEBIT_EMAIL} · Telefon: +43 660 3723284
      </p>
      <h4>2. Hosting &amp; Kontaktformular</h4>
      <p>
        Diese Webseite wird über <strong>Vercel Inc.</strong> (440 N Barranca Ave #4133, Covina, CA 91723, USA) bzw. <strong>Netlify, Inc.</strong> gehostet. Beim Aufruf der Webseite erhebt der Hosting-Anbieter aus technischen Sicherheitsgründen automatisch Verbindungsdaten in sogenannten Server-Logfiles (z. B. IP-Adresse, Zeitpunkt des Zugriffs, Browsertyp).
      </p>
      <p>
        Anfragen über unser Kontaktformular werden technisch verschlüsselt an unser E-Mail-Postfach sowie unsere interne Projektverwaltung (Google Ireland Limited / Google LLC) übermittelt, damit wir Ihre Anfrage bearbeiten und beantworten können (Art. 6 Abs. 1 lit. b DSGVO – vorvertragliche Maßnahmen). Eine Datenübertragung in die USA erfolgt auf Basis des EU-US Data Privacy Frameworks bzw. von EU-Standardvertragsklauseln.
      </p>
      <h4>3. Kontaktaufnahme per E-Mail, Telefon oder WhatsApp</h4>
      <p>
        Wenn Sie per E-Mail oder Telefon Kontakt mit uns aufnehmen, verarbeiten wir Ihre angegebenen Daten ausschließlich zur Bearbeitung Ihrer Anfrage und für eventuelle Rückfragen. Eine Weitergabe an unbeteiligte Dritte erfolgt nicht.
      </p>
      <p>
        Bei einem freiwilligen Klick auf den WhatsApp-Link wird eine Verbindung zu <strong>WhatsApp Ireland Limited</strong> (4 Grand Canal Square, Dublin 2, Irland; Meta-Konzern) hergestellt. Dabei werden u. a. Ihre Telefonnummer und die von Ihnen gesendete Nachricht über WhatsApp verarbeitet.
      </p>
      <h4>4. Cookies &amp; Schriftarten</h4>
      <p>
        Diese Webseite verwendet keine Marketing- oder Tracking-Cookies und lädt keine externen Schriftarten von Google-Servern.
      </p>
      <h4>5. Ihre Rechte &amp; Beschwerderecht</h4>
      <p>
        Ihnen stehen grundsätzlich die Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch bezüglich Ihrer personenbezogenen Daten zu. Wenden Sie sich hierzu jederzeit formlos an ${WEBIT_EMAIL}.
      </p>
      <p>
        Wenn Sie glauben, dass die Verarbeitung Ihrer Daten gegen das Datenschutzrecht verstößt, können Sie sich bei der <strong>Österreichischen Datenschutzbehörde</strong> (Barichgasse 40–42, 1030 Wien, <a href="https://www.dsb.gv.at" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">dsb.gv.at</a>) beschweren.
      </p>
    `
  }
};

function initLegalModal() {
  const modal = document.getElementById('legalModal');
  const titleEl = document.getElementById('legalModalTitle');
  const bodyEl = document.getElementById('legalModalBody');
  const closeBtn = document.getElementById('closeLegalModal');
  const triggers = document.querySelectorAll('[data-legal]');
  if (!modal) return;

  let lastFocus = null;

  const openModal = (type) => {
    const doc = LEGAL_CONTENT[type];
    if (!doc) return;
    lastFocus = document.activeElement;
    titleEl.textContent = doc.title;
    bodyEl.innerHTML = doc.html;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocus) lastFocus.focus();
  };

  triggers.forEach((btn) => btn.addEventListener('click', () => openModal(btn.dataset.legal)));
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
}

/* --------------------------------------------------------------------------
   8. AKTUELLES JAHR IM FOOTER
   -------------------------------------------------------------------------- */
function initYear() {
  const y = document.getElementById('currentYear');
  if (y) y.textContent = String(new Date().getFullYear());
}
