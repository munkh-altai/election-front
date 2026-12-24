import { reactive } from "vue";
import { customElementList } from '~/dataform_custom/index.js'
import { gridCustomElementList } from '~/datagrid_custom/index.js'
/*
* Plugins
* */

import VueGtag from 'vue-gtag-next'
import PortalVue from 'portal-vue'
// import {i18n} from '~@lambda-platform/lambda-vue/src/locale';

import { loadLocaleMessages } from '@lambda-platform/lambda-vue/src/locale'



import HighchartsVue from 'highcharts-vue'
import Highcharts from 'highcharts'
import mapInit from 'highcharts/modules/map'
import drilldown from 'highcharts/modules/drilldown';
/*
* Local plugins
* */

import store from '../store/index';

import { defineNuxtPlugin, addRouteMiddleware } from "#app";
import { initInlineSvg } from "./core/inline-svg";
import { initFilters } from "./core/filters";
import { initAxios } from "./core/axios";
// Lambda модуль хэрэггүй хуудсууд: самбар, нэвтрэх.
const LIGHT_ROUTES = /^\/($|admin\/?$|auth(\/|$))/;

declare interface AppState {
  theme?: string;
  darkTheme?: boolean;
}
import setupDefaultSetting from '~/utils/setupDefaultSetting'
import {i18n, locale} from '~/locale'
import Antd from 'ant-design-vue';

import '~/assets/styles/theme/ant_light.less';
import '~/assets/styles/theme/ant_dark.less';
import '~/assets/styles/app.scss';
// import '~/assets/styles/components/loading.css';
// import   '@/assets/styles/tailwind.css'
//   // '~/assets/styles/theme/ant.less',
//   // '~/assets/styles/theme/ant_light.less',
//   // '~/assets/styles/theme/ant_dark.less',
// import   '@lambda-platform/lambda-vue/src/modules/datagrid/scss/style.scss';
// import   '@lambda-platform/lambda-vue/src/modules/datagrid/scss/theme/_material.scss';
// import   '@lambda-platform/lambda-vue/src/modules/datagrid/scss/theme/_light.scss';
// import   '@lambda-platform/lambda-vue/src/modules/datagrid/scss/theme/_dark.scss';
// import  '~/assets/styles/app.scss';
//

export default defineNuxtPlugin(async ({ vueApp: app }) => {


  // app.use(VueGtag, {
  //   property: {
  //     id: 'G-NNSL6DKF5X'
  //   }
  // });

  if (!i18n.global.availableLocales.includes(locale)) {
    await loadLocaleMessages(i18n, locale)
  }
  app.use(Antd);
  app.use(i18n);
  app.config.globalProperties.$customElementList = customElementList
  app.config.globalProperties.$customDataGridElementList = gridCustomElementList

  app.config.globalProperties.$filters = {
    number(value) {
      return getNumber(value)
    },
    date(value) {
      return getDate(value)
    },
  }

  mapInit(Highcharts);
  drilldown(Highcharts);
  app.use(HighchartsVue)
  //
  initAxios();
  initInlineSvg(app);
  initFilters(app);

  /* LAMBDA */
  app.provide('customElementList', customElementList)
  let lambdaModules: Promise<void> | null = null
  const loadLambdaModules = () => {
    lambdaModules ||= import('./core/lambda')
      .then(({ installLambdaModules }) => installLambdaModules(app))
      .catch((e) => { lambdaModules = null; throw e })
    return lambdaModules
  }
  // Хуудас зурагдахаас өмнө бүртгэж дуусгадаг тул <krud>/<dataform> ref-үүд өмнөх шигээ синхрон.
  addRouteMiddleware('lambda-modules', async (to) => {
    if (!LIGHT_ROUTES.test(to.path)) await loadLambdaModules()
  }, { global: true })

  app.use(store);

  app.use(PortalVue);


  setupDefaultSetting();

  return {
    provide: {
      appState: reactive({
        theme: "lara-light-indigo",
        darkTheme: false,
      }) as AppState,
    },
  };
});

declare module "#app" {
  interface NuxtApp {
    $appState: AppState;
  }
}

declare module "@vue/runtime-core" {
  interface ComponentCustomProperties {
    $appState: AppState;
  }
}

export {};




