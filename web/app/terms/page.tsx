import type { Metadata } from 'next'
import { LegalPage } from '@/components/LegalPage'
import { HOUR_PACKS, formatUsd } from '@/lib/prices'
import { LEGAL, PLANS } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Terms of Service',
  alternates: { canonical: '/terms' }
}

export default function Terms() {
  return (
    <LegalPage title="Terms of Service" updated="17 November 2026">
      <p>
        These terms apply to the Minutama desktop app and related services provided by {LEGAL.business} (&quot;we&quot;).
        By creating an account you agree to them.
      </p>

      <h2>1. The service</h2>
      <p>
        Minutama records audio on your computer while you take notes, transcribes it and creates AI-generated notes.
        AI output can contain mistakes — please review important notes before relying on or sharing them.
      </p>
      <h3>AI transcription, translation and suggestions</h3>
      <p>
        Live captions, translations, question cards, term explanations, briefs, estimates and emails are generated
        automatically by AI. They are an aid to help you follow the conversation, not a professional or certified
        translation, and they can be incomplete or wrong. We do not guarantee their accuracy. You are responsible for
        checking the information and translations yourself before you rely on them, quote a price, agree to terms or
        send anything to a client. Our liability is limited as described in section 8.
      </p>

      <h2>2. Your account</h2>
      <p>
        You must be at least 16 years old. Keep your sign-in secure; you are responsible for activity in your account.
      </p>

      <h2>3. Recording and consent</h2>
      <p>
        You are responsible for informing meeting participants and for obtaining any consent required by law before
        using Minutama in a conversation. Do not use Minutama where recording is prohibited.
      </p>

      <h2>4. Plans and payment</h2>
      <ul>
        <li>
          Free: {PLANS.free.monthlyHours} hours of calls per calendar month, up to {PLANS.free.maxMeetingMinutes} minutes
          per call.
        </li>
        <li>
          Pro trial: a new account has Pro for its first 7 days, free of charge and without a payment card. After that it
          moves to Free automatically, unless you buy a plan. Nothing is charged and nothing renews.
        </li>
        <li>
          Pro:{PLANS.pro.monthlyHours} hours of calls per calendar month, up to {PLANS.pro.maxMeetingMinutes / 60} hours
          per call, for {PLANS.pro.month} per month or {PLANS.pro.year} per year. Pro Max: {PLANS.max.monthlyHours} hours
          per calendar month, up to {PLANS.max.maxMeetingMinutes / 60} hours per call, for {PLANS.max.month} per month or{' '}
          {PLANS.max.year} per year. Billed in advance through Stripe, renews automatically until cancelled. Yearly plans
          have the same monthly hours. Unused hours do not carry over.
        </li>
        <li>
          Extra hours (Pro and Pro Max): {HOUR_PACKS.map((p) => `${p.hours} hours for ${formatUsd(p.cents)}`).join(', ')}, a
          one-time purchase valid until the end of the calendar month (UTC). When your monthly hours are used up, a call
          already in progress is not cut off for that reason (the limit per call still applies); new calls need more hours
          or a higher plan.
        </li>
        <li>
          You can cancel anytime at <a href="/account">minutama.com/account</a> or in the app (Settings → Plan); your plan
          stays active until the end of the paid period. Apart from the 14-day withdrawal right below, payments are not
          refunded except where required by law.
        </li>
        <li>
          Prices are final prices in US dollars. As a small business under § 19 UStG (German VAT Act) we do not charge
          VAT.
        </li>
        <li>We may change prices with at least 30 days&apos; notice by email; changes apply from your next billing period.</li>
      </ul>

      <h2>5. Right of withdrawal (Widerrufsrecht)</h2>
      <p>
        If you are a consumer, you have the right to withdraw from a paid plan or a purchase of extra hours within 14
        days without giving any reason. The withdrawal period is 14 days from the day the contract is concluded.
      </p>
      <p>
        To exercise it, inform us ({LEGAL.business}, {LEGAL.address}, <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>)
        by a clear statement, for example an email. You may use the model form below, but you don&apos;t have to. It is
        enough to send the statement before the 14 days are over.
      </p>
      <p>
        <strong>Effects of withdrawal.</strong> We refund all payments we received from you for that contract, without
        undue delay and at the latest within 14 days from the day we receive your withdrawal, using the same means of
        payment you used, at no cost to you. We refund the full amount even if you already used the service during the
        14 days.
      </p>
      <h3>Model withdrawal form (Muster-Widerrufsformular)</h3>
      <p>
        To {LEGAL.business}, {LEGAL.address}, {LEGAL.email}:
        <br />
        I/We (*) hereby give notice that I/we (*) withdraw from my/our (*) contract for the following service: ____
        <br />
        Ordered on (*) / received on (*): ____
        <br />
        Name and email address of the account: ____
        <br />
        Date: ____
        <br />
        (*) Delete as appropriate.
      </p>

      <h2>6. Acceptable use</h2>
      <p>
        Do not misuse the service: no attempts to bypass limits, reverse engineer our servers, overload them, or use
        Minutama for unlawful surveillance.
      </p>

      <h2>7. Your content</h2>
      <p>
        Your recordings, transcripts and notes belong to you. You grant us only the rights needed to process them to
        provide the service. See our <a href="/privacy">Privacy Policy</a>.
      </p>

      <h2>8. Liability</h2>
      <p>
        We are liable without limitation for intent and gross negligence and for injury to life, body or health. For
        slight negligence we are liable only for breach of essential contractual obligations, limited to the damage
        typically foreseeable. Liability under the German Product Liability Act is unaffected.
      </p>

      <h2>9. Ending the service</h2>
      <p>
        You can delete your account at any time by writing to <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>. We
        may suspend accounts that seriously breach these terms.
      </p>

      <h2>10. Law</h2>
      <p>
        German law applies, excluding the UN Convention on Contracts for the International Sale of Goods. Mandatory
        consumer protection rules of your country of residence remain unaffected.
      </p>
    </LegalPage>
  )
}
