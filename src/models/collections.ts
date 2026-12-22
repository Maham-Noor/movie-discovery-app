export interface Collection {
  title: string
  description: string
  movieIds: string[]
}

/** Chosen by hand: OMDb has no lists of popular or trending films. */
export const starterCollection: Collection = {
  title: 'A good place to start',
  description: 'Twelve films from different decades, countries and moods.',
  movieIds: [
    'tt6751668', // Parasite
    'tt0118694', // In the Mood for Love
    'tt0816692', // Interstellar
    'tt0245429', // Spirited Away
    'tt0041959', // The Third Man
    'tt1392190', // Mad Max: Fury Road
    'tt8613070', // Portrait of a Lady on Fire
    'tt0078748', // Alien
    'tt2278388', // The Grand Budapest Hotel
    'tt0050083', // 12 Angry Men
    'tt4975722', // Moonlight
    'tt0047396', // Rear Window
  ],
}
