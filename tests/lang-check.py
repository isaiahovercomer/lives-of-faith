from playwright.sync_api import sync_playwright
from pathlib import Path
shots=Path('/workspace/ui-polish-2026-12/shots/lives');shots.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True)
 for loc,lang in [('zh-TW','zh-Hant'),('en-US','en'),('ja-JP','en')]:
  c=b.new_context(locale=loc,viewport={'width':390,'height':844});page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  page.goto('http://127.0.0.1:9876/',wait_until='networkidle');assert page.locator('html').get_attribute('lang')==lang
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  btn=page.locator('#lang-btn');box=btn.bounding_box();assert box['height']>=44 and box['width']>=44
  for elem in page.locator('nav a, #theme-btn').all():
   a=elem.bounding_box();assert not (box['x']<a['x']+a['width'] and box['x']+box['width']>a['x'] and box['y']<a['y']+a['height'] and box['y']+box['height']>a['y']), 'overlap'
  page.screenshot(path=str(shots / ('lang-'+loc+'.png')),full_page=True)
  with page.expect_navigation(wait_until='networkidle'): btn.click()
  new=page.locator('html').get_attribute('lang');assert new!=lang;page.reload(wait_until='networkidle');assert page.locator('html').get_attribute('lang')==new
  page.goto('http://127.0.0.1:9876/#/p/moses',wait_until='networkidle');page.locator('#showall-btn').click();page.locator('[data-choice]').first.click();assert page.locator('[data-choice]').first.evaluate('(e)=>e.classList.contains("sel")'); assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert not errors,errors
  print(loc,lang,'switch/reload/interaction/mobile OK');c.close()
 c=b.new_context(locale='en-US');page=c.new_page();page.route('**/people.json.gz', lambda route: route.abort());page.goto('http://127.0.0.1:9876/',wait_until='networkidle');assert page.locator('#draw-btn').count()==1;assert page.evaluate('PEOPLE.length')==720;print('壓縮資料載入失敗時的備援 OK');c.close()
 c=b.new_context(locale='en-US');page=c.new_page();page.goto('http://127.0.0.1:9876/#/p/moses',wait_until='networkidle');page.locator('#showall-btn').click();page.wait_for_timeout(100);assert '走完了他的一生' not in page.locator('#review-card').inner_text();assert 'life' in page.locator('#review-card').inner_text().lower();c.close()
 c=b.new_context(locale='en-US',viewport={'width':1280,'height':900});page=c.new_page();page.goto('http://127.0.0.1:9876/',wait_until='networkidle');page.screenshot(path=str(shots/'lang-en-desktop.png'),full_page=True);c.close();b.close()
