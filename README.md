# Rente verstehen

Website unserer VWL-Projektarbeit zum deutschen Rentensystem. Wir sind fünf Schüler der BOS Coburg und nehmen damit am Wettbewerb econo=me 2026/27 teil. Die Seite erklärt Jugendlichen, wie die gesetzliche Rente funktioniert, wo die Probleme liegen und welche drei Reformvorschläge wir für sinnvoll halten. Dazu gibt es einen Rentenrechner, einen Renditerechner und ein Quiz.

Stand der Zahlen: Dezember 2026.

## Aufbau

Reines HTML, CSS und JavaScript ohne Framework und ohne Build-Schritt. GitHub Pages liefert die Dateien direkt aus.

| Datei | Inhalt |
| --- | --- |
| `index.html` | Startseite |
| `entwicklung.html` | Zeitstrahl zur Geschichte der Rente |
| `aktuelle-situation.html` | Probleme, aktuelle Änderungen, Rentenrechner (`#rentenrechner`) |
| `reformvorschlaege.html` | Drei Reformvorschläge, Renditerechner (`#renditerechner`) |
| `quiz.html` | Quiz mit zehn Fragen |
| `quellen.html` | Alle Quellen, Fotos und Schriften |
| `css/style.css` | Gemeinsames Stylesheet für alle Seiten |
| `js/config.js` | **Alle Rechengrößen** mit Quelle und Stand |
| `js/rentenrechner.js`, `js/renditerechner.js` | Rechenlogik als reine Funktionen (ES-Module) |
| `js/ui-*.js`, `js/liniendiagramm.js`, `js/quiz*.js`, `js/navigation.js` | Oberfläche |
| `test/rechner.test.js` | Tests für die Rechenfunktionen |
| `img/` | Fotos (WebP, höchstens 1600 px breit), `img/eigene/` für eigene Bilder |
| `fonts/` | Schriften als WOFF2 (SIL Open Font License) |

## Lokal ansehen und testen

ES-Module laufen nicht über `file://`. Deshalb einen kleinen Server starten, zum Beispiel:

```
python -m http.server 8000
```

und dann `http://localhost:8000` öffnen.

Tests für die Rechenfunktionen (Node.js ab Version 20):

```
node --test
```

Der wichtigste Test ist der Kontrollwert: Durchschnittsverdienst, 45 Beitragsjahre, Rente mit 67, Rentenniveau 48 Prozent ergibt 45,0 Entgeltpunkte und 1.913,40 Euro. Das ist die Standardrente ab 1. Juli 2026. Nach jeder Änderung an `config.js` muss der Kontrollwert an die neue Standardrente angepasst werden (45 × aktueller Rentenwert).

## Jedes Jahr aktualisieren (in `js/config.js`)

| Wert in `config.js` | Was | Wann neu | Wo nachsehen |
| --- | --- | --- | --- |
| `aktuellerRentenwert` | Aktueller Rentenwert (2026: 42,52 €) | zum 1. Juli, Bekanntgabe meist im März | Deutsche Rentenversicherung, Meldung zur Rentenanpassung |
| `durchschnittsentgeltJahr` | Vorläufiges Durchschnittsentgelt (2026: 51.944 €, 2027: 53.452 €) | zum 1. Januar | Sozialversicherungs-Rechengrößenverordnung |
| `beitragsbemessungsgrenzeJahr` | Beitragsbemessungsgrenze Rente pro Jahr (2026: 101.400 €, 2027: 106.200 €) | zum 1. Januar | Sozialversicherungs-Rechengrößenverordnung |
| `kvZusatzbeitrag` | Durchschnittlicher Zusatzbeitrag der Krankenkassen (2027: 2,9 %) | jeden Herbst für das Folgejahr | Bundesgesundheitsministerium |
| `pvMitKindern`, `pvOhneKinder` | Beitragssatz Pflegeversicherung (2026: 3,6 % / 4,2 %) | bei Gesetzesänderung | Bundesgesundheitsministerium. Achtung: Laut Kabinettsentwurf des Pflegeneuordnungsgesetzes soll der Zuschlag für Kinderlose ab 2027 von 0,6 auf 0,9 Prozentpunkte steigen (dann 4,5 %). Bei Redaktionsschluss noch nicht beschlossen. |
| `kvHalberBeitrag` | Halber allgemeiner Beitragssatz der Krankenversicherung (7,3 %) | bei Gesetzesänderung | Bundesgesundheitsministerium |
| `mindestlohnProStunde` | Gesetzlicher Mindestlohn (2027: 14,60 €) | bei neuem Beschluss der Mindestlohnkommission | Mindestlohnkommission |
| `rentenniveau2040` | Rentenniveau 2040 laut Modellrechnung (46,4 %) | jeden November mit dem Rentenversicherungsbericht | Bundesregierung, Rentenversicherungsbericht |
| `rentenniveauHaltelinie` | Haltelinie (48 % bis 2031) | bei Gesetzesänderung | Bundesregierung |
| `abschlagProMonat`, `fruehesteRenteAlter` | Abschlag 0,3 % pro Monat, frühester Rentenbeginn 63 | bei Gesetzesänderung. Laut Entwurf vom November 2026 ab Juli 2028 0,4 % und ab 2032 frühestens mit 64 | Bundesarbeitsministerium |
| `standText` | Stand der Zahlen | bei jeder Aktualisierung | |

Wenn sich Werte ändern, auch die Texte auf den Seiten prüfen: Rentenanpassung und Balkendiagramm (`aktuelle-situation.html`), Beitragssatz, Rentenniveau, Rücklage, Änderungen mit Datum, die Schnellauswahl-Knöpfe im Rentenrechner, die Fragen in `js/quiz-fragen.js` und den Stand im Fußbereich aller Seiten.

## Bilder

Alle Fotos stammen von Unsplash (Unsplash-Lizenz), Fotografen und Links stehen auf `quellen.html`. Eigene Bilder (Gruppenfoto, historische Bilder) gehören nach `img/eigene/`, die Lizenzangabe in eine Textdatei mit gleichem Namen daneben.
