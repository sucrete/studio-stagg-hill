// ./defaultDocumentNode.ts
import {type DefaultDocumentNodeResolver} from 'sanity/structure'
import {Iframe} from 'sanity-plugin-iframe-pane'

// Fixed, unauthenticated preview page for the Member's Page singleton —
// renders DRAFT (unpublished) sections via its own embedded viewer token
// (see assets/js/sectionsBuilderPreview.js in the website repo), so no
// dynamic URL/perspective params are needed here.
const MEMBERS_PREVIEW_URL = 'https://www.stagghillgolfclub.com/members-preview'

export const defaultDocumentNode: DefaultDocumentNodeResolver = (S, {schemaType}) => {
  switch (schemaType) {
    case 'membersSection':
      return S.document().views([
        S.view.form(),
        S.view.component(Iframe).options({url: MEMBERS_PREVIEW_URL}).title('Preview'),
      ])
    default:
      return S.document().views([S.view.form()])
  }
}
