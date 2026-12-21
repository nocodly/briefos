'use client'

import { useEffect, useRef, useState } from 'react'
import { isPhone } from '@/components/SendLink'

// After a click on any "Download" button (computer only — phones get the
// SendLink dialog instead) the download starts as usual and this panel shows
// what comes next. Its main job: the "Windows protected your PC" SmartScreen
// screen, which stops many first-time installs until our installer is signed.
// The two buttons to press are shown on a small picture of that screen, with
// the labels Windows uses in the visitor's language.

const TEXT = {
  en: {
    title: 'Your download has started',
    step1: 'Open Minutama-Setup.exe from your browser’s downloads.',
    step2: 'If Windows shows this blue screen, press these two buttons:',
    why: 'This is normal for new apps: our code-signing certificate is on the way. Minutama installs no drivers.',
    step3: 'Sign in, and in your next call press Ctrl+Shift+B.',
    again: 'Download didn’t start? Try again',
    close: 'Close',
    winTitle: 'Windows protected your PC',
    winBody: 'Microsoft Defender SmartScreen prevented an unrecognized app from starting.',
    more: 'More info',
    run: 'Run anyway',
    dont: 'Don’t run'
  },
  es: {
    title: 'La descarga ha empezado',
    step1: 'Abre Minutama-Setup.exe desde las descargas del navegador.',
    step2: 'Si Windows muestra esta pantalla azul, pulsa estos dos botones:',
    why: 'Es normal en apps nuevas: nuestro certificado de firma de código está en camino. Minutama no instala drivers.',
    step3: 'Inicia sesión y en tu próxima llamada pulsa Ctrl+Shift+B.',
    again: '¿No empezó la descarga? Inténtalo de nuevo',
    close: 'Cerrar',
    winTitle: 'Windows protegió su PC',
    winBody: 'Microsoft Defender SmartScreen impidió el inicio de una aplicación no reconocida.',
    more: 'Más información',
    run: 'Ejecutar de todas formas',
    dont: 'No ejecutar'
  },
  pt: {
    title: 'O download começou',
    step1: 'Abra o Minutama-Setup.exe nos downloads do navegador.',
    step2: 'Se o Windows mostrar esta tela azul, clique nestes dois botões:',
    why: 'É normal em apps novos: nosso certificado de assinatura de código está a caminho. O Minutama não instala drivers.',
    step3: 'Entre na sua conta e, na próxima chamada, pressione Ctrl+Shift+B.',
    again: 'O download não começou? Tente de novo',
    close: 'Fechar',
    winTitle: 'O Windows protegeu o computador',
    winBody: 'O Microsoft Defender SmartScreen impediu que um aplicativo não reconhecido fosse iniciado.',
    more: 'Mais informações',
    run: 'Executar assim mesmo',
    dont: 'Não executar'
  }
}

type Lang = keyof typeof TEXT
const langNow = (): Lang => {
  const p = typeof location !== 'undefined' ? location.pathname : '/'
  return p.startsWith('/es') ? 'es' : p.startsWith('/pt') ? 'pt' : 'en'
}

function Badge({ n, at = '-right-2.5 -top-2.5' }: { n: number; at?: string }) {
  return (
    <span className={`absolute ${at} flex h-6 w-6 items-center justify-center rounded-full bg-[#FF6A3D] text-[12px] font-bold text-white shadow-md`}>
      {n}
    </span>
  )
}

/** A small picture of the SmartScreen screen with the two buttons to press. */
function SmartScreenPicture({ t }: { t: (typeof TEXT)[Lang] }) {
  return (
    <div aria-hidden="true" className="mt-3 select-none rounded-[10px] bg-[#0063B1] p-4 font-sans text-white">
      <p className="text-[17px] font-semibold leading-tight">{t.winTitle}</p>
      <p className="mt-2 text-[12px] leading-snug text-white/85">{t.winBody}</p>
      <span className="relative mt-2 inline-block rounded-[4px] px-1 text-[12.5px] underline outline outline-2 outline-offset-2 outline-[#FF6A3D]">
        {t.more}
        <Badge n={1} at="-right-9 top-1/2 -translate-y-1/2" />
      </span>
      <div className="mt-4 flex justify-end gap-2 text-[12px]">
        <span className="relative rounded-[3px] border border-white/90 px-3 py-1.5 outline outline-2 outline-offset-2 outline-[#FF6A3D]">
          {t.run}
          <Badge n={2} />
        </span>
        <span className="rounded-[3px] bg-white/15 px-3 py-1.5">{t.dont}</span>
      </div>
    </div>
  )
}

export function AfterDownload() {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const closeRef = useRef<HTMLButtonElement>(null)
  const t = TEXT[langNow()]

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || !/Minutama-Setup\.exe/i.test(a.href) || isPhone()) return
      // The download goes ahead as usual; the panel only explains what's next.
      setUrl(a.href)
      setOpen(true)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="ad-title" className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={() => setOpen(false)}>
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[24px] bg-[#17181D] p-6 text-[#F3F1EC] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <h2 id="ad-title" className="font-display text-[24px] font-bold leading-tight">
            {t.title}
          </h2>
          <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label={t.close} className="-mr-2 -mt-1 rounded-full px-3 py-1 text-[22px] text-[#B4B1AB]">
            ×
          </button>
        </div>
        <ol className="mt-4 space-y-4 text-[15px] leading-relaxed text-[#D9D6D0]">
          {[t.step1, t.step2, t.step3].map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-[#F3F1EC] text-[12px] font-bold text-[#17181D]">{i + 1}</span>
              <div className="min-w-0 flex-1">
                {s}
                {i === 1 && (
                  <>
                    <SmartScreenPicture t={t} />
                    <p className="mt-2 text-[13px] text-[#9A978F]">{t.why}</p>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
        {url && (
          <a href={url} className="mt-5 inline-block text-[13.5px] text-[#B4B1AB] underline underline-offset-2">
            {t.again}
          </a>
        )}
      </div>
    </div>
  )
}
