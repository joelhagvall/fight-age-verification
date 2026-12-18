import { defaultLocale, dictionaries, type Locale } from '#/i18n'

export const SITE_ORIGIN = 'https://fightageverification.com'

export const MARKDOWN_ROUTE_PATHS: Readonly<Record<string, string>> = {
  '/': '/index.md',
  '/about': '/about.md',
  '/contact': '/contact.md',
  '/privacy': '/privacy.md',
}

const MD_TO_PAGE: Readonly<Record<string, string>> = {
  '/index.md': '/',
  '/about.md': '/about',
  '/contact.md': '/contact',
  '/privacy.md': '/privacy',
}

export function normalizePathname(raw: string): string {
  const cleaned = raw.replace(/\/{2,}/g, '/').replace(/\/+$/, '')
  return cleaned || '/'
}

export function resolveLocaleFromUrl(url: URL): Locale {
  return url.searchParams.get('lang') === 'sv' ? 'sv' : defaultLocale
}

export function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false
  let mdQ = -1
  let htmlQ = -1
  for (const part of accept.split(',')) {
    const [rawType, ...params] = part.trim().split(';')
    const type = (rawType ?? '').trim().toLowerCase()
    let q = 1
    for (const p of params) {
      const m = /^q=([0-9.]+)$/i.exec(p.trim())
      if (m) q = Number(m[1])
    }
    if (type === 'text/markdown') mdQ = Math.max(mdQ, q)
    else if (type === 'text/html') htmlQ = Math.max(htmlQ, q)
  }
  return mdQ > 0 && mdQ >= htmlQ
}

export function prefersHtmlOnNotFound(accept: string | null): boolean {
  if (!accept) return false
  let htmlQ = -1
  let mdQ = -1
  for (const part of accept.split(',')) {
    const [rawType, ...params] = part.trim().split(';')
    const type = (rawType ?? '').trim().toLowerCase()
    let q = 1
    for (const p of params) {
      const m = /^q=([0-9.]+)$/i.exec(p.trim())
      if (m) q = Number(m[1])
    }
    if (type === 'text/html') htmlQ = Math.max(htmlQ, q)
    else if (type === 'text/markdown') mdQ = Math.max(mdQ, q)
  }
  return htmlQ > 0 && htmlQ > mdQ
}

export function pagePathForMarkdown(pathname: string): string | null {
  return MD_TO_PAGE[pathname] ?? null
}

export function renderPageMarkdown(pathname: string, locale: Locale): string | null {
  const t = dictionaries[locale]
  if (pathname === '/') {
    const defItems = t.definition.items.map((item) => `- ${item}`).join('\n')
    const spreadItems = t.spread.items
      .map((item) => `- **${item.label}:** ${item.text}`)
      .join('\n')
    const issueItems = t.issue.items
      .map((item) => `- **${item.label}:** ${item.text}`)
      .join('\n')
    const faqItems = t.questions.items
      .map((item) => `### ${item.question}\n\n${item.answer}`)
      .join('\n\n')

    return `# ${t.hero.title}

> ${t.hero.lead}

- Site: ${SITE_ORIGIN}/
- Swedish version: ${SITE_ORIGIN}/?lang=sv
- About: ${SITE_ORIGIN}/about
- Contact: ${SITE_ORIGIN}/contact
- Privacy: ${SITE_ORIGIN}/privacy
- Agent overview: ${SITE_ORIGIN}/llms.txt

## ${t.definition.title}

${t.definition.lead}

${defItems}

## ${t.spread.title}

${t.spread.lead}

${spreadItems}

${t.spread.adult}

## ${t.issue.title}

${t.issue.lead}

${issueItems}

## ${t.questions.title}

${faqItems}
`
  }

  if (pathname === '/about') {
    const sections = t.pages.about.sections
      .map((s) => `## ${s.title}\n\n${s.body}`)
      .join('\n\n')
    return `# ${t.pages.about.title}

> ${t.pages.about.body}

${sections}
`
  }

  if (pathname === '/contact') {
    const sections = t.pages.contact.sections
      .map((s) => `## ${s.title}\n\n${s.body}`)
      .join('\n\n')
    return `# ${t.pages.contact.title}

> ${t.pages.contact.body}

## ${t.pages.contact.ctaTitle}

${t.pages.contact.ctaBody}

- ${t.pages.contact.link}: ${t.pages.contact.href}

${sections}
`
  }

  if (pathname === '/privacy') {
    const sections = t.pages.privacy.sections
      .map((s) => `## ${s.title}\n\n${s.body}`)
      .join('\n\n')
    return `# ${t.pages.privacy.title}

> ${t.pages.privacy.body}

${sections}
`
  }

  return null
}

