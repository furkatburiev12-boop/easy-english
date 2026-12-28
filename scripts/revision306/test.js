const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
 await p.locator('#flight285').waitFor({state:'detached',timeout:15000});
 for(const width of [320,390,480]){
  await p.setViewportSize({width,height:844});
  const result=await p.evaluate(()=>{const brand=document.querySelector('header b.brand277'),style=getComputedStyle(brand,'::before');return {content:style.content,image:style.backgroundImage,frame:style.borderTopWidth,shadow:style.boxShadow,bg:style.backgroundColor,brand:brand.getBoundingClientRect().right,stats:document.querySelector('#stats').getBoundingClientRect().left}});
  assert.equal(result.content,'""'); assert.match(result.image,/data:image\/svg\+xml;base64,/);assert.equal(result.frame,"0px");assert.equal(result.shadow,"none");assert.equal(result.bg,"rgba(0, 0, 0, 0)");assert.ok(result.brand<=result.stats+1);
 }
 await p.setViewportSize({width:390,height:844});
 if(process.argv[3])await p.screenshot({path:process.argv[3]});
 assert.deepEqual(errors,[]);console.log('PASS frameless transparent airplane header at three screen widths');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
