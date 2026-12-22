import type { MovieDetails } from '@/models/movie'

/** A complete film for tests. */
export const thirdMan: MovieDetails = {
  id: 'tt0041959',
  title: 'The Third Man',
  year: 1950,
  posterUrl: 'https://example.com/poster.jpg',
  rating: 8.1,
  genres: ['Drama', 'Mystery'],
  plot: 'A novelist arrives in Vienna.',
  runtimeMinutes: 104,
  certificate: 'Approved',
  releaseDate: '01 Feb 1950',
  directors: ['Carol Reed'],
  writers: ['Graham Greene'],
  actors: ['Orson Welles', 'Joseph Cotten'],
  languages: ['English', 'German'],
  countries: ['United Kingdom'],
  awards: 'Won 1 Oscar.',
  boxOffice: '$1,067,364',
  imdbVotes: 197687,
  otherRatings: [{ source: 'Rotten Tomatoes', value: '99%' }],
}
