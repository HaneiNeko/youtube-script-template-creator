import { describe, test, expect } from 'vitest';
import { formatDateLocalized, parseDateLocalized, reformatDateLocalized } from '../src/i18n';
import type { AppLanguage } from '../src/types';

describe('reformatDateLocalized', () => {
  test('reformate le texte saisi au format de la langue cible (changement de langue)', () => {
    // FR → EN : le texte 31/12/2026 devient 12/31/2026 (le texte reste visible)
    expect(reformatDateLocalized('31/12/2026', 'fr', 'en')).toBe('12/31/2026');
    // FR → JA
    expect(reformatDateLocalized('31/12/2026', 'fr', 'ja')).toBe('2026/12/31');
    // EN → KO
    expect(reformatDateLocalized('12/31/2026', 'en', 'ko')).toBe('2026. 12. 31.');
  });

  test('retient le texte tel quel si la saisie est illisible ou absente', () => {
    expect(reformatDateLocalized('', 'fr', 'en')).toBe('');
    expect(reformatDateLocalized('abc', 'fr', 'en')).toBe('abc');
    expect(reformatDateLocalized('31/13/2026', 'fr', 'en')).toBe('31/13/2026'); // 13e mois invalide
  });
});

describe('parseDateLocalized', () => {
  test('analyse le format de chaque langue (aller-retour avec formatDateLocalized)', () => {
    const date = new Date(2026, 11, 31); // 31/12/2026
    const languages: AppLanguage[] = ['fr', 'en', 'es', 'ja', 'ko', 'zh'];
    for (const lang of languages) {
      const localized = formatDateLocalized(date, lang);
      const parsed = parseDateLocalized(localized, lang);
      expect(parsed).toBeInstanceOf(Date);
      expect(parsed!.getFullYear()).toBe(2026);
      expect(parsed!.getMonth()).toBe(11);
      expect(parsed!.getDate()).toBe(31);
      // La date relue doit reformater au format identique (stabilité)
      expect(formatDateLocalized(parsed!, lang)).toBe(localized);
    }
  });

  test('tolère les séparateurs variés et les années courtes (→ 20xx)', () => {
    expect(parseDateLocalized('31/12/2026', 'fr')).toEqual(new Date(2026, 11, 31));
    expect(parseDateLocalized('31.12.26', 'fr')).toEqual(new Date(2026, 11, 31));
    expect(parseDateLocalized('12/31/2026', 'en')).toEqual(new Date(2026, 11, 31));
    expect(parseDateLocalized('2026/12/31', 'ja')).toEqual(new Date(2026, 11, 31));
    expect(parseDateLocalized('2026. 12. 31.', 'ko')).toEqual(new Date(2026, 11, 31));
    expect(parseDateLocalized('2026-12-31', 'zh')).toEqual(new Date(2026, 11, 31));
  });

  test("rejette les saisies invalides ou incohérentes", () => {
    expect(parseDateLocalized('', 'fr')).toBeNull();
    expect(parseDateLocalized('31/12', 'fr')).toBeNull();
    expect(parseDateLocalized('2026/02/31', 'ja')).toBeNull(); // 31 février invalide
    expect(parseDateLocalized('31/31/2026', 'fr')).toBeNull();  // 31e mois invalide
    expect(parseDateLocalized('abc', 'fr')).toBeNull();
    expect(parseDateLocalized('31/12/2026/99', 'fr')).toBeNull(); // 4 composants
  });
});
