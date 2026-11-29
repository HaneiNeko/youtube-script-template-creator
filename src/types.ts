export type VideoType =
  | "educationnel"
  | "tutoriel"
  | "review"
  | "vlog"
  | "storytelling"
  | "short"
  | "autre";

export type Platform = "youtube" | "tiktok" | "reels" | "shorts" | "autre";

export type AppLanguage = "fr" | "en" | "es" | "ja" | "zh" | "ko";

export interface VideoTemplateConfig {
  theme: string;
  type: VideoType;
  platform: Platform;
  duration: number;
  language?: AppLanguage;
  deadline?: Date;
  targetAudience?: string;
  keywords?: string;
}

export interface VideoTemplateSettings {
  defaultFolder: string;
  defaultType: VideoType | "";
  defaultPlatform: Platform | "";
  defaultTargetAudience: string;
  defaultDuration: number;
  defaultLanguage: AppLanguage;
}
