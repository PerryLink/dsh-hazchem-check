# dsh-hazchem-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0-Regulierungshinweis (2026-05-01)**: Das *Gesetz der VR China über die Sicherheit gefährlicher Chemikalien* (Präsidialerlass Nr. 64) trat am 2026-05-01 in Kraft; die frühere Verordnung (Staatsratsdekret Nr. 591) wurde am 2026-11-05 aufgehoben. Prüfen Sie vor Regelaktualisierungen den Gesetzestext im Wortlaut.

## Überblick

`dsh-hazchem-check` ist ein schreibgeschütztes Offline-Plugin für DeepSeek Harness (DSH) für EHS-Verantwortliche und Gefahrstoff-Koordinatoren. Es prüft Gefahrstoff-Bestands- und Störfallidentifikationslisten (JSON/YAML) anhand von `rules/hazchem-check.yaml` (`HZ-001`–`HZ-008`) auf Stoffnamen und Gefahrenklassen, Lagerbestände, Schwellenwerte, konsistente Bewertungen, Bewertungsbasis, SDB/SDS-Nummern, eindeutige CAS-Nummern und Platzhalter.

![dsh-hazchem-check Werkzeugkarte](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

2. Im Chat mit dem mitgelieferten Beispiel (`samples/quickstart/input/HZ-001-unsafe.json`) testen:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. Oder nach dem Build offline ausführen:

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

Erwartete Zusammenfassung: `{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`.

## Kernfunktionen

- **Acht Vollständigkeits- und Rechenregeln (`HZ-001`–`HZ-008`)**: Prüft Stoffname/Klasse, numerische Lagermenge, Konsistenz zwischen Menge, Schwelle und Einstufung, Schwellenwertangabe, Kopf-Basis, SDS-Nummer, CAS-Eindeutigkeit und Platzhalter.
- **Flexible Spalten- und Einheitenanalyse**: Ignoriert Groß-/Kleinschreibung und Trennzeichen und extrahiert Zahlen aus Angaben wie `1,500 kg`.
- **Explizite `skipped`-Meldungen & Zitat-Schutz**: Fehlende Spalten erscheinen unter `skipped`; da GB 18218—2018-Schwellentabellen nicht mitgeliefert werden, sind Schweregrade auf `warn` bzw. `info` begrenzt.
- **Schreibgeschützte Ausgabe**: Verändert nie Quelldateien und liefert nicht-fatale `warnings`.

## Funktionsweise

Daten-Pipeline (JSON/YAML → `parseTable` → `rows[]`) und Regel-Pipeline (`rules/hazchem-check.yaml` → `loadRulesetFile`) laufen in `runTableCheck` im Arbeitsspeicher zusammen und liefern `issues[]` sowie `skipped[]`.

![dsh-hazchem-check Ablaufdiagramm](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## Befehle, Werkzeuge & UI

- **Werkzeug**: `hazchem_check` (JSON/YAML-Dateipfad oder Inline-Inhalt; Details in [docs/configuration.md](docs/configuration.md)).
- **UI**: Direkte Darstellung über die DSH-Host-Werkzeugkarte.

## Konfiguration

Plugin-Optionen umfassen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs`. Regel-Optionen (`HZ-003` und `HZ-008`) stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Rein lokales schreibgeschütztes ESM (`network: false`, `writes: []`) ohne Netzwerk, externe Modelle oder Schreibzugriffe.
- **Vier Fehler außerhalb des Umfangs**: Enthält keine GB 18218—2018 Tabelle 1/2-Schwellen, prüft daher keine falschen Nachschlagewerte, keine Multi-Gefahr-Minimalregel, keine Mehrstoff-Summation pro Einheit (`S = Σ q_i/Q_i ≥ 1`) und keine Differenz zwischen Auslegungsmaximum und Ist-Bestand.
- **Geltungsbereich**: Schließt externen Transport, Nuklear-/Militäranlagen, Bergbau und Offshore-Förderung aus und ersetzt keine gesetzliche Sicherheitsbewertung.

## Kompatibilität

- **Host & Laufzeit**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit dem PTC-Standardmodus in `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Verlauf**: Siehe [CHANGELOG.md](CHANGELOG.md).

## Erweiterungen & fortgeschrittene Nutzung

- **Eigene Regelpakete**: `rules/hazchem-check.yaml` kopieren, `overValues`/`atMostValues` (`HZ-003`) oder `terms` (`HZ-008`) anpassen und per `rulesFile` laden.
- **Mehr-Lager-Bestände**: Wenn dieselbe CAS-Nummer legitim in mehreren Lagern vorkommt, `HZ-007` über `disabledRules: [HZ-007]` deaktivieren.

## FAQ

**Erkennt das Plugin eine Zeile mit „Nein“, obwohl die Lagermenge über der danebenstehenden Schwelle liegt?**
Ja. `HZ-003` vergleicht Lagermenge, Schwelle und Einstufung derselben Zeile, ohne den Schwellenwert selbst nachzuschlagen.

**Berechnet es die Mehrstoff-Summe `S = q1/Q1 + q2/Q2` pro Einheit?**
Nein. Diese Summation erfordert Einheitsgruppierung und amtliche Tabellen und bleibt Aufgabe einer fachlichen Sicherheitsbewertung.

**Warum löst dieselbe CAS-Nummer in zwei Lagern `HZ-007` aus?**
Um Doppelzählungen zu vermeiden; bei beabsichtigter Mehrfachlagerung prüfen oder `HZ-007` deaktivieren.

## Ökosystem & Interoperabilität

Teil der PerryLink-DSH-Plugin-Familie zusammen mit `dsh-hazplan-check`, `dsh-hidden-risk-map` und `dsh-guard-plan-qc`. Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt Typprüfung, Tests, `check:citations`, README-Abgleich, Eigenständigkeits- und Lockfile-Prüfung aus. Lizenziert unter [Apache-2.0](LICENSE).
