/** Focused regression checks for factual product copy and sample-only simulator logic. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const i18n = read('i18n.js');
const dictionary = i18n.match(/var TRANSLATIONS = (\{[\s\S]*?\n    \});/);
assert.ok(dictionary, 'Translation dictionary must be available');
const translations = vm.runInNewContext('(' + dictionary[1] + ')');
const checks = [
  ['hero.subtitle', /fitur inti.*offline.*akun.*internet/i, /core features.*offline.*account.*internet/i],
  ['ai.card1Desc', /Firebase AI Logic.*terenkripsi.*server LifeSync/i, /Firebase AI Logic.*encrypted.*LifeSync servers/i],
  ['fitur.card6Desc', /foto Memento tetap di perangkat/i, /Memento photos stay on the device/i],
  ['pricing.subtitle', /langganan belum aktif.*belum final/i, /subscriptions are not active yet.*not final/i],
  ['pricing.premItem1Html', /batas penggunaan belum final/i, /usage limits are not final/i],
  ['page.privacy.s2Item2Body', /foto.*tidak dikirim ke server/i, /photos.*not sent to the server/i],
  ['page.privacy.s3Item2Body', /lokasi agenda.*kategori pengeluaran/i, /entered event locations.*spending categories/i]
];
for (const [key, id, en] of checks) {
  assert.match(translations.id[key], id, key + ' (id)');
  assert.match(translations.en[key], en, key + ' (en)');
}
for (const file of ['sections/ai.html','sections/offline.html','sections/pricing.html','pages/nutrisi.html','pages/privasi.html','pages/memento.html','pages/mockup.html','i18n.js']) {
  assert.doesNotMatch(read(file), /Scan Nutrisi Tanpa Batas|Unlimited Meal Scans|Prioritas antrean pemrosesan|Priority queue for camera vision|tanpa menyimpan foto makananmu di server|without being stored on our servers|100% Bebas Iklan &amp; Pelacak|Download LifeSync Sekarang/i, file);
}
const demo = read('pages/mockup.html');
assert.doesNotMatch(demo, /id="task-input-priority"|id="planner-progress-bar"|onclick="toggleTask\(/);
assert.match(demo, /jangan masukkan data pribadi atau kredensial nyata/i);

// Run the actual isolated Planner and scan functions with small DOM stubs.
const elements = new Map();
const makeElement = () => ({children: [], innerHTML: '', textContent: '', value:'', classList:{hidden:true,remove(){this.hidden=false;}}});
const context = {
  document:{getElementById(id){if(!elements.has(id))elements.set(id,makeElement());return elements.get(id);}},
  appState:{tasks:[{id:1,title:'Agenda demo',time:'09:00',category:'Pribadi'}], user:{isGuest:true}, nutrition:{calories:1240,protein:65,carbs:140,fat:38}},
  renderTelemetry(){}, renderNutrition(){}, trackMockupEvent(){}, triggerNotification(){}, closeModal(){}
};
const planner = demo.slice(demo.indexOf('        /* Planner tab:'),demo.indexOf('        /* Notes tab */'));
const scanStart = demo.indexOf('        function openFoodAiModal()');
const scanEnd = demo.indexOf('        /* Memento tab */', scanStart);
assert.ok(planner && scanStart > 0 && scanEnd > scanStart);
vm.createContext(context);
vm.runInContext(planner + demo.slice(scanStart,scanEnd),context);
vm.runInContext('renderPlanner()',context);
assert.equal(elements.get('planner-summary-text').textContent,'1 Agenda');
assert.match(elements.get('planner-task-list').innerHTML,/Agenda demo/);
context.document.getElementById('task-input-title').value = 'Agenda <contoh>';
context.document.getElementById('task-input-category').value = 'Fokus';
context.document.getElementById('task-input-time').value = '14:00';
vm.runInContext('handleAddTaskSubmit({preventDefault(){}})',context);
assert.equal(context.appState.tasks.length,2);
assert.match(elements.get('planner-task-list').innerHTML,/Agenda &lt;contoh&gt;/);
const scanModal=context.document.getElementById('modal-food-ai');
vm.runInContext('openFoodAiModal()',context);
assert.equal(scanModal.classList.hidden,true,'Guest cannot start AI scan');
context.appState.user.isGuest=false;
vm.runInContext('openFoodAiModal(); applyScannedFood("Gado-gado",380,16,48,12)',context);
assert.equal(context.appState.nutrition.calories,1620);
console.log('PASS: ID/EN claims, stale-claim guard, planner events, guest scan guard, and sample nutrition update.');
