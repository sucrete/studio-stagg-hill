import {defineField, defineType} from 'sanity'
import {SectionPickerInput} from './components/sections/SectionPickerInput'
import {createEditPreviews} from './components/EditPreviews'

const EditPreviews = createEditPreviews('https://www.stagghillgolfclub.com/members-preview')
import {ALL_SECTION_TYPES} from './sections'
import Member from '../customIcons/member'

// Singleton document that holds the members-only page's composed sections
// (rendered on the frontend behind the login gate). Edited via the columnar
// layout picker, same as homePage.
export const membersSection = defineType({
  name: 'membersSection',
  title: 'Member Page',
  type: 'document',
  icon: Member,
  fields: [
    defineField({
      name: 'sections',
      title: 'Sections',
      type: 'array',
      of: ALL_SECTION_TYPES.map((type) => ({type})),
      components: {input: SectionPickerInput},
    }),
    // Info panel beneath the Layout Builder (no input — rendered via components.field)
    defineField({
      name: 'editPreviews',
      title: 'Edit Previews',
      type: 'string',
      components: {field: EditPreviews},
    }),
  ],
  preview: {
    prepare() {
      return {title: 'Member Page'}
    },
  },
})
