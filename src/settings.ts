import { Plugin } from "obsidian";
import { VideoTemplateSettings } from "./types";

export { VideoTemplateSettings } from "./types";

export const DEFAULT_SETTINGS: VideoTemplateSettings = {
  defaultFolder: "",
  defaultType: "educationnel",
  defaultPlatform: "youtube",
  defaultTargetAudience: "",
  defaultDuration: 10,
};

export async function loadSettings(plugin: Plugin): Promise<VideoTemplateSettings> {
  const data = await plugin.loadData();
  return { ...DEFAULT_SETTINGS, ...(data as Partial<VideoTemplateSettings>) };
}

export async function saveSettings(plugin: Plugin, settings: VideoTemplateSettings): Promise<void> {
  await plugin.saveData(settings);
}