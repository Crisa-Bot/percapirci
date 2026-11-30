  const root = document.documentElement;
  const salva = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const leggi = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  /* Luce di lettura: giorno ↔ tramonto, ricorda la scelta */
  const modi = ['giorno', 'tramonto'];
  root.dataset.mode = modi.includes(leggi('modo')) ? leggi('modo') : 'giorno';
  const btnModo = document.getElementById('modo');
  if (btnModo) btnModo.addEventListener('click', () => {
    const prossimo = modi[(modi.indexOf(root.dataset.mode) + 1) % modi.length];
    root.dataset.mode = prossimo;
    salva('modo', prossimo);
  });

  /* "disegnamolo.": appare una volta da solo, poi al passaggio o al tocco */
  const titolo = document.getElementById('titolo');
  const nota = document.getElementById('nota');
  let attesa = null;
  if (titolo && nota) {
  const mostra = resta => {
    clearTimeout(attesa);
    nota.classList.add('visibile');
    if (!resta) attesa = setTimeout(() => nota.classList.remove('visibile'), 2600);
  };
  const nascondi = () => { clearTimeout(attesa); nota.classList.remove('visibile'); };
  setTimeout(() => mostra(false), 900);
  /* mouse: compare al passaggio · dito: compare a ogni tocco e poi si richiude da sola */
  titolo.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') mostra(true); });
  titolo.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') attesa = setTimeout(nascondi, 300); });
  titolo.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') mostra(false); });
  }

  /* Ogni parola si ispessisce da sola anche al tocco */
  document.querySelectorAll('.parola').forEach(p => {
    let t = null;
    p.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      clearTimeout(t); p.classList.add('premuta');
      t = setTimeout(() => p.classList.remove('premuta'), 900);   // si sgonfia piano, come col mouse
    });
  });

  /* Titoli degli articoli: stesso principio del titolo del sito.
     La seconda riga compare una volta quando il titolo entra nello schermo,
     poi sparisce e torna al passaggio o al tocco. */
  document.querySelectorAll('.titolo-vivo').forEach(t => {
    const r = t.querySelector('.rivela');
    let tempo = null;
    const apri = resta => {
      clearTimeout(tempo); r.classList.add('visibile');
      if (!resta) tempo = setTimeout(() => r.classList.remove('visibile'), 2600);
    };
    const chiudi = () => { tempo = setTimeout(() => r.classList.remove('visibile'), 300); };
    new IntersectionObserver((voci, oss) => {
      if (voci[0].isIntersecting) { setTimeout(() => apri(false), 400); oss.disconnect(); }
    }, { threshold: 0.6 }).observe(t);
    t.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') apri(true); });
    t.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') chiudi(); });
    t.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') apri(false); });
  });

  /* Taccuino e busta si aprono anche al tocco */
  document.querySelectorAll('.invito').forEach(i => {
    i.addEventListener('touchstart', () => i.classList.add('aperto-ora'), { passive: true });
  });

  /* Indice dell'articolo: costruito dai titoletti, segna dove ti trovi */
  const corpo = document.getElementById('corpo');
  const voci = document.getElementById('voci');
  if (corpo && voci) {
    const titoli = [...corpo.querySelectorAll('h2')];
    const inizio = document.querySelector('.articolo h1');
    const tappe = [{ el: inizio, testo: 'Inizio' }].concat(titoli.map(h => ({ el: h, testo: h.textContent })));
    const indice = document.querySelector('.indice');
    const bottone = document.getElementById('apriIndice');
    const link = tappe.map((t, i) => {
      if (!t.el.id) t.el.id = 'parte-' + i;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#' + t.el.id; a.textContent = t.testo;
      a.addEventListener('click', e => {
        e.preventDefault();
        t.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        indice.classList.remove('aperto'); bottone.setAttribute('aria-expanded', 'false');
      });
      li.appendChild(a); voci.appendChild(li);
      return a;
    });
    const segna = () => {
      let attuale = 0;
      tappe.forEach((t, i) => { if (t.el.getBoundingClientRect().top < window.innerHeight * 0.35) attuale = i; });
      link.forEach((a, i) => a.classList.toggle('attiva', i === attuale));
    };
    window.addEventListener('scroll', segna, { passive: true });
    segna();
    bottone.addEventListener('click', () => {
      const aperto = indice.classList.toggle('aperto');
      bottone.setAttribute('aria-expanded', aperto ? 'true' : 'false');
    });
  }

  /* Fonti: si aprono al passaggio (computer) o al tocco */
  const fonti = document.getElementById('fonti');
  if (fonti) {
    const b = document.getElementById('apriFonti');
    b.addEventListener('click', () => {
      const aperte = fonti.classList.toggle('aperte');
      b.setAttribute('aria-expanded', aperte ? 'true' : 'false');
      const ind = document.querySelector('.indice');
      if (aperte && ind) ind.classList.remove('aperto');
    });
  }

  /* Footer: "scrivimi." compare una volta quando arrivi in fondo, poi al passaggio o al tocco.
     Cliccandolo prova ad aprire la posta e, siccome spesso non c'è un programma di posta impostato,
     mostra anche l'indirizzo e lo copia. */
  const fraseFine = document.getElementById('fraseFine');
  const scrivimi = document.getElementById('scrivimi');
  const indirizzo = document.getElementById('indirizzo');
  if (fraseFine && scrivimi) {
    let t = null;
    const apri = resta => { clearTimeout(t); scrivimi.classList.add('visibile'); if (!resta) t = setTimeout(() => scrivimi.classList.remove('visibile'), 2600); };
    new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { setTimeout(() => apri(false), 400); o.disconnect(); } }, { threshold: 0.8 }).observe(fraseFine);
    fraseFine.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') apri(true); });
    fraseFine.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') t = setTimeout(() => scrivimi.classList.remove('visibile'), 400); });
    /* dito: ogni tocco sulla frase fa ricomparire "scrivimi." per qualche secondo */
    fraseFine.addEventListener('pointerup', e => {
      if (e.pointerType === 'mouse' || e.target.closest('.scrivimi')) return;
      clearTimeout(t); scrivimi.classList.add('visibile');
      t = setTimeout(() => scrivimi.classList.remove('visibile'), 4000);
    });
    fraseFine.addEventListener('click', e => {
      if (!e.target.closest('.scrivimi')) { e.preventDefault(); return; }
      if (!indirizzo) return;                          // clic su "scrivimi.": apre la posta se c'è, e intanto mostra e copia l'indirizzo
      const mail = indirizzo.dataset.mail, nota = indirizzo.querySelector('i');
      nota.textContent = '';
      try { navigator.clipboard.writeText(mail).then(() => { nota.textContent = '· copiato'; }, () => {}); } catch (err) {}
      indirizzo.classList.add('visibile');
      clearTimeout(indirizzo._t);
      indirizzo._t = setTimeout(() => indirizzo.classList.remove('visibile'), 8000);
    });
  }


  /* ---------------------------------------------------------------- le scene
     Stop motion: ogni figura ha i suoi fotogrammi, se ne vede uno alla volta.
     Partono una volta da sole quando entrano nello schermo, poi al passaggio (computer) o al tocco (telefono). */
  const fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const posa = (figura, n) => {
    if (!figura) return;
    figura.querySelectorAll('img').forEach((img, i) => img.classList.toggle('attivo', i === n - 1));
  };
  const quandoSiVede = (el, fai) => new IntersectionObserver((v, o) => {
    if (v[0].isIntersecting) { o.disconnect(); setTimeout(fai, 700); }
  }, { threshold: 0.4 }).observe(el);

  /* Soglia: io disegno, Milo aspetta. Ognuno risponde da solo, subito, al passaggio o al tocco.
     Fotogrammi — io: 1 disegno, 2 matita, 3 guardo Milo · Milo: 1 dorme, 2 testa alzata, 3 orecchio alzato */
  const soglia = document.getElementById('scenaSoglia');
  if (soglia && !fermo) {
    const io = soglia.querySelector('.giacomo');
    const milo = soglia.querySelector('.milo');
    let ioOcc = false, miloOcc = false, sveglio = false, sopra = false, chiudi = null;
    let tocchiMilo = 0, tempoMilo = 0, tocchiIo = 0, tempoIo = 0, ultimoOrecchio = 0;

    const disegna = () => {
      clearTimeout(chiudi);
      soglia.classList.add('disegna');
      chiudi = setTimeout(function via() {
        if (sopra) { chiudi = setTimeout(via, 1500); return; }
        soglia.classList.remove('disegna');
      }, 4200);
    };
    const scarabocchia = (volte = 6) => {
      if (ioOcc) return;
      ioOcc = true;
      for (let i = 0; i < volte; i++) setTimeout(() => posa(io, i % 2 ? 1 : 2), i * 240);
      setTimeout(() => { posa(io, 1); ioOcc = false; }, volte * 240);
    };
    const guardaMilo = () => {
      if (ioOcc) return;
      ioOcc = true; posa(io, 3);
      setTimeout(() => { posa(io, 1); ioOcc = false; }, 1500);
    };
    const orecchio = () => {
      if (miloOcc || sveglio) return;
      const ora = Date.now();
      if (ora - ultimoOrecchio < 700) return;
      ultimoOrecchio = ora; miloOcc = true;
      posa(milo, 3);
      setTimeout(() => posa(milo, 1), 220);
      if (Math.random() < 0.5) {                      // a volte lo scatto è doppio
        setTimeout(() => posa(milo, 3), 420);
        setTimeout(() => posa(milo, 1), 600);
      }
      setTimeout(() => { miloOcc = false; }, 650);
    };
    const sveglia = () => {
      if (sveglio) return;
      sveglio = true; miloOcc = true;
      posa(milo, 2);
      setTimeout(guardaMilo, 500);                    // e io mi giro verso di lui
      setTimeout(() => { posa(milo, 1); sveglio = false; miloOcc = false; }, 2300);
    };

    /* un solo gesto per tocco: col mouse basta passarci sopra, col dito si tocca */
    const quando = (el, fai) => {
      el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') fai(); });
      el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') fai(); });
    };
    quando(milo, () => {                              // primo passaggio: l'orecchio; il secondo lo sveglia
      disegna();
      const ora = Date.now();
      tocchiMilo = ora - tempoMilo < 2500 ? tocchiMilo + 1 : 1; tempoMilo = ora;
      if (tocchiMilo >= 2) { sveglia(); tocchiMilo = 0; } else orecchio();
    });
    quando(io, () => {                                // passaggio: disegno; il secondo: guardo Milo
      const ora = Date.now();
      tocchiIo = ora - tempoIo < 2500 ? tocchiIo + 1 : 1; tempoIo = ora;
      disegna();
      if (tocchiIo >= 2) { guardaMilo(); setTimeout(orecchio, 300); tocchiIo = 0; } else scarabocchia();
    });
    [io, milo].forEach(f => {                         // lo schizzo resta finché sei su uno dei due
      f.addEventListener('pointerenter', () => { sopra = true; });
      f.addEventListener('pointerleave', () => { sopra = false; });
    });

    /* il mouse che si avvicina a Milo gli fa muovere l'orecchio */
    soglia.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = milo.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < r.width * 1.1 && Date.now() - ultimoOrecchio > 1600) orecchio();
    });

    /* la prima volta che la scena si vede: si disegna, Milo si sveglia, ci guardiamo */
    quandoSiVede(soglia, () => {
      disegna(); scarabocchia(10);
      setTimeout(sveglia, 2600);
    });
    /* ogni tanto, da solo, Milo muove l'orecchio nel sonno */
    (function sonno() {
      setTimeout(() => { if (!document.hidden) orecchio(); sonno(); }, 7000 + Math.random() * 7000);
    })();
  }

  /* Blog: il plastico fa un giro su se stesso */
  const blog = document.getElementById('scenaBlog');
  if (blog && !fermo) {
    const plastico = blog.querySelector('.plastico');
    const quanti = plastico.querySelectorAll('img').length;
    let gira = false;
    const giro = () => {
      if (gira) return;
      gira = true;
      for (let i = 1; i <= quanti; i++) setTimeout(() => posa(plastico, (i % quanti) + 1), i * 110);
      setTimeout(() => { posa(plastico, 1); gira = false; }, (quanti + 1) * 110);
    };
    quandoSiVede(blog, giro);
    blog.addEventListener('mouseenter', giro);
    blog.addEventListener('touchstart', giro, { passive: true });
  }

