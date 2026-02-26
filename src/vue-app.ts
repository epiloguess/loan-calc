import type { App } from 'vue';
import i18n from './i18n/vue-i18n';

export default (app: App) => {
  app.use(i18n);
};
