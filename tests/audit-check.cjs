const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const checks = [];
function check(name, ok) { checks.push([name, !!ok]); }
const sources = html + fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8') + fs.readFileSync(path.join(__dirname, '..', 'people.js'), 'utf8');
check('指定用字', !/什麼|借著|借着|藉着/.test(sources));
check('暫停點說明', !html.includes('播放到這些年歲時會自動停下來'));
const script = `<script>
(async function(){
await window.appReady;
const results=[]; function check(name,ok){results.push((ok?'PASS ':'FAIL ')+name)}
history.replaceState(null,'','#/p/moses'); route();
const scrub=document.getElementById('scrub');
check('年齡滑桿名稱', !!(scrub.getAttribute('aria-label') || scrub.labels.length));
check('速度狀態', document.querySelector('[data-speed="1"]').getAttribute('aria-pressed')==='true');
check('人物選擇器名稱', !!(document.getElementById('cmp-sel').getAttribute('aria-label') || document.getElementById('cmp-sel').labels.length));
document.getElementById('showall-btn').click();
const next=document.querySelector('[data-next]');
await new Promise(r=>setTimeout(r,2800));
check('輪播更新但保留按鈕', next.isConnected && !next.classList.contains('on'));
const active=document.querySelector('[data-next].on'); active.focus();
await new Promise(r=>setTimeout(r,2800));
check('輪播焦點及按鈕保留', document.activeElement===active && active.isConnected && active.classList.contains('on'));
const savedChoice=document.querySelector('[data-choice]'); savedChoice.click();
check('選擇成功儲存', savedChoice.classList.contains('sel') && localStorage.getItem('life-choice-moses-'+savedChoice.dataset.age)===savedChoice.dataset.choice);
Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem(){return null},setItem(){throw Error('blocked')},removeItem(){throw Error('blocked')}}});
const choice=savedChoice.parentNode.querySelector('[data-choice=alt]'); choice.click();
check('儲存失敗不顯示已選', !choice.classList.contains('sel') && savedChoice.classList.contains('sel'));
check('儲存失敗提示', document.getElementById('storage-status').textContent.includes('無法儲存'));
const pause=document.querySelector('[data-pause-pick]'); pause.click();
check('回應儲存失敗不顯示已選', !pause.classList.contains('sel'));
history.replaceState(null,'','#/compare'); route();
check('對照選擇器名稱', ['ca','cb'].every(id=>{const el=document.getElementById(id);return !!(el.getAttribute('aria-label')||el.labels.length)}));
history.replaceState(null,'','#/'); route();
document.getElementById('show-all-link').click();
check('首頁說明模擬', document.body.textContent.includes('部分人物') && document.body.textContent.includes('模擬'));
document.body.setAttribute('data-audit-result',results.join('|'));
})();
</script>`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'faith-audit-'));
try {
  const file = path.join(tmp, 'test.html');
  fs.copyFileSync(path.join(__dirname, '..', 'people.js'), path.join(tmp, 'people.js'));
  fs.copyFileSync(path.join(__dirname, '..', 'app.js'), path.join(tmp, 'app.js'));
  const testHtml = html.replace(/<script>\s*window\.appReady=[\s\S]*?<\/script>/, '<script>' + fs.readFileSync(path.join(__dirname, '..', 'people.js'), 'utf8') + '</script><script>' + fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8') + '</script><script>window.appReady = Promise.resolve();</script>');
  fs.writeFileSync(file, testHtml.replace('</body>', script + '</body>'));
  const out = execFileSync('google-chrome', ['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--virtual-time-budget=8000','--dump-dom', 'file://' + file], {encoding:'utf8', maxBuffer: 20*1024*1024, stdio:['ignore','pipe','ignore']});
  const match=out.match(/data-audit-result="([^"]+)"/);
  if (!match) throw Error('瀏覽器測試未完成');
  for (const item of match[1].split('|')) { const ok=item.startsWith('PASS '); check(item.slice(5),ok); }
} finally { fs.rmSync(tmp,{recursive:true,force:true}); }
for (const [name,ok] of checks) console.log(`${ok?'PASS':'FAIL'} ${name}`);
console.log(`${checks.filter(x=>x[1]).length}/${checks.length} passed`);
if (checks.some(x=>!x[1])) process.exitCode=1;
