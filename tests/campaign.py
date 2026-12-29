"""Run against the local Vite server. See README for setup."""
from playwright.sync_api import sync_playwright
import os
from pathlib import Path
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--disable-webgl'])
    a = b.new_page(viewport={'width': 1100, 'height': 760})
    a.set_default_timeout(12500)
    errors = []
    a.on('pageerror', lambda e: errors.append(str(e)))
    a.on('console', lambda m: print(m.text) if m.text.startswith('BOT') else None)

    # Expose live game state in this isolated page only. No debug interface ships.
    def hook(route):
        res = route.fetch()
        route.fulfill(response=res, body=res.text() + '\nwindow.qa=()=>({p:playerScene,h:playerScene?.hero,level,roomTime,falls,order,keys,press,boss})')
    a.context.route('**/main.ts*', hook)
    a.goto('http://127.0.0.1:5190')
    a.wait_for_function('window.qa && qa().h')
    a.click('#chapters')
    assert a.locator('#grid button:enabled').count() == 1
    a.click('#closeBook')
    a.click('#start')
    a.evaluate(Path(__file__).with_name('route.js').read_text())
    try:
        a.wait_for_function('qa().level===5', timeout=145000)
        print('boss reached', a.evaluate('qa().falls'))
    except:
        print(a.evaluate('()=>[qa().level,qa().h.x,qa().h.y,qa().roomTime,qa().falls]'))
        a.screenshot(path='failed.png')
        raise
    a.click('#restore')

    # Use the detached controls for the first run, then retry in one tab.
    def beat(page, split=False):
        if split:
            with a.expect_popup() as popup:
                a.click('#detach')
            w = popup.value
            w.click('[data-pad="2"]')
            a.wait_for_function('qa().boss.state.armed')
            w.close()
            a.wait_for_selector('#pads')
        for i in range(3):
            if not split or i > 0:
                a.keyboard.press(str(page.evaluate('qa().boss.state.target+1')))
            a.wait_for_function('qa().boss.open')
            a.keyboard.press('Space')
        page.wait_for_selector('#exitBoss')
    beat(a, True)
    a.keyboard.press('e')
    a.wait_for_selector('#film')
    print('secret', a.locator('h2').inner_text())
    a.click('#endMap')
    a.click('#grid button:nth-child(11)')
    a.click('#restore')
    beat(a)
    a.click('#exitBoss')
    with a.expect_popup() as popup:
        a.click('#cross')
    c = popup.value
    c.on('pageerror', lambda e: errors.append(str(e)))

    def final(page, together):
        page.wait_for_function('window.qa&&qa().h?.body?.blocked.down')
        k = page.keyboard

        def until(cond):
            page.wait_for_function('qa().h.x' + cond)
        k.down('ArrowRight')
        until('>=167')
        k.press('Space')
        if together:
            until('>=312')
            k.up('ArrowRight')
            k.down('ArrowLeft')
            until('<=276')
            k.press('Space')
        else:
            until('>=361')
            k.press('Space')
        page.wait_for_selector('#film')
        k.up('ArrowRight')
        k.up('ArrowLeft')
        print('ending', page.locator('h2').inner_text())
    final(c, False)
    a.wait_for_selector('#film')
    c.click('#resume')
    a.click('#endMap')
    a.click('#grid button:nth-child(12)')
    a.keyboard.press('p')
    a.wait_for_selector('dialog[open]')
    a.keyboard.press('p')
    final(a, True)
    a.wait_for_timeout(1800)
    assert a.evaluate("qa().order.every(i=>localStorage['outsideBest'+i])")
    print(a.locator('#details').inner_text())
    a.click('#endMap')
    print(a.locator('#counts').inner_text())
    assert a.evaluate("['Together','Alone','Free'].every(x=>localStorage['outside'+x])")
    assert not errors, errors
