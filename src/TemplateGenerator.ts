import type { AppLanguage, VideoTemplateConfig, VideoType } from "./types";
import { T, VIDEO_TYPE_LABELS, formatDateLocalized, platformLabel } from "./i18n";

const BULLET = "- ";

function sanitizeFileName(title: string): string {
  const slug = title
    .replace(/[^a-z0-9àâäéèêëïîôöùûüç\s-]/gi, "")
    .replace(/[\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return slug || "video";
}

function parseTags(keywords?: string): string[] {
  if (!keywords) return [];
  return keywords
    .split(",")
    .map((t) => t.trim().replace(/^#/, ""))
    .filter(Boolean);
}

function bullets(count: number): string[] {
  return Array.from({ length: count }, () => BULLET);
}

function buildFrontmatter(config: VideoTemplateConfig): string[] {
  const tags = parseTags(config.keywords);
  if (tags.length === 0) return [];
  const lines: string[] = ["---"];
  lines.push("tags:");
  for (const tag of tags) {
    lines.push(`  - ${tag}`);
  }
  lines.push("---");
  lines.push("");
  return lines;
}

function buildHeader(config: VideoTemplateConfig, language: AppLanguage): string[] {
  const t = T[language].template;
  const lines: string[] = [];
  // Titre centré via HTML inline (rendu immédiat dans Obsidian)
  lines.push('<div style="text-align:center">');
  lines.push(`<h1>${t.title.replace("{theme}", config.theme)}</h1>`);
  lines.push("</div>");
  lines.push("");
  // Section Méta aérée : un champ par ligne, uniquement les présents
  const meta: string[] = [];
  meta.push(`- **${t.metaType}** : ${VIDEO_TYPE_LABELS[language][config.type]}`);
  meta.push(`- **${t.metaPlatform}** : ${platformLabel(config.platform, language)}`);
  meta.push(`- **${t.metaDuration}** : ~${config.duration} ${t.minutes}`);
  if (config.deadline) {
    meta.push(`- **${t.metaDeadline}** : ${formatDateLocalized(config.deadline, language)}`);
  }
  if (config.targetAudience) {
    meta.push(`- **${t.metaAudience}** : ${config.targetAudience}`);
  }
  lines.push(...meta);
  lines.push("");
  lines.push("---");
  lines.push("");
  return lines;
}

function buildObjectiveSection(language: AppLanguage): string[] {
  const t = T[language].template;
  return [
    `## ${t.objectiveTitle}`,
    "",
    `> *${t.objectiveHint}*`,
    "",
    ...t.objectiveItems.map((item) => `- **${item}** :`),
    "",
    "---",
    "",
  ];
}

function buildScriptStructure(type: VideoType, language: AppLanguage): string[] {
  const t = T[language].template;
  const lines: string[] = [];
  lines.push(`## ${t.structureTitle}`);
  lines.push("");
  let n = 0;

  if (type === "short") {
    lines.push(`### ${++n}. ${t.shortHook}`);
    lines.push(...bullets(2));
    lines.push("");
    lines.push(`### ${++n}. ${t.shortValue}`);
    lines.push(...bullets(2));
    lines.push("");
    lines.push(`### ${++n}. ${t.shortCta}`);
    lines.push(...bullets(2));
    lines.push("");
    lines.push("---");
    lines.push("");
    return lines;
  }

  lines.push(`### ${++n}. ${t.introTitle}`);
  lines.push(`> *${t.introHint}*`);
  lines.push("");
  lines.push(...bullets(3));
  lines.push("");

  lines.push(`### ${++n}. ${t.contextTitle}`);
  lines.push(`> *${t.contextHint}*`);
  lines.push("");
  lines.push(...bullets(3));
  lines.push("");

  if (type === "tutoriel") {
    lines.push(`### ${++n}. ${t.prereqTitle}`);
    lines.push(...bullets(3));
    lines.push("");

    lines.push(`### ${++n}. ${t.stepsTitle}`);
    lines.push("");
    for (const stepNum of ["1", "2", "N"]) {
      lines.push(`#### ${t.stepLabel.replace("{n}", stepNum)}`);
      lines.push(...bullets(3));
      lines.push("");
    }
  } else if (type === "review") {
    lines.push(`### ${++n}. ${t.unboxTitle}`);
    lines.push(...bullets(3));
    lines.push("");

    lines.push(`### ${++n}. ${t.strengthsTitle}`);
    lines.push(...bullets(3));
    lines.push("");

    lines.push(`### ${++n}. ${t.weaknessesTitle}`);
    lines.push(...bullets(2));
    lines.push("");

    lines.push(`### ${++n}. ${t.verdictTitle}`);
    lines.push(...bullets(3));
    lines.push("");
  } else if (type === "vlog") {
    lines.push(`### ${++n}. ${t.vlogTitle}`);
    lines.push(...bullets(4));
    lines.push("");
  } else if (type === "storytelling") {
    lines.push(`### ${++n}. ${t.storyTitle}`);
    lines.push(...bullets(5));
    lines.push("");
  } else {
    lines.push(`### ${++n}. ${t.devTitle}`);
    lines.push(`> *${t.devHint}*`);
    lines.push("");
    for (const sub of [t.devSub1, t.devSub2, t.devSubN]) {
      lines.push(`#### ${sub}`);
      lines.push(...bullets(3));
      lines.push("");
    }
  }

  lines.push(`### ${++n}. ${t.synTitle}`);
  lines.push(`> *${t.synHint}*`);
  lines.push("");
  lines.push(...bullets(3));
  lines.push("");

  lines.push(`### ${++n}. ${t.outroTitle}`);
  lines.push(`> *${t.outroHint}*`);
  lines.push("");
  lines.push(...bullets(3));
  lines.push("");

  lines.push("---");
  lines.push("");
  return lines;
}

function buildProductionNotes(language: AppLanguage): string[] {
  const t = T[language].template;
  return [
    `## ${t.prodTitle}`,
    "",
    `### ${t.prodResources}`,
    ...bullets(2),
    "",
    `### ${t.prodMusic}`,
    `- ${t.musicIntro} :`,
    `- ${t.musicTransitions} :`,
    `- ${t.musicOutro} :`,
    "",
    "---",
    "",
  ];
}

function buildChecklist(language: AppLanguage): string[] {
  const t = T[language].template;
  return [
    `## ${t.checklistTitle}`,
    ...bullets(7),
    "",
    "---",
    "",
  ];
}

export function generateTemplateMarkdown(
  config: VideoTemplateConfig,
  now: Date = new Date()
): string {
  const language: AppLanguage = config.language ?? "fr";
  const t = T[language].template;

  const sections: string[] = [];
  sections.push(...buildFrontmatter(config));
  sections.push(...buildHeader(config, language));
  sections.push(...buildObjectiveSection(language));
  sections.push(...buildScriptStructure(config.type, language));
  sections.push(...buildProductionNotes(language));
  sections.push(...buildChecklist(language));

  sections.push(t.footer.replace("{date}", formatDateLocalized(now, language)));

  return sections.join("\n");
}

export function generateFileName(theme: string): string {
  return `${sanitizeFileName(theme)}.md`;
}

export { sanitizeFileName };
