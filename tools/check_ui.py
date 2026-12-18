import argparse,hashlib,os,json,threading,shutil
from tempfile import TemporaryDirectory
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
from check_story_ui import check_story_ui
from check_family_ui import check_family_ui
base=Path(__file__).resolve().parents[1]
os.chdir(base)
parser=argparse.ArgumentParser()
parser.add_argument('--live',action='store_true',help='GitHub Pages sürümünü yerel derlemeyle karşılaştır')
parser.add_argument('--screenshots',action='store_true',help='docs içindeki mobil ve masaüstü görsellerini yeniden üret')
args=parser.parse_args()
waiting=threading.Event()
release=threading.Event()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if self.path=='/yaprakdokumu/?yavas':
   waiting.set()
   release.wait(12)
   self.close_connection=True
   return
  super().do_GET()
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
 # Windows'ta yoğun işlemci yükünde ilk Chromium yüklemesi gecikebilir.
 # Yavaş bağlantı deneyi bağımsız 6500 ms sınırını korur.
 page.set_default_navigation_timeout(30000)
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
 assert p.evaluate("""async()=>{
  await document.fonts.ready
  const art=await Promise.all(['.salon','.wood'].map(async sel=>{
   const img=new Image()
   img.src=getComputedStyle(document.querySelector(sel)).backgroundImage.slice(5,-2)
   await img.decode();return img.naturalWidth>1000
  }))
  return art.every(Boolean)&&['Fraunces','Nunito'].every(f=>[...document.fonts].some(t=>t.family===f&&t.status==='loaded'))
 }""")
 print('Dört portre görseli, simgeler ve sürüme özel önbellek doğrulandı.',caches[0])

