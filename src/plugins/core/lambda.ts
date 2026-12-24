// Lambda Platform-ийн хүнд модулиуд (ag-grid, dataform, krud, firebase widget).
// Самбар эдгээрийг ашигладаггүй тул зөвхөн admin builder хуудас руу орохдоо татна
// (plugins/main.ts дахь route middleware). plugins/core/ нь Nuxt-д auto-scan хийгддэггүй.
import type { App } from 'vue'
import { installDataGrid } from '@lambda-platform/lambda-vue/src/modules/datagrid'
import { installDataForm } from '@lambda-platform/lambda-vue/src/modules/dataform'
import { installNotification } from '@lambda-platform/lambda-vue/src/modules/notify'
import { installKrud } from '@lambda-platform/lambda-vue/src/modules/krud'

export function installLambdaModules(app: App) {
  installKrud(app)
  installDataForm(app)
  installDataGrid(app)
  installNotification(app)
}
