import { defineConfig } from '#q-app/wrappers'

export default defineConfig(() => {
  return {
    css: ['app.css'],
    extras: ['roboto-font', 'material-icons'],
    build: {
      target: {
        browser: ['es2022', 'firefox115', 'chrome115', 'safari14'],
        node: 'node20',
      },
      vueRouterMode: 'hash',
      publicPath: process.env.PUBLIC_PATH || '/',
      extendViteConf(viteConf) {
        if (!process.env.PUBLIC_PATH) {
          viteConf.base = './'
        }
      },
      env: {
        API_URL: process.env.API_URL || 'http://localhost:3000',
      },
    },
    devServer: {
      open: false,
    },
    framework: {
      config: {},
      plugins: ['Notify', 'Dialog'],
    },
  }
})
