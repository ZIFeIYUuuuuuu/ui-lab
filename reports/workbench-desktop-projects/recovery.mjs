import {chromium,expect} from '@playwright/test';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {runtime} from '../../scripts/runtime.mjs';
const dir=fileURLToPath(new URL('.',import.meta.url));
const url='http://127.0.0.1:5793';let server;
async function start(){
 server=spawn(runtime,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5793','--strictPort'],{stdio:['ignore','pipe','pipe']});
 const output=[];server.stdout.on('data',b=>output.push(b.toString()));server.stderr.on('data',b=>output.push(b.toString()));
 await expect.poll(()=>{if(server.exitCode!==null)throw Error(output.join(''));return output.join('');},{timeout:15000}).toContain('5793/');
}
async function stop(){if(server?.exitCode===null&&!server.signalCode){const closed=once(server,'exit');server.kill('SIGTERM');await closed;}}
const browser=await chromium.launch({channel:'chrome'}),ctx=await browser.newContext({viewport:{width:1360,height:820},recordVideo:{dir,size:{width:1360,height:820}}}),page=await ctx.newPage();
const result={};
try {
 await start();await page.goto(url+'/workbench/projects/?connect=1');await expect(page.locator('#status')).toContainText('已连接',{timeout:25000});
 const children=execFileSync('ps',['-axo','pid=,ppid=,command='],{encoding:'utf8'}).split('\n').map(s=>s.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/)).filter(Boolean);
 const child=children.find(([,pid,ppid,cmd])=>Number(ppid)===server.pid&&/codex app-server --listen stdio:\/\//.test(cmd));
 if(!child)throw Error('无法定位此独立 Vite 进程的 Codex 子进程。');
 process.kill(Number(child[1]),'SIGTERM');
 await expect(page.locator('#status')).toContainText('已断开',{timeout:10000});
 result.lost=await page.locator('#status').innerText();await page.screenshot({path:dir+'connection-lost.png'});
 await page.getByRole('button',{name:'连接 Codex',exact:true}).click();
 await expect(page.locator('#status')).toContainText('已连接',{timeout:25000});
 result.reconnected=await page.locator('#projects .row').count();
 const before=await page.locator('#history .card').allTextContents();
 await stop();await start();await page.reload();await expect(page.locator('#status')).toContainText('已连接',{timeout:25000});
 expect(await page.locator('#history .card').allTextContents()).toEqual(before);
 result.restarted=true;result.recentCount=before.length;
} catch(e){result.error=String(e);throw e;}finally{
 await fs.writeFile(dir+'recovery.json',JSON.stringify(result,null,2));
 const video=page.video();await ctx.close();await fs.rename(await video.path(),dir+'recovery.webm');await browser.close();await stop();
}
