import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'orv2fvsx',
    dataset: 'production',
  },
  studioHost: 'stagg-hill-golf-course',
  deployment: {
    appId: 'j44g86u5nhghb6iev3yxjrp2',
    autoUpdates: true,
  },
})
