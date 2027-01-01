import { serve } from '@hono/node-server'
import { existsSync, mkdirSync } from 'node:fs'
import { makeApp } from './app.ts'
import { Asking } from './asking.ts'
import { config } from './config.ts'
import { Library } from './library.ts'
import { People } from './people.ts'

const library = new Library(config.libraryDirs, config.sources)
mkdirSync(config.dataDir, { recursive: true })
const storage = config.libraryDirs.find(existsSync) ?? config.dataDir
const app = makeApp({ library, asking: new Asking(library, config.modelUrl), people: new People(config.dataDir), screens: config.screens, storage })

serve({ fetch: app.fetch, port: config.port, hostname: '127.0.0.1' }, ({ port }) => {
  const count = library.collections().length
  console.log(`Ready at http://localhost:${port} with ${count} ${count === 1 ? 'collection' : 'collections'}.`)
  if (!count) console.log('Set LIBRARY_DIRS to the folder that holds your .zim files.')
})
