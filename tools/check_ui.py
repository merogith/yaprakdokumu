import os,json,threading,shutil
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
os.chdir(base)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def translate_path(self,s):
  if not s.startswith('/yaprakdokumu/'):return str(base / 'not-found')
  return super().translate_path(s[len('/yaprakdokumu'):])
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 chromium=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('chromium-browser')
 b=pw.chromium.launch(executable_path=chromium)
 for width,height in [(390,844),(1280,820),(320,620)]:
  p=b.new_page(viewport={'width':width,'height':height})
  errors=[];p.set_default_timeout(6000)
  p.on('pageerror',lambda e: errors.append(e))
  p.goto('http://127.0.0.1:%s/yaprakdokumu/'%srv.server_port)
  p.wait_for_function('!!navigator.serviceWorker.controller')
  assert len(p.locator('.seat').all())==6
  assert '3. sözde' in p.locator('article').inner_text()
  if width==1280:p.screenshot(path='docs/masa.png',full_page=True)
  p.locator('.seat').nth(3).click()
  p.locator('.seat').nth(4).click()
  assert '2. sözde' in p.locator('article').inner_text()
  p.locator('article button').click();assert 'Tarık' in p.locator('dialog').inner_text();p.locator('dialog button').click()
  p.locator('header button').first.click();assert 'Kanal D' in p.locator('dialog').inner_text();p.locator('dialog button').click()
  if width==390:p.screenshot(path='docs/telefon.png',full_page=True)
  def click(i=0):p.locator('nav button').nth(i).click()
  click();click();click()
  p.context.set_offline(True);p.reload()
  assert 'Usta ekranı' in p.locator('article').inner_text()
  if width==390:p.screenshot(path='docs/itiraz.png',full_page=True)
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
  print(width,'çevrimdışı, kayıt, ileri sarma, 2. akşam geçti')
  assert not errors,errors
  p.close()
 p=b.new_page(viewport={'width':390,'height':844})
 p.on('pageerror',lambda e: errors.append(e))
 p.goto('http://127.0.0.1:%s/yaprakdokumu/'%srv.server_port)
 p.wait_for_function('!!navigator.serviceWorker.controller')
 p.context.set_offline(True)
 p.set_default_timeout(4500)
 plan=json.loads(Path('docs/finals.json').read_text(encoding='utf-8'))['Perde yeniden açılıyor']
 def tap(sel,i=0):p.locator(sel).nth(i).dispatch_event('click')
 def check():
  assert p.evaluate('document.documentElement.scrollWidth')==390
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
 assert p.locator('dialog a').count()==24
 tap('dialog button');assert not errors,errors
 print('24 akşam, sekiz karar, 24 kaynak bağlantısı, son ekran ve çevrimdışı yeniden yüklemeler geçti.')
 p.close()
 b.close()
srv.shutdown()
