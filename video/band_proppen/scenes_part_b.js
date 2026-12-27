'use strict';

/**
 * BTVMW Oefenwerkplaats — Band Proppen v5.0 Scenes 5..8 (Daarna in de Werkplaats / Deel B + Korte Tips & Trucs)
 *
 * Unified 2-Zone Split-Cinema Layout (`1824 x 810`):
 *   - Left Primary 3D Instructional Stage (`1144 x 770` over `#bp-3d-canvas`)
 *   - Rigid `24px` non-overlapping gutter
 *   - Right Authentic Westpoort Light-Card (`#F4F5F7` / `#FFFFFF`) Lesson-Material & Oefening 3
 *     Example Dock (`608 x 770`, ZERO URLs!) showcasing Deel B UI widgets, all 5 trap tools
 *     (including `Kopervet`), the exact `⏱ Laten drogen tot hij mat is` tile, wooden clipboard
 *     `WERKORDER 24-1203`, `💡 TIP & TRUC` cards 5–7, and Scene 8 Tips Cheat-Sheet + Stappenkaart/Ex3 CTA.
 */

const { buildTipCardHtml } = require('./scene_shell');

function buildScene5Html() {
  return `
  <section class="scene-pane" id="sc-5">
    <style>
      .s5-b1-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
      .s5-b1-chip {
        padding: 8px 8px; border-radius: 10px; border: 1.5px solid #CBD5E1;
        background: #F8FAFC; text-align: center;
        display: flex; flex-direction: column; gap: 3px;
      }
      .s5-b1-chip.is-on { background: #ECFDF5; border-color: #12805C; }
      .s5-b1-num {
        align-self: center; padding: 1px 7px; border-radius: 999px;
        background: #12805C; color: #FFFFFF; font-size: 10.5px; font-weight: 900;
      }
      .s5-b1-txt { font-size: 11.5px; font-weight: 800; color: #0F172A; line-height: 1.2; }
    </style>
    <div class="split-stage-wrap">
      <div class="stage-3d-left">
        <div class="s3d-hud-top">
          <span class="s3d-pill emr" id="s5-3d-top-l">3D WERKPLAATS · STAP B1: GEEL KRIJT &amp; 0,0 BAR DRUKLOOS</span>
          <span class="s3d-pill dark" id="s5-3d-top-r">BEHOUDT BALANS &amp; BESCHERMT HIEL</span>
        </div>
        <div class="s3d-hud-bot" id="s5-hud-b1">
          <span class="s3d-pill">✓ 1. GEEL KRIJT BIJ VENTIEL OP BAND &amp; VELG</span>
          <span class="s3d-pill emr" id="s5-3d-bar-pill">✓ 2. VENTIELKERN ERUIT → 0,0 BAR</span>
        </div>
        <div class="s3d-hud-bot" id="s5-hud-b2" style="display:none">
          <span class="s3d-pill emr">✓ LINKS: GAVE INNER LINER (≤ 6 MM) = HERSTEL</span>
          <span class="s3d-pill red">✕ RECHTS: KRUIMELS / SCHUURRING = AFKEUR!</span>
        </div>
      </div>

      <aside class="ex3-dock">
        <div class="ex3-dock-hdr is-b">
          <div>
            <div class="ex3-dock-kicker">VOORBEELD OEFENING 3 · STAP 6 / 10</div>
            <div class="ex3-dock-appname">Deel B · Markeren, 0 bar &amp; inner liner keuren</div>
          </div>
          <div class="ex3-score-row">
            <span class="ex3-stat-chip">VOORTGANG 6/10</span>
            <span class="ex3-stat-chip ok">FOUTEN: 0</span>
          </div>
        </div>

        <div class="ex3-parts-bar">
          <div class="ex3-part-pill is-done">✓ Deel A · Langs de weg</div>
          <div class="ex3-part-pill is-active" style="border-color:#10B981">Deel B · In de werkplaats</div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>STAP B1 · VASTE VOLGORDE VÓÓR DEMONTAGE</span>
            <span style="color:#12805C">0,0 BAR</span>
          </div>
          <div class="s5-b1-grid">
            <div class="s5-b1-chip is-on" id="s5-c-1">
              <span class="s5-b1-num">1</span>
              <span class="s5-b1-txt">Bandenkrijt bij ventiel</span>
            </div>
            <div class="s5-b1-chip is-on" id="s5-c-2">
              <span class="s5-b1-num">2</span>
              <span class="s5-b1-txt">Ventielkern eruit (0 bar)</span>
            </div>
            <div class="s5-b1-chip is-on" id="s5-c-3">
              <span class="s5-b1-num">3</span>
              <span class="s5-b1-txt">Bandenwissel-machine</span>
            </div>
          </div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>STAP B2 · KEUZETEGELS GELE BANDENSPREIDER</span>
            <span style="color:#ED1A3B">KRITISCHE KEURING</span>
          </div>
          <div class="wp-tile-choice is-good">
            <span>✓ In orde: geen karkasschade of rubberkruimels — repareerbaar</span><span>GOED</span>
          </div>
          <div class="wp-tile-choice is-bad">
            <span>✕ Rubberkruimels of donkere schuurring (leeg doorgereden)</span><span>AFKEUR</span>
          </div>
        </div>

        ${buildTipCardHtml({
          id: 's5-tip-5',
          pill: '💡 TIP & TRUC 5',
          ref: 'OEFENING 3 · STAP B1–B2',
          title: 'Krijt vóór kern — en kruimels = klaar (afkeur)!',
          body: 'Zet <strong>eerst geel krijt</strong> vóór 0 bar; zie je binnenin <strong>kruimels of schuurring</strong>, direct afkeuren!',
          emerald: true,
        })}
      </aside>
    </div>
  </section>`;
}

