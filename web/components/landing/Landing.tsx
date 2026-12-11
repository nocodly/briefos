import Link from 'next/link'
import { Logo } from '../Logo'
import { WindowsIcon } from '../Chrome'
import { COPY } from '@/lib/freelancers-i18n'
import { L, type LandingLocale } from '@/lib/landing-i18n'
import { SITE } from '@/lib/site'
import { BRANDS } from './brands'
import { HeroVideo } from './HeroVideo'
import { TryCallButton } from './TryCall'
import { AnimatedChart, AskDemo, Faq, HardQuestionDemo, ShareDemo } from './Demos'
import { Icon } from './Icon'
import { Pricing } from './Pricing'
import { PhoneOnly, SendLinkCard } from '../SendLink'

// Home page — dark, in the Minutama app's design (glass + tangerine), English
// at / and Spanish at /es. Section order follows the agreed wireframe
// (26.11.2026): nav · hero + video · works-with strip · problems · before/after
// charts · 3 steps · 3 zig-zag features + CTA · examples + facts strip ·
// pricing · trust strip · FAQ · CTA band · footer.

function Check({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-accent/15 text-accent-hi">
        <Icon name="check" className="h-3.5 w-3.5" />
      </span>
      <span>{children}</span>
    </li>
  )
}

function SectionHead({ title, sub, label, left }: { title: string; sub?: string; label?: string; left?: boolean }) {
  return (
    <div className={left ? 'max-w-3xl' : 'text-center'}>
      {label && <p className="label-dark mb-4 !text-accent-hi">{label}</p>}
      <h2 className="h-dark">{title}</h2>
      {sub && <p className={`mt-4 max-w-2xl text-[16.5px] leading-relaxed text-t-2 ${left ? '' : 'mx-auto'}`}>{sub}</p>}
    </div>
  )
}

