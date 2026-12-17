import argparse,hashlib,os,json,threading,shutil
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
os.chdir(base)
parser=argparse.ArgumentParser()
parser.add_argument('--live',action='store_true',help='GitHub Pages sürümünü yerel derlemeyle karşılaştır')
parser.add_argument('--screenshots',action='store_true',help='docs içindeki üç görseli yeniden üret')
args=parser.parse_args()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def translate_path(self,s):
  if not s.startswith('/yaprakdokumu/'):return str(base / 'not-found')
  return super().translate_path(s[len('/yaprakdokumu'):])
if args.live:
 url='https://merogith.github.io/yaprakdokumu/'
else:
 srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 url='http://127.0.0.1:%s/yaprakdokumu/'%srv.server_port
def monitor(page,errors):
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.on('console',lambda msg: errors.append((msg.location['url'],msg.text)) if msg.type=='error' else None)
 page.on('response',lambda res: errors.append((res.status,res.url)) if res.status>=400 else None)

def assets(p):
 for path in ['', 'index.html','app.webmanifest','simge192.png','simge512.png','sw.js']:
  res=p.request.get(url+path)
  assert res.status==200 and res.url==url+path,(res.status,res.url)
  assert res.body()==Path(path or 'index.html').read_bytes(),path+' yerel sürümle farklı'
  if path=='app.webmanifest':
   m=res.json()
   assert m['start_url']==m['scope']==m['id']=='./' and m['display']=='standalone'
   assert [i['sizes'] for i in m['icons']]==['192x192','512x512']
   if args.live:assert 'application/manifest+json' in res.headers['content-type']
 print(url,'HTTP 200 · HTML, manifest, simgeler, sw.js yerel derlemeyle aynı')

def installed(p):
 assert 'Çarşamba Sofrası' in p.title()
 assert p.locator('link[rel=icon]').count()==1,'Sekme simgesi belirtilmemiş'
 assert p.locator('link[rel=icon]').evaluate('el=>el.href')==url+'simge192.png'
 assert p.locator('link[rel=manifest]').evaluate('el=>el.href')==url+'app.webmanifest'
 assert p.evaluate('navigator.serviceWorker.controller.scriptURL')==url+'sw.js'
 assert p.evaluate('navigator.serviceWorker.ready.then(r=>r.scope)')==url
 keys=p.evaluate('caches.keys()')
 assert 'diger-uygulama' in keys and 'merogith-yaprakdokumu-eski' not in keys,keys
 caches=[x for x in keys if x.startswith('merogith-yaprakdokumu-')]
 version=hashlib.sha256()
 for path in ['index.html','design/sw.template','app.webmanifest','simge192.png','simge512.png']:
  version.update(Path(path).read_bytes())
 assert caches==['merogith-yaprakdokumu-'+version.hexdigest()[:16]],keys
 cached=p.evaluate('async k=>(await (await caches.open(k)).keys()).map(r=>r.url)',caches[0])
 assert sorted(cached)==sorted(url+x for x in ['','index.html','app.webmanifest','simge192.png','simge512.png'])
 sizes=p.evaluate("""async ()=>{
  const sources=['./simge192.png','./simge512.png'];
  for(let n=1;n<=4;n++){
   const face=document.createElement('i');face.className='face pg'+n;document.body.append(face);
   sources.push(getComputedStyle(face).backgroundImage.slice(5,-2));face.remove();
  }
  return Promise.all(sources.map(async src=>{
   const im=new Image();im.src=src;await im.decode();return [im.naturalWidth,im.naturalHeight];
  }))
 }""")
 assert sizes==[[192,192],[512,512]]+[[900,600]]*4,sizes
 print('Dört portre görseli, simgeler ve sürüme özel önbellek doğrulandı.',caches[0])

