const canonical = document.querySelector('link[rel="canonical"]')
const origin = new URL(canonical.href).origin
let current = new URL(canonical.href).pathname
let loading
const route = () => location.pathname.replace(/\/$/,'') || '/'
async function update() {
  const path = route()
  if (path === current) return
  loading ||= fetch('/public-pages.json').then(r=>r.json()).catch(()=>null)
  const pages = await loading
  if (!pages || route()!==path || current===path) return
  current=path
  // On private screens, leave the editor's visible title and never use query data.
  document.querySelector('script[type="application/ld+json"]')?.remove()
  const robots=document.querySelector('meta[name="robots"]')
  if (!Object.hasOwn(pages,path)) {
    robots.content='noindex, follow'
    canonical.removeAttribute('href')
    return
  }
  const [title,description]=pages[path]
  robots.content='index, follow, max-image-preview:large'
  canonical.href=origin+path
  document.title=title
  for (const key of ['og:title','twitter:title','og:url','description','og:description','twitter:description']) {
    const tag=document.querySelector('meta[name="'+key+'"],meta[property="'+key+'"]')
    if(tag)tag.content=key==='og:url'?canonical.href:key.endsWith('title')?title:description
  }
}
window.navigation?.addEventListener('currententrychange',update)
window.addEventListener('popstate',update)
new MutationObserver(update).observe(document.querySelector('title'),{childList:true})
