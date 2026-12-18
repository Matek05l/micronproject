const path=require('node:path');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(process.execPath,'../..')]}));
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 for (const [n,yaw,pitch,zoom] of [[1,1.08,.82,1.11],[2,1.15,.74,1.17],[3,-1.13,.77,1.14],[4,.77,.77,1.08]]){
   const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
   await page.route('**/main.js',async route=>{
    const resp=await route.fetch();
    const src=await resp.text();
    await route.fulfill({response:resp,body:src.replace('yaw=.492,pitch=.548,z=1','yaw='+yaw+',pitch='+pitch+',z='+zoom).replace('camera.zoom>1.085','camera.zoom>1.22').replace('controls.getPolarAngle()<.92','controls.getPolarAngle()<.5')});
   });
   await page.goto('http://localhost:5173/');
   await page.waitForSelector('body[data-ready=true]');
   await page.waitForTimeout(770);
   await page.screenshot({path:path.join(__dirname,'portrait'+n+'.png')});
   await page.close();
 }
 }finally{await browser.close()}
})();
