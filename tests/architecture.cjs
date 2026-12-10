const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const base = process.env.PALACE_URL || 'http://127.0.0.1:8178';

async function verify(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? {width:390,height:844} : {width:1368,height:898},
    hasTouch:mobile,isMobile:mobile
  });
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{
    if(message.type()==='error')errors.push(message.text());
  });
  try{
    await page.goto(base+'/?qa');
    await page.waitForFunction(()=>window.palaceQA?.()?.triangles>1000,null,{timeout:40000});
    const scene=()=>page.evaluate(()=>palaceQA());
    const state=()=>page.evaluate(()=>palaceQA().construction);
    const drawing=page.locator('#construction-canvas');
    const progress=page.locator('#construction-progress');
    async function seek(value) {
      await progress.evaluate((input,value)=>{
        input.value=value;
        input.dispatchEvent(new Event('input',{bubbles:true}));
      },value);
      await page.waitForFunction(value=>palaceQA().construction.progress===value/1000,value);
    }
    async function capture(file) {
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      if(!mobile&&process.env.PALACE_ARCH_SCREEN_DIR)
        await page.screenshot({path:process.env.PALACE_ARCH_SCREEN_DIR+'/daming-engine-'+file+'.png'});
    }
    await page.locator('#build-open').click();
    await page.waitForFunction(()=>palaceQA().construction?.progress>.05);
    await page.locator('#construction-play').click();
    const paused=(await state()).progress;
    await page.waitForTimeout(250);
    assert.equal((await state()).progress,paused);
    await seek(410);
    const firstPass=await state();
    await capture('construction');
    await seek(170);
    assert.equal((await state()).playing,false);
    await seek(410);
    assert.equal((await state()).progress,.41);
    assert.equal((await state()).visiblePieces,firstPass.visiblePieces);
    await seek(880);
    await page.locator('#construction-play').click();
    await page.waitForFunction(()=>palaceQA().construction.progress===1&&!palaceQA().construction.playing);
    await capture('hanyuan');
    const finished=await state();
    // The imported GLB groups geometry into meshes. Every source mesh and
    // every construction stage must be visible at completion.
    assert.ok(finished.pieces>0&&finished.triangles>10000);
    assert.equal(finished.visiblePieces,finished.pieces);
    assert.equal(finished.visibleByStage.reduce((sum,count)=>sum+count,0),finished.pieces);
    assert.ok(finished.visibleByStage.every(count=>count>0));
    await page.locator('[data-build-view="eaves"]').click();
    assert.equal((await state()).view,'eaves');
    if(!mobile){
      const bounds=await drawing.boundingBox();
      await page.mouse.move(bounds.x+bounds.width*.42,bounds.y+bounds.height*.52);
      await page.mouse.down();
      await page.mouse.move(bounds.x+bounds.width*.63,bounds.y+bounds.height*.46,{steps:6});
      await page.mouse.up();
    }else{
      await drawing.focus();
      await drawing.press('ArrowRight');
    }
    assert.notEqual((await state()).azimuth,finished.azimuth);
    await capture('eaves');
    await page.locator('#construction-replay').click();
    assert.equal((await state()).playing,true);
    await page.getByRole('button',{name:'关闭营造'}).click();
    await page.waitForFunction(()=>!palaceQA().construction);
    assert.equal(await drawing.locator('canvas').count(),0);
    await page.locator('[data-season=winter]').click();
    assert.equal((await scene()).snowCoverage,1);
    await page.locator('#build-open').click();
    await page.locator('[data-build-view="overview"]').click();
    assert.equal((await state()).progress,1);
    await capture('winter');
    await page.getByRole('button',{name:'关闭营造'}).click();
    for(const [name,step] of [['长生殿',19],['咸宁殿',20],['少阳院',21]]){
      await page.locator('#places').getByRole('button',{name,exact:true}).click();
      if(mobile)await page.evaluate(()=>scrollTo(0,0));
      await page.locator((mobile?'.mobile-details':'.hall-details')+' [data-detail="'+step+'"]').click();
      assert.equal((await scene()).walkIndex,step);
      if(step===21)await capture('shaoyang');
      await page.locator('#tour-exit').click();
    }
    assert.deepEqual(errors,[]);
    console.log(mobile?'PASS mobile':'PASS desktop',{pieces:finished.pieces,calls:finished.calls,triangles:finished.triangles});
  }finally{await page.close();}
}

(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args:['--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']
  });
  try{await verify(browser,false);if(!process.env.PALACE_DESKTOP_ONLY)await verify(browser,true);}
  finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
