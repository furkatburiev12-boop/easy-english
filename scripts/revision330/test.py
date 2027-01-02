from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os,threading,http.server,functools
root=Path(sys.argv[1]).resolve()
handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root))
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':844})
 page.add_init_script("""window.calls328=[];window.openReminder=false;
 window.AndroidVoice={badgeReady328(){calls328.push(['ready'])},autoReminder330(){calls328.push(['auto'])},checkAppUpdates225(manual,lang){calls328.push(['check',manual,lang])},reminderAllowed328(){return true},reminderSettings328(){return '0:1080'},setReminder328(...args){calls328.push(['config',...args])},syncReminder328(...args){calls328.push(['sync',...args])},takeReminder328(){let r=openReminder;openReminder=false;return r},speak(){},stop(){}};
 """)
 page.goto(f'http://127.0.0.1:{server.server_port}/lessons.html')
 page.locator('#flight285').wait_for(state='detached',timeout=20000)
 page.wait_for_function("calls328.some(x=>x[0]==='check'&&!x[1])")
 page.evaluate("eeUpdate328(true)")
 page.locator('#nav button[onclick="profile()"] .updateBadge328').wait_for()
 page.locator('#nav button[onclick="profile()"]').click()
 page.locator('#openSettings229 .updateBadge328').wait_for()
 page.locator('#openSettings229').click()
 page.locator('#settingsUpdate229 .updateBadge328').wait_for()
 page.locator('#settingsUpdate229').click()
 assert page.evaluate("calls328.some(x=>x[0]==='check'&&x[1])")
 page.wait_for_function("calls328.filter(x=>x[0]==='auto').length===1")
 assert page.locator('#reminderEnabled328,#reminderTime328,#reminderPermission328,#reminderStatus328').count()==0
 assert not page.evaluate("calls328.some(x=>x[0]==='config')")
 page.evaluate("eeUpdate328(false)")
 assert page.locator('.updateBadge328').count()==0
 old=page.evaluate("[s.xp,s.hearts,s.coins177,s.done.slice()]")
 page.evaluate("home();lesson(0,4)")
 page.wait_for_function("localStorage.getItem('eeTask328')==='lesson:0:4'")
 page.evaluate("home();openReminder=true;eeReminderOpen328()")
 page.locator('#reading253').wait_for()
 assert page.evaluate("localStorage.getItem('eeTask328')==='lesson:0:4'")
 page.evaluate("home();topicGame180(0)")
 page.wait_for_function("localStorage.getItem('eeTask328')==='topic:0'")
 page.evaluate("home();openReminder=true;eeReminderOpen328()")
 page.locator('#word180').wait_for()
 assert page.evaluate("[s.xp,s.hearts,s.coins177,s.done.slice()]")==old
 page.evaluate("home();s.lang=1;profile();settings229()")
 assert page.locator('#reminderEnabled328,#reminderTime328,#reminderPermission328').count()==0
 page.evaluate("s.lang=2;settings229()")
 assert page.locator('#reminderEnabled328,#reminderTime328,#reminderPermission328').count()==0
 browser.close()
server.shutdown()
print('Update badge, automatic reminder setup, removed controls, notification deep links, languages, progress unchanged.')
