import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import type { Plugin } from 'vite'

/** The large encyclopedia text files are saved when first opened, or on request in Settings. */
export const isOptionalContent = (path: string) => /^content\/hadeethenc\/\d+\.json$/.test(path)

const hash = (data: string | Buffer) => createHash('sha256').update(data).digest('hex').slice(0, 12)

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
}

export function buildServiceWorker(outDir: string, template: string) {
  const files = walk(outDir).map((f) => relative(outDir, f).split(sep).join('/')).filter((f) => f !== 'sw.js').sort()
  const revision = (path: string) => hash(readFileSync(join(outDir, path)))
  // .woff is only for browsers too old to run a service worker.
  const shell = files.filter((f) => !f.startsWith('content/') && !f.endsWith('.woff') && !f.endsWith('.map'))
  const content = Object.fromEntries(files.filter((f) => f.startsWith('content/')).map((f) => [f, [revision(f), isOptionalContent(f) ? 0 : 1]]))
  const shellPaths = shell.map((f) => (f === 'index.html' ? './' : f))
  const version = hash(template + shell.map((f) => f + revision(f)).join() + JSON.stringify(content))
  return template
    .replace("'__VERSION__'", JSON.stringify(version))
    .replace('const SHELL = __SHELL__', `const SHELL = ${JSON.stringify(shellPaths)}`)
    .replace('const CONTENT = __CONTENT__', `const CONTENT = ${JSON.stringify(content)}`)
}

export function serviceWorker(): Plugin {
  let outDir = 'dist'
  return {
    name: 'service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const template = readFileSync(resolve('build/sw.js'), 'utf8')
      writeFileSync(join(outDir, 'sw.js'), buildServiceWorker(outDir, template))
    },
  }
}
