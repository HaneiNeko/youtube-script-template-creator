import { describe, test, expect } from 'vitest';
import { generateTemplateMarkdown, generateFileName } from '../src/TemplateGenerator';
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

  test('génère un header correct', () => {
    const markdown = generateTemplateMarkdown(config);
    expect(markdown).toContain('# 🎬 Script : Comment organiser son espace de travail');
    expect(markdown).toContain('> **Méta** : Tutoriel · youtube · ~15 min · Deadline : 2026-12-31 · débutants en productivité');
    expect(markdown).toContain('**Tags** : #productivité #organisation');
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

  test('gère une date valide', () => {
    const date = new Date('2026-11-30');
    const configWithDate = {
      ...config,
      deadline: date,
    };
    const markdown = generateTemplateMarkdown(configWithDate);
    expect(markdown).toContain('Deadline : 2026-11-30');
  });
});