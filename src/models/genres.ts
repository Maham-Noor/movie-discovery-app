import type { Collection } from './collections'

export const genres: [Collection, ...Collection[]] = [
  {
    title: 'Science fiction',
    movieIds: [
      'tt2543164', // Arrival
      'tt0083658', // Blade Runner
      'tt0062622', // 2001: A Space Odyssey
      'tt0133093', // The Matrix
      'tt0470752', // Ex Machina
      'tt0206634', // Children of Men
      'tt0338013', // Eternal Sunshine of the Spotless Mind
      'tt1798709', // Her
      'tt1160419', // Dune
      'tt0017136', // Metropolis
    ],
  },
  {
    title: 'Thriller',
    movieIds: [
      'tt0102926', // The Silence of the Lambs
      'tt4016934', // The Handmaiden
      'tt0114369', // Seven
      'tt0052357', // Vertigo
      'tt0477348', // No Country for Old Men
      'tt0364569', // Oldboy
      'tt0443706', // Zodiac
      'tt2872718', // Nightcrawler
      'tt0209144', // Memento
      'tt1392214', // Prisoners
    ],
  },
  {
    title: 'Comedy',
    movieIds: [
      'tt4468740', // Paddington 2
      'tt0107048', // Groundhog Day
      'tt3416742', // What We Do in the Shadows
      'tt0053291', // Some Like It Hot
      'tt0118715', // The Big Lebowski
      'tt4698684', // Hunt for the Wilderpeople
      'tt0080339', // Airplane!
      'tt0093779', // The Princess Bride
      'tt9484998', // Palm Springs
      'tt0829482', // Superbad
    ],
  },
  {
    title: 'Romance',
    movieIds: [
      'tt0112471', // Before Sunrise
      'tt0034583', // Casablanca
      'tt2402927', // Carol
      'tt0211915', // Amélie
      'tt3783958', // La La Land
      'tt0098635', // When Harry Met Sally...
      'tt0388795', // Brokeback Mountain
      'tt0414387', // Pride & Prejudice
      'tt0046250', // Roman Holiday
      'tt5462602', // The Big Sick
    ],
  },
  {
    title: 'Horror',
    movieIds: [
      'tt5052448', // Get Out
      'tt0081505', // The Shining
      'tt0084787', // The Thing
      'tt7784604', // Hereditary
      'tt0054215', // Psycho
      'tt1139797', // Let the Right One In
      'tt2321549', // The Babadook
      'tt0076786', // Suspiria
      'tt4263482', // The Witch
      'tt0077651', // Halloween
    ],
  },
  {
    title: 'Animation',
    movieIds: [
      'tt4633694', // Spider-Man: Into the Spider-Verse
      'tt0119698', // Princess Mononoke
      'tt0910970', // WALL·E
      'tt0094625', // Akira
      'tt2380307', // Coco
      'tt0129167', // The Iron Giant
      'tt0156887', // Perfect Blue
      'tt0382932', // Ratatouille
      'tt0808417', // Persepolis
      'tt0095327', // Grave of the Fireflies
    ],
  },
]
