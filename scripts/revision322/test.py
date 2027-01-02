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
 video_bytes=base64.b64decode('AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAPubW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAxl0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAKAAAABaAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAIAAABAAAAAAKRbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAA8AAAAPABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAACPG1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAfxzdGJsAAAAwHN0c2QAAAAAAAAAAQAAALBhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAKAAWgBIAAAASAAAAAAAAAABFUxhdmM2MS4xOS4xMDEgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAANmF2Y0MBZAAK/+EAGWdkAAqs2UKN+TARAAADAAEAAAMAHg8SJZYBAAZo6+PLIsD9+PgAAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAAAHggAAAAAAAAAGHN0dHMAAAAAAAAAAQAAAA8AAAQAAAAAFHN0c3MAAAAAAAAAAQAAAAEAAACIY3R0cwAAAAAAAAAPAAAAAQAACAAAAAABAAAUAAAAAAEAAAgAAAAAAQAAAAAAAAABAAAEAAAAAAEAABQAAAAAAQAACAAAAAABAAAAAAAAAAEAAAQAAAAAAQAAFAAAAAABAAAIAAAAAAEAAAAAAAAAAQAABAAAAAABAAAMAAAAAAEAAAQAAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAAPAAAAAQAAAFBzdHN6AAAAAAAAAAAAAAAPAAAC6gAAABAAAAANAAAADQAAAA0AAAAWAAAADwAAAA0AAAANAAAAFQAAAA8AAAANAAAADQAAABYAAAANAAAAFHN0Y28AAAAAAAAAAQAABB4AAABhdWR0YQAAAFltZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAACxpbHN0AAAAJKl0b28AAAAcZGF0YQAAAAEAAAAATGF2ZjYxLjcuMTAzAAAACGZyZWUAAAPJbWRhdAAAAq4GBf//qtxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0xIHJlZj0zIGRlYmxvY2s9MTowOjAgYW5hbHlzZT0weDM6MHgxMTMgbWU9aGV4IHN1Ym1lPTcgcHN5PTEgcHN5X3JkPTEuMDA6MC4wMCBtaXhlZF9yZWY9MSBtZV9yYW5nZT0xNiBjaHJvbWFfbWU9MSB0cmVsbGlzPTEgOHg4ZGN0PTEgY3FtPTAgZGVhZHpvbmU9MjEsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9LTIgdGhyZWFkcz0zIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0wIGJsdXJheV9jb21wYXQ9MCBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MyBiX3B5cmFtaWQ9MiBiX2FkYXB0PTEgYl9iaWFzPTAgZGlyZWN0PTEgd2VpZ2h0Yj0xIG9wZW5fZ29wPTAgd2VpZ2h0cD0yIGtleWludD0yNTAga2V5aW50X21pbj0xNSBzY2VuZWN1dD00MCBpbnRyYV9yZWZyZXNoPTAgcmNfbG9va2FoZWFkPTQwIHJjPWNyZiBtYnRyZWU9MSBjcmY9MjMuMCBxY29tcD0wLjYwIHFwbWluPTAgcXBtYXg9NjkgcXBzdGVwPTQgaXBfcmF0aW89MS40MCBhcT0xOjEuMDAAgAAAADRliIQAEP/+5sD5lleZA3/14bwG8TSLlJeKTDK3g+nEAz9MaDD5s++ko5CpSMgKIAA5QRUPAAAADEGaJGxD//6plgDmgAAAAAlBnkJ4hv8AlIEAAAAJAZ5hdEL/APOAAAAACQGeY2pC/wDzgQAAABJBmmhJqEFomUwIf//+qZYA5oEAAAALQZ6GRREsN/8AlIEAAAAJAZ6ldEL/APOBAAAACQGep2pC/wDzgAAAABFBmqxJqEFsmUwIb//+p4QBxwAAAAtBnspFFSw3/wCUgQAAAAkBnul0Qv8A84AAAAAJAZ7rakL/APOAAAAAEkGa7kmoQWyZTBRML//+jLAG5QAAAAkBnw1qQv8A84E=')
 size=400000-len(video_bytes)
 video_bytes+=size.to_bytes(4,'big')+b'free'+bytes(size-8)
 ads[2].update(videoId='12345678-1234-1234-1234-123456789abc',videoBytes=len(video_bytes))
 ads.extend(dict(ads[0],placement=k,title=k) for k in ["wordGame","readingComplete","exerciseComplete"])
 video_requests=[]
 def video_feed(route):
  video_requests.append(1);route.fulfill(status=200,content_type='video/mp4',headers={'Content-Length':str(len(video_bytes))},body=video_bytes)
 page.route('**/video/*',video_feed)
 def feed(route):
  requests.append(1);route.fulfill(status=200,content_type='application/json',body=json.dumps(dict(schema=2,ads=[],campaigns=ads)))
 page.route('**/feed-316',feed)
 page.goto(f'http://127.0.0.1:{s.server_port}/lessons.html')
 page.locator('#flight285').wait_for(state='detached',timeout=20000)
 slot=page.locator('[data-ad-placement="map"]')
 slot.locator('input').wait_for();assert not requests
 old=page.evaluate('[s.xp,s.hearts,s.coins177,s.done.slice()]')
 slot.locator('input').fill('2018-01-01')
 slot.locator('button').first.click()
 assert page.evaluate("localStorage.getItem('eeAudience312')")=='minor'
 page.evaluate("window.dispatchEvent(new Event('online'))");page.wait_for_timeout(300)
 assert not requests and not video_requests and not slot.is_visible()
 page.evaluate("localStorage.removeItem('eeAudience312');home()")
 slot.locator('button').last.click()
 assert page.evaluate("localStorage.getItem('eeAudience312')")=='unknown'
 page.evaluate("window.dispatchEvent(new Event('online'))");page.wait_for_timeout(300)
 assert not requests and not video_requests and not slot.is_visible()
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
 slot=page.locator('[data-ad-placement="lessonComplete"]')
 slot.locator('.adPlay314').wait_for()
 assert not video_requests
 slot.locator('.adPlay314').click()
 video=page.locator('#adVideo314 video')
 video.wait_for()
 duration=video.evaluate("async v=>{await v.play();return v.duration}")
 assert duration>0 and len(video_requests)==1
 page.locator('.adVideoClose314').click()
 assert page.locator('#adVideo314').count()==0
 # Word game entry: show immediately, skip, never show again during this round.
 page.evaluate("home();topicGame180(0)")
 word=page.locator('[data-ad-placement="wordGame"]')
 word.get_by_text('wordGame',exact=True).wait_for()
 word.locator('.adSkip318').click()
 for i in range(page.evaluate("Math.min(8,units[0].w.length)")):
  assert not word.count()
  page.locator('#choices180 button').first.click()
 assert not word.count()
 # Only reading campaign on entry; its video is never fetched without a user gesture.
 ads[4].update(format='video',videoId=ads[2]['videoId'],videoBytes=len(video_bytes))
 before=len(requests)
 page.evaluate("window.dispatchEvent(new Event('online'))")
 page.wait_for_function("() => true")
 for _ in range(50):
  if len(requests)>before:break
  page.wait_for_timeout(100)
 page.wait_for_timeout(500)
 page.evaluate("home()")
 entry=page.locator('.stop180:has(button[onclick="lesson(0,4)"]) > .adStart322')
 entry.wait_for()
 assert len(video_requests)==1 and not page.locator('#adVideo314').count()
 assert entry.inner_text().strip()
 initial=page.evaluate('[s.xp,s.hearts,s.coins177,s.done.slice()]')
 # A normal task button remains ad-free.
 page.locator('.stop180 button[onclick="lesson(0,4)"]').click()
 assert not page.locator('#adVideo314').count() and not page.locator('[data-ad-entry318]').count()
 page.locator('#readStart253').wait_for()
 page.evaluate("home()")
 entry.click()
 # The task has not yet opened. Playback starts immediately on the explicit ad action.
 video=page.locator('#adVideo314 video')
 video.wait_for()
 assert page.locator('.adCinema320').count()==1
 assert page.locator('.journey180').count()==1 and not page.locator('#readStart253').count()
 rect=page.locator('.adCinema320').bounding_box()
 assert rect['width']==360 and rect['height']==780,rect
 video.evaluate("async v=>{await v.play();return v.duration}")
 video.evaluate("v=>{v.currentTime=v.duration}")
 page.locator('[data-finished320="1"]').wait_for()
 assert page.locator('.adVideoClose314').inner_text()=='×'
 page.locator('.adVideoClose314').click()
 page.locator('#readStart253').wait_for()
 assert not page.locator('#adVideo314').count() and not page.locator('[data-ad-entry318]').count()
 assert page.evaluate('[s.xp,s.hearts,s.coins177,s.done.slice()]')==initial
 page.evaluate("home()")
 entry.click()
 page.locator('.adVideoClose314').click()
 page.locator('#readStart253').wait_for()
 assert not page.locator('#adVideo314').count() and not page.locator('[data-ad-entry318]').count()
 assert page.evaluate('[s.xp,s.hearts,s.coins177,s.done.slice()]')==initial
 read=page.locator('[data-ad-placement="readingComplete"]')
 page.locator('#readStart253').click()
 for i in range(page.evaluate("readingBank253[0].questions.length")):
  assert not read.count()
  page.locator('#readOptions253 button').first.click()
  page.locator('#readNext253').click()
 assert not read.count()
 page.locator('[data-ad-placement="lessonComplete"]').locator('.adPlay314').wait_for()
 # Exercise entry and no specialized ad mid-question or at completion.
 page.evaluate("home();begin13(0)")
 exercise=page.locator('[data-ad-placement="exerciseComplete"]')
 exercise.get_by_text('exerciseComplete',exact=True).wait_for()
 exercise.locator('.adSkip318').click()
 for i in range(page.evaluate("ex13.items.length")):
  assert not exercise.count()
  page.evaluate("grade13(ex13.items[ex13.pos].word[0],ex13.items[ex13.pos].word[0])")
  page.locator('#exNext').click()
 assert not exercise.count()
 page.evaluate("home();s.hearts=5;lesson(0,2)")
 exercise.wait_for()
 # Answering the first question without clicking ad dismisses it.
 page.locator('#choices button').first.click()
 assert not exercise.count()
 # Direct opt-in entries also work for the other two ad placements.
 for ad in ads:
  if ad['placement'] in ('wordGame','exerciseComplete'):
   ad.update(format='video',videoId=ads[2]['videoId'],videoBytes=len(video_bytes))
 before=len(requests)
 page.evaluate("home();window.dispatchEvent(new Event('online'))")
 for _ in range(60):
  if len(requests)>before:break
  page.wait_for_timeout(100)
 for call,selector in [('topicGame180(0)','#choices180'),('lesson(0,2)','#choices')]:
  page.evaluate("home();s.hearts=5")
  adbtn=page.locator('.stop180:has(button[onclick="'+call+'"]) > .adStart322')
  adbtn.wait_for()
  adbtn.click()
  page.locator('.adCinema320').wait_for()
  assert page.locator('.journey180').count()==1
  page.locator('.adVideoClose314').click()
  page.locator(selector).wait_for()
  assert not page.locator('[data-ad-entry318]').count()
 # Games menu has a separate optional action; direct word game still works.
 page.evaluate("games()")
 gamead=page.locator('.adTile322:has(button[onclick="start(modes[0])"]) > .adStart322')
 gamead.wait_for()
 gamead.click()
 page.locator('.adCinema320').wait_for()
 page.locator('.adVideoClose314').click()
 page.locator('#choices').wait_for()
 assert not page.locator('[data-ad-entry318]').count()
 # Disable all video campaigns, verify no stale optional actions.
 ads[:]=[a for a in ads if a['placement'] not in ('wordGame','readingComplete','exerciseComplete')]
 page.evaluate("home();window.dispatchEvent(new Event('online'))")
 page.locator('.adStart322').first.wait_for(state='detached')
 # Reading campaign cannot appear on the map if map is disabled.
 ads[:]=[a for a in ads if a['placement']!='map']
 page.evaluate("home();window.dispatchEvent(new Event('online'))")
 page.locator('[data-ad-placement="map"]').wait_for(state='hidden')
 assert not page.locator('[data-ad-placement="readingComplete"]').count()
 assert not errors,errors
 browser.close()
s.shutdown()
print('Entry ad isolation, skip, video and results, adult-only and legacy placements passed')
