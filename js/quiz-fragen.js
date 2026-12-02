// Fragen für das Quiz. Die erste Antwort ist jeweils die richtige,
// die Reihenfolge wird beim Anzeigen gemischt.
// Jede Antwort steht auf der Seite "Entwicklung" oder "Aktuelle Situation".

export const FRAGEN = [
  {
    frage: 'In welchem Jahr wurde die gesetzliche Rentenversicherung in Deutschland beschlossen?',
    antworten: ['1889', '1916', '1957', '1891'],
    erklaerung: 'Unter Reichskanzler Otto von Bismarck wurde sie 1889 beschlossen. In Kraft trat sie 1891.',
  },
  {
    frage: 'Ab welchem Alter gab es am Anfang eine Altersrente?',
    antworten: ['Ab 70', 'Ab 60', 'Ab 65', 'Ab 67'],
    erklaerung: 'Anfangs gab es Altersrente erst ab 70. 1916 wurde das Rentenalter auf 65 gesenkt.',
  },
  {
    frage: 'Was wurde mit der großen Rentenreform 1957 unter Konrad Adenauer eingeführt?',
    antworten: [
      'Die Renten wurden an die Löhne gekoppelt, und das Umlageverfahren kam.',
      'Die Riester-Rente für private Vorsorge',
      'Die Rente mit 67',
      'Ein gemeinsamer Rentenwert für Ost und West',
    ],
    erklaerung: 'Seit 1957 folgen die Renten der Lohnentwicklung, und das Umlageverfahren gilt bis heute.',
  },
  {
    frage: 'Was bedeutet Umlageverfahren?',
    antworten: [
      'Die Beschäftigten von heute bezahlen mit ihren Beiträgen die Renten von heute.',
      'Jeder spart auf ein eigenes Konto und bekommt später genau dieses Geld zurück.',
      'Die Renten werden komplett aus Steuern bezahlt.',
      'Die Beiträge werden zuerst in Aktien angelegt.',
    ],
    erklaerung: 'Im Umlageverfahren wird das Geld nicht angespart. Was die Beschäftigten einzahlen, geht gleich an die Rentnerinnen und Rentner.',
  },
  {
    frage: 'Was fördert der Staat mit der Riester-Rente, die 2001 eingeführt wurde?',
    antworten: [
      'Private Altersvorsorge zusätzlich zur gesetzlichen Rente',
      'Die Rente für Beamtinnen und Beamte',
      'Kindererziehungszeiten vor 1992',
      'Die Rückkehr von Minijobbern in die Rentenversicherung',
    ],
    erklaerung: 'Die Riester-Rente ist staatlich geförderte private Vorsorge, also ein Zusatz zur gesetzlichen Rente.',
  },
  {
    frage: 'Was hat der Bundestag 2007 beschlossen?',
    antworten: [
      'Das Rentenalter steigt schrittweise von 65 auf 67 Jahre.',
      'Das Rentenalter sinkt von 67 auf 65 Jahre.',
      'Die Renten in Ost und West werden zusammengeführt.',
      'Die Hinzuverdienstgrenze fällt weg.',
    ],
    erklaerung: '2007 wurde beschlossen, die Altersgrenze schrittweise auf 67 Jahre anzuheben. Ab Jahrgang 1964 gilt die Rente mit 67.',
  },
  {
    frage: 'Seit wann gilt in Ost und West derselbe Rentenwert?',
    antworten: ['Seit 1. Juli 2023', 'Seit 3. Oktober 1990', 'Seit 1. Januar 2001', 'Seit 1. Januar 2026'],
    erklaerung: 'Nach 1990 wurden die Systeme schrittweise zusammengeführt. Seit dem 1. Juli 2023 ist der Rentenwert gleich.',
  },
  {
    frage: 'Bei wie viel Prozent hält die Haltelinie das Rentenniveau bis 2031?',
    antworten: ['48 Prozent', '46,4 Prozent', '18,6 Prozent', '53 Prozent'],
    erklaerung: 'Das Rentenpaket 2025 hält das Rentenniveau bis 2031 bei 48 Prozent. Für 2040 rechnet der Rentenversicherungsbericht 2026 mit 46,4 Prozent.',
  },
  {
    frage: 'Wie hoch ist der Beitragssatz zur Rentenversicherung 2027?',
    antworten: ['18,6 Prozent', '14,6 Prozent', '19,8 Prozent', '22,0 Prozent'],
    erklaerung: 'Der Beitragssatz liegt seit 2018 bei 18,6 Prozent und bleibt 2027 so. Für 2028 erwartet der Rentenversicherungsbericht 19,8 Prozent.',
  },
  {
    frage: 'Um wie viel Prozent sind die Renten am 1. Juli 2026 gestiegen?',
    antworten: ['4,24 Prozent', '3,74 Prozent', '4,57 Prozent', '0 Prozent'],
    erklaerung: 'Der aktuelle Rentenwert stieg von 40,79 auf 42,52 Euro, also um 4,24 Prozent.',
  },
];
