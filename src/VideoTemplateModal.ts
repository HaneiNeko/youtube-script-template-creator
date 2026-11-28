import { App, Modal, Notice } from "obsidian";

import { VideoTemplateConfig, VideoType, Platform, VideoTemplateSettings } from "./types";
import { generateTemplateMarkdown, generateFileName } from "./TemplateGenerator";
import { DEFAULT_SETTINGS } from "./settings";

const VIDEO_TYPES: { value: VideoType; label: string }[] = [
  { value: "educationnel", label: "Éducatif" },
  { value: "tutoriel", label: "Tutoriel" },
  { value: "review", label: "Review" },
  { value: "vlog", label: "Vlog" },
  { value: "storytelling", label: "Storytelling" },
  { value: "short", label: "Short" },
  { value: "autre", label: "Autre" },
];

const PLATFORMS: { value: Platform; label: string }[] = [
  { value: "youtube", label: "YouTube" },
  { value: "tiktok", label: "TikTok" },
  { value: "reels", label: "Reels" },
  { value: "shorts", label: "Shorts" },
  { value: "autre", label: "Autre" },
];

export class VideoTemplateModal extends Modal {
  theme: string;
  settings: VideoTemplateSettings;

  constructor(app: App, settings: VideoTemplateSettings, theme: string = "") {
    super(app);
    this.settings = settings;
    this.theme = theme;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h2", { text: "Créer un template vidéo" });

    // Theme
    const themeInput = contentEl.createEl("input", {
      type: "text",
      placeholder: "Thème de la vidéo *",
      value: this.theme,
    });
    themeInput.style.width = "100%";
    themeInput.style.marginBottom = "8px";
    themeInput.style.padding = "6px";
    themeInput.style.borderRadius = "4px";

    // Duration
    const durationInput = contentEl.createEl("input", {
      type: "number",
      placeholder: "Durée estimée (min)",
      value: String(this.settings.defaultDuration || DEFAULT_SETTINGS.defaultDuration),
    });
    durationInput.min = "1";
    durationInput.style.width = "100%";
    durationInput.style.marginBottom = "8px";
    durationInput.style.padding = "6px";
    durationInput.style.borderRadius = "4px";

    // Type
    const typeSelect = contentEl.createEl("select");
    typeSelect.style.width = "100%";
    typeSelect.style.marginBottom = "8px";
    typeSelect.style.padding = "6px";
    typeSelect.innerHTML = VIDEO_TYPES.map(
      (opt) => `<option value="${opt.value}" ${opt.value === this.settings.defaultType ? "selected" : ""}>${opt.label}</option>`
    ).join("");

    // Platform
    const platformSelect = contentEl.createEl("select");
    platformSelect.style.width = "100%";
    platformSelect.style.marginBottom = "8px";
    platformSelect.style.padding = "6px";
    platformSelect.innerHTML = PLATFORMS.map(
      (opt) => `<option value="${opt.value}" ${opt.value === this.settings.defaultPlatform ? "selected" : ""}>${opt.label}</option>`
    ).join("");

    // Deadline
    const deadlineInput = contentEl.createEl("input", {
      type: "date",
      placeholder: "Deadline (optionnel)",
    });
    deadlineInput.style.width = "100%";
    deadlineInput.style.marginBottom = "8px";
    deadlineInput.style.padding = "6px";
    deadlineInput.style.borderRadius = "4px";

    // Audience
    const audienceInput = contentEl.createEl("input", {
      type: "text",
      placeholder: "Public cible (optionnel)",
      value: this.settings.defaultTargetAudience || "",
    });
    audienceInput.style.width = "100%";
    audienceInput.style.marginBottom = "8px";
    audienceInput.style.padding = "6px";
    audienceInput.style.borderRadius = "4px";

    // Keywords
    const keywordsInput = contentEl.createEl("input", {
      type: "text",
      placeholder: "Tags / Mots-clés (optionnel)",
    });
    keywordsInput.style.width = "100%";
    keywordsInput.style.marginBottom = "8px";
    keywordsInput.style.padding = "6px";
    keywordsInput.style.borderRadius = "4px";

    // Folder
    const folderInput = contentEl.createEl("input", {
      type: "text",
      placeholder: "Dossier de destination (optionnel, ex: Templates)",
      value: this.settings.defaultFolder || "",
    });
    folderInput.style.width = "100%";
    folderInput.style.marginBottom = "16px";
    folderInput.style.padding = "6px";
    folderInput.style.borderRadius = "4px";

    // Buttons
    const buttonRow = contentEl.createEl("div");
    buttonRow.style.display = "flex";
    buttonRow.style.gap = "8px";
    buttonRow.style.justifyContent = "flex-end";

    const cancelButton = buttonRow.createEl("button", { text: "Annuler" });
    const createButton = buttonRow.createEl("button", { text: "Créer" });
    createButton.style.marginLeft = "8px";
    createButton.style.backgroundColor = "var(--interactive-accent)";
    createButton.style.color = "var(--text-on-accent)";

    cancelButton.onclick = () => this.close();

    createButton.onclick = async () => {
      const theme = themeInput.value.trim();
      if (!theme) {
        new Notice("Le thème est obligatoire");
        themeInput.focus();
        return;
      }

      const config: VideoTemplateConfig = {
        theme,
        type: typeSelect.value as VideoType,
        platform: platformSelect.value as Platform,
        duration: Number(durationInput.value) || DEFAULT_SETTINGS.defaultDuration,
        deadline: deadlineInput.value ? new Date(deadlineInput.value) : undefined,
        targetAudience: audienceInput.value || undefined,
        keywords: keywordsInput.value || undefined,
      };

      const markdown = generateTemplateMarkdown(config);
      const folderPath = folderInput.value.trim().replace(/^\/+|\/+$/g, "");
      const fileName = generateFileName(theme);
      const filePath = folderPath ? `${folderPath}/${fileName}` : fileName;

      try {
        // Collision : ajoute un suffixe -1, -2, ... sans jamais écraser
        const dotIndex = filePath.lastIndexOf(".");
        const base = dotIndex === -1 ? filePath : filePath.slice(0, dotIndex);
        const ext = dotIndex === -1 ? "" : filePath.slice(dotIndex);
        let target = filePath;
        let counter = 1;
        while (this.app.vault.getAbstractFileByPath(target)) {
          target = `${base}-${counter}${ext}`;
          counter += 1;
        }
        const file = await this.app.vault.create(target, markdown);
        new Notice(`Template créé : ${file.path}`);
        this.close();
      } catch (error) {
        console.error("Erreur création fichier:", error);
        new Notice("Erreur lors de la création du template");
      }
    };
  }
}