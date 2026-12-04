import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const src = fileURLToPath(new URL('../src/', import.meta.url))

/** The packages imported by a module and by every module of the core it reaches */
function packagesReached(entry: string): string[] {
  const seen = new Set<string>()
  const packages = new Set<string>()
  const visit = (file: string) => {
    if (seen.has(file)) return
    seen.add(file)
    const code = readFileSync(file, 'utf8')
    // `from '...'` of an import or a re-export, a bare `import '...'` and `import('...')`
    for (const match of code.matchAll(/(?:\bfrom\s+|\bimport\s*\(?\s*)'([^']+)'/g)) {
      const specifier = match[1]!
      if (!specifier.startsWith('.')) {
        packages.add(specifier)
        continue
      }
      const base = path.resolve(path.dirname(file), specifier)
      visit(existsSync(`${base}.ts`) ? `${base}.ts` : path.join(base, 'index.ts'))
    }
  }
  visit(path.join(src, entry))
  return [...packages].sort()
}

describe('the shared entry', () => {
  it('reaches no package: no Vue, no axios in an app that is not Vue', () => {
    expect(packagesReached('shared.ts')).toEqual([])
  })

  it('is what the check would see: the main entry does reach packages', () => {
    expect(packagesReached('index.ts')).toEqual(['@tanstack/vue-query', 'axios'])
  })
})
