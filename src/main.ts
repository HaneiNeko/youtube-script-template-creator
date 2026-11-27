import { Plugin, PluginSettingTab, App } from "obsidian";
import { VideoTemplateModal } from "./VideoTemplateModal";

class VideoTemplateSettingsTab extends PluginSettingTab {
  constructor(app: App, plugin: Plugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Script Video Template Creator" });
    containerEl.createEl("p", {
      text: "Personnalisez les paramètres par défaut du plugin.",
    });
  }
}

export default class VideoTemplatePlugin extends Plugin {
  async onload() {
    this.addCommand({
      id: "create-video-template",
      name: "Créer un nouveau template vidéo",
      callback: () => {
        new VideoTemplateModal(this.app).open();
      },
    });

    this.addCommand({
      id: "create-video-template-from-active",
      name: "Créer depuis le fichier actif",
      callback: () => {
        const activeFile = this.app.workspace.getActiveFile();
        if (!activeFile) return;
        const theme = activeFile.basename.replace(/[-_]/g, " ");
        new VideoTemplateModal(this.app, theme).open();
      },
    });

    this.addSettingTab(new VideoTemplateSettingsTab(this.app, this));
  }

  onunload() {
    console.log("VideoTemplatePlugin unloaded");
  }
}