export function Landing({ locale = 'en' }: { locale?: LandingLocale }) {
  const s = L[locale]
  const c = COPY[locale]
  const home = locale === 'es' ? '/es' : '/'
  const faq = [c.faq.items[1], c.faq.items[2], c.faq.items[4], c.faq.items[5]]

  return (
    <div lang={locale} className="night-glow min-h-screen overflow-x-clip text-t-1">
      {/* ── Nav ── */}
      <header className="sticky top-0 z-40 border-b border-white/[.06] bg-night/80 backdrop-blur">
        <nav className="container-x flex h-16 items-center justify-between gap-3">
          <Link href={home} aria-label="Minutama home">
            <Logo dark />
          </Link>
          <div className="hidden items-center gap-7 whitespace-nowrap text-[14px] font-medium text-t-2 lg:flex">
            <a href="#how" className="hover:text-t-1">{s.nav.how}</a>
            <a href="#features" className="hover:text-t-1">{s.nav.features}</a>
            <a href="#pricing" className="hover:text-t-1">{s.nav.pricing}</a>
            <a href="#faq" className="hover:text-t-1">{s.nav.faq}</a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex rounded-full bg-white/[.06] p-0.5 text-[12px] font-semibold">
              {(['en', 'es'] as const).map((l) => (
                <Link
                  key={l}
                  href={l === 'es' ? '/es' : '/'}
                  hrefLang={l}
                  className={`rounded-full px-2.5 py-1 uppercase ${l === locale ? 'bg-white/[.14] text-t-1' : 'text-t-3 hover:text-t-1'}`}
                >
                  {l}
                </Link>
              ))}
            </div>
            <a href={SITE.downloadUrl} aria-label={s.nav.download} className="btn-glow !px-4 !py-2 text-[14px]">
              <WindowsIcon /> <span className="hidden whitespace-nowrap sm:inline">{s.nav.download}</span>
            </a>
          </div>
        </nav>
      </header>

      <main>
        {/* ── Hero: centred promise, then the live call right under it ── */}
        <section className="container-x pb-14 pt-12 text-center sm:pt-16">
          {/* Badge → opens the browser test call */}
          <TryCallButton
            copy={s.tryCall}
            defaultLang="es"
            className="group mx-auto inline-flex max-w-full items-center gap-2.5 rounded-full border border-accent/30 bg-white/[.03] py-1 pl-1 pr-3 text-left text-[13px] text-t-2 transition-colors hover:border-accent/60 hover:bg-white/[.06]"
          >
            <span className="flex-none rounded-full bg-accent/20 px-2.5 py-1 text-[12px] font-semibold text-accent-hi">{s.hero2.badge}</span>
            <span className="truncate">{s.hero2.badgeText}</span>
            <Icon name="arrow" className="h-3.5 w-3.5 flex-none text-t-3 transition-transform group-hover:translate-x-0.5" />
          </TryCallButton>

          <h1 className="mx-auto mt-7 max-w-5xl font-display text-[38px] font-extrabold leading-[1.06] tracking-[-0.035em] sm:text-[60px] lg:text-[68px]">
            {s.hero2.line1}
            <span className="mt-1 block">
              <span className="text-accent-hi">{s.hero2.line2a}</span>{' '}
              {/* Call apps, like a logo in the headline */}
              <span className="inline-flex translate-y-[-0.08em] items-center gap-[0.12em] align-middle text-t-1">
                {[0, 1, 6].map((i) => (
                  <span key={i} className="flex h-[0.95em] w-[0.95em] items-center justify-center rounded-[0.22em] bg-white/[.07]">
                    <svg viewBox="0 0 24 24" className="h-[0.58em] w-[0.58em]" fill="currentColor" aria-label={BRANDS[i].name}>
                      <path d={BRANDS[i].path} />
                    </svg>
                  </span>
                ))}
              </span>
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-[640px] text-[17px] leading-relaxed text-t-2 sm:text-[18.5px]">{s.hero2.sub}</p>

          {/* Two clear actions: install, or try it in the browser first */}
          {/* On a phone the installer is useless: offer to send it to the computer right here. */}
          <PhoneOnly fallback={null}>
            <div className="mt-8">
              <SendLinkCard />
            </div>
          </PhoneOnly>
          <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <PhoneOnly
              fallback={
                <a href={SITE.downloadUrl} className="btn-glow whitespace-nowrap px-6 py-3.5 text-[15px]">
                  <WindowsIcon /> {s.hero2.pillCta}
                </a>
              }
            >
              {null}
            </PhoneOnly>
            <TryCallButton copy={s.tryCall} defaultLang="es" className="btn-soft whitespace-nowrap px-6 py-3.5 text-[15px]">
              <Icon name="phone" className="h-4 w-4 text-accent-hi" /> {s.tryCall.heroButton}
            </TryCallButton>
          </div>

          <p className="mx-auto mt-5 font-mono text-[11px] uppercase tracking-[.04em] text-t-3 sm:text-[11.5px] sm:tracking-[.1em]">{s.hero2.pillText}</p>
          <p className="mx-auto mt-2.5 max-w-[340px] text-[13.5px] text-t-2 sm:max-w-none">
            <Icon name="shield" className="mr-1.5 inline h-4 w-4 -translate-y-px text-accent-hi" />
            {s.hero2.trust}
          </p>

          {/* The product at work: a client call with Minutama on top */}
          <div className="relative mx-auto mt-12 max-w-[620px] text-left lg:[zoom:1.32]">
            <div className="pointer-events-none absolute -inset-10 -z-10 rounded-[40px] bg-[radial-gradient(closest-side,rgba(255,106,61,.14),transparent)]" />
            <HeroVideo
              labels={s.video}
              answer="Un webhook es un aviso de Stripe a tu servidor cuando un pago se completa. Di: “I’d add a Stripe webhook that confirms each booking as soon as the payment succeeds.”"
            />
          </div>
        </section>

        {/* ── Works with ── */}
        <div className="container-x">
          <p className="label-dark text-center">{s.works}</p>
          <div className="marquee mt-6 overflow-hidden border-y border-white/[.06] py-6">
            <div className="flex w-max animate-marquee items-center gap-14 pr-14">
              {[...BRANDS, ...BRANDS].map((b, i) => (
                <span key={`${b.name}${i}`} className="flex items-center gap-2.5 text-t-3" aria-hidden={i >= BRANDS.length}>
                  <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="currentColor" aria-hidden="true">
                    <path d={b.path} />
                  </svg>
                  <span className="whitespace-nowrap text-[15px] font-semibold">{b.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Problems ── */}
        <section className="container-x py-24">
          <SectionHead title={c.problems.title} sub={s.problemsSub} left />
          <div className="mt-14 grid gap-x-10 gap-y-10 md:grid-cols-3">
            {[c.problems.items[0], c.problems.items[1], c.problems.items[5]].map((p) => (
              <div key={p.title} className="border-t border-white/[.1] pt-6 [&:first-child]:border-accent/60">
                <h3 className="font-display text-[21px] font-bold tracking-[-0.01em]">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-t-2">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Before / after ── */}
        <section className="glass-band py-16">
          <div className="container-x grid items-center gap-10 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <h2 className="h-dark">
                {s.band.title1}
                <span className="block">{s.band.title2}</span>
              </h2>
              <ul className="mt-6 space-y-3 text-[15.5px] text-t-2">
                {s.band.checks.map((x) => (
                  <Check key={x}>{x}</Check>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <AnimatedChart label={s.band.without} />
              <Icon name="arrow" className="h-6 w-6 text-t-3" />
              <AnimatedChart label={s.band.with} rising delay={450} />
            </div>
          </div>
        </section>

        {/* ── Try a call now (no install) ── */}
        <section id="try" className="container-x scroll-mt-20 pt-20">
          <div className="relative overflow-hidden rounded-panel border border-white/[.08] bg-[radial-gradient(560px_280px_at_85%_0%,rgba(255,106,61,.14),transparent_70%)] p-6 sm:p-10 lg:p-12">
            <div className="grid items-center gap-8 md:grid-cols-[1.25fr_1fr]">
              <div>
                <p className="label-dark !text-accent-hi">{s.tryCall.eyebrow}</p>
                <h2 className="mt-4 font-display text-[28px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[38px]">{s.tryCall.sectionTitle}</h2>
                <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-t-2">{s.tryCall.sectionSub}</p>
                <ul className="mt-5 space-y-2.5 text-[15px] text-t-2">
                  {s.tryCall.points.map((x) => (
                    <Check key={x}>{x}</Check>
                  ))}
                </ul>
                <TryCallButton copy={s.tryCall} defaultLang="es" className="btn-glow mt-7 whitespace-nowrap px-6 py-3.5 text-[15.5px]">
                  <Icon name="phone" className="h-4 w-4" /> {s.tryCall.button}
                </TryCallButton>
              </div>
              {/* Anna's card */}
              <div className="glass-card mx-auto w-full max-w-sm rounded-panel p-5">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#FFB088,#FF6A3D)] font-display text-[18px] font-bold text-white shadow-[0_0_0_4px_rgba(34,197,94,.35)]">
                    AW
                    <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-night bg-[#22C55E]" />
                  </span>
                  <div>
                    <div className="font-display text-[17px] font-bold">Anna Weber</div>
                    <div className="text-[12.5px] text-t-3">{s.tryCall.anna}</div>
                  </div>
                </div>
                <div className="mt-4 rounded-xl bg-white/[.04] p-3">
                  <div className="text-[14px] font-medium text-t-1">“Have you worked with Stripe before?”</div>
                  <div className="mt-0.5 text-[13.5px] text-[#8FD8F7]">¿Has trabajado antes con Stripe?</div>
                  <div className="mt-2 text-[12px] text-t-2">
                    <b className="text-[#F5A524]">Stripe</b> — servicio de pagos online
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-center gap-[3px]">
                  {[0.4, 0.7, 1, 0.6, 0.9, 0.5, 0.8, 0.45, 0.75, 0.55, 0.9, 0.4].map((h, i) => (
                    <span
                      key={i}
                      className="w-[4px] origin-bottom rounded-full bg-[#22C55E]/80"
                      style={{ height: `${h * 22}px`, animation: `hero-bar ${0.7 + (i % 4) * 0.15}s ease-in-out ${i * 60}ms infinite` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 3 steps ── */}
        <section id="how" className="container-x scroll-mt-20 py-24">
          <SectionHead title={s.steps.title} sub={s.steps.sub} left />
          <ol className="mt-14 grid gap-x-10 gap-y-10 md:grid-cols-3">
            {s.steps.items.map((st, i) => (
              <li key={st.title} className="border-t border-white/[.1] pt-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[12px] text-accent-hi">0{i + 1}</span>
                  <Icon name={['cursor', 'gear', 'done'][i]} className="h-5 w-5 text-t-3" />
                </div>
                <h3 className="mt-3 font-display text-[21px] font-bold tracking-[-0.01em]">{st.title}</h3>
                <p className="mt-2 max-w-[300px] text-[15px] leading-relaxed text-t-2">{st.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ── Features (zig-zag) ── */}
        <section id="features" className="container-x scroll-mt-20 space-y-20 pb-24">
          <p className="label-dark -mb-8 !text-accent-hi">{s.nav.features}</p>
          {s.features.map((f, i) => {
            const pic =
              i === 0 ? (
                <HardQuestionDemo clientLabel={s.video.client} hintLabel={s.demo.hint} />
              ) : i === 1 ? (
                <AskDemo askLabel={s.demo.ask} />
              ) : (
                <ShareDemo
                  title={s.pics.notesTitle}
                  ready={s.pics.notesReady}
                  notes={s.pics.notes}
                  task={s.pics.task}
                  due={s.pics.due}
                  share={s.demo.share}
                />
              )
            return (
              <div key={f.title} className="grid items-center gap-10 md:grid-cols-2 lg:gap-16">
                <div className={i === 1 ? 'md:order-2' : ''}>{pic}</div>
                <div className={i === 1 ? 'md:order-1' : ''}>
                  <h3 className="font-display text-[28px] font-bold leading-[1.1] tracking-[-0.02em]">{f.title}</h3>
                  <ul className="mt-5 space-y-3 text-[15.5px] text-t-2">
                    {f.checks.map((x) => (
                      <Check key={x}>{x}</Check>
                    ))}
                  </ul>
                </div>
              </div>
            )
          })}
          <div className="text-center">
            <a href={SITE.downloadUrl} className="btn-glow whitespace-nowrap px-5 py-3 text-[14px] sm:px-8 sm:py-3.5 sm:text-[15.5px]">
              <WindowsIcon /> {s.featuresCta}
            </a>
          </div>
        </section>

        {/* ── Examples + facts ── */}
        <section className="glass-band py-20">
          <div className="container-x">
            <SectionHead title={s.examples.title} sub={s.examples.sub} />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {s.examples.cards.map((x) => (
                <div key={x.q} className="glass-card flex flex-col rounded-panel p-6">
                  <p className="text-[16px] font-medium leading-snug text-t-1">“{x.q}”</p>
                  <p className="mt-3 flex-1 text-[14px] leading-relaxed text-t-2">{x.a}</p>
                  <p className="mt-5 flex items-center gap-2.5 border-t border-white/[.07] pt-4 font-mono text-[11.5px] uppercase tracking-[.1em] text-t-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/[.07] font-display text-[11px] font-bold normal-case tracking-normal text-accent-pale">{x.who}</span>
                    {s.examples.label} · {x.role}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-14 grid items-center gap-8 border-t border-white/[.08] pt-10 sm:grid-cols-3 lg:grid-cols-[1.1fr_1fr_1fr_1fr]">
              <div className="rounded-xl border border-white/[.07] bg-night-3 p-4 text-[12.5px] sm:col-span-3 lg:col-span-1">
                <div className="text-t-3">{s.video.client}</div>
                <div className="font-medium text-t-1">Could you send the estimate by Friday?</div>
                <div className="text-[#8FD8F7]">¿Podrías enviar el presupuesto el viernes?</div>
              </div>
              {s.examples.facts.map(([n, l]) => (
                <div key={l} className="sm:text-center lg:border-l lg:border-white/[.08] lg:pl-6 lg:text-left">
                  <div className="font-display text-[40px] font-bold leading-none tracking-[-0.03em] text-t-1">{n}</div>
                  <div className="mt-2 max-w-[180px] text-[13px] leading-snug text-t-3 sm:mx-auto lg:mx-0">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Pricing ── */}
        <section id="pricing" className="container-x scroll-mt-20 py-24">
          <SectionHead title={c.pricing.title} sub={c.pricing.sub} label={s.nav.pricing} />
          <Pricing downloadUrl={SITE.downloadUrl} copy={c.pricing} />
        </section>

        {/* ── Trust strip ── */}
        <div className="container-x">
          <div className="grid gap-6 border-y border-white/[.08] py-8 sm:grid-cols-2 lg:grid-cols-4">
            {s.trust.map(([title, text], i) => (
              <div key={title} className="flex items-start gap-3">
                <Icon name={['shield', 'refresh', 'lock', 'headset'][i]} className="mt-0.5 h-5 w-5 flex-none text-accent-hi" />
                <div>
                  <div className="text-[14px] font-semibold text-t-1">{title}</div>
                  <div className="text-[12.5px] text-t-3">{text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── FAQ ── */}
        <section id="faq" className="container-x max-w-3xl scroll-mt-20 py-24">
          <SectionHead title={s.faqTitle} />
          <Faq items={faq} />
        </section>

        {/* ── CTA band ── */}
        <section className="container-x pb-16">
          <div className="relative overflow-hidden rounded-panel border border-white/[.08] bg-night-2 bg-[radial-gradient(700px_260px_at_100%_100%,rgba(255,106,61,.16),transparent_70%)] px-7 py-10 sm:px-12 sm:py-12">
            <div className="flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
              <div>
                <h2 className="font-display text-[30px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[38px]">{c.final.title}</h2>
                <p className="mt-3 text-[16px] text-t-2">{c.final.sub}</p>
              </div>
              <a href={SITE.downloadUrl} className="btn-glow flex-none whitespace-nowrap px-5 py-3 text-[14px] sm:px-7 sm:py-3.5 sm:text-[15.5px]">
                <WindowsIcon className="h-4 w-4 flex-none" /> {c.final.cta}
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/[.06]">
        <div className="container-x flex flex-col items-center justify-between gap-5 py-8 text-[13.5px] text-t-3 md:flex-row">
          <Logo dark />
          <div className="flex flex-wrap justify-center gap-x-7 md:gap-y-2">
            <Link href={s.footer.glossaryHref} className="inline-flex min-h-11 items-center hover:text-t-1 md:min-h-0">{s.footer.glossary}</Link>
            <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-t-1 md:min-h-0">{s.footer.privacy}</Link>
            <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-t-1 md:min-h-0">{s.footer.terms}</Link>
            <Link href="/impressum" className="inline-flex min-h-11 items-center hover:text-t-1 md:min-h-0">{s.footer.impressum}</Link>
            <Link href="/account" className="inline-flex min-h-11 items-center hover:text-t-1 md:min-h-0">{s.footer.cancel}</Link>
          </div>
          <div className="flex items-center gap-2">
            {(
              [
                ['mail', `mailto:${SITE.email}`, s.footer.mail],
                ['download', SITE.downloadUrl, s.footer.download],
                ['user', '/account', s.footer.account]
              ] as const
            ).map(([icon, href, label]) => (
              <a key={icon} href={href} aria-label={label} title={label} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[.06] text-t-2 hover:bg-white/[.12] hover:text-t-1">
                <Icon name={icon} className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
        <div className="container-x pb-8 text-center text-[12.5px] text-t-3 md:text-left">© {new Date().getFullYear()} Minutama</div>
      </footer>
    </div>
  )
}
