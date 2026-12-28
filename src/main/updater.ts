import pkg from 'electron-updater'
import { sendToRenderer } from './ipc'

// electron-updater ships as CommonJS; destructure the default export under ESM.
const { autoUpdater } = pkg

const CHECK_EVERY_MS = 60 * 60 * 1000
/** After a failed check (offline, Wi-Fi not back yet after sleep). */
const RETRY_MS = 5 * 60 * 1000
const TICK_MS = 60 * 1000

// Auto-update from GitHub Releases (configured in electron-builder.yml > publish).
// Only invoked from index.ts when app.isPackaged — no-op in development.
export function initAutoUpdater(opts: { isRecording: () => boolean }): void {
  console.log('[updater] initializing auto-updater')

  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  // Downloaded: it installs on restart, so there is nothing more to look for
  // (another check would only bring back a "Restart" message the user closed).
  let ready = false

  autoUpdater.on('checking-for-update', () => {
    console.log('[updater] checking for update')
  })

  autoUpdater.on('update-available', (info) => {
    console.log('[updater] update available:', info.version)
    sendToRenderer('updater:status', { state: 'available', version: info.version })
  })

  autoUpdater.on('update-not-available', () => {
    console.log('[updater] no update available')
    sendToRenderer('updater:status', { state: 'none' })
  })

  autoUpdater.on('download-progress', (p) => {
    sendToRenderer('updater:status', {
      state: 'downloading',
      percent: Math.round(p.percent)
    })
  })

  autoUpdater.on('update-downloaded', (info) => {
    console.log('[updater] update downloaded:', info.version)
    ready = true
    sendToRenderer('updater:status', { state: 'downloaded', version: info.version })
  })

  autoUpdater.on('error', (err) => {
    console.error('[updater] error', err)
    sendToRenderer('updater:status', { state: 'error', error: String(err) })
  })

  // Check on startup, then every hour by the wall clock. A plain hourly timer
  // stops while the PC sleeps, so a laptop that is closed at night could go
  // days without a check; the short tick notices the jump right after waking.
  let nextAt = 0
  const check = (): void => {
    nextAt = Date.now() + CHECK_EVERY_MS
    autoUpdater.checkForUpdatesAndNotify().catch((err) => {
      console.error('[updater] check failed', err)
      nextAt = Date.now() + RETRY_MS
    })
  }
  check()
  setInterval(() => {
    // Never download in the middle of a call.
    if (ready || Date.now() < nextAt || opts.isRecording()) return
    check()
  }, TICK_MS)
}

/** Manually trigger install + restart (e.g. from a renderer "Restart now" button). */
export function quitAndInstall(): void {
  console.log('[updater] quit and install')
  // Silent install (no installer wizard), then start the app again. The
  // download was already differential (blockmap), so this takes seconds.
  autoUpdater.quitAndInstall(true, true)
}
