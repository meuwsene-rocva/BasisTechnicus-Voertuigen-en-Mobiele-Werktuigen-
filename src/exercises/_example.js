/* VOORBEELD-oefening (wordt niet gebouwd). Laat het patroon zien voor src/exercises/exN.js.
   Kopieer de structuur; verwijder deze uitleg. Gebruik nooit een sluitende script-tag als tekst in de broncode. */
window.EXERCISES.push({
  order: 9,                       // 1..6
  slug: 'voorbeeld',              // bestandsnaam: oefening-9-voorbeeld.html
  title: 'Voorbeeld: lamp vervangen',
  level: 'Basis',                 // getoond als badge in het menu
  exam: false,                    // true alleen bij praktijkexamen (certificaat bij >= 80%)
  kd: 'B1-K1 Onderhoud · Verlichting controleren',
  short: 'Korte omschrijving voor het menu (1–2 zinnen).',
  intro: 'Opdrachttekst in de zijbalk (HTML toegestaan, <span class="term">vakterm</span>).',
  firstHint: 'Eerste instructie in het feedbackvak.',
  terms: [['Dimlicht', 'Normale koplampstand die tegenliggers niet verblindt.']],
  steps: [ { id: 'a', label: 'Stap A' }, { id: 'b', label: 'Stap B' } ],
  mount: function (stage, WP) {
    stage.innerHTML =
      '<svg viewBox="0 0 800 450" class="w-full h-auto block" role="img" aria-label="Werkplaats">' +
      '<rect width="800" height="450" fill="#e9ecef"/>' +
      '<g class="tap" data-act="a" tabindex="0" role="button" aria-label="Onderdeel A"><rect class="hit" x="80" y="120" width="200" height="160"/><rect x="100" y="140" width="160" height="120" rx="12" fill="#1B1918"/><text x="180" y="210" text-anchor="middle" fill="#fff" font-size="20">A</text></g>' +
      '<g class="tap" data-act="b" tabindex="0" role="button" aria-label="Onderdeel B"><rect x="500" y="140" width="160" height="120" rx="12" fill="#ED1A3B"/><text x="580" y="210" text-anchor="middle" fill="#fff" font-size="20">B</text></g>' +
      '</svg>';
    function act(id, node) {
      if (id === 'a' && !WP.isDone('a')) { WP.completeStep('a'); WP.ok('Goed!', 'Uitleg waarom dit klopt.'); }
      else if (id === 'b' && !WP.isDone('a')) { WP.error('Nog niet', 'Eerst A, omdat … (vakuitleg volgens norm).', node); }
      else if (id === 'b') { WP.completeStep('b'); WP.ok('Klaar', ''); setTimeout(function () { WP.finish({ summary: 'Wat je hebt geleerd…' }); }, 900); }
    }
    WP.$all('[data-act]', stage).forEach(function (n) {
      n.addEventListener('click', function () { act(n.getAttribute('data-act'), n); });
      n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(n.getAttribute('data-act'), n); } });
    });
    return function cleanup() { /* timers/listeners op window opruimen */ };
  }
});
