# Script Video Template Creator

Plugin Obsidian qui génère des templates Markdown structurés pour scripts de vidéos internet (YouTube, TikTok, Reels, Shorts…), à partir de quelques informations : thème, type, plateforme, durée, deadline, public cible.

## Fonctionnalités

- **Modal de création** : formulaire avec pré-remplissage depuis les paramètres du plugin
- **7 types de vidéos** : Éducatif, Tutoriel, Review, Vlog, Storytelling, Short, Autre — chacun avec sa propre structure de script
- **Variables dynamiques** : thème, date du jour, deadline, durée, type, plateforme, public cible, tags
- **Sections standard** : objectif & angle, structure du script (adaptable), notes de production, checklist pré-publication
- **Paramètres persistants** : valeurs par défaut modifiables dans l'onglet de réglages
- **2 commandes** : création manuelle ou pré-remplissage à partir du fichier actif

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

### Structure du Markdown généré

```markdown
# 🎬 Script : <thème>

> **Méta** : <type> · <plateforme> · ~<durée> min · Deadline : <date> · <public cible>
> **Tags** : #tag1 #tag2

---
## 🎯 Objectif & Angle
...
## 📋 Structure du script
... (variante selon le type : Short, Tutoriel, Review, etc.)
## 🎨 Notes de production
## ✅ Checklist pré-publication
```

Le nom de fichier est le thème normalisé : `mon-theme` → `mon-theme.md`.

## Paramètres

Accessible via **Paramètres → Script Video Template Creator** :

- **Dossier par défaut** : ex. `Templates/Vidéos` (vide = racine du vault)
- **Type de vidéo par défaut** (défaut : Éducatif)
- **Plateforme par défaut** (défaut : YouTube)
- **Durée par défaut en minutes** (défaut : 10)
- **Public cible par défaut** (optionnel)

Les modifications sont sauvegardées automatiquement et pré-remplissent le modal à la prochaine ouverture.

## Développement

```bash
npm install
npm test          # 5 tests Vitest sur le générateur de templates
npm run build     # génère main.js (format CJS, à copier dans le vault)
npm run dev       # build en mode watch
```

Le build est en **CommonJS** (`--format=cjs`) : c'est le format attendu par le chargeur de plugins d'Obsidian.

## Version et compatibilité

- Version du plugin : **1.0.0**
- Obsidian ≥ **1.5.0** (voir `manifest.json`)

## Licence

MIT
