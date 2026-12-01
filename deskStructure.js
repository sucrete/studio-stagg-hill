// ./deskStructure.js
import Event from './customIcons/event'
import Member from './customIcons/member'
import {TrashIcon, HomeIcon, UsersIcon} from '@sanity/icons'
import {createBulkActionsTable} from 'sanity-plugin-bulk-actions-table'

export const myStructure = (S, context) =>
  S.list()
    .title('Website')
    .id('website')
    .items([
      S.listItem()
        .id('event')
        .icon(Event)
        .title('Events')
        .child(
          S.list()
            .title('Events')
            .items([
              S.listItem()
                .icon(Event)
                .title('All Events')
                .child(S.documentTypeList('event').title('Events')),
              createBulkActionsTable({type: 'event', S, context, title: 'Manage', icon: TrashIcon}),
            ]),
        ),
      S.divider(),
      S.listItem()
        .id('homePage')
        .icon(HomeIcon)
        .title('Home Page')
        .child(S.document().schemaType('homePage').documentId('homePage').title('Home Page')),
      S.divider(),
      S.listItem()
        .id('member')
        .icon(UsersIcon)
        .title('Members')
        .child(S.documentTypeList('member').title('Members')),
      S.listItem()
        .id('membersSection')
        .icon(Member)
        .title('Members Only Page')
        .child(
          S.document()
            .schemaType('membersSection')
            .documentId('membersSection')
            .title('Members Only Page'),
        ),
      // S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) =>
          ![
            'courseSettings',
            'event',
            'website',
            'homePage',
            'video',
            'mux.videoAsset',
            'libraryFile',
            'member',
            'membersSection',
          ].includes(listItem.getId()),
      ),
      
      // S.divider(),
      // S.listItem()
      //   .icon(Golf)
      //   .title('Course Details')
      //   .child(
      //     S.document()
      //       .schemaType('courseSettings')
      //       .documentId('courseSettings')
      //       .title('Course Details'),
      //   ),
    ])
