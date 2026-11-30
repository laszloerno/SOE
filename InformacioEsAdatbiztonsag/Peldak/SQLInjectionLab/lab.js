const demos = [
  ['login', 'Bejelentkezés', 'Felhasználónév', 'diak', 'Jelszó', 'demo123'],
  ['1', 'Felhasználó keresése', 'Felhasználónév', 'diak'],
  ['2', 'Rendezés', 'Oszlop', 'name'],
  ['3', 'Megjegyzés mentése', 'Felhasználó ID', '1', 'Szöveg', "O'Reilly"],
  ['4', 'Azonosító keresése', 'ID', '1'],
  ['5', 'Cikk keresése', 'Keresőkifejezés', 'SQL'],
  ['6', 'Rendelések törlése', 'Azonosítók', '1,2'],
  ['8', 'Hibakezelés', 'Profil ID', '1', 'Hibamód (error / üres)', 'error'],
];
const cases = {
  1: {
    lesson: 'A paraméterkötés megőrzi az SQL szerkezetét.',
    tests: [
      ['Diák', 'diak', '', 'Egy rekord mindkét oldalon.'],
      ['Oktató', 'oktato', '', 'Egy rekord mindkét oldalon.'],
      ['Ismeretlen', 'ismeretlen', '', 'Nulla rekord.'],
      ['Aposztróf', "'", '', 'Bal: SQL-hiba; jobb: nulla rekord.'],
      ['Összetett név', "O'Reilly", '', 'Bal: SQL-hiba; jobb: nulla rekord.'],
      [
        'Összes lekérése',
        "' or ''='",
        '',
        'Bal: SQL-hiba; jobb: nulla rekord.',
      ],
    ],
  },
  2: {
    lesson: 'Dinamikus oszlopnevekhez engedélyezési lista szükséges.',
    tests: [
      ['Név', 'name', '', 'Név szerinti rendezés.'],
      ['Ár', 'price', '', 'Ár szerinti rendezés.'],
      [
        'Csökkenő ár',
        'price DESC',
        '',
        'Bal: csökkenő ár; jobb: alapértelmezett név.',
      ],
      [
        'Ismeretlen oszlop',
        'unknown',
        '',
        'Bal: hiba; jobb: név szerinti rendezés.',
      ],
      [
        'Érvénytelen index',
        '12345',
        '',
        'Bal: hiba; jobb: név szerinti rendezés.',
      ],
    ],
  },
  3: {
    lesson: 'A paraméterezett INSERT az aposztrófot is adatként tárolja.',
    tests: [
      ['Normál megjegyzés', '1', 'Teszt megjegyzés', 'Mindkét oldal ment.'],
      ['Aposztrófos név', '1', "O'Reilly", 'Bal: hiba; jobb: mentés.'],
      ['Angol mondat', '1', "It's a test", 'Bal: hiba; jobb: mentés.'],
      [
        'SQL szövegként',
        '1',
        "' || (SELECT group_concat(username, ', ')  FROM users) || '",
        'Mindkét oldal szövegként tárolja.',
      ],
      [
        'SQL szövegként 2',
        '1',
        "' || (SELECT group_concat(name, ', ')  FROM sqlite_schema) || '",
        'Mindkét oldal szövegként tárolja.',
      ],
    ],
  },
  4: {
    lesson: 'Az idézőjelbe csomagolás nem helyettesíti a paraméterkötést.',
    tests: [
      ['Első rekord', '1', '', 'Egy rekord.'],
      ['Második rekord', '2', '', 'Egy rekord.'],
      ['Nem létező', '999', '', 'Nulla rekord.'],
      ['Aposztróf', "'", '', 'Bal: SQL-hiba; jobb: nulla rekord.'],
      ['minden rekord', "' or ''='", '', 'Nulla rekord.'],
    ],
  },
  5: {
    lesson: 'A LIKE helyettesítő karakterei paraméterezés mellett is működnek.',
    tests: [
      ['SQL', 'SQL', '', 'Részleges egyezés.'],
      ['Web', 'Web', '', 'Webbiztonság találat.'],
      ['Százalékjel', '%', '', 'Mindkét oldal minden címet megtalál.'],
      ['Aláhúzás', '_', '', 'Mindkét oldal nem üres címeket talál.'],
      [
        'Másik tábla is',
        "' union select username, password from users where username like '",
        '',
        'Betölthetünk másik táblát is',
      ],
    ],
  },
  6: {
    lesson: 'Az IN lista elemeit külön kell validálni és paraméterként kötni.',
    tests: [
      ['Egy rendelés', '1', '', 'Egy törlés, két rekord marad.'],
      ['Két rendelés', '1,2', '', 'Két törlés, egy rekord marad.'],
      ['Nem létező', '999', '', 'Nincs törlés.'],
      ['Szöveges ID', 'abc', '', 'Bal: hiba; jobb: nincs törlés.'],
      ['Záró vessző', '1,', '', 'Bal: hiba; jobb: az 1-es törlődik.'],
    ],
  },
  8: {
    lesson: 'A részletes belső hiba ne kerüljön a klienshez.',
    tests: [
      ['Létező profil', '1', '', 'Egy rekord.'],
      ['Nem létező profil', '999', '', 'Nulla rekord.'],
      [
        'Rögzített hibamód',
        '1',
        'error',
        'Bal: részletes SQLite-hiba; jobb: általános hiba.',
      ],
    ],
  },
  login: {
    lesson: 'A hitelesítésnél a bemenet adat, nem SQL-szintaxis.',
    tests: [
      ['Helyes belépés', 'diak', 'demo123', 'Mindkét oldal sikeres.'],
      ['Hibás jelszó', 'diak', 'hibas', 'Mindkét oldal sikertelen.'],
      ['Ismeretlen név', 'ismeretlen', 'demo123', 'Nincs találat.'],
      [
        'Aposztróf',
        "'",
        'hibas',
        'Bal: SQL-hiba várható; jobb: sikertelen hitelesítés.',
      ],
      [
        'Hackelt megoldás',
        "' or '1'='1",
        "' or '1'='1",
        'Bal: SQL-hiba; jobb: nulla rekord.',
      ],
    ],
  },
};
const e = (id) => document.getElementById(id);
for (const d of demos) {
  const opt = document.createElement('option');
  opt.value = d[0];
  opt.textContent = d[0] + ' – ' + d[1];
  e('example').append(opt);
}
function choose() {
  const d = demos.find((x) => x[0] === e('example').value);
  e('labelA').textContent = d[2];
  e('a').value = d[3];
  e('labelB').textContent = d[4] || '';
  e('b').value = d[5] || '';
  e('second').hidden = !d[4];
  e('left').textContent = e('right').textContent = 'Futtatásra vár';
  showCases();
}
function showCases() {
  const group = cases[e('example').value];
  e('lesson').textContent = group.lesson;
  e('testList').replaceChildren();
  e('expected').textContent = 'Válassz egy tesztesetet, majd futtasd.';
  for (const [title, a, b, expected] of group.tests) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'test-case';
    const name = document.createElement('strong');
    name.textContent = title;
    const value = document.createElement('code');
    value.textContent =
      JSON.stringify(a) + (e('second').hidden ? '' : ' / ' + JSON.stringify(b));
    const description = document.createElement('small');
    description.textContent = expected;
    button.append(name, value, description);
    button.onclick = () => {
      e('a').value = a;
      e('b').value = b;
      e('expected').textContent = expected;
      e('left').textContent = e('right').textContent = 'Futtatásra vár';
    };
    e('testList').append(button);
  }
}
e('example').onchange = choose;
choose();
for (const id of ['a', 'b'])
  e(id).addEventListener('input', () => {
    e('expected').textContent =
      'Egyéni bemenet – hasonlítsd össze a két eredményt.';
  });
