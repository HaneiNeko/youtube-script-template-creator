import { App, Notice, Plugin, PluginSettingTab, Setting } from "obsidian";

import { VideoTemplateModal } from "./VideoTemplateModal";
import { loadSettings, saveSettings, VideoTemplateSettings, DEFAULT_SETTINGS } from "./settings";
import type { Platform, VideoType } from "./types";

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

class VideoTemplateSettingsTab extends PluginSettingTab {
  plugin: VideoTemplatePlugin;

  constructor(app: App, plugin: VideoTemplatePlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Script Video Template Creator" });
    containerEl.createEl("p", {
      text: "Valeurs pré-remplies à l'ouverture du formulaire de création.",
    });

    new Setting(containerEl)
      .setName("Dossier par défaut")
      .setDesc("Dossier du vault où créer les templates (vide = racine).")
      .addText((text) =>
        text
          .setPlaceholder("Ex : Templates/Vidéos")
          .setValue(this.plugin.settings.defaultFolder)
          .onChange(async (value) => {
            this.plugin.settings.defaultFolder = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Type de vidéo par défaut")
      .addDropdown((dropdown) => {
        for (const t of VIDEO_TYPES) dropdown.addOption(t.value, t.label);
        dropdown
          .setValue(this.plugin.settings.defaultType)
          .onChange(async (value) => {
            this.plugin.settings.defaultType = value as VideoType;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("Plateforme par défaut")
      .addDropdown((dropdown) => {
        for (const p of PLATFORMS) dropdown.addOption(p.value, p.label);
        dropdown
          .setValue(this.plugin.settings.defaultPlatform)
          .onChange(async (value) => {
            this.plugin.settings.defaultPlatform = value as Platform;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("Durée par défaut (minutes)")
      .addText((text) =>
        text
          .setPlaceholder("10")
          .setValue(String(this.plugin.settings.defaultDuration))
          .onChange(async (value) => {
            const parsed = Number(value);
            if (Number.isFinite(parsed) && parsed > 0) {
              this.plugin.settings.defaultDuration = parsed;
              await this.plugin.saveSettings();
            }
          })
      );

    new Setting(containerEl)
      .setName("Public cible par défaut")
      .addText((text) =>
        text
          .setPlaceholder("Ex : Débutants en productivité")
          .setValue(this.plugin.settings.defaultTargetAudience)
          .onChange(async (value) => {
            this.plugin.settings.defaultTargetAudience = value;
            await this.plugin.saveSettings();
          })
      );
  }
}

export default class VideoTemplatePlugin extends Plugin {
  settings: VideoTemplateSettings = { ...DEFAULT_SETTINGS };

  async onload() {
    await this.loadSettings();

    this.addCommand({
      id: "create-video-template",
      name: "Créer un nouveau template vidéo",
      hotkeys: [{ modifiers: ["Mod", "Alt"], key: "V" }],
      callback: () => {
        new VideoTemplateModal(this.app, this.settings).open();
      },
    });

    this.addCommand({
      id: "create-video-template-from-active",
      name: "Créer depuis le fichier actif",
      callback: () => {
        const activeFile = this.app.workspace.getActiveFile();
        if (!activeFile) {
          new Notice("Aucun fichier actif");
          return;
        }
        const theme = activeFile.basename.replace(/[-_]/g, " ");
        new VideoTemplateModal(this.app, this.settings, theme).open();
      },
    });

    this.addSettingTab(new VideoTemplateSettingsTab(this.app, this));
  }

  onunload() {}

  async loadSettings() {
    this.settings = await loadSettings(this);
  }

  async saveSettings() {
    await saveSettings(this, this.settings);
  }
}
