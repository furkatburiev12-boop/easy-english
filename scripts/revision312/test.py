from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, os, threading, http.server, functools, json, subprocess, tempfile, base64
root=Path(sys.argv[1]).resolve()
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':360,'height':780})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 requests=[]
 ads=[dict(placement=k,title='Test sponsor',description='Test',starts='2020-01-01',ends='2099-12-31',link='https://example.com/',format=f,image='',question='Choose one',choices=['First','Second','Third'],answer=1) for k,f in [('map','photo'),('games','playable'),('lessonComplete','video')]]
 with tempfile.TemporaryDirectory() as tmp:
  path=Path(tmp)/'test.mp4'
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-f','lavfi','-i','color=c=purple:s=160x90:d=1:r=15','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',str(path)],check=True)
  ads[2]['image']='data:video/mp4;base64,'+base64.b64encode(path.read_bytes()).decode()
  assert len(ads[2]['image'])<400100
 def feed(route):
  requests.append(1);route.fulfill(status=200,content_type='application/json',body=json.dumps(dict(schema=2,ads=[],campaigns=ads)))
 page.route('**/feed',feed)
 page.goto(f'http://127.0.0.1:{s.server_port}/lessons.html')
 page.locator('#flight285').wait_for(state='detached',timeout=20000)
 slot=page.locator('[data-ad-placement="map"]')
 slot.locator('input').wait_for();assert not requests
 old=page.evaluate('[s.xp,s.hearts,s.coins177,s.done.slice()]')
 slot.locator('input').fill('2018-01-01')
 slot.locator('button').first.click()
 assert page.evaluate("localStorage.getItem('eeAudience312')")=='minor'
 page.evaluate("window.dispatchEvent(new Event('online'))");page.wait_for_timeout(300)
 assert not requests and not slot.is_visible()
 page.evaluate("localStorage.removeItem('eeAudience312');home()")
 slot.locator('button').last.click()
 assert page.evaluate("localStorage.getItem('eeAudience312')")=='unknown'
 page.evaluate("window.dispatchEvent(new Event('online'))");page.wait_for_timeout(300)
 assert not requests and not slot.is_visible()
 page.evaluate("localStorage.removeItem('eeAudience312');home()")
 slot.locator('input').fill('1996-01-01')
 page.evaluate("window.open=(...a)=>window.lastOpen312=a")
 slot.locator('button').first.click()
 slot.get_by_text('Test sponsor',exact=True).wait_for()
 assert requests and page.evaluate("localStorage.getItem('eeAudience312')")=='adult'
 page.on('dialog',lambda d:d.accept())
 slot.locator('button').click()
 assert page.evaluate("window.lastOpen312[0]")=='https://example.com/'
 page.evaluate('games()')
 game=page.locator('[data-ad-placement="games"]')
 game.get_by_text('Second',exact=True).click()
 assert game.locator('span').count()>=2
 assert page.evaluate('[s.xp,s.hearts,s.coins177,s.done.slice()]')==old
 page.evaluate('home();complete(0,0)')
 video=page.locator('[data-ad-placement="lessonComplete"] video')
 video.wait_for()
 duration=video.evaluate("async v=>{v.preload='metadata';await v.play();return v.duration}")
 assert duration>0
 assert not errors,errors
 browser.close()
s.shutdown()
print('Age gate, no minor network, adult feed, clickable URL, playable and unchanged progress passed')
