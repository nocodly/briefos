'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { hit } from '@/lib/hits'

// On a phone the Windows installer is useless: download buttons open this
// dialog instead, and we email the link so the visitor installs it later on
// their computer (supabase/functions/send-link).

const TEXT = {
  en: {
    title: 'Minutama runs on Windows',
    body: 'You’re on a phone. Get the link by email and install it on your computer later.',
    inlineTitle: 'On your phone? Send Minutama to your computer',
    inlineBody: 'Minutama runs on Windows. Get the download link by email, or send it to yourself in Telegram or WhatsApp.',
    placeholder: 'you@email.com',
    send: 'Email me the link',
    sending: 'Sending…',
    done: 'Sent! Open the email on your Windows computer.',
    error: 'Something went wrong. Please try again.',
    note: 'One email only. We don’t store your address.',
    or: 'or',
    share: 'Send to myself',
    copied: 'Link copied. Paste it into a chat with yourself.',
    shareText: 'Minutama for my Windows computer:',
    close: 'Close'
  },
  es: {
    title: 'Minutama funciona en Windows',
    body: 'Estás en el móvil. Recibe el enlace por correo e instálalo luego en tu ordenador.',
    inlineTitle: '¿Estás en el móvil? Envía Minutama a tu ordenador',
    inlineBody: 'Minutama funciona en Windows. Recibe el enlace por correo o envíatelo por Telegram o WhatsApp.',
    placeholder: 'tu@correo.com',
    send: 'Enviarme el enlace',
    sending: 'Enviando…',
    done: '¡Enviado! Abre el correo en tu ordenador con Windows.',
    error: 'Algo salió mal. Inténtalo de nuevo.',
    note: 'Un solo correo. No guardamos tu dirección.',
    or: 'o',
    share: 'Enviármelo',
    copied: 'Enlace copiado. Pégalo en un chat contigo mismo.',
    shareText: 'Minutama para mi ordenador con Windows:',
    close: 'Cerrar'
  }
}

type Lang = keyof typeof TEXT
const SHARE_URL = 'https://minutama.com/download?from=share'
const langNow = (): Lang => (typeof location !== 'undefined' && location.pathname.startsWith('/es') ? 'es' : 'en')

const noop = () => () => {}

export const isPhone = () => typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)

/** Email form + "send to myself" share. Used in the phone dialog and inline in the hero. */
export function SendLinkForm({ autoFocus = false }: { autoFocus?: boolean }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  const [copied, setCopied] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const lang = langNow()
  const t = TEXT[lang]

  useEffect(() => {
    if (autoFocus) setTimeout(() => input.current?.focus(), 50)
  }, [autoFocus])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('sending')
    try {
      const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/send-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ email: email.trim(), lang })
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) {
        setMsg(j?.error?.message ?? t.error)
        setState('error')
        return
      }
      hit('link_sent')
      setState('done')
    } catch {
      setMsg(t.error)
      setState('error')
    }
  }

  // Native share sheet (Telegram, WhatsApp, notes…); copy the link where there is none.
  const share = async () => {
    hit('share')
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Minutama', text: t.shareText, url: SHARE_URL })
        return
      }
      await navigator.clipboard.writeText(SHARE_URL)
      setCopied(true)
    } catch {
      /* closed the share sheet */
    }
  }

  if (state === 'done') {
    return (
      <p className="text-[16px] font-medium text-[#34D27B]" role="status">
        ✓ {t.done}
      </p>
    )
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label htmlFor="sl-email" className="sr-only">
        Email
      </label>
      <input
        ref={input}
        id="sl-email"
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        maxLength={200}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={t.placeholder}
        className="w-full rounded-full border border-white/15 bg-white/5 px-5 py-3.5 text-[16px] text-white outline-none placeholder:text-[#8C8984] focus:border-[#FF6A3D]"
      />
      <button type="submit" disabled={state === 'sending'} className="btn-glow w-full py-3.5 text-[16px] disabled:opacity-60">
        {state === 'sending' ? t.sending : t.send}
      </button>
      {state === 'error' && (
        <p className="text-[14px] text-[#FF8F6B]" role="alert">
          {msg}
        </p>
      )}
      <div className="flex items-center gap-3 text-[12.5px] text-[#8C8984]">
        <span className="h-px flex-1 bg-white/10" />
        {t.or}
        <span className="h-px flex-1 bg-white/10" />
      </div>
      <button type="button" onClick={() => void share()} className="btn-soft w-full py-3.5 text-[16px]">
        {t.share}
      </button>
      <p className="text-center text-[12.5px] text-[#8C8984]" role="status">
        {copied ? t.copied : t.note}
      </p>
    </form>
  )
}

/** On a phone: show the send-to-computer card in place of the download buttons. */
export function PhoneOnly({ children, fallback }: { children: React.ReactNode; fallback: React.ReactNode }) {
  // false on the server and during hydration, the real answer right after.
  const phone = useSyncExternalStore(noop, isPhone, () => false)
  return <>{phone ? children : fallback}</>
}

export function SendLinkCard() {
  const t = TEXT[langNow()]
  return (
    <div className="mx-auto w-full max-w-[420px] rounded-[20px] border border-white/10 bg-white/[.04] p-5 text-left">
      <h2 className="font-display text-[19px] font-semibold leading-snug text-[#F3F1EC]">{t.inlineTitle}</h2>
      <p className="mb-4 mt-1.5 text-[14.5px] leading-relaxed text-[#B4B1AB]">{t.inlineBody}</p>
      <SendLinkForm />
    </div>
  )
}

export function SendLink() {
  const [open, setOpen] = useState(false)
  const t = TEXT[langNow()]

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || !/Minutama-Setup\.exe/i.test(a.href) || !isPhone()) return
      e.preventDefault()
      e.stopPropagation()
      hit('send_link')
      setOpen(true)
    }
    // Capture phase: runs before the download counter and the browser.
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  if (!open) return null
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="sl-title" className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={() => setOpen(false)}>
      <div className="w-full max-w-md rounded-[24px] bg-[#17181D] p-6 text-[#F3F1EC] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <h2 id="sl-title" className="font-display text-[24px] font-bold leading-tight">
            {t.title}
          </h2>
          <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="-mr-2 -mt-1 rounded-full px-3 py-1 text-[22px] text-[#B4B1AB]">
            ×
          </button>
        </div>
        <p className="mb-5 mt-2 text-[15px] leading-relaxed text-[#B4B1AB]">{t.body}</p>
        <SendLinkForm autoFocus />
      </div>
    </div>
  )
}