/* Iscrizione alla newsletter: "Iscriviti" apre il riquadro; il modulo va a Buttondown in una scheda nuova */
(function () {
  const apri = document.getElementById('apriIscrizione');
  const box = document.getElementById('iscrizione');
  if (!apri || !box) return;
  const chiudiBtn = document.getElementById('chiudiIscrizione');
  const modulo = document.getElementById('moduloIscrizione');
  const fatto = document.getElementById('iscrFatto');
  const campo = document.getElementById('iscrMail');
  const mostra = () => {
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add('aperta'));
    apri.classList.add('aperto-ora'); apri.setAttribute('aria-expanded', 'true');
    setTimeout(() => { if (!modulo.hidden) campo.focus({ preventScroll: true }); }, 120);
  };
  const nascondi = () => {
    box.classList.remove('aperta');
    apri.classList.remove('aperto-ora'); apri.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!box.classList.contains('aperta')) box.hidden = true; }, 260);
  };
  apri.addEventListener('click', e => { e.preventDefault(); box.hidden ? mostra() : nascondi(); });
  chiudiBtn.addEventListener('click', nascondi);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { nascondi(); apri.focus(); } });
  document.addEventListener('pointerdown', e => {
    if (!box.hidden && !box.contains(e.target) && !apri.contains(e.target)) nascondi();
  });
  modulo.addEventListener('submit', () => {
    // il modulo parte verso Buttondown (scheda nuova); qui diciamo cosa succede dopo
    setTimeout(() => { modulo.hidden = true; fatto.hidden = false; }, 50);
  });
  if (location.hash === '#iscrizione') mostra();   // link diretto all'iscrizione, utile per le storie
})();

