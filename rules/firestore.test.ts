import { readFileSync } from 'node:fs'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  setLogLevel,
  Timestamp,
} from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

/* Runs against the real rules in Firebase's emulator: npm run test:rules */
let environment: RulesTestEnvironment

beforeAll(async () => {
  setLogLevel('silent')
  environment = await initializeTestEnvironment({
    projectId: 'demo-movie-discovery',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  })
})
beforeEach(() => environment.clearFirestore())
afterAll(() => environment.cleanup())

const film = {
  title: 'The Third Man',
  year: 1950,
  posterUrl: 'https://example.com/poster.jpg',
  rating: 8.1,
  genres: ['Drama'],
  addedAt: serverTimestamp(),
}

const as = (userId: string) => environment.authenticatedContext(userId).firestore()
const asVisitor = () => environment.unauthenticatedContext().firestore()
const adasFilm = (db: ReturnType<typeof as>, id = 'tt0041959') =>
  doc(db, 'users/ada/favourites', id)

describe('The owner', () => {
  it('can save, read, list, save again and remove a film', async () => {
    const db = as('ada')
    await assertSucceeds(setDoc(adasFilm(db), film))
    await assertSucceeds(getDoc(adasFilm(db)))
    await assertSucceeds(getDocs(collection(db, 'users/ada/favourites')))
    await assertSucceeds(setDoc(adasFilm(db), film))
    await assertSucceeds(deleteDoc(adasFilm(db)))
  })

  it('can save a film with unknown facts', async () => {
    const unknown = { ...film, year: null, posterUrl: null, rating: null, genres: [] }
    await assertSucceeds(setDoc(adasFilm(as('ada')), unknown))
  })
})

describe.each([
  ['Another user', () => as('eve')],
  ['A visitor without an account', asVisitor],
])('%s', (_name, connect) => {
  it('cannot read, list, add, change or remove them', async () => {
    await setDoc(adasFilm(as('ada')), film)
    const db = connect()
    await assertFails(getDoc(adasFilm(db)))
    await assertFails(getDocs(collection(db, 'users/ada/favourites')))
    await assertFails(setDoc(adasFilm(db, 'tt0078748'), film))
    await assertFails(setDoc(adasFilm(db), { ...film, title: 'Changed' }))
    await assertFails(deleteDoc(adasFilm(db)))
  })
})

describe('Data that is not a film', () => {
  it.each([
    ['an extra field', { ...film, isAdmin: true }],
    ['a missing field', { title: 'Alien', addedAt: serverTimestamp() }],
    ['an empty title', { ...film, title: '' }],
    ['an enormous title', { ...film, title: 'a'.repeat(501) }],
    ['a year in words', { ...film, year: '1950' }],
    ['an unsafe poster address', { ...film, posterUrl: 'javascript:alert(1)' }],
    ['genres that are not a list', { ...film, genres: 'Drama' }],
    ['an invented date', { ...film, addedAt: Timestamp.fromMillis(0) }],
  ])('is refused: %s', async (_name, data) => {
    await assertFails(setDoc(adasFilm(as('ada')), data))
  })

  it('is refused under an ID that is not from IMDb', async () => {
    await assertFails(setDoc(adasFilm(as('ada'), 'not-a-film'), film))
  })
})

it('keeps everything outside favourites closed', async () => {
  await assertFails(setDoc(doc(as('ada'), 'users/ada'), { name: 'Ada' }))
  await assertFails(getDocs(collection(as('ada'), 'anything')))
})
