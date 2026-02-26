import { createI18n } from 'vue-i18n';
import { ui } from './ui';

export type Lang = 'zh' | 'en';

const i18n = createI18n({
  legacy: false,
  locale: 'zh',
  fallbackLocale: 'zh',
  messages: ui,
});

export default i18n;
export { i18n };
