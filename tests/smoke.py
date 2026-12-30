"""Browser tests for Niners Sweep.

Runs the app in headless Chrome on a desktop and a phone-sized screen, with ESPN replaced
by the saved data in tests/fixtures so results never depend on real games.
Run locally:  pip install playwright && playwright install chromium && python tests/smoke.py
Exits with code 1 if anything fails, which marks the GitHub check red.
"""
import asyncio, base64, json, os, subprocess, sys, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIX = os.path.join(ROOT, 'tests', 'fixtures')
PORT = 8765
URL = f'http://localhost:{PORT}/niners/index.html'
FAILS = []


def check(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + (f'  ({detail})' if detail and not ok else ''))
    if not ok:
        FAILS.append(name)


async def mock(page, board='board_live.json', summary='summary_live.json'):
    async def reply(route, f):
        await route.fulfill(path=os.path.join(FIX, f), content_type='application/json',
                            headers={'Access-Control-Allow-Origin': '*'})
    await page.unroute('**/*')
    for pat, f in [('**/teams/sf/schedule', 'schedule.json'), ('**/nfl/scoreboard', board),
                   ('**/standings?level=3', 'stand.json'), ('**/nfl/summary*', summary)]:
        await page.route(pat, lambda r, req=None, f=f: reply(r, f))


async def close_modals(page):
    seen = []
    for _ in range(6):
        if await page.evaluate("document.getElementById('modal').classList.contains('on')"):
            seen.append(await page.evaluate("document.getElementById('mt').textContent"))
            await page.evaluate("document.getElementById('mok').click()")
            await page.wait_for_timeout(300)
    return seen


VISIBLE = "[...document.querySelectorAll('header,section,.subbar')].filter(e=>e.id&&!e.hidden).map(e=>e.id).join(',')"


async def run(browser, label, viewport, ua=None):
    print(f'\n== {label} ==')
    ctx = await browser.new_context(viewport=viewport, **({'user_agent': ua} if ua else {}))
    page = await ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    await mock(page)
    await page.goto(URL)
    await page.wait_for_timeout(1200)
    check(f'{label}: welcome card shows on first visit', 'Welcome, Faithful' in await close_modals(page))
    check(f'{label}: bundled fonts load', await page.evaluate("document.fonts.check('16px Graduate')&&document.fonts.check('800 16px Barlow')"))

    for tab, expect in [('home', 'dash'), ('gameday', 'gameday'), ('play', 'battle'), ('rewards', 'rewards'), ('more', 'highlights')]:
        await page.evaluate(f"location.hash='#{tab}'")
        await page.wait_for_timeout(250)
        vis = await page.evaluate(VISIBLE)
        check(f'{label}: {tab} tab shows {expect}', expect in vis.split(','), vis)
    for link, expect in [('privacy', 'legal'), ('trivia', 'trivia'), ('kick', 'kick'), ('settings', 'settings'), ('trophies', 'trophies')]:
        await page.evaluate(f"location.hash='#{link}'")
        await page.wait_for_timeout(250)
        check(f'{label}: #{link} link opens {expect}', expect in (await page.evaluate(VISIBLE)).split(','))

    # Question of the day pays once
    await page.evaluate("location.hash='#home'")
    await page.wait_for_timeout(250)
    g0 = await page.evaluate('E2.coins')
    await page.click('#social [data-qd="0"]')
    await page.wait_for_timeout(200)
    g1 = await page.evaluate('E2.coins')
    await page.evaluate('qotdAnswer(0)')
    check(f'{label}: question of the day pays 50 gold once', g1 - g0 == 50 and await page.evaluate('E2.coins') == g1, f'{g0}->{g1}')

    # Friend challenge round trip
    code = base64.urlsafe_b64encode(json.dumps({'g': 'blitz', 's': 120, 'n': 'Trey'}).encode()).decode().rstrip('=')
    await page.goto(URL + '?c=' + code)
    await page.wait_for_timeout(900)
    titles = await close_modals(page)
    check(f'{label}: challenge link opens challenge', any('challenged you' in t for t in titles), str(titles))
    check(f'{label}: challenge link is removed from the address', await page.evaluate('location.search') == '')
    check(f'{label}: challenge card on Today', 'Trey' in await page.evaluate("document.getElementById('chalbox').textContent"))
    await page.evaluate('BL.on=true;BL.score=150;BL.correct=15;blEnd()')
    await page.wait_for_timeout(300)
    check(f'{label}: beating a challenge pays and unlocks trophy', 'Challenge beaten!' in await close_modals(page) and await page.evaluate('!!got.rival'))
    bad = base64.urlsafe_b64encode(json.dumps({'g': 'gaunt', 's': 99}).encode()).decode()
    await page.evaluate("CHAL=null;store.set('ninersChal',null)")
    await page.goto(URL + '?c=' + bad)
    await page.wait_for_timeout(700)
    check(f'{label}: impossible challenge is ignored', await page.evaluate('CHAL') is None)

    # Live game mode
    await page.evaluate("location.hash='#gameday'")
    await page.wait_for_timeout(1500)
    await close_modals(page)
    check(f'{label}: live game mode shows', await page.evaluate("!document.getElementById('livex').hidden"))
    check(f'{label}: win probability reads 64%', '49ers 64%' in await page.evaluate("document.querySelector('.wpl').innerText"))
    await page.click('[data-lp="SF"]')
    await mock(page, summary='summary_live2.json')
    g0 = await page.evaluate('E2.coins')
    await page.evaluate('liveTick()')
    await page.wait_for_timeout(600)
    check(f'{label}: right "who scores next" call pays 60', await page.evaluate('E2.coins') - g0 == 60)
    await mock(page, board='board.json')
    await page.reload()
    await page.wait_for_timeout(1200)
    await close_modals(page)
    check(f'{label}: live mode hides when no game is on', await page.evaluate("document.getElementById('livex').hidden"))

    # Backup and restore
    await page.evaluate("location.hash='#settings'")
    await page.wait_for_timeout(300)
    await page.click('#bkmake')
    code = await page.evaluate("document.getElementById('bktext').value")
    await page.evaluate("E2.coins=1;saveE()")
    await page.fill('#bktext', code)
    await page.click('#bkload')
    await page.wait_for_timeout(900)
    await close_modals(page)
    check(f'{label}: backup code restores progress', await page.evaluate('E2.coins') > 1)
    check(f'{label}: report details include version', 'v6.' in await page.evaluate('bugDetails()'))

    sw = await page.evaluate('document.documentElement.scrollWidth')
    check(f'{label}: no sideways scrolling', sw <= viewport['width'], str(sw))
    check(f'{label}: no JavaScript errors', not errors, '; '.join(errors[:3]))
    await ctx.close()


async def main():
    server = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', ROOT],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        async with async_playwright() as p:
            exe = os.environ.get('CHROME_PATH')
            browser = await p.chromium.launch(**({'executable_path': exe} if exe else {}), args=['--no-sandbox'])
            await run(browser, 'desktop', {'width': 1280, 'height': 900})
            await run(browser, 'iphone', {'width': 390, 'height': 844},
                      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
            await browser.close()
    finally:
        server.terminate()
    print(f'\n{len(FAILS)} failed' if FAILS else '\nAll checks passed')
    sys.exit(1 if FAILS else 0)


asyncio.run(main())
