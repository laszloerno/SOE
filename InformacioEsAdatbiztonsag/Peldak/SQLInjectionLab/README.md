# SQLite Security Lab

Node.js 22.13+ szükséges. Külső függőség nincs.

```sh
npm start
```

http://127.0.0.1:3000 — gyakorló fiók: diak / demo123.

## Fájlok
- app.html: felület
- app.js: kliensoldali események és oktatási modellek
- styles.css: megjelenés
- server.mjs: HTTP szerver, SQLite, paraméterezett lekérdezések
- index.html: korábbi önálló szimuláció

## Bemutató
A jobb oldali gombok kitöltik az űrlapot és elindítják a kísérletet. Az összehasonlító panel külön jelzi a rögzített sérülékenységi modell és a valódi SQLite-hitelesítés eredményét. A virtuális munkamenet nem jelent szerveroldali belépést. A hiba gomb valódi SQLite-hibát mutat egy előre rögzített lekérdezésből. A termékkatalógus valódi belépés után kereshető. Az adatbázis újraindításkor visszaáll. Csak helyi oktatási használatra.
