'use client'

import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import type { Locale } from '@/lib/locales'

// Mac / mobile waitlist. Inserts into public.waitlist (insert-only RLS: the
// public key can add an email but never read the list).

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null

const TEXT: Record<Locale, { email: string; placeholder: string; join: string; joining: string; error: string; done: (app: string) => string; mobile: string }> = {
  en: {
    email: 'Email',
    placeholder: 'you@company.com',
    join: 'Notify me',
    joining: 'Joining…',
    error: 'Something went wrong, please try again.',
    done: (app) => `You're on the list — we'll email you when the ${app} app is ready.`,
    mobile: 'mobile'
  },
  es: {
    email: 'Email',
    placeholder: 'tu@empresa.com',
    join: 'Avísame',
    joining: 'Enviando…',
    error: 'Algo salió mal, inténtalo de nuevo.',
    done: (app) => `Estás en la lista: te escribiremos cuando la app para ${app} esté lista.`,
    mobile: 'móvil'
  },
  pt: {
    email: 'E-mail',
    placeholder: 'voce@empresa.com',
    join: 'Avise-me',
    joining: 'Enviando…',
    error: 'Algo deu errado, tente de novo.',
    done: (app) => `Você está na lista: vamos escrever quando o app para ${app} estiver pronto.`,
    mobile: 'celular'
  }
}

export function Waitlist({ platform = 'mac', compact = false, locale = 'en' }: { platform?: 'mac' | 'ios' | 'android'; compact?: boolean; locale?: Locale }) {
  const t = TEXT[locale]
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) {
      setState('error')
      return
    }
    setState('sending')
    const { error } = await supabase.from('waitlist').insert({ email: email.trim().toLowerCase(), platform })
    // 23505 = already on the list — that's a success for the visitor.
    if (error && error.code !== '23505') {
      console.error('[waitlist]', error.message)
      setState('error')
      return
    }
    setState('done')
  }

  if (state === 'done') {
    return (
      <p className="text-[14px] font-medium text-ink-2" role="status">
        ✓ {t.done(platform === 'mac' ? 'Mac' : t.mobile)}
      </p>
    )
  }

  return (
    <form onSubmit={submit} className={`flex w-full gap-2 ${compact ? 'max-w-sm' : 'max-w-md'}`}>
      <label htmlFor={`wl-${platform}`} className="sr-only">
        {t.email}
      </label>
      <input
        id={`wl-${platform}`}
        type="email"
        required
        maxLength={200}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={t.placeholder}
        className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-[14px] outline-none focus:border-ink"
      />
      <button type="submit" disabled={state === 'sending'} className="btn-ghost !py-2.5 text-[14px] disabled:opacity-60">
        {state === 'sending' ? t.joining : t.join}
      </button>
      {state === 'error' && (
        <span className="sr-only" role="alert">
          {t.error}
        </span>
      )}
    </form>
  )
}
