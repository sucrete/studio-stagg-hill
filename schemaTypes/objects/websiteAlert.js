export default {
  title: 'Alert',
  name: 'websiteAlert',
  type: 'object',
  fields: [
      {
      name: 'alertHeading',
      title: 'Alert Heading',
      type: 'string',
      validation: rule => rule.max(21)
    },
    {
      name: 'alertTextBody',
      title: 'Alert Text Body',
      type: 'text',
      rows: 2
    }
  ],
}
