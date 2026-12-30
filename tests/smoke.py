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


class FakeSupabase:
    """Stands in for the Supabase functions so tests never touch the real leaderboards."""
    def __init__(self):
        self.dev, self.prof, self.codes, self.n = {}, {}, {}, 0
    def device(self, sec):
        if not sec or len(sec) < 32: raise ValueError('bad device key')
        if sec not in self.dev:
            self.n += 1; pid = f'p{self.n}'
            self.prof[pid] = {'name': None, 'scores': {}, 'w': 0, 'l': 0, 'data': None, 'at': None}
            self.dev[sec] = pid
        return self.dev[sec]
    def board(self, rows, me):
        rows.sort(key=lambda r: -r[1])
        top = [{'r': i + 1, 'n': self.prof[p]['name'], 's': v, 'me': p == me} for i, (p, v) in enumerate(rows)]
        mine = next(({'r': t['r'], 's': t['s']} for t in top if t['me']), None)
        return {'top': top[:25], 'me': mine, 'count': len(top), 'week': '2026-12-28'}
    def call(self, fn, b):
        sec = b.get('p_secret')
        if fn == 'ns_set_name':
            pid = self.device(sec); n = b['p_name'].strip()
            if len(n) < 2: raise ValueError('Names need 2 to 20 characters.')
            if any(q['name'] and q['name'].lower() == n.lower() and k != pid for k, q in self.prof.items()): raise ValueError('That name is taken. Try another.')
            self.prof[pid]['name'] = n; return {'name': n}
        if fn == 'ns_submit':
            pid = self.device(sec); sc = self.prof[pid]['scores']; g = b['p_game']
            if b['p_score'] > {'blitz': 3000, 'gaunt': 5, 'kick': 80}[g]: raise ValueError('score out of range')
            sc[g] = max(sc.get(g, 0), b['p_score']); return {'ok': True}
        if fn == 'ns_board':
            me = self.dev.get(sec)
            return self.board([(k, q['scores'][b['p_game']]) for k, q in self.prof.items() if q['name'] and b['p_game'] in q['scores']], me)
        if fn == 'ns_pickem':
            pid = self.device(sec); self.prof[pid]['w'], self.prof[pid]['l'] = b['p_w'], b['p_l']; return {'ok': True}
        if fn == 'ns_pickem_board':
            return {'top': [], 'me': None, 'count': 0}
        if fn == 'ns_save_progress':
            pid = self.device(sec); self.n += 1; at = f'2026-12-30T23:{self.n % 60:02d}:00Z'
            self.prof[pid]['data'], self.prof[pid]['at'] = b['p_data'], at; return {'at': at}
        if fn == 'ns_load_progress':
            q = self.prof[self.device(sec)]; return {'data': q['data'], 'at': q['at'], 'name': q['name']}
        if fn == 'ns_link_create':
            self.codes['ABC234'] = self.device(sec); return {'code': 'ABC234', 'expires': '2026-12-31T00:00:00Z'}
        if fn == 'ns_link_claim':
            pid = self.codes.pop(b['p_code'].upper(), None)
            if not pid: raise ValueError('That code is wrong or expired.')
            self.device(sec); self.dev[sec] = pid; q = self.prof[pid]
            return {'name': q['name'], 'data': q['data'], 'at': q['at']}
        raise ValueError('unknown function')


FAKE = FakeSupabase()


async def supabase_route(route, req=None):
    req = route.request
    fn = req.url.rsplit('/', 1)[-1]
    try:
        body = json.dumps(FAKE.call(fn, json.loads(req.post_data or '{}'))); status = 200
    except ValueError as e:
        body = json.dumps({'message': str(e)}); status = 400
    await route.fulfill(status=status, body=body, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'})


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
    await page.route('**/rest/v1/rpc/*', supabase_route)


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
    check(f'{label}: report details include version', 'v7.' in await page.evaluate('bugDetails()'))

    # Leaderboards: nothing uploads before a name is picked
    before = len(FAKE.dev)
    await page.evaluate("onlineScore('blitz',640)")
    await page.wait_for_timeout(300)
    check(f'{label}: no upload before choosing a name', len(FAKE.dev) == before)
    await page.evaluate("location.hash='#boards'")
    await page.wait_for_timeout(400)
    check(f'{label}: leaderboards open on Rewards', 'boards' in (await page.evaluate(VISIBLE)).split(','))
    await page.fill('#brdname', f'Tester {label}')
    await page.click('#brdgo')
    await page.wait_for_timeout(900)
    board = await page.evaluate("document.getElementById('brdlist').innerText")
    check(f'{label}: saved score shows on board after naming', f'Tester {label} (you)' in board and '640' in board, board[:120])
    check(f'{label}: name form hides once named', await page.evaluate("document.getElementById('brdform').hidden"))
    await page.click('#brdren')
    await page.fill('#brdname', 'Tester desk')
    await page.click('#brdgo')
    await page.wait_for_timeout(500)
    if label != 'desktop':
        msg = await page.evaluate("document.getElementById('brdmsg').textContent"); check(f'{label}: taken name is refused', 'taken' in msg, msg + ' / ' + str([q['name'] for q in FAKE.prof.values()]))

    # Progress sync and device linking
    await page.evaluate("location.hash='#settings'")
    await page.wait_for_timeout(300)
    await page.click('#s_sync')
    await page.wait_for_timeout(700)
    check(f'{label}: sync turns on', await page.evaluate('ON.sync') and 'On' in await page.evaluate("document.getElementById('syncstat').textContent"))
    await page.click('#linkget')
    await page.wait_for_timeout(600)
    check(f'{label}: link code shown', 'ABC234' in await page.evaluate("document.getElementById('linkmsg').textContent"))
    coins = await page.evaluate('E2.coins')
    ctx2 = await browser.new_context(viewport=viewport, **({'user_agent': ua} if ua else {}))
    other = await ctx2.new_page()
    await mock(other)
    await other.goto(URL + '#settings')
    await other.wait_for_timeout(900)
    await close_modals(other)
    await other.click('#s_sync')
    await other.wait_for_timeout(600)
    await other.click('#linkin2')
    await other.fill('#linkin', 'abc234')
    await other.click('#linkuse')
    await other.wait_for_timeout(2500)
    check(f'{label}: linked device gets the same progress', await other.evaluate('E2.coins') == coins, f"{await other.evaluate('E2.coins')} vs {coins}")
    await ctx2.close()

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
