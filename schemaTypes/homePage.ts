import {defineField, defineType} from 'sanity'
import {SectionPickerInput} from './components/sections/SectionPickerInput'
import {createEditPreviews} from './components/EditPreviews'

const EditPreviews = createEditPreviews('https://www.stagghillgolfclub.com/preview')
import {ALL_SECTION_TYPES} from './sections'

// Singleton document that holds the homepage's composed sections (rendered on the
// frontend just below the hero / banner-four). Edited via the columnar layout picker.
export const homePage = defineType({
  name: 'homePage',
  title: 'Homepage',
  type: 'document',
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
      return {title: 'Homepage'}
    },
  },
})