function buildScene6Html() {
  return `
  <section class="scene-pane" id="sc-6">
    <style>
      .s6-good-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
      .s6-gchip {
        padding: 6px 9px; border-radius: 8px; font-size: 11.5px; font-weight: 800;
        background: #ECFDF5; border: 1.5px solid #34D399; color: #064E3B;
        display: flex; align-items: center; justify-content: space-between;
      }
      .s6-trap-wrap { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 2px; }
      .s6-tchip {
        padding: 5px 8px; border-radius: 8px; font-size: 11px; font-weight: 800;
        background: #FEF2F2; border: 1.5px solid #FCA5A5; color: #991B1B;
      }
      .s6-dry-btn {
        padding: 10px 12px; border-radius: 11px;
        background: linear-gradient(90deg, #FFF7ED 0%, #FEF3C7 100%);
        border: 2px solid #ED7C1A; color: #7C2D12;
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        font-size: 13px; font-weight: 900;
        box-shadow: 0 4px 12px rgba(237,124,26,0.16);
      }
    </style>
    <div class="split-stage-wrap">
      <div class="stage-3d-left">
        <div class="s3d-hud-top">
          <span class="s3d-pill emr" id="s6-3d-top-l">3D INNER LINER · STAP B3: 6 MM BOREN &amp; LAGE TOEREN RUWEN</span>
          <span class="s3d-pill red">✕ GEEN HOGE TOEREN · GEEN PERSLUCHT / WD-40</span>
        </div>
        <div class="s3d-hud-bot">
          <span class="s3d-pill dark" id="s6-3d-bot-l">✓ DROOG WEGZUIGEN &amp; ONTVETTEN MET VOORREINIGER</span>
          <span class="s3d-pill" id="s6-3d-mat-pill">⏱ WACHT 5–10 MIN TOT VULKANISATIEVLOEISTOF 100% MAT IS!</span>
        </div>
      </div>

      <aside class="ex3-dock">
        <div class="ex3-dock-hdr is-b">
          <div>
            <div class="ex3-dock-kicker">VOORBEELD OEFENING 3 · STAP 7 / 10</div>
            <div class="ex3-dock-appname">Uitboren, ruwen, reinigen &amp; MAT laten drogen</div>
          </div>
          <div class="ex3-score-row">
            <span class="ex3-stat-chip">VOORTGANG 7/10</span>
            <span class="ex3-stat-chip ok">FOUTEN: 0</span>
          </div>
        </div>

        <div class="ex3-parts-bar">
          <div class="ex3-part-pill is-done">✓ Deel A · Langs de weg</div>
          <div class="ex3-part-pill is-active" style="border-color:#10B981">Deel B · In de werkplaats</div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>✓ JUISTE GEREEDSCHAP VS. ✕ ALLE 5 VALSTRIKKEN</span>
            <span style="color:#12805C">PALET B2–B4</span>
          </div>
          <div class="s6-good-grid">
            <div class="s6-gchip" id="s6-g1"><span>1. Hardmetalen boor 6 mm</span><span>✓</span></div>
            <div class="s6-gchip" id="s6-g2"><span>2. Ruwschijf (lage toeren)</span><span>✓</span></div>
            <div class="s6-gchip" id="s6-g3"><span>3. Stofzuiger / borstel</span><span>✓</span></div>
            <div class="s6-gchip" id="s6-g4"><span>4. Voorreiniger</span><span>✓</span></div>
          </div>
          <div class="s6-trap-wrap">
            <span class="s6-tchip">✕ Slijptol grove schijf</span>
            <span class="s6-tchip">✕ Persluchtpistool</span>
            <span class="s6-tchip">✕ WD-40</span>
            <span class="s6-tchip">✕ Remmenreiniger</span>
            <span class="s6-tchip">✕ Kopervet</span>
          </div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>VERPLICHTE ACTIETEGEL NA VULKANISATIEVLOEISTOF</span>
            <span style="color:#ED7C1A">NIET OVERSLAAN!</span>
          </div>
          <div class="s6-dry-btn" id="s6-dry-tile">
            <span>⏱ Laten drogen tot hij mat is (ca. 5–10 minuten)</span>
            <span style="background:#ED7C1A;color:#FFF;padding:3px 8px;border-radius:6px;font-size:11px">KLIK EERST!</span>
          </div>
          <div style="font-size:11.5px;font-weight:700;color:#475569">
            Direct Combi-prop op natte glans klikken = fout (sluit oplosmiddel-gasbellen op!).
          </div>
        </div>

        ${buildTipCardHtml({
          id: 's6-tip-6',
          pill: '💡 TIP & TRUC 6',
          ref: 'OEFENING 3 · STAP B3–B5A',
          title: 'Vermijd alle 5 valkuilen, vingers weg & klik eerst MAT!',
          body: 'Raak het ontvette vlak niet aan en klik <strong>altijd eerst ⏱ Laten drogen tot hij mat is</strong>.',
          emerald: true,
        })}
      </aside>
    </div>
  </section>`;
}

