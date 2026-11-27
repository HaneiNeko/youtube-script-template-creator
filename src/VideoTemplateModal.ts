import { App, Modal, Notice } from "obsidian";
import { VideoTemplateConfig } from "./types";
import { generateTemplateMarkdown, generateFileName } from "./TemplateGenerator";

export class VideoTemplateModal extends Modal {
  theme: string = "";

  constructor(app: App, theme: string = "") {
    super(app);
    this.theme = theme;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h2", { text: "Créer un template vidéo" });

    const themeInput = contentEl.createEl("input", {
      type: "text",
      placeholder: "Thème de la vidéo *",
      value: this.theme,
    });
    themeInput.style.width = "100%";
    themeInput.style.marginBottom = "8px";
    themeInput.style.padding = "6px";
    themeInput.style.borderRadius = "4px";

    const durationInput = contentEl.createEl("input", {
      type: "number",
      placeholder: "Durée estimée (min)",
      value: "10",
      min: "1",
    });
    durationInput.style.width = "100%";
    durationInput.style.marginBottom = "8px";
    durationInput.style.padding = "6px";
    durationInput.style.borderRadius = "4px";

    const typeSelect = contentEl.createEl("select");
    typeSelect.style.width = "100%";
    typeSelect.style.marginBottom = "8px";
    typeSelect.style.padding = "6px";
    typeSelect.innerHTML = `
      <option value="educationnel">Éducatif</option>
      <option value="tutoriel">Tutoriel</option>
      <option value="review">Review</option>
      <option value="vlog">Vlog</option>
      <option value="storytelling">Storytelling</option>
      <option value="short">Short</option>
      <option value="autre">Autre</option>
    `;

    const platformSelect = contentEl.createEl("select");
    platformSelect.style.width = "100%";
    platformSelect.style.marginBottom = "8px";
    platformSelect.style.padding = "6px";
    platformSelect.innerHTML = `
      <option value="youtube">YouTube</option>
      <option value="tiktok">TikTok</option>
      <option value="reels">Reels</option>
      <option value="shorts">Shorts</option>
      <option value="autre">Autre</option>
    `;

    const deadlineInput = contentEl.createEl("input", {
      type: "date",
      placeholder: "Deadline (optionnel)",
    });
    deadlineInput.style.width = "100%";
    deadlineInput.style.marginBottom = "8px";
    deadlineInput.style.padding = "6px";
    deadlineInput.style.borderRadius = "4px";

    const audienceInput = contentEl.createEl("input", {
      type: "text",
      placeholder: "Public cible (optionnel)",
    });
    audienceInput.style.width = "100%";
    audienceInput.style.marginBottom = "8px";
    audienceInput.style.padding = "6px";
    audienceInput.style.borderRadius = "4px";

    const keywordsInput = contentEl.createEl("input", {
      type: "text",
      placeholder: "Tags / Mots-clés (optionnel)",
    });
    keywordsInput.style.width = "100%";
    keywordsInput.style.marginBottom = "8px";
    keywordsInput.style.padding = "6px";
    keywordsInput.style.borderRadius = "4px";

    const folderInput = contentEl.createEl("input", {
      type: "text",
      placeholder: "Dossier de destination (optionnel, ex: Templates)",
    });
    folderInput.style.width = "100%";
    folderInput.style.marginBottom = "16px";
    folderInput.style.padding = "6px";
    folderInput.style.borderRadius = "4px";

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
        type: typeSelect.value as any,
        platform: platformSelect.value as any,
        duration: Number(durationInput.value) || 10,
        deadline: deadlineInput.value ? new Date(deadlineInput.value) : undefined,
        targetAudience: audienceInput.value || undefined,
        keywords: keywordsInput.value || undefined,
      };

      const markdown = generateTemplateMarkdown(config);
      const folderPath = folderInput.value.trim().replace(/^\/+|\/+$/g, "");
      const fileName = generateFileName(theme);
      const filePath = folderPath ? `${folderPath}/${fileName}` : fileName;

      try {
        const file = await this.app.vault.create(filePath, markdown);
        new Notice(`Template créé : ${file.path}`);
        this.close();
      } catch (error) {
        console.error("Erreur création fichier:", error);
        new Notice("Erreur lors de la création du template");
      }
    };
  }
}