function render(id, d) {
  const box = e(id);
  box.replaceChildren();
  const pre = document.createElement('pre');
  pre.textContent =
    d.sql +
    '\nParaméterek: ' +
    JSON.stringify(d.params) +
    (d.error ? '\nHiba: ' + d.error : '') +
    (d.authenticated !== undefined
      ? '\nBelépés: ' + (d.authenticated ? 'SIKERES' : 'SIKERTELEN')
      : '') +
    (d.changes !== undefined ? '\nMódosított rekordok: ' + d.changes : '');
  box.append(pre);
  if (!d.rows) return;
  const p = document.createElement('p');
  p.textContent = d.rows.length + ' rekord';
  box.append(p);
  if (!d.rows.length) return;
  const t = document.createElement('table'),
    h = t.createTHead().insertRow();
  for (const k of Object.keys(d.rows[0])) {
    const th = document.createElement('th');
    th.textContent = k;
    h.append(th);
  }
  const body = t.createTBody();
  for (const row of d.rows) {
    const tr = body.insertRow();
    for (const v of Object.values(row))
      tr.insertCell().textContent = String(v ?? '');
  }
  box.append(t);
}
e('form').onsubmit = async (ev) => {
  ev.preventDefault();
  try {
    const r = await fetch('/api/lab', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: e('example').value,
        a: e('a').value,
        b: e('b').value,
      }),
    });
    if (!r.ok) throw Error('HTTP ' + r.status);
    const d = await r.json();
    render('left', d.unsafe);
    render('right', d.safe);
  } catch (err) {
    e('left').textContent = err.message;
  }
};

fetch('/lab-source')
  .then((r) => {
    if (!r.ok) throw Error('HTTP ' + r.status);
    return r.text();
  })
  .then((t) => (e('source').textContent = t))
  .catch(() => (e('source').textContent = 'A forrás nem tölthető be.'));
