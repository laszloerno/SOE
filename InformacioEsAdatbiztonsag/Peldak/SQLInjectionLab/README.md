# SQL Injection Lab

Magyar nyelvű, önálló tantermi szimuláció. A régi SQLInjection példa változatlan.

## Indítás

Nyisd meg az `index.html` fájlt a böngészőben. Nem szükséges Node.js, adatbázis, npm vagy internetkapcsolat.

## Órai bemutató

1. Normál keresés: Monitor. Mindkét modell egy találatot mutat.
2. Aposztróf a névben: O'Reilly könyv. A sérülékeny modell szintaktikai hibát szemléltet, a paraméterezett modell megtalálja a könyvet.
3. Feltételmódosulás: a rögzített szimuláció bemutatja, hogy egy megváltozott feltétel több rekordot eredményezhet, miközben a paraméterezett keresés nem ad találatot.
4. Nem létező név a normál módban: mindkét modell nulla találatot ad.

## Fontos különbség

Ez szimuláció, nem SQL-motor. A hibák és a harmadik forgatókönyv eredménye előre meghatározott pedagógiai modellek, nem valódi adatbázis-végrehajtások. Minden adat fiktív. A felület nem továbbítja a bemeneteket.

## Védekezés

Paraméterezett lekérdezések, minimális jogosultságok, megfelelő hibakezelés, engedélyezési listák a dinamikus azonosítóknál, regressziós tesztek.

[OWASP SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