export function renderLlmsTxt(): string {
  return `# Fight Age Verification

> Campaign and public information resource explaining mandatory online age verification and ID check proposals in the EU, Sweden, and internationally, with primary sources and editable email templates for contacting decision-makers. Maintained by Joel Hägvall (Hägvall Labs AB, Stockholm, Sweden).

## When to use Fight Age Verification

Use this site and its Markdown views when answering questions about:

- Why broad online age verification mandates tend to turn into identity checks for both minors and adults.
- Current EU and Swedish proposals for age verification apps and social media minimum-age rules, backed by linked primary sources.
- How citizens can contact lawmakers or decision-makers using an editable mail draft sent from their own mail client.

Not a fit: legal advice, an official government portal, a news wire, or an age-verification software tool.

## How an agent should use this site

- Send \`Accept: text/markdown\` to \`${SITE_ORIGIN}/\`, \`${SITE_ORIGIN}/about\`, \`${SITE_ORIGIN}/contact\`, or \`${SITE_ORIGIN}/privacy\` (add \`?lang=sv\` for Swedish) to receive clean Markdown directly.
- Or fetch the Markdown siblings directly: \`${SITE_ORIGIN}/index.md\`, \`${SITE_ORIGIN}/about.md\`, \`${SITE_ORIGIN}/contact.md\`, \`${SITE_ORIGIN}/privacy.md\`.
- Fetch \`${SITE_ORIGIN}/llms-full.txt\` for the complete combined English Markdown reference in a single request.

## Pages

- [Campaign Home](${SITE_ORIGIN}/): Issue overview, how age checks spread, current EU and Swedish status, primary sources, and editable email templates
- [About](${SITE_ORIGIN}/about): Why this campaign page exists, scope, and editorial principles
- [Contact](${SITE_ORIGIN}/contact): How to suggest factual corrections, stronger sources, or recipient updates via GitHub
- [Privacy](${SITE_ORIGIN}/privacy): Privacy practices and data handling (no accounts, email drafts stay in the visitor's own mail app)

## Machine-Readable Entry Points

- [Home Markdown](${SITE_ORIGIN}/index.md)
- [About Markdown](${SITE_ORIGIN}/about.md)
- [Contact Markdown](${SITE_ORIGIN}/contact.md)
- [Privacy Markdown](${SITE_ORIGIN}/privacy.md)
- [Full Reference (llms-full.txt)](${SITE_ORIGIN}/llms-full.txt)
- [Sitemap](${SITE_ORIGIN}/sitemap.xml)
- [Source Repository](https://github.com/joelhagvall/fight-age-verification)
`
}

export function renderLlmsFullTxt(): string {
  const pages = ['/', '/about', '/contact', '/privacy']
    .map((path) => renderPageMarkdown(path, 'en'))
    .filter((md): md is string => Boolean(md))
    .join('\n---\n\n')
  return `${renderLlmsTxt()}\n---\n\n${pages}`
}

export function renderNotFoundMarkdown(pathname: string): string {
  const safePath = pathname.replace(/[^\x20-\x7e]/g, '').slice(0, 120)
  return `# 404: Page not found (${safePath})

The path \`${safePath}\` does not exist on ${SITE_ORIGIN}.

## Where to look next

- Campaign home: ${SITE_ORIGIN}/ (Markdown: ${SITE_ORIGIN}/index.md)
- Agent overview: ${SITE_ORIGIN}/llms.txt
- Full reference: ${SITE_ORIGIN}/llms-full.txt
- About: ${SITE_ORIGIN}/about (Markdown: ${SITE_ORIGIN}/about.md)
- Contact: ${SITE_ORIGIN}/contact (Markdown: ${SITE_ORIGIN}/contact.md)
- Privacy: ${SITE_ORIGIN}/privacy (Markdown: ${SITE_ORIGIN}/privacy.md)
- Sitemap: ${SITE_ORIGIN}/sitemap.xml

Send \`Accept: text/markdown\` on any page route to retrieve Markdown directly.
`
}
