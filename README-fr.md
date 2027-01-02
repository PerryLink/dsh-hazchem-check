# dsh-hazchem-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Avis réglementaire P0 (2026-05-01)** : La *Loi sur la sécurité des produits chimiques dangereux de la RPC* (Décret présidentiel n° 64) est entrée en vigueur le 2026-05-01, et l'ancien *Règlement sur la gestion de la sécurité des produits chimiques dangereux* (Décret n° 591) a été abrogé le 2026-11-05. Vérifiez le texte légal avant toute mise à jour des règles.

## Présentation

`dsh-hazchem-check` est un plugin DeepSeek Harness (DSH) hors ligne et en lecture seule pour les responsables HSE et gestionnaires de produits chimiques dangereux. Il analyse les registres JSON/YAML d'inventaire et d'identification des dangers majeurs selon `rules/hazchem-check.yaml` (`HZ-001`–`HZ-008`) : noms et classes de danger, quantités stockées, seuils, cohérence des verdicts, base d'évaluation, codes FDS/SDS, unicité des numéros CAS et textes factices.

![Carte d'outil dsh-hazchem-check](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installer le plugin :

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

2. Tester dans le chat avec l'échantillon inclus (`samples/quickstart/input/HZ-001-unsafe.json`) :

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. Ou compiler et exécuter le script hors ligne :

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

Résumé attendu : `{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`.

## Fonctionnalités clés

- **Huit règles d'intégrité et d'arithmétique (`HZ-001`–`HZ-008`)** : Vérifie nom/classe, quantité numérique, cohérence quantité/seuil/verdict, présence du seuil, base d'en-tête, FDS/SDS, unicité CAS et textes factices.
- **Analyse souple des colonnes et unités** : Associe les noms de colonnes sans tenir compte de la casse ni des signes et extrait les nombres de chaînes telles que `1,500 kg`.
- **Omissions explicites et garde-fous de citations** : Les colonnes absentes passent en `skipped` ; les tables officielles GB 18218—2018 n'étant pas embarquées, la sévérité est plafonnée à `warn` ou `info`.
- **Sortie en lecture seule** : Ne modifie jamais les fichiers d'origine et fournit des `warnings` non bloquants.

## Fonctionnement

Le pipeline de données (JSON/YAML → `parseTable` → `rows[]`) et le pipeline de règles (`rules/hazchem-check.yaml` → `loadRulesetFile`) convergent dans `runTableCheck` pour une évaluation déterministe en mémoire émettant `issues[]` et `skipped[]`.

![Flux dsh-hazchem-check](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## Commandes, outils et interface

- **Outil** : `hazchem_check` (chemins JSON/YAML ou texte en ligne ; détails dans [docs/configuration.md](docs/configuration.md)).
- **Interface** : Affichage direct via la carte d'outil de l'hôte DSH.

## Configuration

Options de niveau plugin : `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs`. Les options par règle (`HZ-003` et `HZ-008`) sont décrites dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : ESM local en lecture seule (`network: false`, `writes: []`) sans réseau, modèle externe ni écriture disque.
- **Quatre erreurs hors périmètre** : N'embarque pas les tableaux 1/2 de GB 18218—2018 et ne détecte donc ni erreur de seuil consulté, ni règle du seuil minimal multi-dangers, ni sommation multi-substances par unité (`S = Σ q_i/Q_i ≥ 1`), ni écart entre capacité de conception et stock réel.
- **Périmètre réglementaire** : Exclut le transport hors site, les installations nucléaires/militaires, les mines et l'extraction offshore ; ne constitue pas une qualification légale.

## Compatibilité

- **Hôte et runtime** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Historique** : Voir [CHANGELOG.md](CHANGELOG.md).

## Extensions et utilisation avancée

- **Jeux de règles personnalisés** : Copiez `rules/hazchem-check.yaml`, adaptez `overValues`/`atMostValues` (`HZ-003`) ou `terms` (`HZ-008`), puis pointez `rulesFile`.
- **Inventaires multi-entrepôts** : Si un même numéro CAS figure légitimement dans plusieurs entrepôts, désactivez `HZ-007` via `disabledRules: [HZ-007]`.

## FAQ

**Détecte-t-il une ligne marquée « Non » dont la quantité dépasse le seuil indiqué ?**
Oui. `HZ-003` compare la quantité et le seuil de la ligne avec son verdict, sans vérifier l'exactitude du seuil lui-même.

**Calcule-t-il le ratio multi-substances `S = q1/Q1 + q2/Q2` par unité ?**
Non. Ce calcul relève d'une évaluation de sécurité qualifiée ; le plugin contrôle uniquement la cohérence ligne par ligne.

**Pourquoi un même numéro CAS dans deux entrepôts déclenche-t-il `HZ-007` ?**
Pour prévenir le double comptage ; vérifiez les emplacements ou désactivez `HZ-007` si cela est attendu.

## Écosystème et interopérabilité

Fait partie de la famille de plugins DSH PerryLink aux côtés de `dsh-hazplan-check`, `dsh-hidden-risk-map` et `dsh-guard-plan-qc`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute la vérification de types, les tests, `check:citations`, la synchro README, l'autonomie et le lockfile. Licence [Apache-2.0](LICENSE).
