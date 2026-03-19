import { createApp } from 'vue';
import { createPinia } from 'pinia';
import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';
import App from '@/App.vue';
import PrimeVueComponents from '/src/primevue/components/primevue.js';
import router from '@/router/index.js';
import { themeConfig } from '@/primevue/theme/theme.js';
import './style.css';

const app = createApp(App);

app.use(createPinia());
app.use(PrimeVue, { theme: themeConfig });
app.use(ConfirmationService);
app.use(ToastService);
app.use(PrimeVueComponents);
app.use(router);

app.mount('#app');