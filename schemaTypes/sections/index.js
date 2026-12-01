export { default as sectionSingleColumn } from './layouts/singleColumn'
export { default as sectionTwoColumn } from './layouts/twoColumn'
export { default as sectionOneThirdTwoThirds } from './layouts/oneThirdTwoThirds'
export { default as sectionTwoThirdsOneThird } from './layouts/twoThirdsOneThird'
export { default as sectionThreeColumn } from './layouts/threeColumn'
export { default as sectionFourColumn } from './layouts/fourColumn'

// Columnar layouts only — content blocks are intentionally not included.
export const ALL_SECTION_TYPES = [
  'sectionSingleColumn',
  'sectionTwoColumn',
  'sectionOneThirdTwoThirds',
  'sectionTwoThirdsOneThird',
  'sectionThreeColumn',
  'sectionFourColumn',
]
