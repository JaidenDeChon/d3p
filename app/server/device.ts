/** Battery and storage, read from whichever system the app is running on. */
import { execFile } from 'node:child_process'
import { readFile, readdir, statfs } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import type { Device } from '../shared/api.ts'

const run = promisify(execFile)
const LINUX_POWER = '/sys/class/power_supply'

async function macBattery(): Promise<Device['battery']> {
  const { stdout } = await run('pmset', ['-g', 'batt'])
  const percent = /(\d+)%/.exec(stdout)
  return percent && { percent: Number(percent[1]), charging: stdout.includes('AC Power') }
}
async function linuxBattery(): Promise<Device['battery']> {
  for (const name of await readdir(LINUX_POWER)) {
    const read = async (file: string) => (await readFile(join(LINUX_POWER, name, file), 'utf8')).trim()
    if (await read('type') === 'Battery') return { percent: Number(await read('capacity')), charging: await read('status') !== 'Discharging' }
  }
  return null
}
/** Null on a computer with no battery of its own, such as a Mac mini. */
export async function battery(): Promise<Device['battery']> {
  try { return await (process.platform === 'darwin' ? macBattery() : linuxBattery()) }
  catch { return null }
}
export async function freeBytes(path: string): Promise<number> {
  const { bavail, bsize } = await statfs(path)
  return bavail * bsize
}
