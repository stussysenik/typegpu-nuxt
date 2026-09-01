import { createServer } from 'node:net'

/**
 * Ask the OS for a random available port by binding to port 0,
 * reading what we got, and releasing it immediately.
 */
export function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.unref()
    server.on('error', reject)
    server.listen(0, () => {
      const addr = server.address()
      if (!addr || typeof addr === 'string') {
        reject(new Error('Failed to determine free port'))
        return
      }
      const port = addr.port
      server.close(() => resolve(port))
    })
  })
}
