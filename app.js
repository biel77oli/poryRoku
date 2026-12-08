/* Pory roku - logika quizu. Pytania są w pliku pytania.js. */
(function () {
  'use strict';

  var MOTYWY = ['zima', 'wiosna', 'lato', 'jesien'];
  var MOTYW_START = 'wiosna';
  var MOTYW_KONIEC = 'lato';

  function $(id) { return document.getElementById(id); }

  var el = {
    tlo: $('tlo'),
    wstecz: $('wstecz'),
    postep: $('postep'),
    numer: $('numer'),
    tor: $('tor'),
    wypelnienie: $('wypelnienie'),
    dzwiek: $('dzwiek'),
    dzwiekIkona: $('dzwiek-ikona'),
    muzyka: $('muzyka'),
    pelnyEkran: $('pelny-ekran'),
    start: $('ekran-start'),
    pytanie: $('ekran-pytanie'),
    koniec: $('ekran-koniec'),
    startBtn: $('start'),
    tresc: $('tresc'),
    odpowiedzi: $('odpowiedzi'),
    info: $('info'),
    dalej: $('dalej'),
    koniecTytul: $('koniec-tytul'),
    wynik: $('wynik'),
    gwiazdki: $('gwiazdki'),
    pochwala: $('pochwala'),
    odNowa: $('od-nowa'),
    konfetti: $('konfetti')
  };

  /* ---------------------------------------------------------- dane */

  var PYT = window.PYTANIA;

  /* Nauczyciel może napisać "wyjaśnienie" z polskimi literami. */
  if (Array.isArray(PYT)) {
    PYT.forEach(function (p) {
      if (p && !p.wyjasnienie && p['wyjaśnienie']) { p.wyjasnienie = p['wyjaśnienie']; }
    });
  }

  function sprawdzDane(dane) {
    if (!Array.isArray(dane) || dane.length === 0) {
      return 'Brak listy pytań (PYTANIA).';
    }
    for (var i = 0; i < dane.length; i++) {
      var p = dane[i];
      var nr = 'Pytanie ' + (i + 1) + ': ';
      if (!p || typeof p.pytanie !== 'string' || !p.pytanie) { return nr + 'brakuje treści pytania.'; }
      if (!Array.isArray(p.odpowiedzi) || p.odpowiedzi.length < 2 || p.odpowiedzi.length > 4) {
        return nr + 'potrzeba od 2 do 4 odpowiedzi.';
      }
      if (typeof p.poprawna !== 'number' || p.poprawna % 1 !== 0 || p.poprawna < 1 || p.poprawna > p.odpowiedzi.length) {
        return nr + 'pole "poprawna" musi być numerem odpowiedzi (od 1).';
      }
      if (MOTYWY.indexOf(p.motyw) === -1) { return nr + 'nieznany motyw (zima, wiosna, lato, jesien).'; }
      if (typeof p.wyjasnienie !== 'string' || !p.wyjasnienie) { return nr + 'brakuje wyjaśnienia.'; }
    }
    return '';
  }

  var blad = sprawdzDane(PYT);
  if (blad) {
    document.getElementById('ekran-start').innerHTML = '';
    var komunikat = document.createElement('p');
    komunikat.className = 'podtytul';
    komunikat.textContent = 'Błąd w pliku pytania.js. ' + blad;
    document.getElementById('ekran-start').appendChild(komunikat);
    return;
  }

  var N = PYT.length;

  /* ---------------------------------------------------------- stan */

  var stan;

  function nowyStan() {
    var odp = [];
    for (var i = 0; i < N; i++) { odp.push({ bledne: [], rozwiazane: false }); }
    return { ekran: 'start', nr: 0, odp: odp, fanfara: false };
  }

  function liczGwiazdki() {
    var g = 0;
    for (var i = 0; i < N; i++) {
      if (stan.odp[i].rozwiazane && stan.odp[i].bledne.length === 0) { g++; }
    }
    return g;
  }

  /* ---------------------------------------------------------- dźwięk */

  var Dzwiek = {
    ctx: null,
    wyciszony: false,

    odblokuj: function () {
      try {
        if (!this.ctx) {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) { return; }
          this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') {
          var obietnica = this.ctx.resume();
          if (obietnica && obietnica.catch) { obietnica.catch(function () {}); }
        }
      } catch (e) { /* brak dźwięku nie psuje quizu */ }
    },

    ton: function (czest, start, czas, typ, glosnosc) {
      var c = this.ctx;
      var o = c.createOscillator();
      var g = c.createGain();
      var t0 = c.currentTime + start;
      o.type = typ;
      o.frequency.setValueAtTime(czest, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(glosnosc, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + czas);
      o.connect(g);
      g.connect(c.destination);
      o.start(t0);
      o.stop(t0 + czas + 0.05);
    },

    graj: function (zestaw) {
      if (this.wyciszony) { return; }
      try {
        this.odblokuj();
        if (!this.ctx) { return; }
        var koniec = 0;
        for (var i = 0; i < zestaw.length; i++) {
          var n = zestaw[i];
          this.ton(n[0], n[1], n[2], n[3], n[4]);
          koniec = Math.max(koniec, n[1] + n[2]);
        }
        Muzyka.przycisz(koniec + 0.2);
      } catch (e) { /* ignorujemy */ }
    },

    dobra: function () {
      this.graj([[659, 0, 0.18, 'sine', 0.25], [880, 0.12, 0.3, 'sine', 0.25], [1319, 0.12, 0.3, 'sine', 0.08]]);
    },

    zla: function () {
      this.graj([[261, 0, 0.22, 'triangle', 0.22], [196, 0.18, 0.35, 'triangle', 0.22]]);
    },

    fanfara: function () {
      var C = 523, E = 659, G = 784, C2 = 1047;
      this.graj([
        [C, 0, 0.16, 'square', 0.1], [C, 0.18, 0.16, 'square', 0.1],
        [C, 0.36, 0.16, 'square', 0.1], [G, 0.54, 0.4, 'square', 0.1],
        [E, 0.54, 0.4, 'triangle', 0.18],
        [E, 1.0, 0.16, 'square', 0.1], [G, 1.18, 0.16, 'square', 0.1],
        [C2, 1.36, 0.8, 'square', 0.1], [G, 1.36, 0.8, 'triangle', 0.18], [C, 1.36, 0.8, 'triangle', 0.18]
      ]);
    }
  };

  /* ---------------------------------------------------------- muzyka w tle */

  /* Spokojna melodia w stylu pozytywki: C-dur, pentatonika, metrum 3/4, 72 BPM.
     Osiem fraz (po 4 takty, razem 80 s), a co obieg zmienia się kolejność fraz
     i wzór akompaniamentu. Nuty planowane są z wyprzedzeniem zegarem AudioContext. */
  var MUZ_BIT = 60 / 72;          /* jedna miara (ćwierćnuta), s */
  var MUZ_WYPRZEDZENIE = 1.2;     /* ile sekund nut planujemy naprzód */
  var MUZ_KROK_ZEGARA = 150;      /* co ile ms sprawdzamy, czy planować nowe nuty */
  var MUZ_POZIOM = 0.036;         /* ogólna głośność muzyki (efekty są kilka razy głośniejsze) */
  var MUZ_PRZYCISZENIE = 0.2;     /* mnożnik głośności podczas efektów */

  var MUZ_AKORDY = {
    C:  { bas: 48, ton: [60, 64, 67] },
    Am: { bas: 45, ton: [60, 64, 69] },
    F:  { bas: 41, ton: [60, 65, 69] },
    G:  { bas: 43, ton: [59, 62, 67] }
  };

  /* Takt = lista [nuta MIDI (0 = pauza), długość w miarach], razem 3 miary. */
  var MUZ_FRAZY = {
    p1: { a: ['C', 'Am', 'F', 'G'],
          t: [[[76, 1.5], [79, 0.5], [76, 1]], [[81, 1], [79, 1], [76, 1]], [[74, 1.5], [72, 0.5], [69, 1]], [[74, 2], [0, 1]]] },
    p2: { a: ['C', 'Am', 'G', 'C'],
          t: [[[79, 1], [76, 1], [72, 1]], [[76, 1.5], [74, 0.5], [72, 1]], [[74, 1], [72, 1], [67, 1]], [[72, 3]]] },
    p3: { a: ['F', 'C', 'G', 'G'],
          t: [[[81, 1.5], [79, 0.5], [81, 1]], [[84, 1], [81, 1], [79, 1]], [[79, 1], [76, 0.5], [74, 0.5], [76, 1]], [[74, 2], [0, 1]]] },
    p4: { a: ['C', 'Am', 'F', 'G'],
          t: [[[76, 1], [79, 0.5], [81, 0.5], [79, 1]], [[76, 1], [79, 1], [81, 1]], [[81, 1], [79, 0.5], [76, 0.5], [74, 1]], [[74, 1], [72, 0.5], [74, 0.5], [0, 1]]] },
    p5: { a: ['C', 'Am', 'G', 'C'],
          t: [[[84, 1.5], [81, 0.5], [79, 1]], [[81, 1], [76, 1], [79, 1]], [[74, 1], [79, 1], [76, 1]], [[72, 3]]] },
    p6: { a: ['C', 'F', 'C', 'G'],
          t: [[[67, 1], [72, 1], [76, 1]], [[74, 1.5], [72, 0.5], [69, 1]], [[79, 1.5], [76, 0.5], [72, 1]], [[74, 2], [0, 1]]] }
  };

  /* Pytanie (kończy się na G), odpowiedź (kończy się na C): kolejność par zostaje zachowana. */
  var MUZ_KOLEJNOSC = ['p1', 'p2', 'p4', 'p5', 'p3', 'p2', 'p6', 'p5'];
  var MUZ_WZORY = [[1, 2], [0, 2], [2, 1], [0, 1]];   /* które dźwięki akordu grają na 2. i 3. mierze */

  function muzHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* Buduje listę zdarzeń jednego obiegu (80 s), posortowaną po czasie (w miarach). */
  function muzZbudujObieg(obieg) {
    var zd = [];
    var poz = 0;
    var przesun = 2 * (obieg % 4);
    for (var i = 0; i < MUZ_KOLEJNOSC.length; i++) {
      var f = MUZ_FRAZY[MUZ_KOLEJNOSC[(i + przesun) % MUZ_KOLEJNOSC.length]];
      var wzor = MUZ_WZORY[(i + obieg) % MUZ_WZORY.length];
      for (var b = 0; b < 4; b++) {
        var ak = MUZ_AKORDY[f.a[b]];
        zd.push({ t: poz, typ: 'b', m: ak.bas, takt: true });
        zd.push({ t: poz + 1, typ: 'a', m: ak.ton[wzor[0]] });
        zd.push({ t: poz + 2, typ: 'a', m: ak.ton[wzor[1]] });
        var q = poz;
        for (var k = 0; k < f.t[b].length; k++) {
          var n = f.t[b][k];
          if (n[0]) { zd.push({ t: q, typ: 'm', m: n[0], d: n[1] }); }
          q += n[1];
        }
        poz += 3;
      }
    }
    for (var j = 0; j < zd.length; j++) { zd[j].i = j; }
    zd.sort(function (x, y) { return x.t - y.t || x.i - y.i; });
    return { zd: zd, dl: poz };
  }

  function ekranUkryty() {
    return document.hidden === true || document.visibilityState === 'hidden';
  }

  var Muzyka = {
    zaczeta: false,        /* po kliknięciu "Zaczynamy!" */
    wylaczona: false,      /* wybór przyciskiem "Muzyka" */
    byla: false,           /* czy muzyka już raz weszła (dłuższe pierwsze wejście) */
    miks: null,            /* węzeł bieżącej sesji (wejście i wyjście z wyciszeniem) */
    filtr: null,
    przyciszenie: null,    /* węzeł przyciszania na czas efektów */
    glosy: [],
    zegar: null,
    obieg: 0,
    zd: null,
    dl: 0,
    idx: 0,
    start: 0,
    wyrownaj: true,

    /* Stan wynikowy: czy muzyka ma teraz grać. */
    odswiez: function () {
      try {
        var powinna = this.zaczeta && !this.wylaczona && !Dzwiek.wyciszony && !ekranUkryty();
        if (powinna && !this.miks) {
          this.uruchom();
        } else if (!powinna && this.miks) {
          this.zatrzymaj();
        }
      } catch (e) { /* brak muzyki nie psuje quizu */ }
    },

    zacznij: function () {
      this.zaczeta = true;
      Dzwiek.odblokuj();
      this.odswiez();
    },

    uruchom: function () {
      Dzwiek.odblokuj();
      var c = Dzwiek.ctx;
      if (!c) { return; }
      if (!this.przyciszenie) {
        var filtr = c.createBiquadFilter();
        filtr.type = 'lowpass';
        filtr.frequency.value = 3000;
        var przy = c.createGain();
        filtr.connect(przy);
        przy.connect(c.destination);
        this.filtr = filtr;
        this.przyciszenie = przy;
      }
      if (!this.zd) {
        var o = muzZbudujObieg(this.obieg);
        this.zd = o.zd;
        this.dl = o.dl;
        this.idx = 0;
      }
      var miks = c.createGain();
      var t = c.currentTime;
      miks.gain.setValueAtTime(0, t);
      miks.gain.linearRampToValueAtTime(1, t + (this.byla ? 1 : 2));
      miks.connect(this.filtr);
      this.byla = true;
      this.miks = miks;
      this.wyrownaj = true;
      var self = this;
      this.zegar = setInterval(function () { self.planuj(); }, MUZ_KROK_ZEGARA);
      this.planuj();
    },

    /* Płynnie wycisza bieżącą sesję i porzuca nuty zaplanowane na później. */
    zatrzymaj: function () {
      var m = this.miks;
      this.miks = null;
      if (this.zegar) { clearInterval(this.zegar); this.zegar = null; }
      var c = Dzwiek.ctx;
      if (!m || !c) { return; }
      var t = c.currentTime;
      var koniec = t + 0.35;
      try {
        m.gain.cancelScheduledValues(t);
        m.gain.setValueAtTime(m.gain.value, t);
        m.gain.linearRampToValueAtTime(0, t + 0.3);
      } catch (e) { /* ignorujemy */ }
      for (var i = 0; i < this.glosy.length; i++) {
        if (this.glosy[i].miks === m) {
          try { this.glosy[i].o.stop(koniec); } catch (e2) { /* ignorujemy */ }
        }
      }
      setTimeout(function () {
        try { m.disconnect(); } catch (e3) { /* ignorujemy */ }
      }, 600);
    },

    /* Planuje nuty na najbliższe MUZ_WYPRZEDZENIE sekund według zegara AudioContext. */
    planuj: function () {
      try {
        var c = Dzwiek.ctx;
        if (!c || !this.miks || c.state !== 'running') { return; }
        var teraz = c.currentTime;
        if (this.wyrownaj) { this.wyrownajDoTaktu(teraz); }
        var horyzont = teraz + MUZ_WYPRZEDZENIE;
        for (var licznik = 0; licznik < 64; licznik++) {
          var e = this.zd[this.idx];
          var t = this.start + e.t * MUZ_BIT;
          if (t > horyzont) { break; }
          if (t >= teraz - 0.05) { this.zagraj(e, t); }   /* spóźnionych nut nie nadrabiamy */
          this.idx++;
          if (this.idx >= this.zd.length) { this.nastepnyObieg(this.start + this.dl * MUZ_BIT); }
        }
      } catch (e2) { /* ignorujemy */ }
    },

    nastepnyObieg: function (start) {
      this.obieg++;
      var o = muzZbudujObieg(this.obieg);
      this.zd = o.zd;
      this.dl = o.dl;
      this.idx = 0;
      this.start = start;
    },

    /* Po starcie lub wznowieniu zaczynamy od początku najbliższego taktu, bez nadrabiania. */
    wyrownajDoTaktu: function (teraz) {
      this.wyrownaj = false;
      var j = this.idx;
      while (j < this.zd.length && !this.zd[j].takt) { j++; }
      if (j >= this.zd.length) {
        this.nastepnyObieg(teraz + 0.15);
      } else {
        this.idx = j;
        this.start = teraz + 0.15 - this.zd[j].t * MUZ_BIT;
      }
    },

    zagraj: function (e, t) {
      var f = muzHz(e.m);
      var wariant = 0.9 + Math.random() * 0.2;
      if (e.typ === 'm') {
        var pocz = t + (Math.random() - 0.5) * 0.02;
        var dl = Math.min(3.2, 0.9 + e.d * MUZ_BIT * 1.3);
        this.nuta(f, pocz, dl, 'sine', 1 * wariant);
        this.nuta(f * 2, pocz, dl * 0.45, 'sine', 0.18 * wariant);
      } else if (e.typ === 'b') {
        this.nuta(f, t, 2.4, 'sine', 0.55);
      } else {
        this.nuta(f, t, 1.3, 'triangle', 0.28 * wariant);
      }
    },

    /* Jeden dźwięk: łagodny atak, wybrzmiewanie, po zakończeniu węzły są odłączane. */
    nuta: function (czest, t0, dl, typ, amp) {
      var c = Dzwiek.ctx;
      var miks = this.miks;
      var o = c.createOscillator();
      var g = c.createGain();
      var atak = 0.025;
      var szczyt = amp * MUZ_POZIOM;
      o.type = typ;
      o.frequency.setValueAtTime(czest, t0);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(szczyt, t0 + atak);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + atak + dl);
      g.gain.setValueAtTime(0, t0 + atak + dl + 0.01);
      o.connect(g);
      g.connect(miks);
      var wpis = { o: o, miks: miks };
      this.glosy.push(wpis);
      var lista = this.glosy;
      o.onended = function () {
        try { o.disconnect(); g.disconnect(); } catch (e) { /* ignorujemy */ }
        var i = lista.indexOf(wpis);
        if (i !== -1) { lista.splice(i, 1); }
      };
      o.start(t0);
      o.stop(t0 + atak + dl + 0.05);
    },

    /* Na czas efektu (dobra/zła odpowiedź, fanfara) muzyka cichnie i płynnie wraca. */
    przycisz: function (sek) {
      try {
        var c = Dzwiek.ctx;
        if (!c || !this.przyciszenie) { return; }
        var p = this.przyciszenie.gain;
        var t = c.currentTime;
        p.cancelScheduledValues(t);
        p.setValueAtTime(p.value, t);
        p.setTargetAtTime(MUZ_PRZYCISZENIE, t, 0.06);
        p.setTargetAtTime(1, t + sek, 0.5);
      } catch (e) { /* ignorujemy */ }
    }
  };

  function ustawIkoneDzwieku() {
    el.dzwiekIkona.textContent = Dzwiek.wyciszony ? '🔇' : '🔊';
    el.dzwiek.setAttribute('aria-pressed', Dzwiek.wyciszony ? 'true' : 'false');
    el.dzwiek.setAttribute('aria-label', Dzwiek.wyciszony ? 'Włącz dźwięk' : 'Wyłącz dźwięk');
  }

  function ustawPrzyciskMuzyki() {
    el.muzyka.setAttribute('aria-pressed', Muzyka.wylaczona ? 'true' : 'false');
    el.muzyka.setAttribute('aria-label', Muzyka.wylaczona ? 'Włącz muzykę' : 'Wyłącz muzykę');
  }

  /* ---------------------------------------------------------- tło */

  var warstwy = {};

  function los(a, b) { return a + Math.random() * (b - a); }

  function dodajCzastki(warstwa, znaki, ile, rozmiarOd, rozmiarDo, czasOd, czasDo) {
    for (var i = 0; i < ile; i++) {
      var s = document.createElement('span');
      s.className = 'czastka';
      s.textContent = znaki[i % znaki.length];
      s.style.setProperty('--x', los(0, 98).toFixed(1) + '%');
      s.style.setProperty('--r', los(rozmiarOd, rozmiarDo).toFixed(0) + 'px');
      s.style.setProperty('--t', los(czasOd, czasDo).toFixed(1) + 's');
      s.style.setProperty('--op', (-los(0, czasDo)).toFixed(1) + 's');
      s.style.setProperty('--dx', los(-60, 60).toFixed(0) + 'px');
      warstwa.appendChild(s);
    }
  }

  function dodajDiv(warstwa, klasa, wlasciwosci) {
    var d = document.createElement('div');
    d.className = klasa;
    if (wlasciwosci) {
      for (var k in wlasciwosci) {
        if (Object.prototype.hasOwnProperty.call(wlasciwosci, k)) { d.style.setProperty(k, wlasciwosci[k]); }
      }
    }
    warstwa.appendChild(d);
    return d;
  }

  function dodajKwiaty(warstwa, znaki, ile) {
    for (var i = 0; i < ile; i++) {
      var k = dodajDiv(warstwa, 'kwiat', {
        '--x': los(2, 96).toFixed(1) + '%',
        '--b': los(0.5, 9).toFixed(1) + 'vh',
        '--r': los(22, 38).toFixed(0) + 'px'
      });
      k.textContent = znaki[i % znaki.length];
    }
  }

  function zbudujTlo() {
    MOTYWY.forEach(function (m) {
      var w = dodajDiv(el.tlo, 'warstwa ' + m);
      warstwy[m] = w;
      if (m === 'zima') {
        dodajDiv(w, 'wzgorze b');
        dodajDiv(w, 'wzgorze a');
        dodajCzastki(w, ['❄', '❅', '❆'], 26, 16, 38, 8, 16);
      } else if (m === 'wiosna') {
        dodajDiv(w, 'wzgorze b');
        dodajDiv(w, 'wzgorze a');
        dodajKwiaty(w, ['🌷', '🌼', '🌻', '🌸'], 12);
        dodajCzastki(w, ['🌸', '🌼'], 14, 20, 34, 9, 18);
      } else if (m === 'lato') {
        dodajDiv(w, 'slonce');
        dodajDiv(w, 'chmura', { '--y': '14vh', '--w': '26vw', '--t': '70s', '--op': '-20s' });
        dodajDiv(w, 'chmura', { '--y': '34vh', '--w': '18vw', '--t': '95s', '--op': '-60s' });
        dodajDiv(w, 'wzgorze b');
        dodajDiv(w, 'wzgorze a');
        dodajKwiaty(w, ['🌻', '🌼'], 8);
        var mot = ['🦋', '🐝', '🦋'];
        for (var i = 0; i < 3; i++) {
          var b = dodajDiv(w, 'motyl', {
            '--y': (25 + i * 18) + 'vh',
            '--r': '30px',
            '--t': (26 + i * 7) + 's',
            '--op': (-i * 9) + 's'
          });
          b.textContent = mot[i];
        }
      } else {
        dodajDiv(w, 'wzgorze b');
        dodajDiv(w, 'wzgorze a');
        dodajKwiaty(w, ['🍄', '🍂'], 8);
        dodajCzastki(w, ['🍂', '🍁', '🍃'], 22, 22, 42, 9, 18);
      }
    });
  }

  function ustawMotyw(m) {
    MOTYWY.forEach(function (nazwa) {
      warstwy[nazwa].classList.toggle('aktywna', nazwa === m);
    });
  }

  function zbudujKonfetti() {
    dodajCzastki(el.konfetti, ['🎉', '⭐', '✨', '🎊', '⭐'], 24, 20, 40, 5, 10);
  }

  /* ---------------------------------------------------------- ekrany */

  function pokazEkran(nazwa) {
    stan.ekran = nazwa;
    el.start.hidden = nazwa !== 'start';
    el.pytanie.hidden = nazwa !== 'pytanie';
    el.koniec.hidden = nazwa !== 'koniec';
    var aktywny = el[nazwa];
    aktywny.classList.remove('wejscie');
    void aktywny.offsetWidth;
    aktywny.classList.add('wejscie');
    odswiezPasek();
  }

  function odswiezPasek() {
    var naStarcie = stan.ekran === 'start';
    el.postep.classList.toggle('ukryty', naStarcie);
    el.wstecz.classList.toggle('ukryty', naStarcie || (stan.ekran === 'pytanie' && stan.nr === 0));
    el.wstecz.disabled = el.wstecz.classList.contains('ukryty');

    var ile;
    if (stan.ekran === 'koniec') {
      el.numer.textContent = 'Koniec quizu';
      ile = N;
    } else {
      el.numer.textContent = 'Pytanie ' + (stan.nr + 1) + ' z ' + N;
      ile = stan.nr + 1;
    }
    el.wypelnienie.style.width = (ile / N * 100) + '%';
    el.tor.setAttribute('aria-valuemax', String(N));
    el.tor.setAttribute('aria-valuenow', String(ile));
    el.tor.setAttribute('aria-valuetext', el.numer.textContent);
  }

  /* ---------------------------------------------------------- pytania */

  function czyscInfo() {
    el.info.textContent = '';
    el.info.className = 'info';
  }

  function ustawInfo(typ, nodeTresc) {
    el.info.className = 'info ' + typ;
    el.info.textContent = '';
    var znaczek = document.createElement('span');
    znaczek.className = 'znaczek';
    znaczek.setAttribute('aria-hidden', 'true');
    znaczek.textContent = typ === 'dobrze' ? '✓' : '✗';
    var tekst = document.createElement('span');
    tekst.appendChild(nodeTresc);
    el.info.appendChild(znaczek);
    el.info.appendChild(tekst);
  }

  function infoDobre(pierwszaProba, wyjasnienie) {
    var frag = document.createDocumentFragment();
    var mocny = document.createElement('strong');
    mocny.textContent = pierwszaProba ? 'Brawo, gwiazdka! ⭐ ' : 'Dobrze! ';
    frag.appendChild(mocny);
    frag.appendChild(document.createTextNode(wyjasnienie));
    return frag;
  }

  function infoZle() {
    var frag = document.createDocumentFragment();
    var mocny = document.createElement('strong');
    mocny.textContent = 'Spróbujcie jeszcze raz!';
    frag.appendChild(mocny);
    return frag;
  }

  function zbudujOdpowiedzi(p) {
    el.odpowiedzi.textContent = '';
    el.odpowiedzi.setAttribute('data-liczba', String(p.odpowiedzi.length));
    p.odpowiedzi.forEach(function (tekst, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'odp';
      b.setAttribute('data-i', String(i));
      var znak = document.createElement('span');
      znak.className = 'znak';
      znak.setAttribute('aria-hidden', 'true');
      znak.textContent = String(i + 1);
      var t = document.createElement('span');
      t.className = 'tekst';
      t.textContent = tekst;
      var ikona = document.createElement('span');
      ikona.className = 'ikona';
      ikona.setAttribute('aria-hidden', 'true');
      var sr = document.createElement('span');
      sr.className = 'sr';
      b.appendChild(znak);
      b.appendChild(t);
      b.appendChild(ikona);
      b.appendChild(sr);
      b.addEventListener('click', function () { wybierz(i); });
      b.addEventListener('animationend', function (e) {
        if (e.target === b) { b.classList.remove('animuj'); }
      });
      el.odpowiedzi.appendChild(b);
    });
  }

  /* Ustawia wygląd przycisków wg zapamiętanego stanu pytania. */
  function odswiezPrzyciski() {
    var p = PYT[stan.nr];
    var s = stan.odp[stan.nr];
    var przyciski = el.odpowiedzi.children;
    for (var i = 0; i < przyciski.length; i++) {
      var b = przyciski[i];
      var ikona = b.querySelector('.ikona');
      var sr = b.querySelector('.sr');
      var bledna = s.bledne.indexOf(i) !== -1;
      var poprawna = i === p.poprawna - 1;
      b.classList.remove('dobrze', 'zle', 'zablokowana');
      ikona.textContent = '';
      sr.textContent = '';
      if (s.rozwiazane && poprawna) {
        b.classList.add('dobrze');
        ikona.textContent = '✓';
        sr.textContent = ' - dobra odpowiedź';
        b.disabled = true;
      } else if (bledna) {
        b.classList.add('zle');
        ikona.textContent = '✗';
        sr.textContent = ' - zła odpowiedź';
        b.disabled = true;
      } else if (s.rozwiazane) {
        b.classList.add('zablokowana');
        b.disabled = true;
      } else {
        b.disabled = false;
      }
    }
    el.dalej.classList.toggle('widoczny', s.rozwiazane);
    el.dalej.disabled = !s.rozwiazane;
  }

  function renderPytanie() {
    var p = PYT[stan.nr];
    var s = stan.odp[stan.nr];
    ustawMotyw(p.motyw);
    el.tresc.textContent = p.pytanie;
    zbudujOdpowiedzi(p);
    odswiezPrzyciski();
    el.dalej.firstChild.nodeValue = (stan.nr === N - 1) ? 'Zobacz wynik ' : 'Dalej ';

    if (s.rozwiazane) {
      ustawInfo('dobrze', infoDobre(s.bledne.length === 0, p.wyjasnienie));
    } else if (s.bledne.length) {
      ustawInfo('zle', infoZle());
    } else {
      czyscInfo();
    }
    pokazEkran('pytanie');
    el.tresc.focus({ preventScroll: true });
  }

  function wybierz(i) {
    if (stan.ekran !== 'pytanie') { return; }
    var p = PYT[stan.nr];
    var s = stan.odp[stan.nr];
    if (s.rozwiazane || i < 0 || i >= p.odpowiedzi.length || s.bledne.indexOf(i) !== -1) { return; }

    var b = el.odpowiedzi.children[i];
    if (i === p.poprawna - 1) {
      s.rozwiazane = true;
      odswiezPrzyciski();
      b.classList.add('animuj');
      ustawInfo('dobrze', infoDobre(s.bledne.length === 0, p.wyjasnienie));
      Dzwiek.dobra();
      el.dalej.focus({ preventScroll: true });
    } else {
      s.bledne.push(i);
      odswiezPrzyciski();
      b.classList.add('animuj');
      czyscInfo();
      setTimeout(function () {
        if (stan.ekran === 'pytanie' && !stan.odp[stan.nr].rozwiazane) { ustawInfo('zle', infoZle()); }
      }, 40);
      Dzwiek.zla();
      var wolny = el.odpowiedzi.querySelector('.odp:not(:disabled)');
      if (wolny) { wolny.focus({ preventScroll: true }); }
    }
  }

  /* ---------------------------------------------------------- koniec */

  function pochwalaDla(g) {
    if (g === N) { return 'Wspaniale! Wszystkie odpowiedzi za pierwszym razem. Jesteście mistrzami!'; }
    if (g >= N * 0.7) { return 'Świetnie! Prawie wszystko za pierwszym razem. Brawo dla całej klasy!'; }
    if (g >= N * 0.4) { return 'Dobra robota! Poćwiczcie jeszcze, a będzie jeszcze lepiej.'; }
    return 'Brawo, że nie poddaliście się! Zagrajcie jeszcze raz i zdobądźcie więcej gwiazdek.';
  }

  function renderKoniec() {
    var g = liczGwiazdki();
    ustawMotyw(MOTYW_KONIEC);
    el.wynik.textContent = 'Gwiazdki: ' + g + ' z ' + N;
    var s = '';
    for (var i = 0; i < N; i++) { s += i < g ? '⭐' : '☆'; }
    el.gwiazdki.textContent = s;
    el.pochwala.textContent = pochwalaDla(g);
    pokazEkran('koniec');
    el.koniecTytul.focus({ preventScroll: true });
    if (!stan.fanfara) {
      stan.fanfara = true;
      Dzwiek.fanfara();
    }
  }

  /* ---------------------------------------------------------- nawigacja */

  function zacznij() {
    Muzyka.zacznij();
    stan.nr = 0;
    renderPytanie();
  }

  function dalej() {
    if (stan.ekran !== 'pytanie' || !stan.odp[stan.nr].rozwiazane) { return; }
    if (stan.nr < N - 1) {
      stan.nr++;
      renderPytanie();
    } else {
      renderKoniec();
    }
  }

  function wstecz() {
    if (stan.ekran === 'koniec') {
      stan.nr = N - 1;
      renderPytanie();
    } else if (stan.ekran === 'pytanie' && stan.nr > 0) {
      stan.nr--;
      renderPytanie();
    }
  }

  function odNowa() {
    stan = nowyStan();
    ustawMotyw(MOTYW_START);
    stan.ekran = 'start';
    pokazEkran('start');
    el.startBtn.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------- pełny ekran */

  function pelnyEkranDostepny() {
    var d = document;
    return !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
  }

  function czyPelnyEkran() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function przelaczPelnyEkran() {
    try {
      if (czyPelnyEkran()) {
        var wyj = document.exitFullscreen || document.webkitExitFullscreen;
        var o1 = wyj.call(document);
        if (o1 && o1.catch) { o1.catch(function () {}); }
      } else {
        var root = document.documentElement;
        var wej = root.requestFullscreen || root.webkitRequestFullscreen;
        var o2 = wej.call(root);
        if (o2 && o2.catch) { o2.catch(function () {}); }
      }
    } catch (e) { /* ignorujemy */ }
  }

  function odswiezPelnyEkran() {
    var on = czyPelnyEkran();
    el.pelnyEkran.setAttribute('aria-label', on ? 'Zamknij pełny ekran' : 'Pełny ekran');
    el.pelnyEkran.querySelector('.etykieta').textContent = on ? 'Zamknij pełny ekran' : 'Pełny ekran';
  }

  /* ---------------------------------------------------------- start */

  stan = nowyStan();
  zbudujTlo();
  zbudujKonfetti();
  ustawMotyw(MOTYW_START);
  ustawIkoneDzwieku();
  ustawPrzyciskMuzyki();
  pokazEkran('start');

  if (pelnyEkranDostepny()) {
    el.pelnyEkran.hidden = false;
    el.pelnyEkran.addEventListener('click', przelaczPelnyEkran);
    document.addEventListener('fullscreenchange', odswiezPelnyEkran);
    document.addEventListener('webkitfullscreenchange', odswiezPelnyEkran);
  }

  el.startBtn.addEventListener('click', zacznij);
  el.dalej.addEventListener('click', dalej);
  el.wstecz.addEventListener('click', wstecz);
  el.odNowa.addEventListener('click', odNowa);
  el.dzwiek.addEventListener('click', function () {
    Dzwiek.wyciszony = !Dzwiek.wyciszony;
    ustawIkoneDzwieku();
    Muzyka.odswiez();
  });
  el.muzyka.addEventListener('click', function () {
    Muzyka.wylaczona = !Muzyka.wylaczona;
    ustawPrzyciskMuzyki();
    Muzyka.odswiez();
  });
  document.addEventListener('visibilitychange', function () { Muzyka.odswiez(); });

  /* Dźwięk można uruchomić dopiero po geście użytkownika (kliknięcie, dotknięcie lub klawisz). */
  function odblokujRaz(e) {
    if (e.type === 'keydown' && e.key === 'Escape') { return; }
    Dzwiek.odblokuj();
    document.removeEventListener('click', odblokujRaz, true);
    document.removeEventListener('keydown', odblokujRaz, true);
  }
  document.addEventListener('click', odblokujRaz, true);
  document.addEventListener('keydown', odblokujRaz, true);

  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) { return; }
    var k = e.key;
    if (k === 'ArrowRight') {
      if (stan.ekran === 'pytanie') { dalej(); }
    } else if (k === 'ArrowLeft') {
      wstecz();
    } else if (k.length === 1 && k >= '1' && k <= '4') {
      if (stan.ekran === 'pytanie') { wybierz(parseInt(k, 10) - 1); }
    }
  });
})();
