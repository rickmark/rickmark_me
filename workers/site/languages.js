// Languages the site is machine-translated into. The build reads this list for the
// language switcher and hreflang links; the Worker serves each one under /<code>/.
// To add or remove a language, edit this list only.
export const LANGUAGES = [
  { code: 'es', hreflang: 'es', locale: 'es_ES', name: 'Español', english: 'Spanish',
    notice: 'Esta página se tradujo automáticamente del inglés.', original: 'Leer el original en inglés' },
  { code: 'de', hreflang: 'de', locale: 'de_DE', name: 'Deutsch', english: 'German',
    notice: 'Diese Seite wurde maschinell aus dem Englischen übersetzt.', original: 'Original auf Englisch lesen' },
  { code: 'fr', hreflang: 'fr', locale: 'fr_FR', name: 'Français', english: 'French',
    notice: 'Cette page a été traduite automatiquement de l’anglais.', original: 'Lire l’original en anglais' },
  { code: 'pt', hreflang: 'pt', locale: 'pt_BR', name: 'Português', english: 'Brazilian Portuguese',
    notice: 'Esta página foi traduzida automaticamente do inglês.', original: 'Ler o original em inglês' },
  { code: 'ja', hreflang: 'ja', locale: 'ja_JP', name: '日本語', english: 'Japanese',
    notice: 'このページは英語から機械翻訳されています。', original: '英語の原文を読む' },
  { code: 'zh', hreflang: 'zh-Hans', locale: 'zh_CN', name: '简体中文', english: 'Simplified Chinese',
    notice: '本页面由英文机器翻译。', original: '阅读英文原文' },
];

export const ENGLISH = { code: 'en', hreflang: 'en', locale: 'en_US', name: 'English' };

export const byCode = code => LANGUAGES.find(l => l.code === code);
