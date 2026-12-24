import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  // The "lite" version leaves out live updates, which we don't use, and is
  // much smaller to download.
} from 'firebase/firestore/lite'
import type { MovieSummary } from '@/models/movie'
import { app } from '../firebase/app'

/*
 * The only file that knows about Firestore. Each favourite is one document at
 * users/{user}/favourites/{film}. firestore.rules decides who may touch it.
 */
const db = getFirestore(app)

const emulatorPort = import.meta.env.VITE_FIRESTORE_EMULATOR_PORT
if (import.meta.env.DEV && emulatorPort) {
  connectFirestoreEmulator(db, '127.0.0.1', Number(emulatorPort))
}

const favouritesOf = (userId: string) => collection(db, 'users', userId, 'favourites')

/** Newest first. */
export async function list(userId: string): Promise<MovieSummary[]> {
  const { docs } = await getDocs(query(favouritesOf(userId), orderBy('addedAt', 'desc')))
  return docs.map((snapshot) => {
    // firestore.rules only lets documents of this shape in.
    const film = snapshot.data() as Omit<MovieSummary, 'id'>
    return {
      id: snapshot.id,
      title: film.title,
      year: film.year,
      posterUrl: film.posterUrl,
      rating: film.rating,
      genres: film.genres,
    }
  })
}

/**
 * Keeps a copy of what a card shows, so opening the list needs no OMDb
 * lookups, which are limited to 1,000 a day.
 */
export async function add(userId: string, movie: MovieSummary) {
  const { id, title, year, posterUrl, rating, genres } = movie
  await setDoc(doc(favouritesOf(userId), id), {
    title,
    year,
    posterUrl,
    rating,
    genres,
    addedAt: serverTimestamp(),
  })
}

export async function remove(userId: string, movieId: string) {
  await deleteDoc(doc(favouritesOf(userId), movieId))
}
