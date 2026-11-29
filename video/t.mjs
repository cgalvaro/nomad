import {chromium} from 'playwright';import {B,setup,caption,sleep} from './lib.mjs';
const b=await chromium.launch();const {page}=await setup(b);page.on('pageerror',e=>console.log('ERR',e.message));
await page.goto(B+'/signin/');await sleep(800);console.log(await page.evaluate(()=>[!!document.getElementById('__cur'),typeof window.__caption]));
await caption(page,'Hello');await sleep(900);await page.mouse.move(500,500);await page.screenshot({path:'out/tmp/t.png'});
console.log(await page.$$eval('button',e=>e.map(x=>JSON.stringify(x.textContent))));await b.close();
