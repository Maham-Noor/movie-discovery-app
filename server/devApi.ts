import type { IncomingMessage, ServerResponse } from 'node:http'
import compression from 'compression'
import { loadEnv, runnerImport, type Connect, type Plugin, type ResolvedConfig } from 'vite'

type Handler = (request: Request) => Promise<Response>
type Module = Record<string, unknown>

/** Answers /api/<name> with the function in /api/<name>.ts. */
function runFunctions(config: ResolvedConfig, load: (path: string) => Promise<Module>) {
  // Keys load into the server process only. They never reach the browser.
  const env = loadEnv(config.mode, config.root, ['OMDB_', 'GEMINI_'])
  for (const [name, value] of Object.entries(env)) process.env[name] ??= value

  return async (
    req: IncomingMessage & { originalUrl?: string },
    res: ServerResponse,
    next: (error?: unknown) => void,
  ) => {
    const url = new URL(req.originalUrl ?? '/', 'http://localhost')
    const name = /^\/api\/([a-z]+)$/.exec(url.pathname)?.[1]
    if (!name) return next()

    try {
      const module = await load(`/api/${name}.ts`)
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
  }
}

/**
 * Runs the functions in /api during `npm run dev` and `npm run preview`. In
 * production the hosting platform does this job, so this file is never deployed.
 */
export function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use(
        '/api',
        runFunctions(server.config, (path) => server.ssrLoadModule(path)),
      )
    },
    configurePreviewServer(server) {
      // Hosts compress files. Without this, speed tests would look too slow.
      // Its types mention Express, but it works with any Node server.
      server.middlewares.use(compression() as unknown as Connect.NextHandleFunction)
      const loaded = new Map<string, Promise<Module>>()
      const load = (path: string) => {
        const module =
          loaded.get(path) ??
          runnerImport<Module>(path, { root: server.config.root }).then((result) => result.module)
        loaded.set(path, module)
        return module
      }
      server.middlewares.use('/api', runFunctions(server.config, load))
    },
  }
}
