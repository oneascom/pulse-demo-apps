import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

const modes = [
  'light', 'light-medium-contrast', 'light-high-contrast',
  'dark', 'dark-medium-contrast', 'dark-high-contrast',
] as const

export default defineConfig({
  plugins: [{
    name: 'local-figma-candidates',
    configureServer(server) {
      server.middlewares.use('/__pulse-figma-candidates', async (request, response) => {
        if (request.url !== '/' || request.method !== 'GET') {
          response.writeHead(404).end()
          return
        }
        if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress ?? '')) {
          response.writeHead(403).end('Candidate themes are available only on loopback.')
          return
        }

        const directory = resolve(server.config.root, '..', '..', 'pulse-tokens',
          'tools', 'token-pipeline', '.generated', 'figma', 'web')
        const files = [
          ...modes.map(mode => ({ name: `pulse-${mode}-candidate.css`, path: resolve(directory, `pulse-${mode}-candidate.css`) })),
          { name: '@pulse/tokens/src/pulse-light.css', path: resolve(server.config.root, 'node_modules', '@pulse', 'tokens', 'src', 'pulse-light.css') },
        ]
        const results = await Promise.all(files.map(async file => {
          try {
            return { name: file.name, css: await readFile(file.path, 'utf8') }
          } catch (error) {
            return { name: file.name, error: error instanceof Error ? error.message : String(error) }
          }
        }))
        const failures = results.filter(result => 'error' in result)
        response.setHeader('Cache-Control', 'no-store')
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (failures.length) {
          response.writeHead(503).end(JSON.stringify({ errors: failures.map(result => `${result.name}: ${result.error}`) }))
          return
        }

        const candidates = Object.fromEntries(modes.map((mode, index) => {
          const css = results[index].css!
          return [mode, { css, fingerprint: createHash('sha256').update(css, 'utf8').digest('hex') }]
        }))
        response.end(JSON.stringify({ candidates, packageCss: results[modes.length].css }))
      })
    },
  }],
})
