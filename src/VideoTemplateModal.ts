import { App, Modal, Notice } from "obsidian";

import type { VideoTemplateConfig, VideoType, Platform, AppLanguage, VideoTemplateSettings } from "./types";
import { generateTemplateMarkdown, generateFileName } from "./TemplateGenerator";
import { DEFAULT_SETTINGS } from "./settings";
import { LANGUAGES, T, typeOptions, platformOptions, formatDateLocalized, parseDateLocalized, reformatDateLocalized } from "./i18n";

interface ModalState {
  theme: string;
  duration: string;
  type: VideoType | "";
  platform: Platform | "";
  deadline: string;
  audience: string;
  keywords: string;
  folder: string;
}

// Retrait gauche interne commun à tous les champs. Quand une icône de fond
// est appliquée (iconClass), le texte démarre après l'icône pour garder une
// colonne de texte alignée sur tous les champs.
const FIELD_PAD_LEFT = "8px";
const ICON_PAD_LEFT = "32px";

function styleField(el: HTMLElement, marginBottom = "8px", iconClass?: string): void {
  el.style.width = "100%";
  el.style.marginBottom = marginBottom;
  el.style.padding = "6px 8px";
  el.style.borderRadius = "4px";
  el.style.paddingLeft = iconClass ? ICON_PAD_LEFT : FIELD_PAD_LEFT;
  if (iconClass) {
    el.style.backgroundRepeat = "no-repeat";
    el.style.backgroundSize = "16px 16px";
    el.style.backgroundPosition = "left 8px center";
    el.classList.add(iconClass);
  }
}

// Injection CSS pour les icônes de champ (style liseré / regular, via le CDN Iconify).
// Les icônes sont chargées comme fond interne de chaque entrée (pas à côté),
// le texte démarre après l'icône (padding-left réservé) pour une colonne alignée.
let fieldIconsInjected = false;
function injectFieldIcons(): void {
  if (fieldIconsInjected) return;
  fieldIconsInjected = true;
  const style = document.createElement("style");
  style.textContent = [
    // Thème
    ".vt-theme { background-image: url('https://api.iconify.design/feather/video.svg?color=%23808080') !important; }",
    // Durée
    ".vt-duration { background-image: url('https://api.iconify.design/feather/clock.svg?color=%23808080') !important; }",
    // Plateforme
    ".vt-platform { background-image: url('https://api.iconify.design/feather/tv.svg?color=%23808080') !important; }",
    // Deadline
    ".vt-deadline { background-image: url('https://api.iconify.design/feather/calendar.svg?color=%23808080') !important; }",
    // Public cible
    ".vt-audience { background-image: url('https://api.iconify.design/feather/users.svg?color=%23808080') !important; }",
    // Tags / Mots-clés
    ".vt-keywords { background-image: url('https://api.iconify.design/feather/tag.svg?color=%23808080') !important; }",
    // Dossier
    ".vt-folder { background-image: url('https://api.iconify.design/feather/folder.svg?color=%23808080') !important; }",
  ].join("\n");
  document.head.appendChild(style);
}

let deadlineStyleInjected = false;
function injectDeadlineStyle(): void {
  if (deadlineStyleInjected) return;
  deadlineStyleInjected = true;
  const style = document.createElement("style");
  style.textContent = ".vt-deadline::-webkit-calendar-picker-indicator { display: none; }";
  document.head.appendChild(style);
}

const FLAGS: Record<AppLanguage, string> = {
  fr: "fr",
  en: "gb",
  es: "es",
  ja: "jp",
  ko: "kr",
  zh: "cn",
};

// Icône de plateforme (Logo Iconify) par valeur de plateforme (.svg requis par l'API Iconify)
const PLATFORM_LOGO_ICON: Record<string, string> = {
  youtube: "simple-icons/youtube.svg",
  tiktok: "simple-icons/tiktok.svg",
  reels: "simple-icons/instagram.svg",
  shorts: "simple-icons/youtube.svg",
  autre: "feather/globe.svg",
};

// Icône par type de vidéo (même style que PLATFORM_LOGO_ICON, Feather via Iconify)
const TYPE_ICON: Record<VideoType, string> = {
  educationnel: "feather/award.svg",
  tutoriel: "feather/book-open.svg",
  review: "feather/star.svg",
  vlog: "feather/camera.svg",
  storytelling: "feather/book.svg",
  short: "feather/zap.svg",
  autre: "feather/more-horizontal.svg",
};

// Chevron affiché à droite des menus déroulants (indice visuel)
const DROPDOWN_ARROW_URL = "https://api.iconify.design/feather/chevron-down.svg?color=%23808080";

