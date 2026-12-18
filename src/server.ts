import {
  createServerEntry,
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server'
import {
  MARKDOWN_ROUTE_PATHS,
  SITE_ORIGIN,
  normalizePathname,
  pagePathForMarkdown,
  prefersHtmlOnNotFound,
  prefersMarkdown,
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderNotFoundMarkdown,
  renderPageMarkdown,
  resolveLocaleFromUrl,
} from '#/lib/agent'

const baseFetch = createStartHandler(defaultStreamHandler)

function markdownResponse(body: string, canonicalPath: string, method: string): Response {
  const headers = new Headers({
    'Content-Type': 'text/markdown; charset=utf-8',
    Vary: 'Accept',
    'Cache-Control': 'public, max-age=300',
    Link: `<${SITE_ORIGIN}${canonicalPath}>; rel="canonical", </llms.txt>; rel="describedby"; type="text/plain"`,
  })
  return new Response(method === 'HEAD' ? null : body, { status: 200, headers })
}

async function fetch(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const pathname = normalizePathname(url.pathname)
  const method = request.method

  if (method === 'GET' || method === 'HEAD') {
    if (pathname === '/llms.txt') {
      return new Response(method === 'HEAD' ? null : renderLlmsTxt(), {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      })
    }

    if (pathname === '/llms-full.txt') {
      return new Response(method === 'HEAD' ? null : renderLlmsFullTxt(), {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      })
    }

    const mdTargetPage = pagePathForMarkdown(pathname)
    if (mdTargetPage) {
      const md = renderPageMarkdown(mdTargetPage, resolveLocaleFromUrl(url))
      if (md) return markdownResponse(md, mdTargetPage, method)
    }

    const mdSibling = MARKDOWN_ROUTE_PATHS[pathname]
    if (mdSibling && prefersMarkdown(request.headers.get('accept'))) {
      const md = renderPageMarkdown(pathname, resolveLocaleFromUrl(url))
      if (md) return markdownResponse(md, pathname, method)
    }
  }

  const response = await baseFetch(request)

  if (response.status === 404 && !prefersHtmlOnNotFound(request.headers.get('accept'))) {
    const body = method === 'HEAD' ? null : renderNotFoundMarkdown(pathname)
    return new Response(body, {
      status: 404,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        Vary: 'Accept',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex',
      },
    })
  }

  const mdSibling = MARKDOWN_ROUTE_PATHS[pathname]
  if (mdSibling && response.status >= 200 && response.status < 300) {
    const headers = new Headers(response.headers)
    const vary = headers.get('vary')
    if (!vary) headers.set('Vary', 'Accept')
    else if (!vary.toLowerCase().includes('accept')) headers.set('Vary', `${vary}, Accept`)
    headers.set(
      'Link',
      `<${mdSibling}>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain"`,
    )
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  }

  return response
}

export default createServerEntry({ fetch })
