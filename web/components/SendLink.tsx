'use client'

import { useEffect, useRef, useState } from 'react'
import { hit } from '@/lib/hits'

// On a phone the Windows installer is useless: download buttons open this
// dialog instead, and we email the link so the visitor installs it later on
// their computer (supabase/functions/send-link).

const TEXT = {
  en: {
    title: 'Minutama runs on Windows',
    body: 'You’re on a phone. Get the link by email and install it on your computer later.',
    placeholder: 'you@email.com',
    send: 'Email me the link',
    sending: 'Sending…',
    done: 'Sent! Open the email on your Windows computer.',
    error: 'Something went wrong. Please try again.',
    note: 'One email only. We don’t store your address.',
    close: 'Close'
  },
  es: {
    title: 'Minutama funciona en Windows',
    body: 'Estás en el móvil. Recibe el enlace por correo e instálalo luego en tu ordenador.',
    placeholder: 'tu@correo.com',
    send: 'Enviarme el enlace',
    sending: 'Enviando…',
    done: '¡Enviado! Abre el correo en tu ordenador con Windows.',
    error: 'Algo salió mal. Inténtalo de nuevo.',
    note: 'Un solo correo. No guardamos tu dirección.',
    close: 'Cerrar'
  }
}

export const isPhone = () => typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)

export function SendLink() {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const lang: 'en' | 'es' = typeof location !== 'undefined' && location.pathname.startsWith('/es') ? 'es' : 'en'
  const t = TEXT[lang]

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || !/Minutama-Setup\.exe/i.test(a.href) || !isPhone()) return
      e.preventDefault()
      e.stopPropagation()
      hit('send_link')
      setState('idle')
      setOpen(true)
    }
    // Capture phase: runs before the download counter and the browser.
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])
  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 50)
  }, [open])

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
      setState('done')
    } catch {
      setMsg(t.error)
      setState('error')
    }
  }

  if (!open) return null
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="sl-title" className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={() => setOpen(false)}>
      <div className="w-full max-w-md rounded-[24px] bg-[#17181D] p-6 text-[#F3F1EC] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <h2 id="sl-title" className="font-display text-[24px] font-bold leading-tight">{t.title}</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="-mr-2 -mt-1 rounded-full px-3 py-1 text-[22px] text-[#B4B1AB]">×</button>
        </div>
        {state === 'done' ? (
          <p className="mt-4 text-[16px] font-medium text-[#34D27B]" role="status">✓ {t.done}</p>
        ) : (
          <>
            <p className="mt-2 text-[15px] leading-relaxed text-[#B4B1AB]">{t.body}</p>
            <form onSubmit={submit} className="mt-5 flex flex-col gap-3">
              <label htmlFor="sl-email" className="sr-only">Email</label>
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
                className="w-full rounded-full border border-white/15 bg-white/5 px-5 py-3.5 text-[16px] text-white outline-none placeholder:text-[#807D78] focus:border-[#FF6A3D]"
              />
              <button type="submit" disabled={state === 'sending'} className="btn-glow w-full py-3.5 text-[16px] disabled:opacity-60">
                {state === 'sending' ? t.sending : t.send}
              </button>
              {state === 'error' && <p className="text-[14px] text-[#FF8F6B]" role="alert">{msg}</p>}
              <p className="text-center text-[12.5px] text-[#807D78]">{t.note}</p>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
