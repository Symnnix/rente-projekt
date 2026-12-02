// Zentrale Rechengrößen für Rentenrechner und Renditerechner.
// Jeder Wert hat einen Kommentar mit Quelle und Stand.
// Welche Werte jedes Jahr aktualisiert werden müssen, steht in der README.md.

export const CONFIG = {
  // Stand aller Zahlen auf der Website
  standText: 'Dezember 2026',

  // ---------------------------------------------------------------------------
  // Gesetzliche Rente
  // ---------------------------------------------------------------------------

  // Aktueller Rentenwert in Euro, gültig vom 1. Juli 2026 bis 30. Juni 2027.
  // Quelle: Deutsche Rentenversicherung, "Rentenanpassung 2026: Renten steigen im Juli um 4,24 Prozent" (05.03.2026).
  // Jährlich zum 1. Juli neu.
  aktuellerRentenwert: 42.52,

  // Rentenniveau, für das der aktuelle Rentenwert gilt (Haltelinie bis 2031).
  // Quelle: Bundesregierung, "Rentenpaket 2025" (01.01.2026).
  rentenniveauHaltelinie: 48,

  // Rentenniveau 2040 laut Modellrechnung.
  // Quelle: Bundesregierung, "Rentenversicherungsbericht 2026" (18.11.2026). Jährlich neuer Bericht im November.
  rentenniveau2040: 46.4,

  // Untergrenze für den eigenen Wert im Szenario-Regler (Prozent).
  rentenniveauMin: 40,

  // Beitragsbemessungsgrenze der allgemeinen Rentenversicherung 2026 in Euro pro Jahr (8.450 Euro im Monat).
  // Quelle: Deutsche Rentenversicherung, "Rechengrößen der Sozialversicherung" (10.09.2025).
  // Ab 1. Januar 2027: 106.200 Euro im Jahr (8.850 Euro im Monat), Quelle: Bundesregierung, "Beitragsbemessungsgrenzen steigen 2027" (20.11.2026).
  // Jährlich zum 1. Januar neu. Bewusst der Wert 2026, weil auch Durchschnittsentgelt und Rentenwert von 2026 stammen.
  beitragsbemessungsgrenzeJahr: 101400,

  // Vorläufiges Durchschnittsentgelt 2026 in Euro pro Jahr.
  // Quelle: Deutsche Rentenversicherung, "Rechengrößen der Sozialversicherung" (10.09.2025).
  // Für 2027 vorläufig 53.452 Euro, Quelle: Bundesregierung, "Beitragsbemessungsgrenzen steigen 2027" (20.11.2026).
  durchschnittsentgeltJahr: 51944,

  // Entgeltpunkte pro Kind für Kindererziehungszeiten (vereinfacht: drei Jahre zu je einem Entgeltpunkt).
  // Quelle: § 56 und § 70 Abs. 2 SGB VI. Stand: Dezember 2026.
  entgeltpunkteProKind: 3,

  // Zugangsfaktor: Abschlag je Monat vor und Zuschlag je Monat nach der Regelaltersgrenze.
  // Quelle: § 77 SGB VI. Stand: Dezember 2026.
  // Hinweis: Laut BMAS-Faktenpapier zum Referentenentwurf (November 2026) soll der Abschlag ab Juli 2028
  // für ab Juli 1965 Geborene auf 0,4 Prozent steigen. Noch kein geltendes Recht.
  abschlagProMonat: 0.003,
  zuschlagProMonat: 0.005,

  // Frühestmöglicher Rentenbeginn mit Abschlag (Altersrente für langjährig Versicherte) und nötige Versicherungsjahre.
  // Quelle: § 36 SGB VI. Stand: Dezember 2026.
  fruehesteRenteAlter: 63,
  mindestjahreFruehrente: 35,

  // Abschlagsfreie Rente für besonders langjährig Versicherte: 45 Jahre, ab Jahrgang 1964 mit 65.
  // Quelle: § 38 und § 236b SGB VI. Stand: Dezember 2026.
  jahreBesondersLangjaehrig: 45,

  // Rentenbeginn, ab dem Renten voll steuerpflichtig sind.
  // Quelle: § 22 EStG (Besteuerungsanteil steigt seit 2023 um 0,5 Prozentpunkte pro Jahr). Stand: Dezember 2026.
  vollsteuerpflichtigAb: 2058,

  // ---------------------------------------------------------------------------
  // Kranken- und Pflegeversicherung der Rentner (Anteil, den Rentner selbst zahlen)
  // ---------------------------------------------------------------------------

  // Halber allgemeiner Beitragssatz der Krankenversicherung (14,6 Prozent / 2).
  // Quelle: Bundesgesundheitsministerium, "Beiträge der gesetzlichen Krankenversicherung" (Stand 03.09.2026).
  kvHalberBeitrag: 7.3,

  // Durchschnittlicher Zusatzbeitrag 2027: 2,9 Prozent, Rentner zahlen die Hälfte.
  // Quelle: Bundesgesundheitsministerium, "Zusatzbeitragssatz bleibt auch 2027 stabil" (30.10.2026). Jährlich im Herbst neu.
  kvZusatzbeitrag: 2.9,

  // Pflegeversicherung: Rentner zahlen den Beitrag allein. 3,6 Prozent mit Kindern, 4,2 Prozent ohne Kinder.
  // Stand: Dezember 2026 (geltendes Recht 2026).
  // Hinweis: Laut Kabinettsentwurf des Pflegeneuordnungsgesetzes soll der Zuschlag für Kinderlose ab 2027
  // von 0,6 auf 0,9 Prozentpunkte steigen (dann 4,5 Prozent). Bis Anfang Dezember 2026 noch nicht beschlossen. Prüfen!
  pvMitKindern: 3.6,
  pvOhneKinder: 4.2,

  // ---------------------------------------------------------------------------
  // Schnellauswahl Gehalt
  // ---------------------------------------------------------------------------

  // Gesetzlicher Mindestlohn ab 1. Januar 2027 in Euro pro Stunde.
  // Quelle: Mindestlohnkommission, Beschluss vom 27.06.2025 (13,90 Euro 2026, 14,60 Euro 2027).
  mindestlohnProStunde: 14.60,
  // Vollzeit: 40 Stunden pro Woche, 52 Wochen pro Jahr, verteilt auf 12 Monate (rund 2.531 Euro im Monat).
  stundenProWoche: 40,

  // Durchschnittsverdienst = vorläufiges Durchschnittsentgelt 2026 (siehe oben), geteilt durch 12.

  // Anteil vom Brutto, mit dem gerechnet wird, wenn kein Netto angegeben ist (grobe Schätzung).
  nettoSchaetzQuote: 0.65,

  // ---------------------------------------------------------------------------
  // Renditerechner
  // ---------------------------------------------------------------------------

  // Realer Zins pro Jahr während der Auszahlphase (Annahme des Projekts, keine amtliche Zahl).
  realzinsAuszahlung: 0.01,

  // Beitrag "Modell Kapitalrente": 2 Prozent vom Brutto.
  // Quelle: Bundesregierung, "FAQ zum Bericht der Alterssicherungskommission" (02.07.2026) und
  // BMAS-Faktenpapier "Stabilität und Gerechtigkeit in der Rente auch in Zukunft" (November 2026).
  kapitalrenteBeitrag: 0.02,

  // Renditen für die Vergleichslinien im Diagramm (Prozent pro Jahr).
  vergleichsRenditen: [3, 5, 7],
};
