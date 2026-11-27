import type { VideoTemplateConfig, VideoType } from "./types";

const VIDEO_TYPE_LABELS: Record<VideoType, string> = {
  educationnel: "Éducatif",
  tutoriel: "Tutoriel",
  review: "Review",
  vlog: "Vlog",
  storytelling: "Storytelling",
  short: "Short",
  autre: "Autre",
};

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

function sanitizeFileName(title: string): string {
  return title
    .replace(/[^a-z0-9àâäéèêëïîôöùûüç\s-]/gi, "")
    .replace(/[\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function buildHeader(config: VideoTemplateConfig): string[] {
  const lines: string[] = [];
  lines.push(`# 🎬 Script : ${config.theme}`);
  lines.push("");
  lines.push(`> **Méta** : ${VIDEO_TYPE_LABELS[config.type]} · ${config.platform} · ~${config.duration} min${config.deadline ? ` · Deadline : ${formatDate(config.deadline)}` : ""}${config.targetAudience ? ` · ${config.targetAudience}` : ""}`);
  if (config.keywords) {
    const tags = config.keywords.split(",").map((t) => t.trim().replace(/^#/, "")).filter(Boolean).map((t) => `#${t}`).join(" ");
    lines.push(`> **Tags** : ${tags}`);
  }
  lines.push("");
  lines.push("---");
  lines.push("");
  return lines;
}

function buildObjectiveSection(): string[] {
  return [
    "## 🎯 Objectif & Angle",
    "",
    "> *Qu'est-ce que le spectateur doit retenir ? Quelle promesse ?*",
    "",
    "- **Promesse principale** :",
    "- **Angle / Accroche** :",
    "- **Résultat attendu pour le viewer** :",
    "",
    "---",
    "",
  ];
}

function buildScriptStructure(type: VideoType): string[] {
  const lines: string[] = [];
  lines.push("## 📋 Structure du script");
  lines.push("");

  if (type === "short") {
    lines.push("### 1. Hook (0-1s)");
    lines.push("- [ ] Accroche visuelle / auditive immédiate");
    lines.push("- [ ] Promesse ou question percutante");
    lines.push("");
    lines.push("### 2. Valeur (1-15s)");
    lines.push("- [ ] Contenu principal / démonstration");
    lines.push("- [ ] Point clé à retenir");
    lines.push("");
    lines.push("### 3. CTA (15-30s)");
    lines.push("- [ ] Action demandée (like, commentaire, abonnement)");
    lines.push("- [ ] Transition / tease");
    lines.push("");
    return lines;
  }

  lines.push("### 1. Hook / Intro (0:00–0:XX)");
  lines.push("> *Accroche, teaser, présentation rapide du problème*");
  lines.push("");
  lines.push("- [ ] Accroche forte (question, stat, promesse)");
  lines.push("- [ ] Présentation du sujet");
  lines.push("- [ ] Ce que la vidéo va apporter");
  lines.push("");
  lines.push("### 2. Contexte / Problème (0:XX–X:XX)");
  lines.push("> *Pourquoi ce sujet importe-t-il maintenant ?*");
  lines.push("");
  lines.push("- [ ] Problème / douleur du viewer");
  lines.push("- [ ] Pourquoi les solutions classiques échouent");
  lines.push("- [ ] Transition vers la solution");
  lines.push("");

  if (type === "tutoriel") {
    lines.push("### 3. Prérequis / Matériel");
    lines.push("- [ ] Matériel nécessaire");
    lines.push("- [ ] Outils / logiciels requis");
    lines.push("- [ ] Niveau de compétence attendu");
    lines.push("");
    lines.push("### 4. Étapes détaillées (X:XX–X:XX)");
    lines.push("");
    lines.push("#### Étape 1");
    lines.push("- [ ] Objectif de l'étape");
    lines.push("- [ ] Instructions / démonstration");
    lines.push("- [ ] Résultat attendu");
    lines.push("");
    lines.push("#### Étape 2");
    lines.push("- [ ] Objectif de l'étape");
    lines.push("- [ ] Instructions / démonstration");
    lines.push("- [ ] Résultat attendu");
    lines.push("");
    lines.push("#### Étape N");
    lines.push("- [ ] ...");
    lines.push("");
  } else if (type === "review") {
    lines.push("### 3. Unboxing / Premier regard");
    lines.push("- [ ] Présentation du produit");
    lines.push("- [ ] Premières impressions");
    lines.push("- [ ] Qualité de fabrication");
    lines.push("");
    lines.push("### 4. Points forts");
    lines.push("- [ ] Avantage 1");
    lines.push("- [ ] Avantage 2");
    lines.push("- [ ] Avantage 3");
    lines.push("");
    lines.push("### 5. Points faibles");
    lines.push("- [ ] Inconvénient 1");
    lines.push("- [ ] Inconvénient 2");
    lines.push("");
    lines.push("### 6. Verdict");
    lines.push("- [ ] Recommandation finale");
    lines.push("- [ ] Pour qui ? Pour qui pas ?");
    lines.push("- [ ] Note / score");
    lines.push("");
  } else if (type === "vlog") {
    lines.push("### 3. Déroulé");
    lines.push("- [ ] Matin");
    lines.push("- [ ] Déplacement / transition");
    lines.push("- [ ] Activité principale");
    lines.push("- [ ] Réflexion finale");
    lines.push("");
  } else if (type === "storytelling") {
    lines.push("### 3. Déroulé narratif");
    lines.push("- [ ] Introduction");
    lines.push("- [ ] Déclencheur");
    lines.push("- [ ] Montée");
    lines.push("- [ ] Climax");
    lines.push("- [ ] Résolution");
    lines.push("");
  } else {
    lines.push("### 3. Développement / Contenu principal (X:XX–X:XX)");
    lines.push("> *Le cœur de la vidéo — structuré en étapes/logiques*");
    lines.push("");
    lines.push("#### 3.1 [Étape / Point 1]");
    lines.push("- [ ] Point clé");
    lines.push("- [ ] Exemple / anecdote / démo");
    lines.push("- [ ] Transition");
    lines.push("");
    lines.push("#### 3.2 [Étape / Point 2]");
    lines.push("- [ ] Point clé");
    lines.push("- [ ] Exemple / anecdote / démo");
    lines.push("- [ ] Transition");
    lines.push("");
    lines.push("#### 3.N [Autres étapes...]");
    lines.push("- [ ] ...");
    lines.push("");
  }

  lines.push("### 4. Synthèse / Récap (X:XX–X:XX)");
  lines.push("> *Résumé rapide des points clés*");
  lines.push("");
  lines.push("- [ ] Point 1");
  lines.push("- [ ] Point 2");
  lines.push("- [ ] Point 3");
  lines.push("");
  lines.push("### 5. Call to Action / Outro (X:XX–Fin)");
  lines.push("> *Action souhaitée + teaser prochaine vidéo*");
  lines.push("");
  lines.push("- [ ] CTA principal (abonnez-vous, lien, commentaire)");
  lines.push("- [ ] Teaser / prochaine vidéo");
  lines.push("- [ ] Remerciements / signature");
  lines.push("");
  lines.push("---");
  lines.push("");
  return lines;
}

function buildProductionNotes(): string[] {
  return [
    "## 🎨 Notes de production",
    "",
    "### Ressources / Liens à mentionner",
    "- [ ] Lien 1",
    "- [ ] Lien 2",
    "",
    "### Musiques / SFX",
    "- [ ] Intro :",
    "- [ ] Transitions :",
    "- [ ] Outro :",
    "",
    "---",
    "",
  ];
}

function buildChecklist(): string[] {
  return [
    "## ✅ Checklist pré-publication",
    "- [ ] Script relu et validé",
    "- [ ] Tournage effectué",
    "- [ ] Montage terminé",
    "- [ ] Miniature créée",
    "- [ ] Titre / description / tags optimisés",
    "- [ ] Sous-titres ajoutés",
    "- [ ] Programmé / publié",
    "",
    "---",
    "",
  ];
}

export function generateTemplateMarkdown(
  config: VideoTemplateConfig,
  now: Date = new Date()
): string {
  const sections: string[] = [];
  sections.push(...buildHeader(config));
  sections.push(...buildObjectiveSection());
  sections.push(...buildScriptStructure(config.type));
  sections.push(...buildProductionNotes());
  sections.push(...buildChecklist());

  sections.push(`*Template généré automatiquement le ${formatDate(now)} via **Script Video Template Creator***`);

  return sections.join("\n");
}

export function generateFileName(theme: string): string {
  return `${sanitizeFileName(theme)}.md`;
}

export { sanitizeFileName, formatDate };
