import { App, Notice, Plugin, PluginSettingTab, Setting } from "obsidian";

import { VideoTemplateModal } from "./VideoTemplateModal";
import { loadSettings, saveSettings, VideoTemplateSettings, DEFAULT_SETTINGS } from "./settings";
import type { AppLanguage, Platform, VideoType } from "./types";
import { LANGUAGES, T, typeOptions, platformOptions } from "./i18n";

class VideoTemplateSettingsTab extends PluginSettingTab {
  plugin: VideoTemplatePlugin;

  constructor(app: App, plugin: VideoTemplatePlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    const lang = this.plugin.settings.defaultLanguage || DEFAULT_SETTINGS.defaultLanguage;
    const ui = T[lang].ui;

    containerEl.createEl("h2", { text: ui.settingsTitle });
    containerEl.createEl("p", { text: ui.settingsDesc });

    new Setting(containerEl)
      .setName(ui.settingLanguage)
      .addDropdown((dropdown) => {
        for (const l of LANGUAGES) dropdown.addOption(l.value, l.label);
        dropdown
          .setValue(lang)
          .onChange(async (value) => {
            this.plugin.settings.defaultLanguage = value as AppLanguage;
            await this.plugin.saveSettings();
            this.display();
          });
      });

    new Setting(containerEl)
      .setName(ui.settingFolder)
      .setDesc(ui.settingFolderDesc)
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
      .setName(ui.settingType)
      .addDropdown((dropdown) => {
        for (const t of typeOptions(lang)) dropdown.addOption(t.value, t.label);
        dropdown
          .setValue(this.plugin.settings.defaultType || "")
          .onChange(async (value) => {
            this.plugin.settings.defaultType = value === "" ? "" : (value as VideoType);
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName(ui.settingPlatform)
      .addDropdown((dropdown) => {
        for (const p of platformOptions(lang)) dropdown.addOption(p.value, p.label);
        dropdown
          .setValue(this.plugin.settings.defaultPlatform || "")
          .onChange(async (value) => {
            this.plugin.settings.defaultPlatform = value === "" ? "" : (value as Platform);
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName(ui.settingDuration)
      .addText((text) =>
        text
          .setPlaceholder("10")
          .setValue(String(this.plugin.settings.defaultDuration || ""))
          .onChange(async (value) => {
            if (!value.trim()) {
              this.plugin.settings.defaultDuration = 0;
              await this.plugin.saveSettings();
            } else {
              const parsed = Number(value);
              if (Number.isFinite(parsed) && parsed > 0) {
                this.plugin.settings.defaultDuration = parsed;
                await this.plugin.saveSettings();
              }
            }
          })
      );

    new Setting(containerEl)
      .setName(ui.settingAudience)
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
      name: this.commandName("create"),
      hotkeys: [{ modifiers: ["Mod", "Alt"], key: "V" }],
      callback: () => {
        new VideoTemplateModal(this.app, this.settings).open();
      },
    });

    this.addCommand({
      id: "create-video-template-from-active",
      name: this.commandName("fromActive"),
      callback: () => {
        const activeFile = this.app.workspace.getActiveFile();
        if (!activeFile) {
          new Notice(T[this.settings.defaultLanguage || "fr"].ui.noActiveFile);
          return;
        }
        const theme = activeFile.basename.replace(/[-_]/g, " ");
        new VideoTemplateModal(this.app, this.settings, theme).open();
      },
    });

    this.addSettingTab(new VideoTemplateSettingsTab(this.app, this));
  }

  private commandName(which: "create" | "fromActive"): string {
    const ui = T[this.settings.defaultLanguage || "fr"].ui;
    return which === "create" ? ui.commandCreate : ui.commandFromActive;
  }

  onunload() {}

  async loadSettings() {
    this.settings = await loadSettings(this);
  }

  async saveSettings() {
    await saveSettings(this, this.settings);
  }
}
