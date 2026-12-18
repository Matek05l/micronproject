const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(process.execPath,'../..')]}));
const args=process.argv.slice(2);
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--no-first-run']});
 try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 if(args.includes('quick'))await page.emulateMedia({reducedMotion:'reduce'});
 page.on('pageerror',err=>{console.error(err); errors.push(String(err))});
 page.on('console',msg=>{ if(['warning','error'].includes(msg.type()))console.log(msg.type(),msg.text().slice(0,2000));if(msg.type()==='error')errors.push(msg.text())});
 const show=async(name,t=1200)=>{
  await page.waitForTimeout(args.includes('quick')?280:t);
  console.log(name,await page.locator('#pins .pin:not(.invisible)').count());
  await page.screenshot({path:path.join(__dirname,name+'.png'),timeout:45000});
 };
 await page.goto('http://localhost:5173/');
 await page.waitForSelector('body[data-ready=true]',{timeout:65000}).catch(async()=>console.log('load problem',await page.locator('#loading p').textContent()));
 await show('start');
 const stats=async name=>console.log(name,await page.evaluate(()=>({...document.body.dataset})));
 await stats('initial');
 assert.deepEqual(errors,[]);
 if(args.includes('walk')){
   const picks=[['plaza','plaza'],['plaza/1','square'],['plaza/2','link'],['plaza/3','tower'],['fab3','fabrication'],['polnoc','foundations'],['park/1','junction']];
   for(const [route,name] of picks){
     await page.goto('http://localhost:5173/#'+route);
     await show(name);
     if(route==='plaza'){
       await page.locator('#fast').click();await show('fast');await stats('fast');
       await page.locator('#real').click();await show('again');
       await page.locator('#night').click();await show('nocturne');await stats('realistic');await page.locator('#day').click();
     }
   }
   await page.locator('#close').click();
   await page.locator('#open-places').click();
   assert.equal(await page.locator('#places button').count(),12);
   await page.locator('#places button').first().click();await show('via-menu');
   await page.locator('#close').click();
   assert.deepEqual(errors,[]);
 }
 if(args.includes('photo')){
   const fs=require('node:fs');
   await page.locator('#photo').click();
   await page.locator('#cancel').click({timeout:30000});
   await page.waitForTimeout(600);
   const download=page.waitForEvent('download',{timeout:600000});
   const report=setInterval(()=>page.locator('#exposure p').textContent({timeout:8000}).then(s=>console.log(s)).catch(()=>{}),14000);
   await page.locator('#photo').click();
   const capture=await download.finally(()=>clearInterval(report));
   const file=path.join(__dirname,'..',capture.suggestedFilename());
   await capture.saveAs(file);
   const png=fs.readFileSync(file);
   assert.equal(png.readUInt32BE(16),15360);assert.equal(png.readUInt32BE(20),8640);
   console.log('PNG 15360 x 8640',file,png.length);
   await page.locator('#exposure').waitFor({state:'hidden'});
   await show('after-photo');
   assert.deepEqual(errors,[]);
 }
 if(args.includes('basic'))return;
 const click=async(sel)=>page.locator(sel).click({timeout:15000});
 if(args.includes('links')){
   for(const [hash,title,name] of [['budowa/1','Plac budowy','steel'],['fab2','Fabryka II','mega'],['badania','Centrum badań','research']]){
     await page.goto('http://localhost:5173/#'+hash);
     await page.getByRole('heading',{name:title,exact:true}).waitFor();
     await show(name);
   }
   await click('#close');await page.waitForTimeout(3000);
   await page.locator('.pin-budowa').click();
   await page.waitForTimeout(3500);
   await page.getByRole('button',{name:'Montaż',exact:true}).click();
   await page.waitForTimeout(2900);
   await click('#built');await show('completed');
   await click('#build');await click('#reset');await page.waitForTimeout(2900);
 }
 if(args.includes('all')){
 const names=['lab','office','fab','tram','mega','research','site','logistics','plaza','fabrication','foundations','park'];
 for(const [idx,name] of names.entries()){
   if(args.includes('new')&&idx<8)continue;
   if(idx===0||idx===8&&args.includes('new'))await page.keyboard.press(String(idx+1));else await click('#next');
   await show(name,2300);
   if(args.includes('angles')){
     const views=[['door'],['street','terrace'],['utility','docks'],['stop'],['hall','plant'],['atrium','roof','bridge'],['steel','cranes'],['warehouses','pond','admin'],['square','link','tower'],['factory-floor','annex'],['assembly','excavation'],['junction','storage','rail']];
     for(let j=1;j<await page.locator('.angles button').count();j++){
       await page.locator('.angles button').nth(j).click();
       await show(views[idx][j-1],2900);
       if(idx===6&&j===1){
         await click('#built');await show('completed',1000);
         assert.equal(await page.getAttribute('#built','aria-pressed'),'true');
         await click('#build');assert.equal(await page.getAttribute('#build','aria-pressed'),'true');
       }
     }
   }
   assert.equal(await page.locator('h2').textContent(),['Laboratorium','Biurowiec','Fabryka I','Przystanek','Fabryka II','Centrum badań','Plac budowy','Logistyka','Modern Plaza','Fabryka III','Budowa północna','Park przemysłowy'][idx]);
 }
 await click('#reset');await page.waitForTimeout(1700);
 }
 await click('#night');await show('night',1450);
 await click('#day');await click('#plan');await show('plan',1850);
 await click('#plan');await page.waitForTimeout(1350);
 await page.setViewportSize({width:390,height:844});await show('phone');
 await page.locator('.pin-plaza').click();await show('phone-plaza',1900);
 await click('#close');await page.waitForTimeout(1700);
 await page.setViewportSize({width:1366,height:768});await show('laptop');
 if(args.includes('all')){
 await click('#tags');await click('#in');await show('zoom',950);
 await click('#out');await click('#orbit');await show('rotate',1250);
 assert.equal(await page.getAttribute('#orbit','aria-pressed'),'true');
 await page.mouse.move(531,421);await page.mouse.down();await page.mouse.move(731,450,{steps:10});await page.mouse.up();
 assert.equal(await page.getAttribute('#orbit','aria-pressed'),'false');
 await click('#reset');await click('#tags');await page.waitForTimeout(1600);
 await click('#expand');await page.waitForTimeout(400);assert(await page.evaluate(()=>!!document.fullscreenElement));
 await click('#expand');
 }
 assert.deepEqual(errors,[]);
 console.log('OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
