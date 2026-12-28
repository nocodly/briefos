import { app, BrowserWindow, desktopCapturer, globalShortcut, nativeTheme, shell, screen } from 'electron'
import { join } from 'node:path'
import { config as loadEnv } from 'dotenv'
import { createTray, updateTrayState } from './tray'
import { registerIpcHandlers } from './ipc'
import { getDatabase } from '@storage/Database'
import { initAutoUpdater } from './updater'
import { enforceRetention } from '@storage/FileManager'
import { getSetting } from './store'
import { reportRecordingState, sendRecordingCommand } from './RecordingRelay'
import { startCallDetector } from './CallDetector'
import { capsuleOnCallEnd, capsuleOnCallStart, capsuleOnEventSoon, getCapsule, pushCapsuleState } from './Capsule'
import { startCalendarWatcher } from './CalendarWatcher'

// Load .env in development (production reads keys from electron-store).
if (!app.isPackaged) {
  loadEnv()
}

// electron-vite runtime paths:
//   main     → out/main/index.js   (__dirname = out/main)
//   preload  → out/preload/preload.js
//   renderer → out/renderer/index.html  (+ overlay.html)
const PRELOAD = join(__dirname, '../preload/preload.cjs')
const RENDERER_DEV_URL = process.env['ELECTRON_RENDERER_URL']

// Window singletons — siblings (tray, ipc) reach these via the getters below.
let mainWindow: BrowserWindow | null = null
let overlayWindow: BrowserWindow | null = null

export function getMainWindow(): BrowserWindow | null {
  return mainWindow
}

export function getOverlayWindow(): BrowserWindow | null {
  return overlayWindow
}

function createMainWindow(): BrowserWindow {
  console.log('[main] creating main window')

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0B0C0F',
    titleBarStyle: 'hiddenInset',
    autoHideMenuBar: true,
    show: false, // shown on ready-to-show to avoid white flash
    webPreferences: {
      preload: PRELOAD,
      contextIsolation: true, // MUST be true (security requirement)
      nodeIntegration: false, // MUST be false
      sandbox: false,
      // Recording runs in this renderer even while the window is hidden in the
      // tray — never throttle its timers / MediaRecorder.
      backgroundThrottling: false,
      // The test call plays the AI client's voice as soon as it connects.
      autoplayPolicy: 'no-user-gesture-required'
    }
  })

  win.once('ready-to-show', () => {
    console.log('[main] main window ready-to-show')
    // Started with Windows: stay in the tray and wait for a call.
    if (!process.argv.includes('--hidden')) win.show()
  })

  // Never leave a black window: if the renderer dies, end the recording state
  // (the capsule and tray follow) and load the UI again.
  win.webContents.on('render-process-gone', (_e, details) => {
    console.error('[main] renderer gone', details.reason, details.exitCode)
    lastRendererCrash = { reason: details.reason, exitCode: details.exitCode, at: Date.now() }
    reportRecordingState({ recording: false, paused: false, durationMs: 0, meetingId: null })
    if (details.reason !== 'clean-exit' && !win.isDestroyed()) setTimeout(() => win.reload(), 500)
  })
  win.on('unresponsive', () => console.error('[main] main window unresponsive'))

  // Allow the renderer to connect to external APIs (Supabase, OpenAI, Anthropic).
  // Auto-grant microphone permission so Windows shows the OS privacy dialog
  // automatically when the renderer calls getUserMedia — no manual config needed.
  win.webContents.session.setPermissionRequestHandler((_wc, permission, callback) => {
    if (permission === 'media' || permission === 'display-capture') return callback(true)
    callback(false)
  })

  // System audio WITHOUT VB-Cable: when the renderer calls getDisplayMedia we
  // answer with the primary screen + Windows WASAPI 'loopback' audio. The
  // renderer drops the video track immediately; only the audio is recorded.
  win.webContents.session.setDisplayMediaRequestHandler((_request, callback) => {
    desktopCapturer
      .getSources({ types: ['screen'] })
      .then((sources) => {
        if (!sources.length) {
          console.error('[main] no screen source for loopback audio')
          callback({})
          return
        }
        callback({ video: sources[0], audio: 'loopback' })
      })
      .catch((err) => {
        console.error('[main] desktopCapturer failed', err)
        callback({})
      })
  })

  win.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; style-src-elem 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; connect-src 'self' https://minutama.com https://*.supabase.co wss://*.supabase.co https://api.openai.com wss://api.openai.com https://api.anthropic.com https://api.stripe.com; img-src 'self' data: https:"
        ]
      }
    })
  })

  // Open external links in the OS browser, never in-app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  // Tray app: closing the window hides it instead of quitting.
  win.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault()
      win.hide()
    }
  })

  if (RENDERER_DEV_URL) {
    win.loadURL(RENDERER_DEV_URL)
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return win
}

