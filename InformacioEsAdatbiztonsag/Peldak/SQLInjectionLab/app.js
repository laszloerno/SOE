const e = (id) => document.getElementById(id);
async function api(url, options) {
  const r = await fetch(url, options);
  return r.json();
}
function inspect(d) {
  e('inspector').textContent = [
    d.sql,
    'Paraméterek: ' + JSON.stringify(d.params),
    d.result,
  ]
    .filter(Boolean)
    .join('\n\n');
}
async function search() {
  const d = await api('/api/search?q=' + encodeURIComponent(e('q').value));
  inspect(d);
  e('rows').replaceChildren();
  for (const row of d.rows || []) {
    const tr = e('rows').insertRow();
    for (const v of [row.id, row.name, row.category, row.price])
      tr.insertCell().textContent = v;
  }
}
e('login').onsubmit = async (ev) => {
  ev.preventDefault();
  const d = await api('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: e('username').value,
      password: e('password').value,
    }),
  });
  inspect(d);
  compare(d, e('username').value);
  e('password').value = '';
  e('status').textContent = d.user
    ? 'Belépve: ' + d.user.username + ' (' + d.user.role + ')'
    : d.message;
  if (d.user) {
    e('catalog').hidden = false;
    e('logout').hidden = false;
    await search();
  }
};
e('logout').onclick = async () => {
  await api('/api/logout', { method: 'POST' });
  e('catalog').hidden = true;
  e('logout').hidden = true;
  e('status').textContent = 'Kijelentkezve';
  e('rows').replaceChildren();
  e('inspector').textContent = 'Még nincs lekérdezés.';
};
e('search').onsubmit = (ev) => {
  ev.preventDefault();
  search();
};
document.querySelectorAll('[data-demo]').forEach(
  (b) =>
    (b.onclick = async () => {
      const d = (await api('/api/examples'))[b.dataset.demo];
      e('demo').textContent = [
        d.title,
        d.unsafe,
        d.effect,
        'Védelem: ' + d.safe,
        d.lesson,
      ].join('\n\n');
    }),
);
e('error').onclick = async () => {
  const d = await api('/api/error-demo');
  e('publicError').textContent = 'Kliens: ' + d.publicMessage;
  e('diagnostic').textContent =
    'Oktatói diagnosztika: ' + d.diagnostic + '\nSQL: ' + d.sql + '\n' + d.note;
};
e('schema').onclick = async () => {
  const d = await api('/api/schema');
  e('schemaOut').textContent =
    d.tables.map((x) => x.sql).join('\n\n') +
    '\n\nFiktív felhasználók:\n' +
    JSON.stringify(d.users, null, 2);
};

const cases = {
  normal: {
    username: 'diak',
    password: 'demo123',
    label: 'Érvényes bejelentkezés',
    effect: 'A helyes adatokkal a hitelesítés sikeres.',
  },
  wrong: {
    username: 'diak',
    password: 'hibas',
    label: 'Ismert név, rossz jelszó',
    effect: 'A név ismerete önmagában nem elegendő.',
  },
  quote: {
    username: "O'Reilly",
    password: 'hibas',
    label: 'Aposztróf a bemenetben',
    effect: 'A szöveg összefűzése szintaktikai hibát okozhat.',
  },
  logic: {
    username: '[módosított feltétel]',
    password: 'hibas',
    label: 'Feltétel megváltozása (modell)',
    effect:
      'Ha a feltétel mindig igazra változik, a hibás alkalmazás elfogadhat egy rekordot. Ez szemléltetés, nem valódi belépés.',
  },
};
let selected = 'normal';
function compare(d, username) {
  const c = cases[selected];
  e('modelSql').textContent =
    selected === 'logic'
      ? 'WHERE [megváltozott feltétel] — modell'
      : 'WHERE username = ' +
        JSON.stringify(username) +
        ' — szemléltető jelölés';
  e('modelStatus').textContent = c.effect;
  e('secureSql').textContent =
    d.sql + '\nParaméter: ' + JSON.stringify(d.params);
  e('secureStatus').textContent = d.user
    ? 'Sikeres valódi hitelesítés'
    : 'Sikertelen valódi hitelesítés';
  e('modelSession').hidden = !(selected === 'logic' && !d.user);
}
document.querySelectorAll('[data-case]').forEach(
  (button) =>
    (button.onclick = () => {
      selected = button.dataset.case;
      const c = cases[selected];
      e('username').value = c.username;
      e('password').value = c.password;
      e('caseHelp').textContent = c.label + ': ' + c.effect;
      e('login').requestSubmit();
    }),
);
e('username').addEventListener('input', () => {
  selected = 'quote';
  e('caseHelp').textContent =
    'Egyéni bemenet: a valódi lekérdezés paraméterezett.';
});
e('logout').addEventListener('click', () => {
  e('modelSession').hidden = true;
  e('modelStatus').textContent = 'Nincs aktív demonstráció.';
});