with sync_playwright() as pw:
 chromium=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('chromium-browser')
 b=pw.chromium.launch(executable_path=chromium)
 for width,height in [(390,844),(1280,820),(320,620)]:
  p=b.new_page(viewport={'width':width,'height':height})
  errors=[];p.set_default_timeout(30000 if args.live else 8000)
  monitor(p,errors)
  if width==390:
   assets(p)
   # Eski önbellekleri ilk belge yüklenirken, servis çalışanı kurulmadan önce aç.
   p.add_init_script("""if(!sessionStorage.getItem('seeded')){
    sessionStorage.setItem('seeded','1');
    caches.open('merogith-yaprakdokumu-eski');
    caches.open('diger-uygulama');
   }""")
  assert p.goto(url).status==200
  p.wait_for_function('!!navigator.serviceWorker.controller')
  if width==390:installed(p)
  assert len(p.locator('.seat').all())==6
  assert '3. sözde' in p.locator('article').inner_text()
  if args.screenshots and width==1280:p.screenshot(path='docs/masa.png',full_page=True)
  p.locator('.seat').nth(3).click()
  p.locator('.seat').nth(4).click()
  assert '2. sözde' in p.locator('article').inner_text()
  p.locator('article button').click();assert 'Tarık' in p.locator('dialog').inner_text();p.locator('dialog button').click()
  p.locator('header button').first.click();assert 'Kanal D' in p.locator('dialog').inner_text();p.locator('dialog button').click()
  if args.screenshots and width==390:p.screenshot(path='docs/telefon.png',full_page=True)
  def click(i=0):p.locator('nav button').nth(i).click()
  click();click();click()
  p.context.set_offline(True);p.reload()
  assert 'Usta ekranı' in p.locator('article').inner_text()
  if args.screenshots and width==390:p.screenshot(path='docs/itiraz.png',full_page=True)
  assert p.evaluate('document.documentElement.scrollWidth')==width
  click();click()
  p.locator('.remote').click()
  assert 'İleri sardın' in p.locator('article').inner_text()
  p.reload();click()
  assert p.locator('.remote').count()==0
  for i in range(5):click(i%2);click()
  assert '2. akşama' in p.locator('nav').inner_text()
  click();p.reload()
  assert 'Hesabı istemeden' in p.locator('article').inner_text()
  assert not errors,errors
  print(width,'çevrimdışı, kayıt, ileri sarma, 2. akşam geçti')
  p.close()
 p=b.new_page(viewport={'width':320,'height':640},is_mobile=True,has_touch=True)
 errors=[]
 monitor(p,errors)
 p.goto(url)
 p.wait_for_function('!!navigator.serviceWorker.controller')
 p.context.set_offline(True)
 p.set_default_timeout(4500)
 plan=json.loads(Path('docs/finals.json').read_text(encoding='utf-8'))['Perde yeniden açılıyor']
 def tap(sel,i=0):p.locator(sel).nth(i).dispatch_event('click')
 def check():
  assert p.evaluate('document.documentElement.scrollWidth')==320
 for week in plan['path']:
  if week['id'] in [14,23,24]:p.reload()
  for i,val in enumerate(week['seats']):
   order=p.evaluate('seats')
   if order[i]!=val:tap('.seat',order.index(val));tap('.seat',i)
  assert p.evaluate('seats')==week['seats']
  if week['id']==23:
   assert 'fotoğrafı' in p.locator('article').inner_text()
  check();tap('nav button')
  for k in week['picks']:
   check();tap('nav button',int(k=='right'));check();tap('nav button')
  assert 'YAPRAK' in p.locator('article').inner_text()
  if week['id']!=24:tap('nav button')
 assert 'Perde yeniden açılıyor' in p.locator('article').inner_text()
 tap('header button');assert p.locator('.entry').count()==24
 assert p.locator('.entry .rem').count()==24
 assert p.locator('dialog a').count()==24
 tap('dialog button');assert not errors,errors
 print('24 akşam, sekiz karar, 24 kaynak bağlantısı, son ekran ve çevrimdışı yeniden yüklemeler geçti.')
 p.close()
 b.close()
if not args.live:srv.shutdown()