with sync_playwright() as pw:
 chromium=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('chromium-browser')
 b=pw.chromium.launch(executable_path=chromium)
 for width,height in [(390,844),(1280,820),(320,620),(375,667),(844,390)]:
  p=b.new_page(viewport={'width':width,'height':height},is_mobile=width!=1280,has_touch=width!=1280)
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
  assert p.goto(url+'#kulup').status==200
  p.wait_for_function('!!navigator.serviceWorker.controller')
  assert p.locator('.episode').count()==1,'Masanın bölüm bağı eksik'
  if width==390:installed(p)
  if width==390 and not args.live:
   try:
    res=p.goto(url+'?yavas#kulup',timeout=6500)
    assert waiting.is_set() and res.from_service_worker and res.status==200
    assert p.locator('.seat').count()==6
    print('Yanıtsız bağlantıda kayıtlı sürüm açıldı.')
   finally:release.set()
  assert len(p.locator('.seat').all())==6
  assert '3. sözde' in p.locator('article').inner_text()
  assert p.evaluate('document.documentElement.scrollWidth')==width
  def visible_controls():
   p.wait_for_function('document.getAnimations().length===0')
   p.evaluate('window.scrollTo(0,0)')
   assert p.evaluate("""()=> {
    const rect=sel=>document.querySelector(sel).getBoundingClientRect();
    return rect('nav').bottom<=innerHeight+1&&[...document.querySelectorAll('.seat .face')].every(x=>x.offsetWidth>=48)
     &&rect('.row .seat:nth-child(2)').bottom+2<=rect('.episode strong').top
     &&rect('.row:last-child .seat:nth-child(2)').top>=rect('.episode span').bottom+2
   }"""),(width,p.evaluate('phase'),'Karar ya da bölüm bilgisi tam görünmüyor')
  visible_controls()
  p.locator('.episode').click()
  assert 'Ali Rıza' not in p.locator('dialog').inner_text()
  p.locator('dialog summary').click()
  assert 'Ali Rıza' in p.locator('dialog').inner_text() and 'Tarık' in p.locator('dialog').inner_text()
  p.locator('dialog button').click()
  if args.screenshots and width==1280:p.screenshot(path='docs/masa.png',full_page=True)
  p.locator('.seat').nth(3).click()
  p.locator('.seat').nth(4).click()
  assert '2. sözde' in p.locator('article').inner_text()
  p.locator('article button').click();assert 'Tarık' in p.locator('dialog').inner_text()
  p.locator('dialog summary').click();assert 'Ali Rıza' in p.locator('dialog').inner_text();p.locator('dialog button').click()
  p.locator('header button').first.click();assert 'Kanal D' in p.locator('dialog').inner_text();p.locator('dialog button').click()
  visible_controls()
  if args.screenshots and width==390:p.screenshot(path='docs/telefon.png',full_page=True)
  def click(i=0):p.locator('nav button').nth(i).click()
  if width==320:p.emulate_media(reduced_motion='reduce')
  p.evaluate("""document.addEventListener('click',()=>window.moved=document.querySelector('article').getAnimations().length>0,{once:true})""")
  if width in [1280,320]:p.locator('nav button').press('Enter')
  else:p.locator('nav button').tap()
  moved=p.evaluate('window.moved')
  assert moved==(width!=320)
  visible_controls()
  if width in [1280,320]:assert p.evaluate('document.activeElement===document.querySelector("nav button")')
  if width==390:
   box=p.locator('article').bounding_box()
   x,y=box['x']+box['width']/2,box['y']+box['height']/2
   for dx,dy in [(35,0),(75,100)]:
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+dx,y+dy,steps=6);p.mouse.up()
    assert p.evaluate('picks')==[],'Kısa veya dikey hareket seçim yaptı'
   p.mouse.move(x,y);p.mouse.down();p.mouse.move(x-110,y,steps=6);p.mouse.up()
   assert p.evaluate('picks')==['left']
  else:click()
  click()
  p.context.set_offline(True);p.reload()
  assert 'Usta ekranı' in p.locator('article').inner_text()
  if args.screenshots and width==390:
   p.evaluate('document.fonts.ready')
   p.screenshot(path='docs/itiraz.png',full_page=True)
  assert p.evaluate('document.documentElement.scrollWidth')==width
  if width==390:
   box=p.locator('article').bounding_box()
   x,y=box['x']+box['width']/2,box['y']+box['height']/2
   p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+105,y,steps=6)
   assert p.locator('nav .picked').count()==1
   p.mouse.up()
   assert p.evaluate('picks')==['left','right']
  else:click()
  click()
  p.locator('.remote').click()
  assert 'İleri sardın' in p.locator('article').inner_text()
  p.reload();click()
  assert p.locator('.remote').count()==0
  for i in range(5):click(i%2);click()
  assert '2. akşama' in p.locator('nav').inner_text()
  click();p.reload()
  assert 'Hesabı istemeden' in p.locator('article').inner_text()
  p.locator('.open-yd').click()
  p.wait_for_selector('.yd-option')
  if args.screenshots and width==390:p.screenshot(path='docs/hikaye.png',full_page=True)
  assert p.evaluate('document.documentElement.scrollWidth')==width
  assert p.locator('.yd-option').last.bounding_box()['y']+p.locator('.yd-option').last.bounding_box()['height']<=height+1
  if width==1280:p.locator('.yd-option').first.press('Enter')
  else:p.locator('.yd-option').first.tap()
  p.reload()
  assert 'Hayriye' in p.locator('.yd-response').inner_text()
  p.locator('.yd-top a').click()
  p.wait_for_selector('main.seating')
  assert 'Hesabı istemeden' in p.locator('article').inner_text()
  assert not errors,errors
  print(width,'çevrimdışı, kayıt, ileri sarma, 2. akşam geçti')
  p.close()
 p=b.new_page(viewport={'width':320,'height':640},is_mobile=True,has_touch=True)
 errors=[]
 monitor(p,errors)
 p.goto(url+'#kulup')
 p.wait_for_function('!!navigator.serviceWorker.controller')
 p.context.set_offline(True)
 p.set_default_timeout(4500)
 plan=json.loads(Path('docs/finals.json').read_text(encoding='utf-8'))['Perde yeniden açılıyor']
 def tap(sel,i=0):p.locator(sel).nth(i).dispatch_event('click')
 def check():
  assert p.evaluate('document.documentElement.scrollWidth')==320
  assert p.evaluate("phase!=='card'||document.querySelector('nav').getBoundingClientRect().bottom<=innerHeight+1")
 for week in plan['path']:
  if week['id'] in [14,23,24]:p.reload()
  for i,val in enumerate(week['seats']):
   order=p.evaluate('seats')
   if order[i]!=val:tap('.seat',order.index(val));tap('.seat',i)
  assert p.evaluate('seats')==week['seats']
  if week['id']==14:
   assert p.locator('.revisit').is_visible()
   tap('.revisit');assert p.locator('dialog .rem').count()==2
   tap('dialog button')
  if week['id']==23:
   assert 'fotoğrafı' in p.locator('article').inner_text()
  check();tap('nav button')
  for k in week['picks']:
   check();tap('nav button',int(k=='right'));check();tap('nav button')
  assert 'YAPRAK' in p.locator('article').inner_text()
  assert p.locator('.awards .earned').count()==p.evaluate('g.stars(s)')
  if week['id']!=24:tap('nav button')
 assert 'Perde yeniden açılıyor' in p.locator('article').inner_text()
 tap('header button');assert p.locator('.entry').count()==24
 assert p.locator('.entry details').count()==24
 assert p.locator('.entry details').first.locator('summary').inner_text()
 p.locator('.entry summary').first.click()
 assert 'temiz bir isim' in p.locator('dialog').inner_text()
 assert p.locator('.entry .rem').count()==24
 assert p.locator('dialog a').count()==24
 tap('dialog button');assert not errors,errors
 print('24 akşam, sekiz karar, 24 kaynak bağlantısı, son ekran ve çevrimdışı yeniden yüklemeler geçti.')
 p.close()
 check_story_ui(b,url,monitor,args.live)
 check_family_ui(b,url,monitor,args.live,args.screenshots)
 b.close()
 # Aynı profilde tarayıcı işlemini kapat ve ağı keserek yepyeni bir süreç başlat.
 with TemporaryDirectory(prefix='sofra-cold-') as profile:
  for offline in [False,True]:
   ctx=pw.chromium.launch_persistent_context(profile,executable_path=chromium,
       viewport={'width':390,'height':844},has_touch=True,is_mobile=True,offline=offline)
   try:
    page=ctx.pages[0]
    errors=[];monitor(page,errors)
    res=page.goto(url+'#kulup',wait_until='domcontentloaded')
    page.wait_for_function('!!navigator.serviceWorker.controller')
    if offline:assert res.from_service_worker
    else:
     page.locator('nav button').first.tap()
     page.locator('nav button').first.tap()
     expected=page.evaluate("localStorage.getItem('carsamba.kulup.1')")
    assert page.evaluate("[phase,picks,g.version]")==['reply',['left'],4]
    assert expected==page.evaluate("localStorage.getItem('carsamba.kulup.1')")
    assert not errors,errors
   finally:ctx.close()
 print('Tarayıcı tamamen kapatıldı. Çevrimdışı açılışta kayıtlı karar ve cevap geri geldi.')
if not args.live:srv.shutdown()
