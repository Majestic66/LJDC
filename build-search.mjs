// Finalize public documents after Vite hashes the JavaScript and CSS assets.
// Route components and their event handlers stay identical on direct and client-side visits.
import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
const template = read('dist/index.html','utf8')
const structured = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
const data = JSON.parse(template.match(structured)[1])
const site = data['@graph'].find(n => n['@type'] === 'WebSite')
const base = new URL(site.url).origin
const application = data['@graph'].find(n => n['@id'] === site.url+'#app')
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pages = new Map()
const page = (path,heading,description,kind='WebPage',detail='') => {
  if(!/^\/[A-Za-z0-9/-]+$/.test(path) || pages.has(path)) throw Error('Invalid public path '+path)
  pages.set(path,{heading,description,kind,detail})
}

page('/jeux/enfants','Jeux pour enfants au Bowling de Gramont','Retrouvez la sélection de jeux pour enfants de Carlos et choisissez une activité à découvrir en famille au Bowling de Gramont.','CollectionPage')
page('/jeux/adultes','Sélection de jeux pour adultes','Découvrez les jeux pour adultes proposés par Carlos au Bowling de Gramont et choisissez la prochaine partie.','CollectionPage')
page('/plinko','Plinko – Le jeu de la bille','Découvrez le Plinko des Jeux de Carlos. Choisissez un point de départ et suivez le parcours de la bille entre les obstacles jusqu’à la dernière rangée.','ItemPage')
page('/boites-carlos','Les Boîtes de Carlos','Choisissez votre boîte et découvrez ce que cachent les autres au fil de la partie. Retrouvez les Boîtes de Carlos du Bowling de Gramont.','ItemPage')
page('/bowling-slots','Bowling Slots – Les rouleaux de Carlos','Lancez les rouleaux de Bowling Slots et découvrez la combinaison qui apparaît dans ce jeu aux couleurs du Bowling de Gramont.','ItemPage')

const rootPage=data['@graph'].find(n=>n['@type']==='WebPage')
const routes={'/':[rootPage.name,rootPage.description]}
const tag = (html,key,value) => html.replace(new RegExp('(<meta (?:name|property)="'+key+'" content=")[^"]*"'),(_,start)=>start+escape(value)+'"')
const make = (path,html) => {
  const file='dist'+(path==='/'?'':path)+'/index.html'
  mkdirSync(dirname(file),{recursive:true})
  write(file,html.replace('</head>','<script type="module" src="/page-navigation.js"></script></head>'))
}
const links = paths => '<nav aria-label="Explorer">'+paths.map(p=>'<a href="'+p+'">'+escape(p==='/'?site.name:pages.get(p).heading)+'</a>').join(' · ')+'</nav>'
const sections=[...pages.keys()].filter(p=>p.split('/').length<3)
make('/',template.replace('</section>',()=>links(sections)+'</section>'))
for(const [path,{heading,description,kind,detail}] of pages){
  const title=heading+' | '+site.name
  const url=base+path
  routes[path]=[title,description]
  const graph=[
    data['@graph'][0],site,
    {'@type':kind,'@id':url+'#webpage',url,name:title,description,inLanguage:'fr-FR',
      isPartOf:{'@id':site['@id']},about:{'@id':application['@id'],name:application.name,'@type':'WebApplication',url:site.url},
      breadcrumb:{'@id':url+'#breadcrumb'}},
    {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[
      {'@type':'ListItem',name:site.name,item:site.url,position:1},
      {'@type':'ListItem',name:heading,item:url,position:2}]}
  ]
  const json=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')
  let out=template.replace(/<title>.*?<\/title>/,()=>'<title>'+escape(title)+'</title>')
    .replace(/<link rel="canonical" href="[^"]*"[^>]*>/,()=>'<link rel="canonical" href="'+url+'">')
    .replace(structured,()=>'<script type="application/ld+json">'+json+'</script>')
  for(const key of ['og:title','twitter:title'])out=tag(out,key,title)
  for(const key of ['description','og:description','twitter:description'])out=tag(out,key,description)
  out=tag(out,'og:url',url)
  out=out.replace(/(<div id="root">\s*<section[^>]*>)[\s\S]*?<\/section>/,(_,start)=>
    start+'<h1>'+escape(heading)+'</h1><p>'+escape(description)+'</p>'+(detail?'<p>'+escape(detail)+'</p>':'')+links(['/'])+'</section>')
  make(path,out)
}
const xml=Object.keys(routes).map(path=>'  <url><loc>'+base+path+'</loc></url>').join('\n')
write('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+xml+'\n</urlset>\n')
// Direct visits need no second request. Load the index only on internal navigation.
write('dist/public-pages.json',JSON.stringify(routes))
write('dist/page-navigation.js',read('page-navigation.js'))
