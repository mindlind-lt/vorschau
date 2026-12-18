// Preise: Submariner und Daytona laut Fachpresse 2026, übrige sind Beispielwerte und vor dem Start zu bestätigen.
export const UHREN = [
  { id: 'submariner', name: 'Submariner Date', ref: '126610LN', preis: 10950, feld: '#174B57', tinte: '#F3F1EA',
    satz: 'Die Taucheruhr. Wasserdicht bis 300 Meter, mit drehbarer Lünette aus Keramik.',
    daten: [['Gehäuse', '41 mm, Edelstahl'], ['Lünette', 'Schwarze Keramik, 60 Minuten'], ['Wasserdicht', 'bis 300 Meter'], ['Gangreserve', 'etwa 70 Stunden'], ['Band', 'Oyster, dreireihig']],
    zb: '#0b0c0d', lunette: 'taucher', marken: 'punkte', zeiger: 'mercedes', band: 'oyster', datum: 1, d: 41 },
  { id: 'gmt', name: 'GMT-Master II', ref: '126710BLRO', preis: 11300, feld: '#8F2A2B', tinte: '#F6F1EC',
    satz: 'Die Reiseuhr. Der rote Zeiger zeigt eine zweite Zeitzone auf der 24-Stunden-Lünette.',
    daten: [['Gehäuse', '40 mm, Edelstahl'], ['Lünette', 'Keramik in Rot und Blau, 24 Stunden'], ['Wasserdicht', 'bis 100 Meter'], ['Gangreserve', 'etwa 70 Stunden'], ['Band', 'Jubilé, fünfreihig']],
    zb: '#0b0c0d', lunette: 'gmt', marken: 'punkte', zeiger: 'mercedes', gmt: 1, band: 'jubile', datum: 1, d: 40 },
  { id: 'datejust', name: 'Datejust 41', ref: '126334', preis: 10500, feld: '#23406B', tinte: '#F1F2F2',
    satz: 'Die Uhr für jeden Tag. Geriffelte Lünette aus Weißgold, blaues Zifferblatt.',
    daten: [['Gehäuse', '41 mm, Edelstahl und Weißgold'], ['Lünette', 'Geriffelt, Weißgold'], ['Wasserdicht', 'bis 100 Meter'], ['Gangreserve', 'etwa 70 Stunden'], ['Band', 'Jubilé, fünfreihig']],
    zb: '#16386b', sonne: 1, lunette: 'riffel', marken: 'stab', zeiger: 'stab', band: 'jubile', datum: 1, d: 41 },
  { id: 'daytona', name: 'Cosmograph Daytona', ref: '126500LN', preis: 16200, feld: '#D3D1CA', tinte: '#141615',
    satz: 'Der Chronograph. Drei Hilfszifferblätter und eine Skala für Geschwindigkeit.',
    daten: [['Gehäuse', '40 mm, Edelstahl'], ['Lünette', 'Schwarze Keramik, Tachymeter'], ['Wasserdicht', 'bis 100 Meter'], ['Gangreserve', 'etwa 72 Stunden'], ['Band', 'Oyster, polierte Mitte']],
    zb: '#eeece6', lunette: 'tachy', marken: 'stab', zeiger: 'stab', chrono: 1, band: 'oyster', poliert: 1, d: 40 },
  { id: 'explorer', name: 'Explorer 36', ref: '124270', preis: 7600, feld: '#574A3D', tinte: '#F4F0E8',
    satz: 'Die Bergsteigeruhr. Große Ziffern bei 3, 6 und 9, sonst nichts, was ablenkt.',
    daten: [['Gehäuse', '36 mm, Edelstahl'], ['Lünette', 'Glatt, poliert'], ['Wasserdicht', 'bis 100 Meter'], ['Gangreserve', 'etwa 70 Stunden'], ['Band', 'Oyster, dreireihig']],
    zb: '#0b0c0d', lunette: 'glatt', marken: 'ziffern', zeiger: 'mercedes', band: 'oyster', d: 36 },
];
export const euro = (v) => v.toLocaleString('de-DE') + ' €';