// Style commun des <select> : masque la flèche native (le chevron est ajouté en img),
// et grise le texte tant que la valeur par défaut (vide) est sélectionnée.
function styleSelect(select: HTMLSelectElement): void {
  select.style.appearance = "none";
  select.style.webkitAppearance = "none";
  select.style.paddingRight = ICON_PAD_LEFT;
  select.style.cursor = "pointer";
  const applyPlaceholderColor = () => {
    select.style.color = select.value === "" ? "var(--text-faint)" : "var(--text-normal)";
  };
  applyPlaceholderColor();
  select.addEventListener("change", applyPlaceholderColor);
}

function addDropdownArrow(wrap: HTMLElement): void {
  const arrow = wrap.createEl("img");
  arrow.src = DROPDOWN_ARROW_URL;
  arrow.width = 14;
  arrow.style.position = "absolute";
  arrow.style.right = "8px";
  arrow.style.top = "50%";
  arrow.style.transform = "translateY(-50%)";
  arrow.style.pointerEvents = "none";
}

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
      duration: "",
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

  // Deadline gérée via texte + format selon la langue
  private deadlineToFormat: string = "";
  private languageFrom: AppLanguage = "fr";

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
        // Recharger la valeur saisie dans l'état (s.deadline n'est sinon jamais
        // rechargi avant « Créer »), puis reformater au format de la nouvelle
        // langue : la saisie reste visible même si la langue est inchangée ou
        // si la date est invalide
        s.deadline = deadlineInput.value;
        this.deadlineToFormat = s.deadline;
        this.languageFrom = this.language;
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
    styleField(themeInput, "8px", "vt-theme");

    // Duration (avec label « min » non modifiable à droite)
    const durationWrap = contentEl.createEl("div");
    durationWrap.style.display = "flex";
    durationWrap.style.alignItems = "center";
    durationWrap.style.gap = "6px";
    durationWrap.style.marginBottom = "8px";
    const durationInput = durationWrap.createEl("input", {
      type: "number",
      placeholder: ui.durationPlaceholder,
      value: s.duration,
    });
    durationInput.min = "1";
    styleField(durationInput, "0px", "vt-duration");
    durationInput.style.marginBottom = "0";
    const durationUnit = durationWrap.createEl("span", { text: ui.minutes });
    durationUnit.style.color = "var(--text-muted)";
    durationUnit.style.fontSize = "12px";
    durationUnit.style.whiteSpace = "nowrap";
    durationUnit.style.flexShrink = "0";

    // Type (icône dynamique à gauche du select — même mécanisme que la plateforme)
    const typeWrap = contentEl.createEl("div");
    typeWrap.style.position = "relative";
    typeWrap.style.display = "flex";
    typeWrap.style.alignItems = "center";
    typeWrap.style.marginBottom = "8px";

    const typeIcon = typeWrap.createEl("img");
    typeIcon.width = 16;
    typeIcon.style.position = "absolute";
    typeIcon.style.left = "8px";
    typeIcon.style.top = "50%";
    typeIcon.style.transform = "translateY(-50%)";
    typeIcon.style.pointerEvents = "none";

    const typeSelect = typeWrap.createEl("select");
    typeSelect.innerHTML = typeOptions(this.language)
      .map((opt) => `<option value="${opt.value}" ${opt.value === s.type ? "selected" : ""}>${opt.label}</option>`)
      .join("");
    styleField(typeSelect, "0px");
    typeSelect.style.paddingLeft = ICON_PAD_LEFT;
    styleSelect(typeSelect);
    addDropdownArrow(typeWrap);

    const refreshTypeIcon = () => {
      // Tant que la valeur par défaut (vide) est sélectionnée, on montre une icône neutre
      const key = (typeSelect.value || "autre") as VideoType;
      typeIcon.src = `https://api.iconify.design/${TYPE_ICON[key]}?color=%23808080`;
    };
    refreshTypeIcon();
    typeSelect.addEventListener("change", refreshTypeIcon);

    // Platform (logo dynamique à l'intérieur du champ + select)
    const platformWrap = contentEl.createEl("div");
    platformWrap.style.position = "relative";
    platformWrap.style.display = "flex";
    platformWrap.style.alignItems = "center";
    platformWrap.style.marginBottom = "8px";

    const platformLogo = platformWrap.createEl("img");
    platformLogo.width = 16;
    platformLogo.style.position = "absolute";
    platformLogo.style.left = "8px";
    platformLogo.style.top = "50%";
    platformLogo.style.transform = "translateY(-50%)";
    platformLogo.style.pointerEvents = "none";

    const platformSelect = platformWrap.createEl("select");
    platformSelect.innerHTML = platformOptions(this.language)
      .map((opt) => `<option value="${opt.value}" ${opt.value === s.platform ? "selected" : ""}>${opt.label}</option>`)
      .join("");
    styleField(platformSelect, "0px");
    platformSelect.style.paddingLeft = ICON_PAD_LEFT;
    styleSelect(platformSelect);
    addDropdownArrow(platformWrap);

    const refreshPlatformLogo = () => {
      const key = platformSelect.value || "youtube";
      platformLogo.src = `https://api.iconify.design/${PLATFORM_LOGO_ICON[key]}?color=%23808080`;
    };
    refreshPlatformLogo();
    platformSelect.addEventListener("change", refreshPlatformLogo);

    // Deadline (champ texte : le format suit la langue sélectionnée)
    // Reformatage automatique : à chaque clic sur un bouton de langue, la
    // valeur saisie est reformatée au format de la nouvelle langue.
    const deadlineInput = contentEl.createEl("input", {
      type: "text",
      placeholder: ui.deadlinePlaceholder,
      value: s.deadline,
    });
    deadlineInput.addEventListener("input", () => {
      s.deadline = deadlineInput.value;
    });
    // À la perte de focus : si la saisie est une date valide, elle est
    // normalisée au format de la langue courante (ex. 31/12/2026 → 2026/12/31 en JA).
    // Saisie invalide : le texte reste tel quel, rien n'est cassé.
    deadlineInput.addEventListener("blur", () => {
      const parsed = parseDateLocalized(deadlineInput.value.trim(), this.language);
      if (parsed) {
        deadlineInput.value = s.deadline = formatDateLocalized(parsed, this.language);
      }
    });
    styleField(deadlineInput, "8px", "vt-deadline");
    deadlineInput.classList.add("vt-deadline");
    injectDeadlineStyle();

    // Reformattage de la deadline saisie après changement de langue
    if (this.deadlineToFormat && this.languageFrom !== this.language) {
      s.deadline = deadlineInput.value = reformatDateLocalized(this.deadlineToFormat, this.languageFrom, this.language);
      this.deadlineToFormat = "";
      this.languageFrom = this.language;
    }

    // Audience
    const audienceInput = contentEl.createEl("input", {
      type: "text",
      placeholder: ui.audiencePlaceholder,
      value: s.audience,
    });
    styleField(audienceInput, "8px", "vt-audience");

    // Keywords
    const keywordsInput = contentEl.createEl("input", {
      type: "text",
      placeholder: ui.keywordsPlaceholder,
      value: s.keywords,
    });
    styleField(keywordsInput, "8px", "vt-keywords");

    // Folder
    const folderInput = contentEl.createEl("input", {
      type: "text",
      placeholder: ui.folderPlaceholder,
      value: s.folder,
    });
    styleField(folderInput, "16px", "vt-folder");

    // Injection des icônes (une seule fois)
    injectFieldIcons();

    // Buttons
    const buttonRow = contentEl.createEl("div");
    buttonRow.style.display = "flex";
    buttonRow.style.gap = "8px";
    buttonRow.style.justifyContent = "flex-end";
    buttonRow.style.marginTop = "8px";

    const cancelButton = buttonRow.createEl("button", { text: ui.cancel });
    const createButton = buttonRow.createEl("button", { text: ui.create });
    // Bouton « Créer » accentué (violet via la couleur d'accent du thème)
    createButton.style.backgroundColor = "var(--interactive-accent)";
    createButton.style.color = "var(--text-on-accent)";
    createButton.style.border = "1px solid var(--interactive-accent)";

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

      if (!s.type) {
        new Notice(ui.typeRequired);
        typeSelect.focus();
        return;
      }

      if (!s.platform) {
        new Notice(ui.platformRequired);
        platformSelect.focus();
        return;
      }

      const durationValue = Number(s.duration);
      if (!Number.isFinite(durationValue) || durationValue <= 0) {
        new Notice(ui.durationRequired);
        durationInput.focus();
        return;
      }

      // Conversion de la deadline saisie (texte au format de la langue → Date)
      let deadline: Date | undefined;
      if (s.deadline.trim()) {
        deadline = parseDateLocalized(s.deadline.trim(), this.language) ?? undefined;
        if (!deadline) {
          new Notice(ui.deadlineInvalid);
          deadlineInput.focus();
          return;
        }
      }

      const config: VideoTemplateConfig = {
        theme,
        type: s.type,
        platform: s.platform,
        duration: durationValue,
        language: this.language,
        deadline,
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
  }
}
