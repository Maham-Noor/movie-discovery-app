/** Every address in the app, so links and routes can't drift apart. */
export const paths = {
  home: '/',
  discover: '/discover',
  search: (title: string, page = 1) =>
    `/discover?${new URLSearchParams({ q: title, ...(page > 1 && { page: String(page) }) })}`,
  ask: '/ask',
  movie: (id: string) => `/movie/${id}`,
  favourites: '/favourites',
  login: '/login',
  register: '/register',
  resetPassword: '/reset-password',
  account: '/account',
} as const
