//schema
import {eventType} from './eventType'
import {homePage} from './homePage'
import {videoType} from './videoType'
import {libraryFile} from './libraryFile'
import {member} from './member'
import {membersSection} from './membersSection'

//objects
import linkDetails from './objects/linkDetails'
import websiteAlert from './objects/websiteAlert'

//sections (columnar layout editor)
import {
  sectionSingleColumn,
  sectionTwoColumn,
  sectionOneThirdTwoThirds,
  sectionTwoThirdsOneThird,
  sectionThreeColumn,
  sectionFourColumn,
} from './sections'

export const schemaTypes = [
  eventType,
  homePage,
  videoType,
  libraryFile,
  member,
  membersSection,
  linkDetails,
  websiteAlert,
  // sections
  sectionSingleColumn,
  sectionTwoColumn,
  sectionOneThirdTwoThirds,
  sectionTwoThirdsOneThird,
  sectionThreeColumn,
  sectionFourColumn,
]
