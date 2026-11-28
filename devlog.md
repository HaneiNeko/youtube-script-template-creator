# DevLog — Plugin Obsidian "Script Video Template Creator"

## Résumé
Ce journal de développement suit l'évolution du plugin du début à la fin, avec des entrées datées pour chaque étape majeure. Les modifications apportées sont décrites de manière claire et concise, sans altérer le fichier `specs.md`.

---

### 2026-11-27 — Initialisation du projet (Phase 0)
- Création du dépôt Git local dans `C:\Users\ChillaE\Documents\Projects\Obsidian Plugins\`
- Initialisation du fichier `.gitignore` avec exclusions standard (node_modules, builds, logs, OS files)
- Création du fichier `specs.md` avec spécifications complètes du plugin
- Création du fichier `devlog.md` pour suivre l'évolution du projet
- Initialisation du dépôt Git (premier commit préparatoire)

---

### 2026-11-27 — Structure de base du projet (Phase 1)
- Création du dossier `youtube-script-template/`
- Création des fichiers de base :
  - `manifest.json` (structure de base)
  - `package.json` (scripts initiaux)
  - `tsconfig.json` (TypeScript configuration)
  - `esbuild.config.mjs` (configuration de build)
- Création du dossier `src/` avec fichiers de base :
  - `main.ts` (entry point vide)
  - `types.ts` (interfaces de base)
- Création du dossier `tests/` (vide)
- Création du fichier `README.md` initial (structure de base)
- Création du fichier `LICENSE` (MIT)
- Création du dossier `.github/workflows/` (préparé pour CI)

---

### 2026-11-27 — Implémentation des phases 2 et 4
- Phase 2 (Générateur de template) terminée : `src/TemplateGenerator.ts` avec variantes par type de vidéo et gestion des variables dynamiques
- Phase 4 (Modal d'entrée utilisateur) terminée : `src/VideoTemplateModal.ts` avec 8 champs, validation et création de fichier
- `src/main.ts` corrigé (imports regroupés en tête de fichier)
- `tsconfig.json` corrigé (suppression du `paths` invalide vers `main.ts`)
- Suppression du code mort : `src/settings.ts`, `esbuild.config.mjs`, `styles.css` (non utilisés par le build actuel)

---

### 2026-11-27 — Finalisation Phase 5 : Settings, Raccourci clavier, Intégration
- Création de `src/settings.ts` : interface `VideoTemplateSettings`, `DEFAULT_SETTINGS`, `loadSettings()`, `saveSettings()`
- Refonte de `src/main.ts` : 
  - Chargement des settings au démarrage (`loadSettings()`)
  - `SettingTab` complète utilisant l'API `Setting` d'Obsidian (dropdowns, text inputs)
  - Persistance auto-save via `plugin.saveData()`
  - Commandes avec raccourci clavier `Mod+Alt+V` (Ctrl+Alt+V / Cmd+Alt+V)
- Refonte de `src/VideoTemplateModal.ts` :
  - Accepte `VideoTemplateSettings` + thème optionnel
  - Pré-remplit tous les champs depuis les settings (dossier, type, plateforme, durée, public)
  - Utilise constantes partagées `VIDEO_TYPES` / `PLATFORMS` pour cohérence
- Mise à jour `src/types.ts` : ajout interface `VideoTemplateSettings` typée
- Création de `.gitignore` pour le plugin (node_modules, dist, main.js, logs)
- Nettoyage : imports corrigés, types alignés, code mort supprimé

---

### 2026-11-27 — Préparation Phase 6 : Build et Tests (nécessite Node.js local)
- **Node.js n'est pas installé dans cet environnement** - l'utilisateur doit l'installer localement
- Commandes à exécuter localement :
  1. Installer Node.js ≥ 18 (https://nodejs.org)
  2. `cd youtube-script-template && npm install`
  3. `npm run build` → génère `main.js`
  4. `npm test` → lance les 5 tests Vitest (TemplateGenerator)

---

### 2026-11-27 — Phase 7 : Tests d'intégration manuels (vault Obsidian)
- `manifest.json` et `main.js` copiés dans `C:\Users\ChillaE\AppData\Roaming\obsidian\plugins\youtube-script-template/`
- **Test manuel requis (utilisateur)** : ouvrir Obsidian, activer le plugin via Paramètres > Plugins tiers, vérifier :
  1. Plugin chargé sans erreur
  2. Commande "Créer un nouveau template vidéo" ouvre le modal (raccourci `Mod+Alt+V`)
  3. Validation du champ thème (obligatoire)
  4. Génération du Markdown conforme aux spécifications
  5. Variables dynamiques correctement remplacées
  6. Différents types de vidéos (tutoriel, short, etc.)

---

### 2026-11-27 — Préparation Phase 8 : Documentation et finalisation
- README.md complet (installation, usage, captures)
- Version manifest.json / package.json
- Git commit + push vers GitHub
- GitHub Actions CI/CD

---

---

### 2026-11-28 — Phase 7 validée : test manuel dans le vault Obsidian
- Détection du problème d'installation : les fichiers avaient été copiés dans `AppData\Roaming\obsidian\plugins\` (dossier non lu par Obsidian) au lieu du vrai vault `C:\Users\ChillaE\Documents\Obsidian Vault\.obsidian\plugins\`
- **Correction majeure** : le build esbuild générait `main.js` au format **IIFE** (par défaut), non compatible avec le chargeur de plugins d'Obsidian → erreur de chargement
  - Ajout de `--format=cjs` aux scripts `build` et `dev` de `package.json`
  - Rebuild de `main.js` (12,45 ko, format CJS) et copie dans le vault
- Validation : le plugin charge sans erreur dans Obsidian (mode restreint désactivé)
- Contrôles relancés et passés : `npm test` (5/5), `npx tsc --noEmit`, checksum identique projet ↔ vault

---

### 2026-11-28 — Phase 8 : Documentation et finalisation
- `README.md` réécrit en version complète : fonctionnalités, installation, table des commandes/champs/raccourcis, structure du Markdown généré, paramètres, développement
- Vérification : versions alignées (`manifest.json` ↔ `package.json` : 1.0.0), `minAppVersion` 1.5.0 cohérent
- CI préexistante confirmée : `.github/workflows/build.yml` (build + tests sur push/PR)
- État final du projet prêt pour publication GitHub

---

### 2026-11-28 — Publication GitHub (fin de la Phase 9 spec)
- Création du repo GitHub `HaneiNeko/youtube-script-template-creator`
- Remote `origin` configuré, branch renommée `master` → `main` (convention spec)
- **Tag `v1.0.0` créé**
- Push de `main` et du tag sur GitHub
- CI (build + tests) déclenchée par le push
- **Statut : projet v1.0.0 publié et complet**

---

### 2026-11-28 — Phase 8 (spec) finalisée : collision de fichiers + validation
- `src/VideoTemplateModal.ts` : gestion des collisions de nom de fichier (spec Phase 5 « collision → suffixe ») :
  - si `mon-theme.md` existe déjà → `mon-theme-1.md`, `-2`... sans jamais écraser un fichier existant
  - décision utilisateur : **pas d'ouverture auto** de la note (comportement léger)
- Rebuild `main.js` (12,3 ko, checksum `3e1e98e...`) + copie dans le vault
- `npm test` 5/5 ✅ · `tsc --noEmit` ✅
- Tests UI (checklist T1–T9) à confirmer par l'utilisateur dans Obsidian

---

---

### 2026-11-28 — v1.0.1 : UI du template améliorée
- **Titre centré** : généré en HTML inline (`<div style="text-align:center"><h1>…</h1></div>`), rendu immédiat dans Obsidian
- **Style minimaliste sans émoji** : suppression de 🎬🎯📋🎨✅ des en-têtes de sections (style remplacé, pas de paramètre de style)
- **Tags en frontmatter YAML** : `tags: [...]` au lieu de la ligne `> **Tags**` (compatible requêtes Obsidian `tag:xxx`)
- **Section Méta aérée** : lignes `- **Type** :`, `- **Plateforme** :`, `- **Durée** :`, `- **Deadline** :`, `- **Public cible** :` au lieu d'une ligne `> **Méta**` compacte
- `src/TemplateGenerator.ts` : `buildFrontmatter()` + `parseTags()` ajoutés, `buildHeader()` réécrit, en-têtes de sections nettoyés
- `tests/TemplateGenerator.test.ts` : 7 tests (header centré, méta aérée, frontmatter YAML, absence de frontmatter sans tags, structures, nom de fichier, date)
- Versions `manifest.json` / `package.json` → **1.0.1**
- Contrôles : `npm test` **7/7** ✅ · `tsc --noEmit` ✅ · build `main.js` (12,5 ko) ✅
- Déploiement dans le vault : `main.js` + `manifest.json` copiés, checksum identique projet ↔ vault (`2017e27c…`)

---

### 2026-11-28 — v1.1.0 : multilingue (6 langues) + fin des cases à cocher
- **Nouveau module `src/i18n.ts`** : packs de traduction complets pour 6 langues (FR, EN, ES, JA, KO, ZH)
  - libellés du modal, de l'onglet de réglages et du template
  - labels des types/plateformes par langue + formats de date localisés (`Intl.DateTimeFormat` : `fr-FR`, `en-US`, `es-ES`, `ja-JP`, `ko-KR`, `zh-CN`)
- **`src/types.ts`** : nouveau type `AppLanguage`, champ `language` dans `VideoTemplateConfig`, `defaultLanguage` dans `VideoTemplateSettings`
- **`src/settings.ts`** : défaut `defaultLanguage: "fr"` (fusion sans écrasement avec le `data.json` existant du vault)
- **`src/TemplateGenerator.ts`** : template entièrement traduit, dates au format local de la langue ; **toutes les cases `- [ ]` remplacées par des puces vides `- `** (canevas à écrire) ; fallback `sanitizeFileName` si thème non normalisable
- **`src/VideoTemplateModal.ts`** : menu « Langue » en tête du modal — change les libellés du formulaire et le template en direct ; re-rendu complet à chaque changement de langue (valeurs saisies préservées) ; **bouton « Créer » accentué (violet via `var(--interactive-accent)`, texte `var(--text-on-accent)`) ; le bouton « Exporter en PDF » a été retiré**
- **`src/main.ts`** : onglet de réglages traduit (re-affiché à chaque changement de langue), « Langue par défaut » ajoutée, commandes et notices dans la langue choisie
- **`tests/TemplateGenerator.test.ts`** : 11 tests — ajout absence de cases à cocher, template anglais (date `12/31/2026`), dates localisées par langue, sections es/ja/zh/ko
- Versions `manifest.json` / `package.json` → **1.1.0**
- Contrôles : `npm test` **11/11** ✅ · `tsc --noEmit` ✅ · build `main.js` (31,8 ko) ✅
- Déploiement dans le vault : `main.js` + `manifest.json` copiés, checksum identique projet ↔ vault (`98d2adfc…`)

---

### 2026-11-28 — v1.1.0 (suite) : sélecteur de langue en boutons avec drapeaux réels
- Problème : les émojis de drapeaux (paires de régionaux) ne s'affichent pas en couleur dans un `<select>` natif sous Windows/Chromium (limitation du système, pas du plugin)
- `src/VideoTemplateModal.ts` : le menu déroulant de langue est remplacé par **6 boutons** (drapeau + nom de langue) — le drapeau est une vraie image PNG depuis `flagcdn.com/w80/…` (mis en cache par Obsidian, aucune donnée envoyée) ; bouton actif accentué via `var(--interactive-accent)`
- Contrôles : `npm test` **11/11** ✅ · `tsc --noEmit` ✅ · build `main.js` (32,5 ko) ✅
- Déploiement dans le vault : `main.js` + `manifest.json` copiés, checksum identique projet ↔ vault (`0cbfdd92…`)
- **Suite** : le drapeau japonais ne chargeait pas (code ISO 3166-1 du Japon = `jp`, pas `ja`) ; table de correspondance corrigée (vérifié : `flagcdn.com/w80/jp.png` → HTTP 200)
- **Suite** : les 6 boutons tiennent désormais sur **une seule ligne** (suppression du `flex-wrap`, boutons `flex: 1`, polices/paddings resserrés)
- Contrôles : `npm test` **11/11** ✅ · `tsc --noEmit` ✅ · build `main.js` (32,6 ko) ✅
- Déploiement : checksum `e658af96…` projet ↔ vault

---

### 2026-11-28 — Suite : titre = thème seul (bouton PDF testé puis retiré)
- **Template : titre simplifié** — le header affiche uniquement le thème (`<div style="text-align:center"><h1><thème></h1></div>`) : plus de préfixe « Script : » ni de nom de fichier ; les 6 packs i18n alignés sur `title: "{theme}"`
- **`src/VideoTemplateModal.ts` : bouton « Exporter en PDF » testé en 2 versions puis retiré** — 1) fenêtre d'impression via `window.open`/`window.print()` ; 2) création de la note `.md` + ouverture dans l'éditeur Obsidian ; finalement **supprimé à la demande utilisateur** ; le bouton « Créer » retrouve son style **accentué (violet via `var(--interactive-accent)`, texte `var(--text-on-accent)`)**
- `tests/TemplateGenerator.test.ts` : 2 assertions de titre mises à jour
- Contrôles : `npm test` **11/11** ✅ · `tsc --noEmit` ✅ · build `main.js` (32,5 ko) ✅
- Déploiement dans le vault : checksum identique projet ↔ vault (`466b1351…`)
- **Template : titre simplifié** — le header affiche uniquement le thème (`<div style="text-align:center"><h1><thème></h1></div>`) : plus de préfixe « Script : » ni de nom de fichier ; les 6 packs i18n alignés sur `title: "{theme}"`
- **`src/VideoTemplateModal.ts` : bouton « Exporter en PDF »** — première version (supprimée) : fenêtre d'impression via `window.open`/`window.print()` ; **deuxième version (supprimée ensuite à la demande) : création de la note `.md` + ouverture dans l'éditeur Obsidian** ; le bouton a finalement été **retiré**, et le bouton « Créer » a retrouvé son style **accentué (violet via `var(--interactive-accent)`, texte `var(--text-on-accent)`)**
- `tests/TemplateGenerator.test.ts` : 2 assertions de titre mises à jour
- Contrôles : `npm test` **11/11** ✅ · `tsc --noEmit` ✅ · build `main.js` (34,0 ko) ✅
- Déploiement dans le vault : checksum identique projet ↔ vault (`b6ffae52…`)
- **À savoir** : le libellé « Exporter en PDF » est en français (non i18n), le markdown est inséré brut dans la page d'impression (pas de rendu HTML des titres/sections)

---

### 2026-11-27 — Phase 6 terminée + commit de sauvegarde
- `npm install` exécuté (Node.js v26.13.1, npm 11.20.0 détectés sur la machine)
- `npm run build` : `main.js` généré avec succès (12 kb)
- `npm test` : 5 tests Vitest passés
- `tsc --noEmit` : compilation TypeScript stricte sans erreur
- Corrections apportées :
  - `src/main.ts` : type `PluginSettings` inexistant → `VideoTemplateSettings`
  - `src/settings.ts` : re-export de `VideoTemplateSettings`
  - `src/VideoTemplateModal.ts` : attribut `min` déplacé hors de `createEl`
  - `tests/TemplateGenerator.test.ts` : imports vitest ajoutés, config typée
  - `package.json` : scripts build/dev avec `--external:obsidian --external:electron`
- Fichiers déployés dans le vault Obsidian (`AppData\Roaming\obsidian\plugins\youtube-script-template\`)
- **Commit Git local `04fe84e`** : 9 fichiers (source, tests, devlog, .gitignore, package-lock.json)
- **À faire avant de continuer** : test manuel du plugin dans Obsidian (Phase 7)

---