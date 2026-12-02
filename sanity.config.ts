import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {muxInput} from 'sanity-plugin-mux-input'
import {schemaTypes} from './schemaTypes'
import {myStructure} from './deskStructure'
import {videosTool} from './tools/videosTool'
import {libraryTool} from './tools/libraryTool'
import {emailMarketingTool} from './tools/emailMarketingTool'
import {defaultDocumentNode} from './defaultDocumentNode'
import {defineConfig, NavbarProps, useWorkspace, isDev, ToolMenuProps, ToolLink} from 'sanity'

import './custom.css'

// import {theme} from 'https://themer.sanity.build/api/hues?default=9e9a8f;lightest:efede6;darkest:040301&primary=2e2410;lightest:e4e1d8;darkest:0b0a09&transparent=e4e1d8;400;lightest:d7d6cc;darkest:000000&positive=3eb300;200;darkest:187000&caution=ffea00;100;darkest:7c6309&critical=f4740b;300;darkest:7a4100&lightest=ffffff'

export default defineConfig({
  // theme,
  name: 'default',
  title: 'Stagg Hill Golf Club',
  projectId: 'orv2fvsx',
  dataset: 'production',
  auth: {loginMethod: 'token'},
  plugins: isDev
    ? [
        structureTool({
          title: 'Content',
          structure: myStructure,
          defaultDocumentNode,
        }),
        visionTool(),
        muxInput({tool: {title: 'Mux'}}),
      ]
    : [
        structureTool({
          title: 'Content',
          structure: myStructure,
          defaultDocumentNode,
        }),
        muxInput({tool: false}),
      ],

  tools: (prev) =>
    isDev
      ? [...prev, emailMarketingTool, libraryTool, videosTool]
      : [...prev, emailMarketingTool, libraryTool],

  document: {
    comments: {
      enabled: false,
    },
  },
  tasks: {
    enabled: false,
  },
  scheduledPublishing: {
    enabled: false,
  },

  schema: {
    types: schemaTypes,
  },
})