function buildScene7Html() {
  return `
  <section class="scene-pane" id="sc-7">
    <style>
      .s7-b6-chips {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px;
      }
      .s7-b6-c {
        padding: 5px 7px; border-radius: 8px; font-size: 11px; font-weight: 800;
        background: #F1F5F9; border: 1px solid #CBD5E1; color: #0F172A; text-align: center;
      }
      .s7-b6-c.ok { background: #ECFDF5; border-color: #34D399; color: #065F46; }
      .s7-clipboard {
        border-radius: 11px; overflow: hidden; border: 2px solid #92400E; background: #FFFBEB;
      }
      .s7-clip-hdr {
        background: linear-gradient(90deg, #78350F 0%, #92400E 100%);
        color: #FEF3C7; padding: 5px 11px; font-size: 11px; font-weight: 900;
        display: flex; justify-content: space-between; letter-spacing: 0.05em;
      }
      .s7-clip-body {
        padding: 8px 11px; font-size: 11.8px; font-weight: 700; color: #064E3B;
        background: #ECFDF5; line-height: 1.34;
      }
    </style>
    <div class="split-stage-wrap">
      <div class="stage-3d-left">
        <div class="s3d-hud-top">
          <span class="s3d-pill emr" id="s7-3d-top-l">3D COMBI-PROP · STAP B5B: VAN BINNENUIT &amp; MIDDEN → BUITEN</span>
          <span class="s3d-pill" id="s7-3d-top-r">ORANJE HECHTLAAG SLUIT 100% LUCHTDICHT</span>
        </div>
        <div class="s3d-hud-bot" id="s7-hud-combi">
          <span class="s3d-pill emr">✓ DRUKROLLER: VAN HET MIDDEN NAAR BUITEN ROLLEN</span>
          <span class="s3d-pill dark">PERST ALLE LUCHTBELLETJES ONDER DE PATCH WEG</span>
        </div>
        <div class="s3d-hud-bot" id="s7-hud-finish" style="display:none">
          <span class="s3d-pill emr">✓ STEEL 0 MM VLAK · NIEUW VENTIEL · PASTA OP KRIJT</span>
          <span class="s3d-pill" id="s7-3d-bal-pill">✓ 2,3 BAR &amp; BALANS: 0 G | 0 G</span>
        </div>
      </div>

      <aside class="ex3-dock">
        <div class="ex3-dock-hdr is-b">
          <div>
            <div class="ex3-dock-kicker">VOORBEELD OEFENING 3 · STAP 8–10 / 10</div>
            <div class="ex3-dock-appname">Combi-prop, 0 g balanceren &amp; Werkorder 24-1203</div>
          </div>
          <div class="ex3-score-row">
            <span class="ex3-stat-chip ok">10/10 ✓</span>
            <span class="ex3-stat-chip ok">FOUTEN: 0</span>
          </div>
        </div>

        <div class="ex3-parts-bar">
          <div class="ex3-part-pill is-done">✓ Deel A · Langs de weg</div>
          <div class="ex3-part-pill is-done">✓ Deel B · In de werkplaats</div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>STAP B5B &amp; B6 · AANROLLEN &amp; EINDCONTROLES</span>
            <span style="color:#12805C">BLIJVEND HERSTEL</span>
          </div>
          <div class="wp-tile-choice is-good">
            <span>✓ Drukroller richting: Van het midden naar buiten</span><span>B5b</span>
          </div>
          <div class="s7-b6-chips">
            <div class="s7-b6-c ok">1. Mes: 0 mm vlak</div>
            <div class="s7-b6-c ok">2. Nieuw ventiel</div>
            <div class="s7-b6-c ok">3. Pasta op krijt</div>
            <div class="s7-b6-c ok">4. Pomp 2,3 bar</div>
            <div class="s7-b6-c ok">5. Balans 0 g/0 g</div>
            <div class="s7-b6-c ok">6. Lekdetectie ✓</div>
          </div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>STAP 10 / 10 · CONTROLEERBARE WERKORDERREGEL</span>
            <span style="color:#92400E">KLANTDOSSIER</span>
          </div>
          <div class="s7-clipboard">
            <div class="s7-clip-hdr">
              <span>📋 WERKORDER 24-1203</span>
              <span>VW GOLF · 205/55 R16 · BAND RV</span>
            </div>
            <div class="s7-clip-body">
              ✓ <strong>Band RV:</strong> schroef in loopvlak, noodprop verwijderd, combi-reparatie van binnenuit uitgevoerd, gebalanceerd (0 g), lekvrij, spanning 2,3 bar.
            </div>
          </div>
        </div>

        ${buildTipCardHtml({
          id: 's7-tip-7',
          pill: '💡 TIP & TRUC 7',
          ref: 'OEFENING 3 · STAP B5B–B6',
          title: 'Midden → buiten, nu wél 0 mm vlak & 4-delige werkorder!',
          body: 'Plaats <strong>nieuw ventiel vóór montage</strong>, pomp vóór balanceren en kies <em>waar + wat + hoe + controles</em>.',
          emerald: true,
        })}
      </aside>
    </div>
  </section>`;
}

