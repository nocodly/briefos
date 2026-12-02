import { ApiError, adminClient, json, requireEnv, serve } from '../_shared/http.ts'

// =============================================================================
// POST /send-link   { email, lang?: 'en' | 'es' }
// Visitors on a phone can't install the Windows app, so we email them the
// download link for later. The address is used for this one email and is not
// stored; only hashes are kept for a short time to stop abuse.
// Deployed without JWT check: visitors have no account.
// =============================================================================

const ALLOWED_ORIGINS = ['https://minutama.com', 'https://www.minutama.com']
const PER_IP_DAY = 3
const PER_EMAIL_DAY = 2
const SITE_DAY = 300
const FROM = Deno.env.get('LINK_FROM') ?? 'Minutama <hello@minutama.com>'
const LINK = 'https://minutama.com/download?from=email'
const EMAIL_RE = /^[^\s@<>()"',;:]{1,64}@[^\s@<>()"',;:]{1,190}\.[a-z]{2,24}$/i

const TEXT = {
  en: {
    subject: 'Your Minutama download link',
    hi: 'Here is the link you asked for. Open it on your Windows computer:',
    button: 'Download Minutama for Windows',
    note: 'Free: 3 hours of calls a month. Live translation, term hints and notes after every call. No bot joins your call.',
    why: 'You get this email because someone entered this address on minutama.com. We do not store it and will not write again.'
  },
  es: {
    subject: 'Tu enlace para descargar Minutama',
    hi: 'Aquí tienes el enlace que pediste. Ábrelo en tu ordenador con Windows:',
    button: 'Descargar Minutama para Windows',
    note: 'Gratis: 3 horas de llamadas al mes. Traducción en vivo, explicación de términos y notas después de cada llamada. Ningún bot entra en tu llamada.',
    why: 'Recibes este correo porque alguien escribió esta dirección en minutama.com. No la guardamos y no volveremos a escribirte.'
  }
}

const enc = new TextEncoder()
async function hash(s: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(requireEnv('SUPABASE_SERVICE_ROLE_KEY')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(s)))
  return Array.from(sig.slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('')
}

export function emailHtml(lang: 'en' | 'es'): string {
  const t = TEXT[lang]
  return `<!doctype html><html><body style="margin:0;background:#F6F2EA;font-family:Arial,Helvetica,sans-serif;color:#15171C">
<div style="max-width:520px;margin:0 auto;padding:32px 20px">
<div style="font-size:22px;font-weight:bold">Minutama</div>
<p style="font-size:16px;line-height:1.5;margin:24px 0">${t.hi}</p>
<p style="margin:28px 0"><a href="${LINK}" style="background:#FF6A3D;color:#fff;text-decoration:none;padding:14px 24px;border-radius:999px;font-weight:bold;font-size:16px;display:inline-block">${t.button}</a></p>
<p style="font-size:14px;line-height:1.5;color:#4A4F5C">${t.note}</p>
<p style="font-size:13px;color:#4A4F5C;word-break:break-all">${LINK}</p>
<p style="font-size:12px;line-height:1.5;color:#8A8F9C;margin-top:32px">${t.why}</p>
</div></body></html>`
}

serve(async (req) => {
  if (!ALLOWED_ORIGINS.includes(req.headers.get('origin') ?? '')) throw new ApiError(403, 'origin', 'Not allowed.')
  const raw = await req.text()
  if (raw.length > 500) throw new ApiError(400, 'bad_request', 'Too long.')
  let b: { email?: unknown; lang?: unknown } | null
  try {
    b = JSON.parse(raw)
  } catch {
    throw new ApiError(400, 'bad_request', 'Expected JSON body.')
  }
  const email = String(b?.email ?? '').trim().toLowerCase()
  if (!EMAIL_RE.test(email)) throw new ApiError(400, 'bad_email', 'Please check the email address.')
  const lang = b?.lang === 'es' ? 'es' : 'en'

  const db = adminClient()
  const ip = (req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for') ?? 'unknown').split(',')[0].trim()
  const [ipHash, emailHash] = await Promise.all([hash(`ip:${ip}`), hash(`email:${email}`)])
  const day = new Date(Date.now() - 86_400_000).toISOString()
  await db.from('web_link_requests').delete().lt('created_at', new Date(Date.now() - 2 * 86_400_000).toISOString())
  const count = (col?: string, val?: string) => {
    let q = db.from('web_link_requests').select('id', { count: 'exact', head: true }).gte('created_at', day)
    if (col) q = q.eq(col, val)
    return q.then((r) => r.count ?? 0)
  }
  const [byIp, byEmail, all] = await Promise.all([count('ip_hash', ipHash), count('email_hash', emailHash), count()])
  if (byIp >= PER_IP_DAY || byEmail >= PER_EMAIL_DAY || all >= SITE_DAY) {
    throw new ApiError(429, 'too_many', 'We already sent the link. Please check your inbox and spam folder.')
  }
  const { error } = await db.from('web_link_requests').insert({ ip_hash: ipHash, email_hash: emailHash })
  if (error) throw new Error(`web_link_requests insert failed: ${error.message}`)

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${requireEnv('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: [email],
      subject: TEXT[lang].subject,
      html: emailHtml(lang),
      text: `${TEXT[lang].hi}\n\n${LINK}\n\n${TEXT[lang].note}\n\n${TEXT[lang].why}`
    })
  })
  if (!res.ok) {
    console.error('[send-link] resend error', res.status, (await res.text()).slice(0, 300))
    throw new ApiError(502, 'send_failed', 'Could not send the email. Please try again later.')
  }
  return json({ ok: true })
})
