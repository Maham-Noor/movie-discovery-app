import { loadEnv, type Plugin } from 'vite'

type Handler = (request: Request) => Promise<Response>

/**
 * Runs the functions in /api during `npm run dev`. In production the hosting
 * platform does this job, so this file is never deployed.
 */
export function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      // Keys load into the server process only. They never reach the browser.
      const env = loadEnv(server.config.mode, server.config.root, ['OMDB_', 'GEMINI_'])
      for (const [name, value] of Object.entries(env)) process.env[name] ??= value

      server.middlewares.use('/api', async (req, res, next) => {
        const url = new URL(req.originalUrl ?? '/', 'http://localhost')
        const name = /^\/api\/([a-z]+)$/.exec(url.pathname)?.[1]
        if (!name) return next()

        try {
          const module = await server.ssrLoadModule(`/api/${name}.ts`)
          const handler = module[req.method ?? 'GET'] as Handler | undefined
          if (!handler) {
            res.statusCode = 405
            return res.end()
          }
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const response = await handler(
            new Request(url, {
              method: req.method,
              headers: { 'Content-Type': req.headers['content-type'] ?? '' },
              // GET requests may not have a body.
              body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
            }),
          )
          res.statusCode = response.status
          response.headers.forEach((value, header) => res.setHeader(header, value))
          // Always fetch fresh code and data while developing.
          res.setHeader('Cache-Control', 'no-store')
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          next(error)
        }
      })
    },
  }
}
