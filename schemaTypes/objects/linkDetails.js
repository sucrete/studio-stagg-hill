export default {
  title: 'Link',
  name: 'linkDetails',
  type: 'object',
  fields: [
    {
      name: 'linkText',
      title: 'Link Button Text',
      type: 'string',
      validation: (rule) => rule.required().max(21),
    },
    {
      name: 'linkURL',
      title: 'Link URL',
      type: 'url',
       validation: (rule) => rule.required(),
    },
  ],
}
