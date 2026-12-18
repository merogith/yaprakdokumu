import json
from pathlib import Path


def check_family_ui(browser, url, monitor, live, screenshots=False):
    data = json.loads(Path('data/family.json').read_text(encoding='utf-8'))
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True,
                         has_touch=True, reduced_motion='reduce')
    p.set_default_timeout(30000 if live else 10000)
    errors = []
    monitor(p, errors)
    assert p.goto(url).status == 200
    p.wait_for_function('!!navigator.serviceWorker.controller')
    p.wait_for_selector('.ft-table')
    p.evaluate('document.fonts.ready')
    p.context.set_offline(True)

    def capture(name):
        if screenshots:
            p.screenshot(path='docs/' + name + '.png', full_page=True)

    def saved():
        return p.evaluate("JSON.parse(localStorage.getItem('yd.hikaye.1'))")

    def goto(mode):
        p.locator('.ft-tabs a[href="#' + mode + '"]').tap()
        p.wait_for_selector('.ft-mode-' + mode)

    def seats():
        for _ in range(6):
            if not p.locator('[data-yd=helpTable]').count():
                break
            p.locator('[data-yd=helpTable]').tap()
            p.locator('.ft-guest.ft-hint').first.tap()
            p.locator('.ft-guest.ft-hint[aria-pressed=false]').tap()
        assert p.locator('.ft-guest:disabled').count() == 6

    def tiles():
        # Gerçek düğmelerle, her ipucundan sonra yeni DOM üzerinden devam et.
        p.evaluate("""() => {
            const find = sel => document.querySelector('#dizi '+sel)
            for(let n=0;n<36 && !find('.ft-finished');n++){
                find('[data-yd=helpTiles]').click()
                find('.ft-tiles .ft-hint').click()
                if(document.documentElement.scrollWidth>innerWidth)throw Error('Kart taştı')
            }
            if(!find('.ft-finished'))throw Error('Bulmaca bitmedi')
        }""")

    assert p.locator('.ft-guest').count() == 6
    assert 'Tekinlerin Sofrası' in p.title()
    assert p.evaluate("""async () => {
        for(const [name,w,h] of [['ft-pg-0',1448,1086],['ft-pg-1',1448,1086],['ft-pg-2',1448,1086],
                                ['yd-bank-1',1536,1024],['yd-bank-2',1536,1024]]){
            const el=document.createElement('i');el.className=name;document.body.append(el)
            const img=new Image()
            img.src=getComputedStyle(el).backgroundImage.slice(5,-2);el.remove()
            await img.decode();if(img.naturalWidth!==w||img.naturalHeight!==h)return false
        }
        return true
    }""")
    capture('tekinler')
    p.locator('.ft-guest').first.tap()
    p.reload()
    p.wait_for_selector('.ft-guest[aria-pressed=true]')
    p.locator('[data-yd=resetTable]').tap()
    seats()
    p.locator('[data-yd=promise]').first.tap()
    p.locator('[data-yd=talk][data-i="0"]').tap()
    assert 'Yakınlık 1 / 3' in p.locator('.ft-see').inner_text()
    p.reload()
    assert data['chapters'][0]['event']['options'][0]['result'] in p.locator('.ft-note').inner_text()
    goto('bulmaca')
    capture('bulmaca')
    p.locator('[data-yd=tile]').first.tap()
    p.reload()
    assert p.locator('.ft-tiles [aria-pressed=true]').count() == 1
    p.locator('[data-yd=resetTiles]').tap()
    tiles()
    goto('hikaye')
    assert '+2' in p.locator('.yd-option').first.inner_text()
    p.locator('.yd-option').first.tap()
    assert p.locator('.yd-stats .yd-B b').inner_text() == '3'
    p.locator('[data-yd=undo]').tap()
    assert p.locator('.yd-stats .yd-B b').inner_text() == '1'
    p.locator('.yd-option').first.tap()
    assert data['chapters'][0]['side'] in p.locator('.ft-fallout').inner_text()
    p.locator('[data-yd=nextTable]').tap()
    p.wait_for_selector('.ft-mode-sofra')
    assert '2. bölümdeki' not in p.locator('.ft-past').inner_text()
    assert data['chapters'][0]['event']['options'][0]['action'] in p.locator('.ft-past').inner_text()
    goto('hikaye')
    p.locator('.ft-return a').tap()
    p.wait_for_selector('.ft-memory')
    p.locator('[data-yd=tile]').first.tap()
    p.reload()
    p.wait_for_selector('.ft-up')
    tiles()
    assert data['chapters'][0]['event']['options'][0]['after'] in p.locator('.ft-return').inner_text()
    assert p.locator('.yd-stats .yd-B b').inner_text() == '4'
    progress = saved()
    assert progress['picks'] == [0] and len(progress['home']) == 2
    for kind in ('budget', 'photo', 'light', 'memory', 'timeline'):
        if not p.locator('.ft-mode-bulmaca').count():
            goto('bulmaca')
        p.locator('[data-yd=games]').tap()
        idx = ('budget', 'photo', 'light', 'memory', 'timeline').index(kind)
        p.locator('.ft-sample').nth(idx).tap()
        p.wait_for_selector('.ft-' + kind + ':not(.ft-finished)')
        tiles()
        assert saved() == progress
        p.locator('.yd-trial').tap()
        p.wait_for_selector('.ft-mode-hikaye')
    goto('aile')
    assert p.locator('.ft-card').count() == 59
    assert p.locator('.ft-credit').count() == 195
    p.locator('.ft-find').fill('halil ergun')
    assert p.locator('.ft-card:visible').count() == 1
    p.locator('.ft-card:visible').tap()
    assert data['people'][0]['lines'][0] in p.locator('dialog').inner_text()
    p.locator('dialog details summary').tap()
    p.locator('.ft-bond button').first.tap()
    assert 'Hayriye' in p.locator('dialog h2').inner_text()
    p.locator('dialog .confirm').tap()
    p.locator('.ft-find').fill('Ferhunde')
    p.locator('.ft-card:visible').first.tap()
    p.locator('dialog .ft-refs button').first.evaluate('b=>b.click()')
    p.wait_for_selector('.yd-trial')
    assert saved() == progress
    p.locator('.yd-trial').tap()
    p.wait_for_selector('.yd-option')
    assert saved() == progress
    p.set_viewport_size(dict(width=320, height=620))
    goto('sofra')
    # Her bölümün sofrasını ve oyununu 320 px genişlikte serbest modda aç.
    p.evaluate("""async () => {
        const nav = async hash => {
            const event = new Promise(ok=>window.addEventListener('hashchange',ok,{once:true}))
            location.hash=hash;await event
        }
        const check = (i,sel) => {
            if(!document.querySelector(sel)||document.documentElement.scrollWidth>innerWidth)
                throw Error((i+1)+'. bölüm · '+sel)
        }
        for(let i=0;i<174;i++){
            document.querySelector('[data-yd=map]').click()
            document.querySelector('dialog [data-yd=play][data-i="'+i+'"]').click()
            await new Promise(ok=>window.addEventListener('hashchange',ok,{once:true}))
            await nav('sofra')
            check(i,'.ft-table')
            await nav('bulmaca')
            check(i,'.ft-tiles')
        }
    }""")
    assert saved() == progress
    assert not errors, errors[:2]
    p.close()
    print('174 sofra, beş oyun, çevrimdışı devam, yakınlık, sözler, çift puan ve serbest denemeler geçti.')
