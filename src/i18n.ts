import type { AppLanguage, Platform, VideoType } from "./types";

export const LANGUAGES: { value: AppLanguage; label: string }[] = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "ja", label: "日本語" },
  { value: "ko", label: "한국어" },
  { value: "zh", label: "简体中文" },
];

const LOCALES: Record<AppLanguage, string> = {
  fr: "fr-FR",
  en: "en-US",
  es: "es-ES",
  ja: "ja-JP",
  ko: "ko-KR",
  zh: "zh-CN",
};

export function formatDateLocalized(date: Date, language: AppLanguage = "fr"): string {
  return new Intl.DateTimeFormat(LOCALES[language], {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

// Ordre des champs lors de la saisie texte (cohérent avec le format d'affichage de chaque locale)
const DATE_PARSE_ORDER: Record<AppLanguage, "dmy" | "mdy" | "ymd"> = {
  fr: "dmy",
  en: "mdy",
  es: "dmy",
  ja: "ymd",
  ko: "ymd",
  zh: "ymd",
};

/**
 * Analyse une date saisie au format de la langue indiquée (ex. « 31/12/2026 » en FR,
 * « 12/31/2026 » en EN, « 2026/12/31 » en JA, « 2026. 12. 31. » en KO).
 * Tolérante aux séparateurs (/, ., espace) et aux années sur 2 chiffres (→ 20xx).
 * Retourne `null` si la saisie est absente, incomplète ou invalide.
 */
export function parseDateLocalized(text: string, language: AppLanguage): Date | null {
  const parts = text.match(/\d+/g);
  if (!parts || parts.length !== 3) return null;
  const [a, b, c] = parts.map(Number);
  let y: number, m: number, d: number;
  switch (DATE_PARSE_ORDER[language]) {
    case "dmy":
      d = a; m = b; y = c; break;
    case "mdy":
      m = a; d = b; y = c; break;
    default:
      y = a; m = b; d = c; break;
  }
  if (y < 100) y += 2000;
  if (y < 1 || y > 9999) return null;
  if (m < 1 || m > 12) return null;
  const date = new Date(y, m - 1, d);
  // Rejette les débordements (ex. 31/02) via un contrôle aller-retour
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return date;
}

/**
 * Reformate une date saisie au format de la langue `from` au format de la langue `to`.
 * Ex. « 31/12/2026 » (fr) → « 12/31/2026 » (en) → « 2026/12/31 » (ja).
 * Si la saisie est illisible, le texte est retourné tel quel (rien n'est cassé).
 */
export function reformatDateLocalized(text: string, from: AppLanguage, to: AppLanguage): string {
  const parsed = parseDateLocalized(text, from);
  return parsed ? formatDateLocalized(parsed, to) : text;
}

export const VIDEO_TYPE_LABELS: Record<AppLanguage, Record<VideoType, string>> = {
  fr: { educationnel: "Éducatif", tutoriel: "Tutoriel", review: "Review", vlog: "Vlog", storytelling: "Storytelling", short: "Short", autre: "Autre" },
  en: { educationnel: "Educational", tutoriel: "Tutorial", review: "Review", vlog: "Vlog", storytelling: "Storytelling", short: "Short", autre: "Other" },
  es: { educationnel: "Educativo", tutoriel: "Tutorial", review: "Review", vlog: "Vlog", storytelling: "Storytelling", short: "Short", autre: "Otro" },
  ja: { educationnel: "教育的", tutoriel: "チュートリアル", review: "レビュー", vlog: "Vlog", storytelling: "ストーリーテリング", short: "ショート", autre: "その他" },
  ko: { educationnel: "교육용", tutoriel: "튜토리얼", review: "리뷰", vlog: "Vlog", storytelling: "스토리텔링", short: "숏", autre: "기타" },
  zh: { educationnel: "教育类", tutoriel: "教程", review: "评测", vlog: "Vlog", storytelling: "故事", short: "短视频", autre: "其他" },
};

const TYPE_ORDER: VideoType[] = ["educationnel", "tutoriel", "review", "vlog", "storytelling", "short", "autre"];
const PLATFORM_ORDER: Platform[] = ["youtube", "tiktok", "reels", "shorts", "autre"];

export function typeOptions(language: AppLanguage): { value: VideoType | ""; label: string }[] {
  const options: { value: VideoType | ""; label: string }[] = [{ value: "", label: T[language].ui.typePlaceholder }];
  for (const v of TYPE_ORDER) {
    options.push({ value: v, label: VIDEO_TYPE_LABELS[language][v] });
  }
  return options;
}

const BRAND_PLATFORMS: Record<Exclude<Platform, "autre">, string> = {
  youtube: "YouTube",
  tiktok: "TikTok",
  reels: "Reels",
  shorts: "Shorts",
};

export function platformLabel(p: Platform, language: AppLanguage): string {
  return p === "autre" ? OTHER_PLATFORM_LABEL[language] : BRAND_PLATFORMS[p];
}

export function platformOptions(language: AppLanguage): { value: Platform | ""; label: string }[] {
  const options: { value: Platform | ""; label: string }[] = [{ value: "", label: T[language].ui.platformPlaceholder }];
  for (const v of PLATFORM_ORDER) {
    options.push({ value: v, label: platformLabel(v, language) });
  }
  return options;
}

const OTHER_PLATFORM_LABEL: Record<AppLanguage, string> = {
  fr: "Autre",
  en: "Other",
  es: "Otro",
  ja: "その他",
  ko: "기타",
  zh: "其他",
};

export interface UiStrings {
  modalTitle: string;
  themePlaceholder: string;
  durationPlaceholder: string;
  minutes: string;
  deadlinePlaceholder: string;
  deadlineFormatHint: string;
  deadlineInvalid: string;
  audiencePlaceholder: string;
  keywordsPlaceholder: string;
  folderPlaceholder: string;
  languageLabel: string;
  cancel: string;
  create: string;
  themeRequired: string;
  typeRequired: string;
  platformRequired: string;
  durationRequired: string;
  typePlaceholder: string;
  platformPlaceholder: string;
  created: string; // {path}
  error: string; // {detail}
  noActiveFile: string;
  commandCreate: string;
  commandFromActive: string;
  settingsTitle: string;
  settingsDesc: string;
  settingLanguage: string;
  settingFolder: string;
  settingFolderDesc: string;
  settingType: string;
  settingPlatform: string;
  settingDuration: string;
  settingAudience: string;
}

export interface TemplateStrings {
  title: string; // {theme}
  metaType: string;
  metaPlatform: string;
  metaDuration: string;
  minutes: string;
  metaDeadline: string;
  metaAudience: string;
  objectiveTitle: string;
  objectiveHint: string;
  objectiveItems: string[];
  structureTitle: string;
  introTitle: string;
  introHint: string;
  contextTitle: string;
  contextHint: string;
  shortHook: string;
  shortValue: string;
  shortCta: string;
  prereqTitle: string;
  stepsTitle: string;
  stepLabel: string; // {n}
  unboxTitle: string;
  strengthsTitle: string;
  weaknessesTitle: string;
  verdictTitle: string;
  vlogTitle: string;
  storyTitle: string;
  devTitle: string;
  devHint: string;
  devSub1: string;
  devSub2: string;
  devSubN: string;
  synTitle: string;
  synHint: string;
  outroTitle: string;
  outroHint: string;
  prodTitle: string;
  prodResources: string;
  prodMusic: string;
  musicIntro: string;
  musicTransitions: string;
  musicOutro: string;
  checklistTitle: string;
  footer: string; // {date}
}

export interface LanguagePack {
  ui: UiStrings;
  template: TemplateStrings;
}

export const T: Record<AppLanguage, LanguagePack> = {
  fr: {
    ui: {
      modalTitle: "Créer un template vidéo",
      themePlaceholder: "Thème de la vidéo *",
      durationPlaceholder: "Durée estimée",
      typePlaceholder: "Type de vidéo",
      platformPlaceholder: "Plateforme",
      minutes: "min",
      deadlinePlaceholder: "Deadline (jj/mm/aaaa)",
      deadlineFormatHint: "Format attendu : 31/12/2026",
      deadlineInvalid: "Deadline illisible (attendu : 31/12/2026)",
      audiencePlaceholder: "Public cible (optionnel)",
      keywordsPlaceholder: "Tags / Mots-clés (optionnel)",
      folderPlaceholder: "Dossier de destination (optionnel, ex : Templates)",
      languageLabel: "Langue",
      cancel: "Annuler",
      create: "Créer",
      themeRequired: "Le thème est obligatoire",
      created: "Template créé : {path}",
      error: "Erreur lors de la création du template : {detail}",
      noActiveFile: "Aucun fichier actif",
      commandCreate: "Créer un nouveau template vidéo",
      commandFromActive: "Créer depuis le fichier actif",
      settingsTitle: "Script Video Template Creator",
      settingsDesc: "Valeurs pré-remplies à l'ouverture du formulaire de création.",
      settingLanguage: "Langue par défaut",
      settingFolder: "Dossier par défaut",
      settingFolderDesc: "Dossier du vault où créer les templates (vide = racine).",
      settingType: "Type de vidéo par défaut",
      settingPlatform: "Plateforme par défaut",
      settingDuration: "Durée par défaut (minutes)",
      settingAudience: "Public cible par défaut",
      typeRequired: "Veuillez choisir un type de vidéo",
      platformRequired: "Veuillez choisir une plateforme",
      durationRequired: "Veuillez saisir une durée",
    },
    template: {
      title: "{theme}",
      metaType: "Type",
      metaPlatform: "Plateforme",
      metaDuration: "Durée",
      minutes: "min",
      metaDeadline: "Deadline",
      metaAudience: "Public cible",
      objectiveTitle: "Objectif & Angle",
      objectiveHint: "Qu'est-ce que le spectateur doit retenir ? Quelle promesse ?",
      objectiveItems: ["Promesse principale", "Angle / Accroche", "Résultat attendu pour le viewer"],
      structureTitle: "Structure du script",
      introTitle: "Hook / Intro (0:00–0:XX)",
      introHint: "Accroche, teaser, présentation rapide du problème",
      contextTitle: "Contexte / Problème (0:XX–X:XX)",
      contextHint: "Pourquoi ce sujet importe-t-il maintenant ?",
      shortHook: "Hook (0-1s)",
      shortValue: "Valeur (1-15s)",
      shortCta: "CTA (15-30s)",
      prereqTitle: "Prérequis / Matériel",
      stepsTitle: "Étapes détaillées (X:XX–X:XX)",
      stepLabel: "Étape {n}",
      unboxTitle: "Unboxing / Premier regard",
      strengthsTitle: "Points forts",
      weaknessesTitle: "Points faibles",
      verdictTitle: "Verdict",
      vlogTitle: "Déroulé",
      storyTitle: "Déroulé narratif",
      devTitle: "Développement / Contenu principal (X:XX–X:XX)",
      devHint: "Le cœur de la vidéo — structuré en étapes/logiques",
      devSub1: "3.1 [Étape / Point 1]",
      devSub2: "3.2 [Étape / Point 2]",
      devSubN: "3.N [Autres étapes...]",
      synTitle: "Synthèse / Récap (X:XX–X:XX)",
      synHint: "Résumé rapide des points clés",
      outroTitle: "Call to Action / Outro (X:XX–Fin)",
      outroHint: "Action souhaitée + teaser prochaine vidéo",
      prodTitle: "Notes de production",
      prodResources: "Ressources / Liens à mentionner",
      prodMusic: "Musiques / SFX",
      musicIntro: "Intro",
      musicTransitions: "Transitions",
      musicOutro: "Outro",
      checklistTitle: "Checklist pré-publication",
      footer: "*Template généré automatiquement le {date} via **Script Video Template Creator***",
    },
  },
  en: {
    ui: {
      modalTitle: "Create a video template",
      themePlaceholder: "Video theme *",
      durationPlaceholder: "Estimated duration",
      typePlaceholder: "Video type",
      platformPlaceholder: "Platform",
      minutes: "min",
      deadlinePlaceholder: "Deadline (mm/dd/yyyy)",
      deadlineFormatHint: "Expected format: 12/31/2026",
      deadlineInvalid: "Unreadable deadline (expected: 12/31/2026)",
      audiencePlaceholder: "Target audience (optional)",
      keywordsPlaceholder: "Tags / Keywords (optional)",
      folderPlaceholder: "Destination folder (optional, e.g. Templates)",
      languageLabel: "Language",
      cancel: "Cancel",
      create: "Create",
      themeRequired: "Theme is required",
      created: "Template created: {path}",
      error: "Error creating template: {detail}",
      noActiveFile: "No active file",
      commandCreate: "Create a new video template",
      commandFromActive: "Create from active file",
      settingsTitle: "Script Video Template Creator",
      settingsDesc: "Default values pre-filled when opening the creation form.",
      settingLanguage: "Default language",
      settingFolder: "Default folder",
      settingFolderDesc: "Vault folder where templates are created (empty = root).",
      settingType: "Default video type",
      settingPlatform: "Default platform",
      settingDuration: "Default duration (minutes)",
      settingAudience: "Default target audience",
      typeRequired: "Please select a video type",
      platformRequired: "Please select a platform",
      durationRequired: "Please enter a duration",
    },
    template: {
      title: "{theme}",
      metaType: "Type",
      metaPlatform: "Platform",
      metaDuration: "Duration",
      minutes: "min",
      metaDeadline: "Deadline",
      metaAudience: "Target audience",
      objectiveTitle: "Objective & Angle",
      objectiveHint: "What should the viewer take away? What's the promise?",
      objectiveItems: ["Main promise", "Angle / Hook", "Expected result for the viewer"],
      structureTitle: "Script structure",
      introTitle: "Hook / Intro (0:00–0:XX)",
      introHint: "Hook, teaser, quick presentation of the problem",
      contextTitle: "Context / Problem (0:XX–X:XX)",
      contextHint: "Why does this topic matter now?",
      shortHook: "Hook (0-1s)",
      shortValue: "Value (1-15s)",
      shortCta: "CTA (15-30s)",
      prereqTitle: "Prerequisites / Materials",
      stepsTitle: "Detailed steps (X:XX–X:XX)",
      stepLabel: "Step {n}",
      unboxTitle: "Unboxing / First look",
      strengthsTitle: "Strengths",
      weaknessesTitle: "Weaknesses",
      verdictTitle: "Verdict",
      vlogTitle: "Run-down",
      storyTitle: "Narrative flow",
      devTitle: "Development / Main content (X:XX–X:XX)",
      devHint: "The core of the video — structured in steps / logic",
      devSub1: "3.1 [Step / Point 1]",
      devSub2: "3.2 [Step / Point 2]",
      devSubN: "3.N [Other steps...]",
      synTitle: "Summary / Recap (X:XX–X:XX)",
      synHint: "Quick recap of key points",
      outroTitle: "Call to action / Outro (X:XX–End)",
      outroHint: "Desired action + teaser for the next video",
      prodTitle: "Production notes",
      prodResources: "Resources / Links to mention",
      prodMusic: "Music / SFX",
      musicIntro: "Intro",
      musicTransitions: "Transitions",
      musicOutro: "Outro",
      checklistTitle: "Pre-publish checklist",
      footer: "*Template automatically generated on {date} with **Script Video Template Creator***",
    },
  },
  es: {
    ui: {
      modalTitle: "Crear una plantilla de vídeo",
      themePlaceholder: "Tema del vídeo *",
      durationPlaceholder: "Duración estimada",
      typePlaceholder: "Tipo de vídeo",
      platformPlaceholder: "Plataforma",
      minutes: "min",
      deadlinePlaceholder: "Fecha límite (dd/mm/aaaa)",
      deadlineFormatHint: "Formato esperado: 31/12/2026",
      deadlineInvalid: "Fecha límite no válida (esperado: 31/12/2026)",
      audiencePlaceholder: "Audiencia objetivo (opcional)",
      keywordsPlaceholder: "Etiquetas / Palabras clave (opcional)",
      folderPlaceholder: "Carpeta de destino (opcional, ej. Plantillas)",
      languageLabel: "Idioma",
      cancel: "Cancelar",
      create: "Crear",
      themeRequired: "El tema es obligatorio",
      created: "Plantilla creada: {path}",
      error: "Error al crear la plantilla: {detail}",
      noActiveFile: "No hay archivo activo",
      commandCreate: "Crear una nueva plantilla de vídeo",
      commandFromActive: "Crear desde el archivo activo",
      settingsTitle: "Script Video Template Creator",
      settingsDesc: "Valores predefinidos que se rellenan al abrir el formulario.",
      settingLanguage: "Idioma predeterminado",
      settingFolder: "Carpeta predeterminada",
      settingFolderDesc: "Carpeta del vault donde se crean las plantillas (vacío = raíz).",
      settingType: "Tipo de vídeo predeterminado",
      settingPlatform: "Plataforma predeterminada",
      settingDuration: "Duración predeterminada (minutos)",
      settingAudience: "Audiencia objetivo predeterminada",
      typeRequired: "Por favor seleccione un tipo de vídeo",
      platformRequired: "Por favor seleccione una plataforma",
      durationRequired: "Por favor ingrese una duración",
    },
    template: {
      title: "{theme}",
      metaType: "Tipo",
      metaPlatform: "Plataforma",
      metaDuration: "Duración",
      minutes: "min",
      metaDeadline: "Fecha límite",
      metaAudience: "Audiencia objetivo",
      objectiveTitle: "Objetivo y ángulo",
      objectiveHint: "¿Qué debe recordar el espectador? ¿Cuál es la promesa?",
      objectiveItems: ["Promesa principal", "Ángulo / Gancho", "Resultado esperado para el espectador"],
      structureTitle: "Estructura del guion",
      introTitle: "Gancho / Intro (0:00–0:XX)",
      introHint: "Gancho, adelanto, presentación rápida del problema",
      contextTitle: "Contexto / Problema (0:XX–X:XX)",
      contextHint: "¿Por qué importa este tema ahora?",
      shortHook: "Gancho (0-1s)",
      shortValue: "Valor (1-15s)",
      shortCta: "CTA (15-30s)",
      prereqTitle: "Requisitos / Materiales",
      stepsTitle: "Pasos detallados (X:XX–X:XX)",
      stepLabel: "Paso {n}",
      unboxTitle: "Unboxing / Primera impresión",
      strengthsTitle: "Puntos fuertes",
      weaknessesTitle: "Puntos débiles",
      verdictTitle: "Veredicto",
      vlogTitle: "Desarrollo",
      storyTitle: "Desarrollo narrativo",
      devTitle: "Desarrollo / Contenido principal (X:XX–X:XX)",
      devHint: "El núcleo del vídeo, estructurado en pasos / lógica",
      devSub1: "3.1 [Paso / Punto 1]",
      devSub2: "3.2 [Paso / Punto 2]",
      devSubN: "3.N [Otros pasos...]",
      synTitle: "Síntesis / Repaso (X:XX–X:XX)",
      synHint: "Resumen rápido de los puntos clave",
      outroTitle: "Llamada a la acción / Cierre (X:XX–Fin)",
      outroHint: "Acción deseada + adelanto del próximo vídeo",
      prodTitle: "Notas de producción",
      prodResources: "Recursos / Enlaces a mencionar",
      prodMusic: "Música / SFX",
      musicIntro: "Intro",
      musicTransitions: "Transiciones",
      musicOutro: "Outro",
      checklistTitle: "Checklist antes de publicar",
      footer: "*Plantilla generada automáticamente el {date} con **Script Video Template Creator***",
    },
  },
  ja: {
    ui: {
      modalTitle: "動画テンプレートを作成",
      themePlaceholder: "動画のテーマ *",
      durationPlaceholder: "想定時間",
      typePlaceholder: "動画の種類",
      platformPlaceholder: "プラットフォーム",
      minutes: "分",
      deadlinePlaceholder: "締切 (yyyy/mm/dd)",
      deadlineFormatHint: "入力形式: 2026/12/31",
      deadlineInvalid: "締切が読み取れません (形式: 2026/12/31)",
      audiencePlaceholder: "ターゲット視聴者 (任意)",
      keywordsPlaceholder: "タグ / キーワード (任意)",
      folderPlaceholder: "保存先フォルダ (任意、例: Templates)",
      languageLabel: "言語",
      cancel: "キャンセル",
      create: "作成",
      themeRequired: "テーマは必須です",
      created: "テンプレートを作成しました: {path}",
      error: "テンプレートの作成に失敗しました: {detail}",
      noActiveFile: "アクティブなファイルがありません",
      commandCreate: "新しい動画テンプレートを作成",
      commandFromActive: "現在のファイルから作成",
      settingsTitle: "Script Video Template Creator",
      settingsDesc: "フォームを開いたときに入力される初期値。",
      settingLanguage: "既定の言語",
      settingFolder: "既定のフォルダ",
      settingFolderDesc: "Vault内の保存先フォルダ (空 = ルート)",
      settingType: "既定の動画の種類",
      settingPlatform: "既定のプラットフォーム",
      settingDuration: "既定の時間 (分)",
      settingAudience: "既定のターゲット視聴者",
      typeRequired: "動画の種類を選択してください",
      platformRequired: "プラットフォームを選択してください",
      durationRequired: "動画の長さを入力してください",
    },
    template: {
      title: "{theme}",
      metaType: "タイプ",
      metaPlatform: "プラットフォーム",
      metaDuration: "時間",
      minutes: "分",
      metaDeadline: "締切",
      metaAudience: "ターゲット視聴者",
      objectiveTitle: "目標とアングル",
      objectiveHint: "視聴者に覚えてもらいたいのは何ですか？何を約束しますか？",
      objectiveItems: ["主な約束", "アングル / フック", "視聴者に期待させる成果"],
      structureTitle: "脚本の構成",
      introTitle: "フック / 導入 (0:00–0:XX)",
      introHint: "フック、ティーザー、問題の簡単な紹介",
      contextTitle: "背景 / 問題 (0:XX–X:XX)",
      contextHint: "なぜ今このテーマが重要なのか？",
      shortHook: "フック (0-1秒)",
      shortValue: "価値 (1-15秒)",
      shortCta: "CTA (15-30秒)",
      prereqTitle: "前提 / 機材",
      stepsTitle: "ステップの詳細 (X:XX–X:XX)",
      stepLabel: "ステップ {n}",
      unboxTitle: "アンボックス / 初見",
      strengthsTitle: "良い点",
      weaknessesTitle: "悪い点",
      verdictTitle: "結論",
      vlogTitle: "経過",
      storyTitle: "物語の流れ",
      devTitle: "展開 / 本体 (X:XX–X:XX)",
      devHint: "動画の中核 — ステップ / ロジックで構成",
      devSub1: "3.1 [ステップ / ポイント 1]",
      devSub2: "3.2 [ステップ / ポイント 2]",
      devSubN: "3.N [他のステップ...]",
      synTitle: "まとめ (X:XX–X:XX)",
      synHint: "重要ポイントの簡単な復習",
      outroTitle: "CTA / オウトラオ (X:XX–終わり)",
      outroHint: "望むアクション + 次の動画のティーザー",
      prodTitle: "制作メモ",
      prodResources: "リソース / メンションするリンク",
      prodMusic: "音楽 / SE",
      musicIntro: "イントロ",
      musicTransitions: "転換",
      musicOutro: "アウトロ",
      checklistTitle: "公開前チェックリスト",
      footer: "*{date} に自動生成されたテンプレート（**Script Video Template Creator**）*",
    },
  },
  ko: {
    ui: {
      modalTitle: "비디오 템플릿 만들기",
      themePlaceholder: "비디오 주제 *",
      durationPlaceholder: "예상 길이",
      typePlaceholder: "비디오 유형",
      platformPlaceholder: "플랫폼",
      minutes: "분",
      deadlinePlaceholder: "마감일 (yyyy. mm. dd.)",
      deadlineFormatHint: "입력 형식: 2026. 12. 31.",
      deadlineInvalid: "마감일을 읽을 수 없습니다 (형식: 2026. 12. 31.)",
      audiencePlaceholder: "타겟 시청자 (선택)",
      keywordsPlaceholder: "태그 / 키워드 (선택)",
      folderPlaceholder: "저장할 폴더 (선택, 예: Templates)",
      languageLabel: "언어",
      cancel: "취소",
      create: "만들기",
      themeRequired: "주제는 필수입니다",
      created: "템플릿 생성됨: {path}",
      error: "템플릿 생성 실패: {detail}",
      noActiveFile: "활성 파일 없음",
      commandCreate: "새 비디오 템플릿 만들기",
      commandFromActive: "현재 파일로부터 만들기",
      settingsTitle: "Script Video Template Creator",
      settingsDesc: "양식을 열 때 미리 들어가는 기본값.",
      settingLanguage: "기본 언어",
      settingFolder: "기본 폴더",
      settingFolderDesc: "Vault 내 템플릿 생성 위치 (비어 있음 = 루트)",
      settingType: "기본 비디오 유형",
      settingPlatform: "기본 플랫폼",
      settingDuration: "기본 길이 (분)",
      settingAudience: "기본 타겟 시청자",
      typeRequired: "비디오 유형을 선택해 주세요",
      platformRequired: "플랫폼을 선택해 주세요",
      durationRequired: "길이를 입력해 주세요",
    },
    template: {
      title: "{theme}",
      metaType: "유형",
      metaPlatform: "플랫폼",
      metaDuration: "길이",
      minutes: "분",
      metaDeadline: "마감일",
      metaAudience: "타겟 시청자",
      objectiveTitle: "목표와 관점",
      objectiveHint: "시청자가 기억해야 할 것은 무엇입니까? 무엇을 약속하나요?",
      objectiveItems: ["주요 약속", "관점 / 훅", "시청자에게 기대되는 결과"],
      structureTitle: "대본 구조",
      introTitle: "훅 / 인트로 (0:00–0:XX)",
      introHint: "훅, 티저, 문제의 간단한 소개",
      contextTitle: "배경 / 문제 (0:XX–X:XX)",
      contextHint: "왜 지금 이 주제가 중요한가요?",
      shortHook: "훅 (0-1초)",
      shortValue: "가치 (1-15초)",
      shortCta: "CTA (15-30초)",
      prereqTitle: "전제 / 장비",
      stepsTitle: "상세 단계 (X:XX–X:XX)",
      stepLabel: "단계 {n}",
      unboxTitle: "언박싱 / 첫인상",
      strengthsTitle: "장점",
      weaknessesTitle: "단점",
      verdictTitle: "결론",
      vlogTitle: "일지",
      storyTitle: "서사 전개",
      devTitle: "진행 / 본문 (X:XX–X:XX)",
      devHint: "비디오의 핵심 — 단계/논리로 구성",
      devSub1: "3.1 [단계 / 포인트 1]",
      devSub2: "3.2 [단계 / 포인트 2]",
      devSubN: "3.N [그 외 단계...]",
      synTitle: "요약 (X:XX–X:XX)",
      synHint: "핵심 포인트 빠른 복습",
      outroTitle: "CTA / 아웃트로 (X:XX–끝)",
      outroHint: "원하는 행동 + 다음 비디오 티저",
      prodTitle: "제작 노트",
      prodResources: "자료 / 언급할 링크",
      prodMusic: "음악 / 효과음",
      musicIntro: "인트로",
      musicTransitions: "전환",
      musicOutro: "아웃트로",
      checklistTitle: "발행 전 체크리스트",
      footer: "*{date}에 **Script Video Template Creator**로 자동 생성된 템플릿*",
    },
  },
  zh: {
    ui: {
      modalTitle: "创建视频模板",
      themePlaceholder: "视频主题 *",
      durationPlaceholder: "预计时长",
      typePlaceholder: "视频类型",
      platformPlaceholder: "平台",
      minutes: "分钟",
      deadlinePlaceholder: "截止日期 (yyyy/mm/dd)",
      deadlineFormatHint: "输入格式: 2026/12/31",
      deadlineInvalid: "截止日期无法读取 (格式: 2026/12/31)",
      audiencePlaceholder: "目标观众 (可选)",
      keywordsPlaceholder: "标签 / 关键词 (可选)",
      folderPlaceholder: "目标文件夹 (可选, 例: Templates)",
      languageLabel: "语言",
      cancel: "取消",
      create: "创建",
      themeRequired: "主题必填",
      created: "模板已创建: {path}",
      error: "创建模板失败: {detail}",
      noActiveFile: "没有活动文件",
      commandCreate: "创建新的视频模板",
      commandFromActive: "从当前文件创建",
      settingsTitle: "Script Video Template Creator",
      settingsDesc: "打开表单时预填的默认值。",
      settingLanguage: "默认语言",
      settingFolder: "默认文件夹",
      settingFolderDesc: "Vault 中创建模板的文件夹 (空 = 根目录)",
      settingType: "默认视频类型",
      settingPlatform: "默认平台",
      settingDuration: "默认时长 (分钟)",
      settingAudience: "默认目标观众",
      typeRequired: "请选择视频类型",
      platformRequired: "请选择平台",
      durationRequired: "请输入时长",
    },
    template: {
      title: "{theme}",
      metaType: "类型",
      metaPlatform: "平台",
      metaDuration: "时长",
      minutes: "分钟",
      metaDeadline: "截止日期",
      metaAudience: "目标观众",
      objectiveTitle: "目标与角度",
      objectiveHint: "观众应该记住什么？承诺是什么？",
      objectiveItems: ["主要承诺", "角度 / 钩子", "观众的预期收获"],
      structureTitle: "脚本结构",
      introTitle: "钩子 / 开场 (0:00–0:XX)",
      introHint: "钩子、预告、快速介绍问题",
      contextTitle: "背景 / 问题 (0:XX–X:XX)",
      contextHint: "为什么这个话题现在重要？",
      shortHook: "钩子 (0-1秒)",
      shortValue: "价值 (1-15秒)",
      shortCta: "行动号召 (15-30秒)",
      prereqTitle: "前提 / 器材",
      stepsTitle: "详细步骤 (X:XX–X:XX)",
      stepLabel: "第 {n} 步",
      unboxTitle: "开箱 / 初印象",
      strengthsTitle: "优点",
      weaknessesTitle: "缺点",
      verdictTitle: "结论",
      vlogTitle: "日程",
      storyTitle: "叙事发展",
      devTitle: "展开 / 主要内容 (X:XX–X:XX)",
      devHint: "视频的核心 — 按步骤/逻辑组织",
      devSub1: "3.1 [步骤 / 要点 1]",
      devSub2: "3.2 [步骤 / 要点 2]",
      devSubN: "3.N [其他步骤...]",
      synTitle: "总结 (X:XX–X:XX)",
      synHint: "关键点快速回顾",
      outroTitle: "行动号召 / 结尾 (X:XX–完)",
      outroHint: "期望的行动 + 下期预告",
      prodTitle: "制作备注",
      prodResources: "资料 / 需提及的链接",
      prodMusic: "音乐 / 音效",
      musicIntro: "开场",
      musicTransitions: "转场",
      musicOutro: "结尾",
      checklistTitle: "发布前检查清单",
      footer: "*模板由 **Script Video Template Creator** 于 {date} 自动生成*",
    },
  },
};
