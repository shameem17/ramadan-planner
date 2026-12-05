import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { buildServiceWorker } from '../../build/pwa.ts'

const template = readFileSync('build/sw.js', 'utf8')
let dir = ''
const build = (files: Record<string, string>) => {
  dir = mkdtempSync(join(tmpdir(), 'sw-'))
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, '..'), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
  return buildServiceWorker(dir, template)
}
const list = <T>(sw: string, name: string) => JSON.parse(sw.match(new RegExp(`const ${name} = (.*)`))![1]!) as T
const version = (sw: string) => sw.match(/const VERSION = "(.*)"/)![1]

const files = { 'index.html': 'a', 'assets/app.js': 'b', 'assets/font.woff': 'c', 'content/duas.json': 'd', 'content/hadeethenc/index.json': 'e', 'content/hadeethenc/3.json': 'f' }

afterEach(() => rmSync(dir, { recursive: true, force: true }))

describe('service worker build', () => {
  it('precaches the shell and small content, and leaves large files for first use', () => {
    const sw = build(files)
    expect(list(sw, 'SHELL')).toEqual(['assets/app.js', './'])
    const content = list<Record<string, [string, number]>>(sw, 'CONTENT')
    expect(Object.fromEntries(Object.entries(content).map(([k, v]) => [k, v[1]]))).toEqual({ 'content/duas.json': 1, 'content/hadeethenc/3.json': 0, 'content/hadeethenc/index.json': 1 })
  })
  it('changes version only when a file changes', () => {
    const first = version(build(files))
    rmSync(dir, { recursive: true, force: true })
    expect(version(build(files))).toBe(first)
    rmSync(dir, { recursive: true, force: true })
    expect(version(build({ ...files, 'assets/app.js': 'changed' }))).not.toBe(first)
  })
})
