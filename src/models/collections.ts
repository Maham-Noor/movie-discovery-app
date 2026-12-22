/*
 * Films chosen by hand, because OMDb has no popular, trending or genre lists.
 * Each collection holds at most 12, the most /api/movies accepts at once.
 */
export interface Collection {
  title: string
  description?: string
  movieIds: string[]
}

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

export const shortFilms: Collection = {
  title: 'Done in ninety minutes',
  description: 'Great films that still leave you time to sleep.',
  movieIds: [
    'tt0381681', // Before Sunset
    'tt0114709', // Toy Story
    'tt0130827', // Run Lola Run
    'tt0096283', // My Neighbor Totoro
    'tt0092005', // Stand by Me
    'tt0042876', // Rashomon
    'tt2347569', // Frances Ha
    'tt0050825', // Paths of Glory
    'tt0040746', // Rope
    'tt0027977', // Modern Times
    'tt0023969', // Duck Soup
    'tt0044706', // High Noon
  ],
}

export const directedByWomen: Collection = {
  title: 'Directed by women',
  description: 'From Agnès Varda’s Paris to Charlotte Wells’s last summer holiday.',
  movieIds: [
    'tt0335266', // Lost in Translation
    'tt13238346', // Past Lives
    'tt0055852', // Cléo from 5 to 7
    'tt19770238', // Aftersun
    'tt0107822', // The Piano
    'tt4925292', // Lady Bird
    'tt0102685', // Point Break
    'tt9770150', // Nomadland
    'tt0144084', // American Psycho
    'tt3281548', // Little Women
    'tt0887912', // The Hurt Locker
    'tt4048272', // Toni Erdmann
  ],
}

/** One of these is the film of the day. */
export const featuredMovieIds = [
  'tt2543164', // Arrival
  'tt0118694', // In the Mood for Love
  'tt0083658', // Blade Runner
  'tt0245429', // Spirited Away
  'tt6751668', // Parasite
  'tt0052357', // Vertigo
  'tt4975722', // Moonlight
  'tt0094625', // Akira
  'tt0034583', // Casablanca
  'tt1392190', // Mad Max: Fury Road
  'tt8613070', // Portrait of a Lady on Fire
]
