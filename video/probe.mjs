import {chromium} from 'playwright';
const B='http://localhost:4100/proyecto';
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1920,height:1080}});const p=await ctx.newPage();
await p.goto(B+'/signin/');await p.fill('input[type=email]','demo@nomad.es');await p.fill('input[type=password]','nomad1234');await p.keyboard.press('Enter');await p.waitForTimeout(2000);
await p.goto(B+'/autopilot/tie/');await p.click('text=Start the 14-day trial');await p.waitForTimeout(1500);
console.log((await p.innerText('main')).slice(0,2500));
await p.screenshot({path:'out/tmp/p1.png'});
await b.close();