function buildScene8Html() {
  return `
  <section class="scene-pane" id="sc-8">
    <style>
      .sc8-3d-labels {
        position: absolute; left: 20px; right: 20px; top: 56px;
        display: grid; grid-template-columns: 1fr 1fr; gap: 24px;
      }
      .sc8-pod-lbl {
        padding: 8px 14px; border-radius: 12px; background: rgba(16,16,18,0.88);
        border: 1.5px solid rgba(237,124,26,0.65); text-align: center;
        font-size: 13.5px; font-weight: 900; color: #FED7AA;
      }
      .sc8-pod-lbl.b { border-color: rgba(16,185,129,0.70); color: #A7F3D0; }

      .sc8-cheat {
        position: absolute; left: 18px; right: 18px; bottom: 16px; height: 274px;
        border-radius: 18px; padding: 14px 18px;
        background: rgba(18,17,16,0.95); border: 1.8px solid #F59E0B;
        box-shadow: 0 16px 36px rgba(0,0,0,0.60);
        display: flex; flex-direction: column; justify-content: space-between;
      }
      .sc8-cheat-hdr {
        display: flex; align-items: center; justify-content: space-between;
        font-size: 13px; font-weight: 900; letter-spacing: 0.07em; color: #FDE68A; text-transform: uppercase;
      }
      .sc8-cheat-grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
      }
      .sc8-citem {
        padding: 10px 13px; border-radius: 12px;
        background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12);
        display: flex; flex-direction: column; gap: 3px;
      }
      .sc8-ct { font-size: 14.5px; font-weight: 900; color: #FFFFFF; }
      .sc8-cd { font-size: 12.5px; font-weight: 600; color: #CBD5E1; line-height: 1.3; }

      .sc8-bridge-imgs {
        display: grid; grid-template-columns: 1fr 1fr; gap: 10px; height: 256px;
      }
      .sc8-bimg {
        border-radius: 11px; overflow: hidden; border: 1.5px solid #CBD5E1;
        background: #FFFFFF; display: flex; flex-direction: column;
      }
      .sc8-bimg img { width: 100%; height: 214px; object-fit: cover; object-position: top center; display: block; }
      .sc8-bcap {
        height: 40px; padding: 0 8px; background: #1B1918; color: #FFFFFF;
        font-size: 11px; font-weight: 800; display: flex; align-items: center; justify-content: center;
      }
      .sc8-cta-card {
        border-radius: 16px; padding: 16px 18px;
        background: linear-gradient(135deg, #1B1918 0%, #2B1810 100%);
        border: 2.5px solid #ED7C1A; color: #FFFFFF;
        display: flex; flex-direction: column; gap: 10px; align-items: stretch;
        box-shadow: 0 12px 28px rgba(237,124,26,0.25);
      }
      #sc8-cta-btn {
        padding: 13px 18px; border-radius: 12px; text-align: center;
        background: linear-gradient(135deg, #ED7C1A 0%, #ED1A3B 100%);
        color: #FFFFFF; font-size: 18px; font-weight: 900; letter-spacing: 0.03em;
        box-shadow: 0 8px 22px rgba(237,124,26,0.45);
      }
    </style>
    <div class="split-stage-wrap">
      <div class="stage-3d-left">
        <div class="s3d-hud-top">
          <span class="s3d-pill">3D SAMENVATTING · DEEL A (ONDERWEG) VS. DEEL B (WERKPLAATS)</span>
          <span class="s3d-pill emr">DOEL: 10 / 10 STAPPEN · 0 FOUTEN</span>
        </div>
        <div class="sc8-3d-labels">
          <div class="sc8-pod-lbl">1 · EERST LANGS DE WEG: 3–4 MM &amp; BORG-LUS (TIJDELIJK)</div>
          <div class="sc8-pod-lbl b">2 · DAARNA WERKPLAATS: COMBI-PROP VAN BINNENUIT (BLIJVEND)</div>
        </div>

        <div class="sc8-cheat" id="sc8-cheat-box">
          <div class="sc8-cheat-hdr">
            <span>💡 KORTE TIPS &amp; TRUCS · ZO HAAL JE 0 FOUTEN IN OEFENING 3</span>
            <span style="color:#6EE7B7">CHEAT-SHEET</span>
          </div>
          <div class="sc8-cheat-grid">
            <div class="sc8-citem">
              <div class="sc8-ct" style="color:#FDBA74">1 · Langs de weg: Veilig &amp; Loopvlak</div>
              <div class="sc8-cd">Eerst alarmlichten, vest ín auto, rechts eruit, 30–50 m &amp; alleen loopvlak ≤ 6 mm.</div>
            </div>
            <div class="sc8-citem">
              <div class="sc8-ct" style="color:#FDBA74">2 · Deel A: Eerst Veters, 2/3 &amp; Recht omhoog</div>
              <div class="sc8-cd">Klik Veters vóór Naald, recht trekken zónder draaien, 3–4 mm laten staan &amp; voor 2,3 bar.</div>
            </div>
            <div class="sc8-citem">
              <div class="sc8-ct" style="color:#6EE7B7">3 · Deel B: Krijt, Droog zuigen &amp; 100% MAT</div>
              <div class="sc8-cd">Krijt vóór 0 bar, kruimels = afkeur, geen perslucht/WD-40 &amp; eerst MAT laten drogen!</div>
            </div>
            <div class="sc8-citem">
              <div class="sc8-ct" style="color:#6EE7B7">4 · Eindmontage: Midden → buiten &amp; 0 gram</div>
              <div class="sc8-cd">Combi van binnenuit, 0 mm vlak, nieuw ventiel vóór montage, 0 g balans &amp; werkorder.</div>
            </div>
          </div>
        </div>
      </div>

      <aside class="ex3-dock">
        <div class="ex3-dock-hdr">
          <div>
            <div class="ex3-dock-kicker">🎓 BRUG NAAR HET LESMATERIAAL &amp; DE TOOL</div>
            <div class="ex3-dock-appname">Nu jij in Oefening 3 van de Oefenwerkplaats!</div>
          </div>
          <div class="ex3-score-row">
            <span class="ex3-stat-chip ok">KLAAR ✓</span>
          </div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>GEBRUIK SAMEN: STAPPENKAART + OEFENING 3</span>
            <span style="color:#ED7C1A">1-OP-1</span>
          </div>
          <div class="sc8-bridge-imgs">
            <div class="sc8-bimg">
              <img src="https://local.sculta/infographic-band-proppen.png" alt="Stappenkaart"/>
              <div class="sc8-bcap">📋 Pak de Stappenkaart erbij</div>
            </div>
            <div class="sc8-bimg">
              <img src="https://local.sculta/hero-3.webp" alt="Oefening 3"/>
              <div class="sc8-bcap">🔧 Open Oefening 3 (10 stappen)</div>
            </div>
          </div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>WAT JE ZELF GAAT UITVOEREN</span>
            <span style="color:#12805C">BEIDE REPARATIES</span>
          </div>
          <div class="wp-tile-choice is-good">
            <span>✓ Deel A (5 stappen): Noodprop langs een 80 km/h N-weg</span><span>STAP 1–5</span>
          </div>
          <div class="wp-tile-choice is-good">
            <span>✓ Deel B (5 stappen): Combi-prop van binnenuit + Werkorder</span><span>STAP 6–10</span>
          </div>
        </div>

        <div class="sc8-cta-card">
          <div style="font-size:12px;font-weight:800;color:#FDBA74;letter-spacing:0.06em;text-transform:uppercase">
            MBO COLLEGE WESTPOORT · B1-K1 ONDERHOUD
          </div>
          <div id="sc8-cta-btn">▶ START OEFENING 3 &amp; OEFEN HET ZELF!</div>
        </div>
      </aside>
    </div>
  </section>`;
}

module.exports = {
  buildScene5Html,
  buildScene6Html,
  buildScene7Html,
  buildScene8Html,
};
