# Script Video Template Creator

Plugin Obsidian qui génère des templates Markdown structurés pour scripts de vidéos internet (YouTube, TikTok, Reels, Shorts…), à partir de quelques informations : thème, type, plateforme, durée, deadline, public cible.

## Fonctionnalités

- **Modal de création** : formulaire avec pré-remplissage depuis les paramètres du plugin
- **7 types de vidéos** : Éducatif, Tutoriel, Review, Vlog, Storytelling, Short, Autre — chacun avec sa propre structure de script
- **Variables dynamiques** : thème, date du jour, deadline, durée, type, plateforme, public cible, tags
- **Sections standard** : objectif & angle, structure du script (adaptable), notes de production, checklist pré-publication
- **Multilingue** : 6 langues (français, English, Español, 日本語, 한국어, 简体中文) — change la langue des libellés du modal, le format de date et le contenu du template
- **Paramètres persistants** : valeurs par défaut modifiables dans l'onglet de réglages
- **2 commandes** : création manuelle ou pré-remplissage à partir du fichier actif
- **Puces vides** : le template est un canevas à écrire — plus de cases à cocher, des tirets vides

## Installation

1. Copiez `main.js` et `manifest.json` dans :
   ```
   votre-vault/.obsidian/plugins/youtube-script-template/
   ```
2. Dans Obsidian : **Paramètres → Plugins tiers → Plugins communautaires** → *Actualiser*
3. Activez **Script Video Template Creator**
4. Redémarrez Obsidian si nécessaire

## Utilisation

| Commande | Raccourci | Effet |
|---|---|---|
| Créer un nouveau template vidéo | `Ctrl+Alt+V` (macOS : `⌘+Alt+V`) | Ouvre le modal de création |
| Créer depuis le fichier actif | via la palette de commandes | Pré-remplit le thème avec le nom de la note active (tirets/sous-scores convertis en espaces) |

### Champs du modal

| Champ | Obligatoire | Description |
|---|---|---|
| Thème | ✅ Oui | Titre du sujet de la vidéo |
| Durée estimée (min) | non | Défaut : valeur du paramètre (10) |
| Type de vidéo | non | Choix parmi 7 types, défaut configurable |
| Plateforme | non | YouTube / TikTok / Reels / Shorts / Autre |
| Deadline | non | Date (optionnelle, affichée dans la section Méta) |
| Public cible | non | Affiché dans la section Méta |
| Tags / Mots-clés | non | Séparés par des virgules → convertis en `#tags` |
| Dossier de destination | non | Dossier relatif au vault (ex. `Templates/Vidéos`) ; vide = racine du vault |

Un menu **Langue** (en haut du modal) permet de choisir la langue du template à créer ;
les libellés du formulaire et le format de date s'adaptent automatiquement.

### Structure du Markdown généré

```markdown
---
tags:
  - tag1
  - tag2
---

<div style="text-align:center">
<h1><thème></h1>
</div>

- **Type** : <type>
- **Plateforme** : <plateforme>
- **Durée** : ~<durée> min
- **Deadline** : <date>
- **Public cible** : <public>

---
## Objectif & Angle
...
## Structure du script
... (variante selon le type : Short, Tutoriel, Review, etc.)
## Notes de production
## Checklist pré-publication
```

- Le titre est centré via HTML inline (rendu immédiat dans Obsidian) et affiche **le thème seul** (pas de préfixe ni de nom de fichier).
- Les tags sont dans une frontmatter YAML (`tags: [...]`), compatible avec les requêtes Obsidian (`tag:xxx`).
- Le style est **minimaliste, sans émoji** (v1.0.1).
- Les puces sont **vides** (`- `) : le template est un canevas à écrire, sans cases à cocher (v1.1.0).
- Le contenu du template et le format de date sont générés dans la **langue choisie** (v1.1.0) — ex. en anglais `Duration: ~15 min`, en japonais `締め切り: 2026/12/31`.
- Le nom de fichier est le thème normalisé : `mon-theme` → `mon-theme.md`.
- Le bouton **« Exporter en PDF »** crée la note `.md` dans le vault puis l'ouvre dans l'éditeur Obsidian : l'export PDF se fait ensuite depuis Obsidian lui-même (menu **Fichier → Imprimer / Enregistrer en PDF**), en choisissant le fichier de destination dans le dialogue — aucune fenêtre intermédiaire.

## Paramètres

Accessible via **Paramètres → Script Video Template Creator** (l'onglet s'affiche dans la langue choisie) :

- **Langue par défaut** (défaut : Français) — FR, EN, ES, JA, KO, ZH
- **Dossier par défaut** : ex. `Templates/Vidéos` (vide = racine du vault)
- **Type de vidéo par défaut** (défaut : Éducatif)
- **Plateforme par défaut** (défaut : YouTube)
- **Durée par défaut en minutes** (défaut : 10)
- **Public cible par défaut** (optionnel)

Les modifications sont sauvegardées automatiquement et pré-remplissent le modal à la prochaine ouverture.

## Développement

```bash
npm install
npm test          # 11 tests Vitest sur le générateur de templates
npm run build     # génère main.js (format CJS, à copier dans le vault)
npm run dev       # build en mode watch
```

Le build est en **CommonJS** (`--format=cjs`) : c'est le format attendu par le chargeur de plugins d'Obsidian.

## Version et compatibilité

- Version du plugin : **1.1.0**
- Obsidian ≥ **1.5.0** (voir `manifest.json`)

## Licence

MIT
