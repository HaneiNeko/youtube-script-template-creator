import { App, Modal, Notice, TFile } from "obsidian";

import type { VideoTemplateConfig, VideoType, Platform, AppLanguage, VideoTemplateSettings } from "./types";
import { generateTemplateMarkdown, generateFileName } from "./TemplateGenerator";
import { DEFAULT_SETTINGS } from "./settings";
import { LANGUAGES, T, typeOptions, platformOptions } from "./i18n";

interface ModalState {
  theme: string;
  duration: string;
  type: VideoType;
  platform: Platform;
  deadline: string;
  audience: string;
  keywords: string;
  folder: string;
}

function styleField(el: HTMLElement, marginBottom = "8px"): void {
  el.style.width = "100%";
  el.style.marginBottom = marginBottom;
  el.style.padding = "6px";
  el.style.borderRadius = "4px";
}

const FLAGS: Record<AppLanguage, string> = {
  fr: "fr",
  en: "gb",
  es: "es",
  ja: "jp",
  ko: "kr",
  zh: "cn",
};

export class VideoTemplateModal extends Modal {
  settings: VideoTemplateSettings;
  language: AppLanguage;
  state: ModalState;

  constructor(app: App, settings: VideoTemplateSettings, theme: string = "") {
    super(app);
    this.settings = settings;
    this.language = settings.defaultLanguage || "fr";
    this.state = {
      theme,
      duration: String(settings.defaultDuration || DEFAULT_SETTINGS.defaultDuration),
      type: settings.defaultType,
      platform: settings.defaultPlatform,
      deadline: "",
      audience: settings.defaultTargetAudience || "",
      keywords: "",
      folder: settings.defaultFolder || "",
    };
  }

  onOpen() {
    this.render();
  }

  private ui() {
    return T[this.language].ui;
  }

  private render() {
    const { contentEl } = this;
    contentEl.empty();

    const ui = this.ui();
    const s = this.state;
    contentEl.createEl("h2", { text: ui.modalTitle });

    // Language (boutons : les drapeaux ne s'affichent pas en couleur dans un <select> natif sous Windows)
    const langRow = contentEl.createEl("div");
    langRow.style.display = "flex";
    langRow.style.gap = "4px";
    langRow.style.marginBottom = "8px";
    for (const opt of LANGUAGES) {
      const selected = opt.value === this.language;
      const btn = langRow.createEl("button");
      btn.style.borderRadius = "4px";
      btn.style.padding = "4px 6px";
      btn.style.fontSize = "12px";
      btn.style.flex = "1 1 0";
      btn.style.minWidth = "0";
      if (selected) {
        btn.style.backgroundColor = "var(--interactive-accent)";
        btn.style.color = "var(--text-on-accent)";
        btn.style.border = "1px solid var(--interactive-accent)";
      } else {
        btn.style.backgroundColor = "var(--background-secondary)";
        btn.style.color = "var(--text-normal)";
        btn.style.border = "1px solid var(--background-modifier-border)";
      }
      const img = btn.createEl("img");
      img.src = `https://flagcdn.com/w80/${FLAGS[opt.value]}.png`;
      img.width = 18;
      img.style.height = "12px";
      img.style.display = "inline-block";
      img.style.verticalAlign = "middle";
      img.style.marginRight = "4px";
      img.style.flexShrink = "0";
      const label = btn.createSpan({ text: opt.label });
      label.style.verticalAlign = "middle";
      btn.onclick = () => {
        this.language = opt.value;
        this.render();
      };
    }

    // Theme
    const themeInput = contentEl.createEl("input", {
      type: "text",
      placeholder: ui.themePlaceholder,
      value: s.theme,
    });
    styleField(themeInput);

    // Duration
    const durationInput = contentEl.createEl("input", {
      type: "number",
      placeholder: ui.durationPlaceholder,
      value: s.duration,
    });
    durationInput.min = "1";
    styleField(durationInput);

    // Type
    const typeSelect = contentEl.createEl("select");
    typeSelect.innerHTML = typeOptions(this.language)
      .map((opt) => `<option value="${opt.value}" ${opt.value === s.type ? "selected" : ""}>${opt.label}</option>`)
      .join("");
    styleField(typeSelect);

    // Platform
    const platformSelect = contentEl.createEl("select");
    platformSelect.innerHTML = platformOptions(this.language)
      .map((opt) => `<option value="${opt.value}" ${opt.value === s.platform ? "selected" : ""}>${opt.label}</option>`)
      .join("");
    styleField(platformSelect);

    // Deadline
    const deadlineInput = contentEl.createEl("input", {
      type: "date",
      placeholder: ui.deadlinePlaceholder,
      value: s.deadline,
    });
    styleField(deadlineInput);

    // Audience
    const audienceInput = contentEl.createEl("input", {
      type: "text",
      placeholder: ui.audiencePlaceholder,
      value: s.audience,
    });
    styleField(audienceInput);

    // Keywords
    const keywordsInput = contentEl.createEl("input", {
      type: "text",
      placeholder: ui.keywordsPlaceholder,
      value: s.keywords,
    });
    styleField(keywordsInput);

    // Folder
    const folderInput = contentEl.createEl("input", {
      type: "text",
      placeholder: ui.folderPlaceholder,
      value: s.folder,
    });
    styleField(folderInput, "16px");

    // Buttons
    const buttonRow = contentEl.createEl("div");
    buttonRow.style.display = "flex";
    buttonRow.style.gap = "8px";
    buttonRow.style.justifyContent = "flex-end";
    buttonRow.style.marginTop = "8px";

    const cancelButton = buttonRow.createEl("button", { text: ui.cancel });
    const createButton = buttonRow.createEl("button", { text: ui.create });
    const exportPdfButton = buttonRow.createEl("button", { text: "Exporter en PDF" });
    exportPdfButton.style.marginLeft = "8px";
    exportPdfButton.style.backgroundColor = "var(--background-secondary)";
    exportPdfButton.style.color = "var(--text-normal)";
    exportPdfButton.style.border = "1px solid var(--background-modifier-border)";
    exportPdfButton.style.padding = "6px 10px";
    exportPdfButton.style.borderRadius = "4px";

    cancelButton.onclick = () => this.close();

    createButton.onclick = async () => {
      // Relecture des valeurs actuelles
      s.theme = themeInput.value;
      s.duration = durationInput.value;
      s.type = typeSelect.value as VideoType;
      s.platform = platformSelect.value as Platform;
      s.deadline = deadlineInput.value;
      s.audience = audienceInput.value;
      s.keywords = keywordsInput.value;
      s.folder = folderInput.value;

      const theme = themeInput.value.trim();
      if (!theme) {
        new Notice(ui.themeRequired);
        themeInput.focus();
        return;
      }

      const config: VideoTemplateConfig = {
        theme,
        type: s.type,
        platform: s.platform,
        duration: Number(s.duration) || DEFAULT_SETTINGS.defaultDuration,
        language: this.language,
        deadline: s.deadline ? new Date(s.deadline) : undefined,
        targetAudience: s.audience.trim() || undefined,
        keywords: s.keywords.trim() || undefined,
      };

      const markdown = generateTemplateMarkdown(config);
      const folderPath = s.folder.trim().replace(/^\/+|\/+$/g, "");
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
        new Notice(ui.created.replace("{path}", file.path));
        this.close();
      } catch (error) {
        console.error("Erreur création fichier:", error);
        const detail = error instanceof Error ? error.message : String(error);
        new Notice(ui.error.replace("{detail}", detail), 10000);
      }
    };

