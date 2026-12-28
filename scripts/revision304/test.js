const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http'),{PNG}=require('pngjs');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'domcontentloaded'});
 const intro=p.locator('#flight285');
 await intro.waitFor({state:'attached',timeout:8000});
 assert.equal(await intro.locator('strong').textContent(),'Easy English');
 assert.equal(await intro.locator('.letter302').count(),11);
 assert.equal(await intro.locator('.star302').count(),3);
 assert.equal(await intro.locator('.read285 span').count(),0);
 assert.equal(await intro.locator('.star302').first().evaluate(e=>getComputedStyle(e).animationName),'twinkle302');
 assert.equal(await intro.locator('.letter302').first().evaluate(e=>getComputedStyle(e).animationName),'write302');
 assert.ok(await intro.locator('strong').evaluate(e=>e.getBoundingClientRect().width<=innerWidth));
 // Complete lettering before the original 4.6-second launch animation ends.
 await p.waitForFunction(()=>{const e=document.querySelector('#flight285 .letter302:last-child');return e&&Number(getComputedStyle(e).opacity)>.99},{},{timeout:4000});
 const glyphs=await intro.locator('.gold302').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {letter:e.textContent,clip:c.backgroundClip,image:c.backgroundImage,x:r.x,y:r.y,right:r.right,bottom:r.bottom}}));
 assert.equal(glyphs.map(e=>e.letter).join(''),'English');
 for(const g of glyphs){assert.equal(g.clip,'text');assert.match(g.image,/linear-gradient/)}
 const x=Math.floor(Math.min(...glyphs.map(g=>g.x))),y=Math.floor(Math.min(...glyphs.map(g=>g.y)));
 const right=Math.ceil(Math.max(...glyphs.map(g=>g.right))),bottom=Math.ceil(Math.max(...glyphs.map(g=>g.bottom)));
 const screen=await p.screenshot({path:process.argv[3]||undefined});
 const img=PNG.sync.read(screen);
 let gold=0,alpha=0,n=0;
 for(let yy=y;yy<bottom;yy++)for(let xx=x;xx<right;xx++){
   const i=(yy*img.width+xx)*4,r=img.data[i],g=img.data[i+1],b=img.data[i+2];n++;
   if(r>155&&g>105&&r>b+35)gold++;
   if(b>r+25&&b>g+25)alpha++;
 }
 assert.ok(gold/n>.08&&gold/n<.75,'Gold lettering must not become a rectangle: '+gold/n);
 assert.ok(alpha/n>.12,'Purple background must remain visible between glyphs: '+alpha/n);
 console.log('PASS 304 actual screenshot: gold glyph coverage',gold/n,'purple gaps',alpha/n);
 const percent=Number(await intro.locator('.track285').getAttribute('aria-valuenow'));
 assert.ok(percent>=0&&percent<=100);
 await intro.waitFor({state:'detached',timeout:11000});
 assert.deepEqual(errors,[]);
 console.log('PASS 302: 3D title writes progressively, three stars twinkle, opening label removed, original progress/finish timing works');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
