import { describe, expect, it } from 'vitest'
import {
  prefersHtmlOnNotFound,
  prefersMarkdown,
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderNotFoundMarkdown,
  renderPageMarkdown,
} from './agent'

describe('agent readiness helpers', () => {
  it('negotiates text/markdown accurately from Accept headers', () => {
    expect(prefersMarkdown('text/markdown')).toBe(true)
    expect(prefersMarkdown('text/markdown, text/html;q=0.8')).toBe(true)
    expect(prefersMarkdown('text/html,application/xhtml+xml,*/*;q=0.8')).toBe(false)
    expect(prefersMarkdown(null)).toBe(false)
  })

  it('prefers Markdown for agent/default 404 probes and HTML for browsers', () => {
    expect(prefersHtmlOnNotFound(null)).toBe(false)
    expect(prefersHtmlOnNotFound('*/*')).toBe(false)
    expect(prefersHtmlOnNotFound('text/markdown')).toBe(false)
    expect(prefersHtmlOnNotFound('text/html,application/xhtml+xml,*/*;q=0.8')).toBe(true)
  })

  it('renders Markdown for every public route in both locales', () => {
    for (const path of ['/', '/about', '/contact', '/privacy']) {
      const en = renderPageMarkdown(path, 'en')
      const sv = renderPageMarkdown(path, 'sv')
      expect(en, `${path} en`).toBeTruthy()
      expect(en?.startsWith('# '), `${path} en H1`).toBe(true)
      expect(sv, `${path} sv`).toBeTruthy()
      expect(sv?.startsWith('# '), `${path} sv H1`).toBe(true)
    }
    expect(renderPageMarkdown('/missing', 'en')).toBeNull()
  })

  it('includes when-to-use guidance in llms.txt and recovery links in 404 Markdown', () => {
    const llms = renderLlmsTxt()
    expect(llms).toContain('## When to use Fight Age Verification')
    expect(llms).toContain('Accept: text/markdown')
    expect(renderLlmsFullTxt().length).toBeGreaterThan(llms.length)

    const nf = renderNotFoundMarkdown('/does-not-exist')
    expect(nf).toContain('# 404:')
    expect(nf).toContain('/llms.txt')
    expect(nf).toContain('/sitemap.xml')
  })
})