/** Last renderer crash (reported to analytics after the reload). */
export let lastRendererCrash: { reason: string; exitCode: number; at: number } | null = null
export function takeRendererCrash(): typeof lastRendererCrash {
  const c = lastRendererCrash
  lastRendererCrash = null
  return c
}

// Reveal helper: showInactive (don't steal focus from the meeting) + pin above
// fullscreen apps via the 'screen-saver' always-on-top level.
export function revealOverlay(win: BrowserWindow): void {
  if (win.isDestroyed()) return
  overlayParked = false
  win.setIgnoreMouseEvents(false)
  if (!win.isVisible()) win.showInactive()
  win.setAlwaysOnTop(true, 'screen-saver')
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
}

/** True once overlay.html has loaded (the capsule can render right away). */
let overlayLoaded = false
export function isOverlayLoaded(): boolean {
  return overlayLoaded && Boolean(overlayWindow && !overlayWindow.isDestroyed())
}

/**
 * The capsule window is created once (hidden) and kept warm, so a call opens it
 * instantly at its final size. Capsule.ts decides when to show it: only after
 * the content has rendered and reported its height — no thin bar that grows.
 */
export function createOverlayWindow(): BrowserWindow {
  if (overlayWindow && !overlayWindow.isDestroyed()) return overlayWindow

  console.log('[main] creating overlay window')

  // Anchor to the top-right corner of the primary display's work area.
  // Capsule sets its own size per state (see Capsule.ts); start small, right edge.
  const { workArea } = screen.getPrimaryDisplay()
  const width = 272
  const height = 68
  const margin = 16

  const win = new BrowserWindow({
    width,
    height,
    x: workArea.x + workArea.width - width - margin,
    y: workArea.y + Math.round(workArea.height * 0.22),
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: true,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: PRELOAD,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  win.setIgnoreMouseEvents(false)

  // Reveal on ready-to-show, with did-finish-load as a fallback because
  // transparent frameless windows don't always emit ready-to-show on Windows.
  win.webContents.once('did-finish-load', () => {
    overlayLoaded = true
    // Show it once, off-screen and click-through, so later reveals are a move
    // (instant) instead of a show (Windows fades shown windows in).
    if (overlayParked) {
      win.setIgnoreMouseEvents(true)
      win.setBounds({ x: -30000, y: -30000, width: win.getBounds().width, height: win.getBounds().height })
      win.showInactive()
    }
    pushCapsuleState()
  })

  if (RENDERER_DEV_URL) {
    win.loadURL(`${RENDERER_DEV_URL}/overlay.html`)
  } else {
    win.loadFile(join(__dirname, '../renderer/overlay.html'))
  }

  win.on('closed', () => {
    overlayWindow = null
    overlayLoaded = false
  })

  overlayWindow = win
  return win
}

/** Hide the capsule but keep the window loaded for the next call. */
/** Is the capsule out of sight (parked)? */
let overlayParked = true
export function isOverlayShown(): boolean {
  return Boolean(overlayWindow && !overlayWindow.isDestroyed() && overlayWindow.isVisible() && !overlayParked)
}

/**
 * Hide the capsule but keep the window loaded for the next call. It is parked
 * off-screen (and click-through) rather than hidden: showing a hidden window
 * on Windows plays a fade-in, which looked like a lag.
 */
export function closeOverlayWindow(): void {
  if (!overlayWindow || overlayWindow.isDestroyed() || overlayParked) return
  console.log('[main] parking overlay window')
  overlayParked = true
  overlayWindow.setIgnoreMouseEvents(true)
  const b = overlayWindow.getBounds()
  overlayWindow.setMinimumSize(1, 1)
  overlayWindow.setMaximumSize(4000, 4000)
  overlayWindow.setBounds({ x: -30000, y: -30000, width: b.width, height: b.height })
}

// Toggle is owned by the renderer (it knows current recording UI state);
// main just forwards the hotkey + reflects state in the tray.
function registerGlobalShortcuts(): void {
  const toggle = globalShortcut.register('CommandOrControl+Shift+B', () => {
    console.log('[main] hotkey: toggle recording')
    sendRecordingCommand('toggle')
  })
  const showDash = globalShortcut.register('CommandOrControl+Shift+D', () => {
    mainWindow?.show()
    mainWindow?.focus()
  })

  if (!toggle || !showDash) {
    console.warn('[main] one or more global shortcuts failed to register')
  }
}

// Handle OAuth deep links: minutama://auth/callback?code=... (briefos:// kept
// for links issued before the rebrand).
const isAuthLink = (arg: string): boolean => arg.startsWith('minutama://') || arg.startsWith('briefos://')

// A sign-in / password-reset link waits here until the renderer takes it
// (auth:takeDeepLink): the app may be starting, or showing another screen,
// when the link arrives — it must not get lost.
let pendingDeepLink: string | null = null
export function takeDeepLink(take: boolean): string | null {
  const url = pendingDeepLink
  if (take) pendingDeepLink = null
  return url
}

// Windows sends the URL as a second-instance argument.
function handleDeepLink(url: string): void {
  console.log('[main] deep link received')
  pendingDeepLink = url
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.show()
    mainWindow.setAlwaysOnTop(true)
    mainWindow.focus()
    mainWindow.setAlwaysOnTop(false)
    mainWindow.webContents.send('auth:deeplink', url)
  }
}

// Single-instance lock — second launch focuses the existing window.
let isQuitting = false
const gotLock = app.requestSingleInstanceLock()

if (!gotLock) {
  app.quit()
} else {
  // On Windows the deep-link URL arrives as a command-line argument of the
  // second instance (the first instance receives it via second-instance event).
  app.on('second-instance', (_event, argv) => {
    const url = argv.find(isAuthLink)
    if (url) {
      handleDeepLink(url)
    } else if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      // Windows doesn't let a background app take focus: pin on top for a
      // moment so the window really comes to the front.
      mainWindow.setAlwaysOnTop(true)
      mainWindow.focus()
      mainWindow.setAlwaysOnTop(false)
    }
  })

  // Register minutama:// (and legacy briefos://) so the OS routes OAuth callbacks here.
  app.setAsDefaultProtocolClient('minutama')
  app.setAsDefaultProtocolClient('briefos')

  // On macOS the deep link arrives via open-url (not second-instance).
  app.on('open-url', (_event, url) => handleDeepLink(url))

  app.whenReady().then(() => {
    console.log('[main] app ready — APP_ENV:', process.env.APP_ENV ?? 'production')

    // Dev-mode: if launched with a minutama:// URL directly (e.g. from a test),
    // handle it after the window is ready.
    // App started by the link itself (it was closed): keep it for the renderer.
    const startLink = process.argv.find(isAuthLink)
    if (startLink) pendingDeepLink = startLink

    // Dark window frame/title bar to match the dark UI.
    nativeTheme.themeSource = 'dark'
    mainWindow = createMainWindow()
    // Start with Windows (default on): the app must be running to offer notes
    // when a call starts. Starts hidden in the tray.
    if (app.isPackaged) {
      app.setLoginItemSettings({ openAtLogin: getSetting('launchAtStartup') !== false, args: ['--hidden'] })
    }
    // Load the capsule in the background so the first call opens it instantly.
    setTimeout(() => createOverlayWindow(), 1500)

    // Tray owns the Start/Stop menu; pass a callback so it can reflect state.
    createTray({
      showDashboard: () => {
        mainWindow?.show()
        mainWindow?.focus()
      },
      toggleRecording: () => sendRecordingCommand('toggle'),
      openSettings: () => {
        mainWindow?.show()
        mainWindow?.webContents.send('navigate', '/settings')
      },
      quit: () => {
        isQuitting = true
        app.quit()
      }
    })

    // All IPC channels live in ipc.ts; it pulls windows via the getters above.
    registerIpcHandlers()
    try {
      getDatabase().removeEmptyUnfinished()
    } catch (err) {
      console.warn('[main] cleanup of empty calls failed', err)
    }

    // Enforce the audio retention window (deletes old meetings + their files).
    try {
      enforceRetention(getSetting('retentionDays'))
    } catch (err) {
      console.error('[main] retention sweep failed', err)
    }


    registerGlobalShortcuts()

    // Notice calls (a call app takes the mic) and offer to start notes.
    startCallDetector(
      { onCallStart: capsuleOnCallStart, onCallEnd: capsuleOnCallEnd },
      () => getSetting('detectCalls') !== false
    )
    // Calendar: prompt 5 min before a call, and give the call its context.
    startCalendarWatcher({
      getUrl: () => String(getSetting('calendarIcsUrl') || ''),
      isRecording: () => getCapsule().mode === 'recording',
      onSoon: (ev) => {
        if (getSetting('detectCalls') !== false) capsuleOnEventSoon(ev)
      }
    })

    // Auto-update from GitHub Releases (no-op in dev).
    if (app.isPackaged) {
      initAutoUpdater({ isRecording: () => getCapsule().mode === 'recording' })
    }

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = createMainWindow()
      } else {
        mainWindow?.show()
      }
    })
  })

  // Tray app: keep running in the background when all windows are closed.
  app.on('window-all-closed', () => {
    // Intentionally do NOT quit on Windows — Minutama lives in the tray.
  })

  app.on('before-quit', () => {
    isQuitting = true
  })

  app.on('will-quit', () => {
    globalShortcut.unregisterAll()
  })
}

// Re-export so recording flow can flip the tray icon idle/recording.
export { updateTrayState }
