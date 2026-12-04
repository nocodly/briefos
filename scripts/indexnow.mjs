// Tells Bing (and the search engines that share IndexNow, which also feed
// ChatGPT and Copilot search) that pages of minutama.com changed. Run after a
// website deploy:  node scripts/indexnow.mjs
const KEY = '96596ed8f9f3ea48fce07c5c23fd2db6'
const HOST = 'minutama.com'

const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text()
const urls = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))]
const keyOk = (await (await fetch(`https://${HOST}/${KEY}.txt`)).text()).trim() === KEY
if (!keyOk) throw new Error('The IndexNow key file is not live yet. Deploy the website first.')
const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls })
})
console.log(`IndexNow: ${r.status} for ${urls.length} pages`)
