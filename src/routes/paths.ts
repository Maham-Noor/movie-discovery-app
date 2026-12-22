/** Every address in the app, so links and routes can't drift apart. */
export const paths = {
  home: '/',
  discover: '/discover',
  movie: (id: string) => `/movie/${id}`,
  favourites: '/favourites',
  login: '/login',
  register: '/register',
  account: '/account',
} as const
