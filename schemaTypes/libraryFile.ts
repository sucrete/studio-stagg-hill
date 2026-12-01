import {FolderIcon} from '@sanity/icons'
import {defineField, defineType} from 'sanity'

export const libraryFile = defineType({
  name: 'libraryFile',
  title: 'Library File',
  type: 'document',
  icon: FolderIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      description: 'Optional — the file name is used if this is left blank.',
      type: 'string',
      validation: (rule) => rule.max(70),
    }),
    defineField({
      name: 'file',
      title: 'File',
      type: 'file',
      validation: (rule) => rule.required(),
    }),
  ],
})
