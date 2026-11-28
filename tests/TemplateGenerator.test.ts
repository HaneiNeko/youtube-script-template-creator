import { describe, test, expect } from 'vitest';
import { generateTemplateMarkdown, generateFileName } from '../src/TemplateGenerator';
import { formatDateLocalized } from '../src/i18n';
import type { VideoTemplateConfig } from '../src/types';

describe('TemplateGenerator', () => {
  const theme = 'Comment organiser son espace de travail';
  const config: VideoTemplateConfig = {
    theme,
    type: 'tutoriel',
    platform: 'youtube',
    duration: 15,
    deadline: new Date('2026-12-31'),
    targetAudience: 'débutants en productivité',
    keywords: 'productivité,organisation',
  };

  test('génère un header centré et une méta aérée', () => {
    const markdown = generateTemplateMarkdown(config);
    expect(markdown).toContain('<div style="text-align:center">');
    expect(markdown).toContain('<h1>Script : Comment organiser son espace de travail</h1>');
    expect(markdown).toContain('</div>');
    expect(markdown).toContain('- **Type** : Tutoriel');
    expect(markdown).toContain('- **Plateforme** : YouTube');
    expect(markdown).toContain('- **Durée** : ~15 min');
    expect(markdown).toContain('- **Deadline** : 31/12/2026');
    expect(markdown).toContain('- **Public cible** : débutants en productivité');
    // Plus aucun émoji dans les sections
    expect(markdown).not.toContain('🎬');
    expect(markdown).not.toContain('## 🎯');
    expect(markdown).toContain('## Objectif & Angle');
  });

  test('supprime les cases à cocher (puces vides)', () => {
    const markdown = generateTemplateMarkdown(config);
    expect(markdown).not.toContain('- [ ]');
    expect(markdown).toMatch(/\n- \n/); // puce vide : « - » suivi d'une ligne
  });

  test('génère une frontmatter YAML pour les tags', () => {
    const markdown = generateTemplateMarkdown(config);
    expect(markdown.startsWith('---\ntags:\n  - productivité\n  - organisation\n---')).toBe(true);
  });

  test("n'inclut pas de frontmatter sans tags", () => {
    const markdown = generateTemplateMarkdown({ ...config, keywords: undefined });
    expect(markdown).not.toContain('tags:');
  });

  test('génère une structure tutoriel', () => {
    const markdown = generateTemplateMarkdown(config);
    expect(markdown).toContain('### 3. Prérequis / Matériel');
    expect(markdown).toContain('### 4. Étapes détaillées');
  });

  test('génère une structure short', () => {
    const shortConfig: VideoTemplateConfig = {
      ...config,
      type: 'short',
      duration: 20,
      theme: 'TikTok : 5 conseils rapides',
    };
    const markdown = generateTemplateMarkdown(shortConfig);
    expect(markdown).toContain('### 1. Hook (0-1s)');
    expect(markdown).toContain('### 2. Valeur (1-15s)');
    expect(markdown).toContain('### 3. CTA (15-30s)');
  });

  test('génère un nom de fichier valide', () => {
    const filename = generateFileName('Comment organiser son espace de travail');
    expect(filename).toMatch(/^[a-z0-9-]+.md$/);
  });

  test('gère une date valide (format français)', () => {
    const date = new Date('2026-11-30');
    const configWithDate = { ...config, deadline: date };
    const markdown = generateTemplateMarkdown(configWithDate);
    expect(markdown).toContain('- **Deadline** : 30/11/2026');
  });

  test('génère un template anglais', () => {
    const markdown = generateTemplateMarkdown({ ...config, language: 'en', keywords: undefined, targetAudience: undefined });
    expect(markdown).toContain('<h1>Script: Comment organiser son espace de travail</h1>');
    expect(markdown).toContain('- **Type** : Tutorial');
    expect(markdown).toContain('- **Duration** : ~15 min');
    expect(markdown).toContain('- **Deadline** : 12/31/2026');
    expect(markdown).toContain('## Objective & Angle');
    expect(markdown).toContain('### 3. Prerequisites / Materials');
    expect(markdown).toContain('### 4. Detailed steps');
    expect(markdown).toContain('## Pre-publish checklist');
  });

  test('gère les dates localisées par langue', () => {
    const date = new Date('2026-03-04');
    const base: VideoTemplateConfig = { theme: 'x', type: 'short', platform: 'youtube', duration: 30, deadline: date };

    // Le template affiche la date au format de sa langue
    expect(generateTemplateMarkdown({ ...base, language: 'ja' })).toContain(
      `- **締切** : ${formatDateLocalized(date, 'ja')}`
    );
    expect(generateTemplateMarkdown({ ...base, language: 'ko' })).toContain(
      `- **마감일** : ${formatDateLocalized(date, 'ko')}`
    );
    expect(generateTemplateMarkdown({ ...base, language: 'zh' })).toContain(
      `- **截止日期** : ${formatDateLocalized(date, 'zh')}`
    );

    // Les formats sont réellement différents entre langues
    expect(formatDateLocalized(date, 'fr')).not.toBe(formatDateLocalized(date, 'ja'));
  });

  test('génère un template en espagnol, japonais, chinois, coréen', () => {
    const base: VideoTemplateConfig = { theme: 'T', type: 'educationnel', platform: 'youtube', duration: 10 };
    expect(generateTemplateMarkdown({ ...base, language: 'es' })).toContain('## Objetivo y ángulo');
    expect(generateTemplateMarkdown({ ...base, language: 'ja' })).toContain('## 目標とアングル');
    expect(generateTemplateMarkdown({ ...base, language: 'zh' })).toContain('## 目标与角度');
    expect(generateTemplateMarkdown({ ...base, language: 'ko' })).toContain('## 목표와 관점');
  });
});
