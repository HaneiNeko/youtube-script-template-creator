export type VideoType =
  | "educationnel"
  | "tutoriel"
  | "review"
  | "vlog"
  | "storytelling"
  | "short"
  | "autre";

export type Platform = "youtube" | "tiktok" | "reels" | "shorts" | "autre";

export interface VideoTemplateConfig {
  theme: string;
  type: VideoType;
  platform: Platform;
  duration: number;
  deadline?: Date;
  targetAudience?: string;
  keywords?: string;
}

export interface VideoTemplateSettings {
  defaultFolder: string;
  defaultType: VideoType;
  defaultPlatform: Platform;
  defaultTargetAudience: string;
  defaultDuration: number;
}