    exportPdfButton.onclick = async () => {
      // Crée le template dans le vault puis l'ouvre dans l'éditeur :
      // l'utilisateur exporte ensuite le PDF depuis Obsidian (Fichier → Imprimer / PDF)
      s.theme = themeInput.value;
      s.duration = durationInput.value;
      s.type = typeSelect.value as VideoType;
      s.platform = platformSelect.value as Platform;
      s.deadline = deadlineInput.value;
      s.audience = audienceInput.value;
      s.keywords = keywordsInput.value;
      s.folder = folderInput.value;

      const theme = themeInput.value.trim();
      if (!theme) {
        new Notice(ui.themeRequired);
        themeInput.focus();
        return;
      }

      const config: VideoTemplateConfig = {
        theme,
        type: s.type,
        platform: s.platform,
        duration: Number(s.duration) || DEFAULT_SETTINGS.defaultDuration,
        language: this.language,
        deadline: s.deadline ? new Date(s.deadline) : undefined,
        targetAudience: s.audience.trim() || undefined,
        keywords: s.keywords.trim() || undefined,
      };

      const markdown = generateTemplateMarkdown(config);
      const folderPath = s.folder.trim().replace(/^\/+|\/+$/g, "");
      const fileName = generateFileName(theme);
      const filePath = folderPath ? `${folderPath}/${fileName}` : fileName;

      try {
        // Collision : même règle que « Créer » (suffixe -1, -2, …), mais ici
        // on ouvre le fichier EXISTANT au lieu de créer un doublon
        const existing = this.app.vault.getAbstractFileByPath(filePath);
        let target = filePath;
        let created: TFile;
        if (existing instanceof TFile) {
          created = existing;
        } else {
          const dotIndex = filePath.lastIndexOf(".");
          const base = dotIndex === -1 ? filePath : filePath.slice(0, dotIndex);
          const ext = dotIndex === -1 ? "" : filePath.slice(dotIndex);
          let counter = 1;
          while (this.app.vault.getAbstractFileByPath(target)) {
            target = `${base}-${counter}${ext}`;
            counter += 1;
          }
          created = await this.app.vault.create(target, markdown);
        }
        // Ouvre le fichier dans l'éditeur actif
        const leaf = this.app.workspace.getLeaf(false);
        await leaf.openFile(created);
        this.close();
      } catch (error) {
        console.error("Erreur export PDF:", error);
        const detail = error instanceof Error ? error.message : String(error);
        new Notice(ui.error.replace("{detail}", detail), 10000);
      }
    };
  }
}