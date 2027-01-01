import { fileURLToPath } from 'node:url'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const DEFAULT_PORT = 4320

export const config = {
  port: Number(process.env.PORT ?? DEFAULT_PORT),
  /** Folders with `.zim` files, separated by colons. */
  libraryDirs: (process.env.LIBRARY_DIRS ?? '').split(':').filter(Boolean),
  /** A llama.cpp server, or anything else that speaks the same language. */
  modelUrl: process.env.MODEL_URL ?? 'http://127.0.0.1:8080',
  /** People, chats and favorites. */
  dataDir: process.env.DATA_DIR ?? here('../data'),
  screens: here('../dist'),
  sources: here('../../library-tools/sources.csv'),
}
