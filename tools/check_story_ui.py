import json
from pathlib import Path


def check_story_ui(browser, url, monitor, live):
    """Gerçek sayfadaki tüm seçimler, dallar, kayıttan devam ve serbest oyun."""
    rows = json.loads(Path('data/story.json').read_text(encoding='utf-8'))
    p = browser.new_page(viewport={'width': 320, 'height': 620}, is_mobile=True,
                         has_touch=True, reduced_motion='reduce')
    p.set_default_timeout(30000 if live else 10000)
    errors = []
    monitor(p, errors)
    assert p.goto(url + '#sofra').status == 200
    p.wait_for_function('!!navigator.serviceWorker.controller')
    p.locator('nav button').first.tap()
    p.locator('nav button').first.tap()
    table = p.evaluate("localStorage.getItem('carsamba.kulup.1')")
    assert json.loads(table)['phase'] == 'reply'
    p.locator('.episode').tap()
    p.locator('.yd-related').tap()
    p.wait_for_selector('.yd-trial')
    assert p.locator('#yd-title').inner_text() == rows[0]['title']
    p.locator('.yd-option').first.tap()
    p.locator('.yd-next').tap()
    p.wait_for_selector('main.reply')
    assert p.evaluate("localStorage.getItem('yd.hikaye.1')") is None
    p.locator('.open-yd').tap()
    p.wait_for_selector('.yd-option')
    p.context.set_offline(True)
    p.reload()
    p.wait_for_selector('.yd-option')
    p.evaluate('document.fonts.ready')
    assert p.evaluate("""async () => {
        const im=new Image();
        im.src=getComputedStyle(document.querySelector('.yd-art')).backgroundImage.slice(5,-2);
        await im.decode();return im.naturalWidth===1536&&im.naturalHeight===1024;
    }""")
    p.locator('.yd-option').first.tap()
    assert '10. bölümde' in p.locator('.yd-on').inner_text()
    p.reload()
    assert 'Hayriye' in p.locator('.yd-response').inner_text()
    p.locator('[data-yd=undo]').tap()
    # İlk dalı açıp kayıttan geri yükle. Diğer dal 174. bölümde görülür.
    def restore(picks, view='choose'):
        p.evaluate("""obj=>localStorage.setItem('yd.hikaye.1', JSON.stringify(obj))""",
                   dict(picks=picks, version=1, view=view))
        p.reload()
        p.wait_for_selector('.yd-paper')

    restore([0]*9)
    assert p.locator('.yd-option').count() == 3
    p.locator('.yd-option').nth(2).tap()
    assert rows[9]['options'][2]['result'] in p.locator('.yd-response').inner_text()
    restore([])
    decisions = []
    plan = {row['requires'][0]: row['requires'][1] for row in rows if 'requires' in row}
    checked = {(10, 2)}
    for i, row in enumerate(rows):
        if i in (38, 80, 118, 159, 173):
            p.reload()
            p.wait_for_selector('.yd-option')
        n = row['id']
        required = row.get('requires')
        unlocked = required and decisions[required[0]-1] == required[1]
        options = row['options'][:3 if unlocked else 2]
        pick = plan.get(n, 2 if unlocked else 0)
        # Gerçek DOM düğmelerine bas. Her cevapta kartın metnini ve geri almayı sına.
        p.evaluate("""({row,options,pick})=>{
          const find=s=>document.querySelector('#dizi '+s);
          const check=(ok,msg)=>{if(!ok)throw Error(row.id+'. bölüm · '+msg)};
          const fits=()=>check(document.documentElement.scrollWidth===innerWidth,'taşma');
          const actions=()=>Array.from(document.querySelectorAll('.yd-option'));
          check(find('#yd-title').textContent===row.title,'başlık');
          check(find('.yd-copy').textContent===row.scene,'olay');
          check(find('.yd-role strong').textContent===row.role,'kişi');
          if(row.id!==174)check(find('.yd-source').href===row.source,'kaynak');
          check(actions().length===options.length,'kilit durumu');
          fits();
          for(const k of [...options.keys()].filter(k=>k!==pick).concat(pick)){
            const action=actions()[k],choice=options[k];
            check(action.querySelector('b').textContent===choice.action,'seçim');
            check(action.getBoundingClientRect().height>=44,'dokunma alanı');
            action.click();
            check(find('.yd-response').textContent===choice.result,'sonuç');
            fits();
            if(k!==pick)find('[data-yd=undo]').click();
          }
          find('[data-yd=next]').click();
        }""", dict(row=row, options=options, pick=pick))
        checked.update((n, k) for k in range(len(options)))
        decisions.append(pick)
    all_choices = {(row['id'], k) for row in rows for k in range(len(row['options']))}
    assert checked == all_choices and len(checked) == 376, all_choices - checked
    # 159. bölümün üçüncü seçimi denenip geri alınır. 167 için ilk şık gerekir.
    assert decisions[158] == 0 and decisions[166] == 2 and decisions[-1] == 2
    p.reload()
    p.wait_for_selector('.yd-summary')
    assert '174 karar' in p.locator('.yd-summary').inner_text()
    play = p.evaluate("localStorage.getItem('yd.hikaye.1')")
    assert json.loads(play) == dict(version=1, picks=decisions, view='final')
    p.locator('[data-yd=map]').first.tap()
    assert p.locator('dialog .yd-grid button').count() == 174
    assert p.locator('dialog .yd-note').count() == 174
    assert p.locator('dialog .yd-note a').evaluate_all('(a)=>a.map(x=>x.href)') == [e['source'] for e in rows]
    p.locator('dialog [data-i="173"]').tap()
    p.locator('.yd-option').last.tap()
    p.locator('.yd-next').tap()
    assert p.evaluate("localStorage.getItem('yd.hikaye.1')") == play
    p.locator('.yd-top a').tap()
    p.wait_for_selector('main.reply')
    assert p.evaluate("localStorage.getItem('carsamba.kulup.1')") == table
    assert not errors, errors
    p.locator('.open-yd').tap()
    p.wait_for_selector('.yd-summary')
    for track in 'BGY':
        path = [next((i for i, c in enumerate(row['options'][:2]) if c['path'] == track), 0) for row in rows]
        restore(path, 'final')
        assert p.locator('.yd-paper .yd-kicker').text_content().endswith(
            dict(B='Bağ', G='Gerçek', Y='Özgürlük')[track])
    p.locator('[data-yd=restart]').tap()
    p.locator('dialog .confirm').tap()
    assert p.locator('.yd-summary').is_visible()
    p.locator('[data-yd=restart]').tap()
    p.locator('[data-yd=reset]').tap()
    assert p.locator('#yd-title').inner_text() == rows[0]['title']
    assert p.evaluate("localStorage.getItem('carsamba.kulup.1')") == table
    restore([2])
    assert p.locator('#yd-title').inner_text() == rows[0]['title']
    assert p.evaluate("Object.keys(localStorage).some(k=>k.startsWith('yd.hikaye.1.backup.'))")
    assert not errors, errors
    p.close()
    print('174 bölüm, 376 karar ve sonuç, 28 özel yol, üç son, serbest oyun, ayrı kayıtlar ve çevrimdışı açılış geçti.')
