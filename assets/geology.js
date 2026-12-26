'use strict';

const canyonPhases = [
  {title:'河流在地表流过', desc:'河水沿低处流动，剖面上还看不到明显的峡谷。'},
  {title:'河道下切，谷底变深', desc:'流水侵蚀河床，谷底降低，两侧的岩层逐渐露出。'},
  {title:'继续下切，谷壁后退', desc:'谷壁受到侵蚀，可发生崩落并后退；不同岩层会形成不同坡形。'},
];
const depth = document.querySelector('#depth');
let currentPhase = 0;

function drawCanyon() {
  const t = Number(depth.value) / 100;
  const bottom = Math.round(117 + 206 * t);
  const bank = Math.round(27 + 185 * t ** 1.5);
  const half = Math.round(10 + 20 * t);
  const left = [[320-bank,102],[320-bank*.75,102+(bottom-102)*.34],
    [320-bank*.6,102+(bottom-102)*.41],[320-bank*.46,102+(bottom-102)*.67],
    [320-bank*.28,102+(bottom-102)*.76],[320-half,bottom]];
  const trace = left.map(([x,y])=>[Math.round(x),Math.round(y)])
    .concat(left.slice().reverse().map(([x,y])=>[Math.round(640-x),Math.round(y)]))
    .map(([x,y])=>`L${x} ${y}`).join('');
  const edge = `M0 102${trace}H640`;
  document.querySelector('#earth-edge').setAttribute('d', edge);
  document.querySelector('#earth-clip').setAttribute('d', `${edge}V360H0Z`);
  document.querySelector('#river-line').setAttribute('d',
    `M${315-half} ${bottom-3}Q320 ${bottom+1} ${325+half} ${bottom-3}`);
  const next = t >= .67 ? 2 : t >= .33 ? 1 : 0;
  const phase = canyonPhases[next];
  depth.setAttribute('aria-valuetext', `阶段 ${next+1}：${phase.title}，相对进度 ${depth.value}%`);
  if (next !== currentPhase) {
    document.querySelector('#phase-number').textContent = `阶段 0${next+1} / 03`;
    document.querySelector('#phase-title').textContent = phase.title;
    document.querySelector('#phase-desc').textContent = phase.desc;
    currentPhase = next;
  }
}
depth.addEventListener('input', drawCanyon);
drawCanyon();
document.querySelector('#canyon-control').hidden = false;

const filterButtons = [...document.querySelectorAll('[data-filter]')];
const specimens = [...document.querySelectorAll('.specimen')];
const search = document.querySelector('#rock-search');
function filterAtlas() {
  const family = filterButtons.find(button => button.getAttribute('aria-pressed') === 'true').dataset.filter;
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  let total = 0;
  for (const item of specimens) {
    const text = item.querySelector('.specimen-text').textContent.toLowerCase();
    item.hidden = (family !== 'all' && item.dataset.family !== family) ||
      !terms.every(term => text.includes(term));
    if (!item.hidden) total++;
  }
  document.querySelector('#rock-count').textContent = total ? `显示 ${total} 张图鉴卡` : '没有匹配的岩石，请换个关键词或类别';
}
for (const button of filterButtons) {
  button.addEventListener('click', () => {
    for (const option of filterButtons) option.setAttribute('aria-pressed', String(option === button));
    filterAtlas();
  });
}
search.addEventListener('input', filterAtlas);
filterAtlas();
document.querySelector('#atlas-controls').hidden = false;

const dialog = document.querySelector('#specimen-dialog');
const dialogImage = document.querySelector('#dialog-image');
let lastTrigger;
if (typeof dialog.showModal === 'function') {
  for (const card of specimens) {
    const name = card.querySelector('h3').textContent;
    const media = card.querySelector('.specimen-media');
    const image = media.querySelector('img');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.textContent = '放大';
    trigger.setAttribute('aria-label', `查看${name}照片`);
    trigger.addEventListener('click', () => {
      lastTrigger = trigger;
      document.querySelector('#dialog-title').textContent = `${name} · 岩石照片`;
      dialogImage.setAttribute('src', image.getAttribute('src'));
      dialogImage.alt = image.alt;
      dialog.showModal();
    });
    media.append(trigger);
  }
  dialog.addEventListener('close', () => lastTrigger?.focus());
}

const questions = [
  ['富石英砂岩变成石英岩，主要经历了什么？', ['完全熔融','固态重结晶','再次沉积'], 1, '变质过程中，原有石英颗粒重结晶，形成相互嵌合的晶粒。'],
  ['透明标本有三组不成直角的解理，硬度约为 3。最可能是哪一种？', ['方解石','石英','白云母'], 0, '方解石常裂成菱面体。石英无明显解理，白云母只有一组极完全解理。'],
  ['一套未倒转、连续沉积的岩层中，哪一层最早沉积？', ['顶层','中间层','底层'], 2, '依据地层叠覆原理，后来的沉积物覆盖在早期沉积物上。'],
  ['巨人堤道的多边形柱体主要由什么形成？', ['海浪磨圆','熔岩冷却收缩','地下水溶蚀'], 1, '熔岩冷却时收缩开裂，裂缝不断向内扩展，形成柱状节理。'],
  ['乌鲁鲁表面的红褐色主要来自什么？', ['含铁矿物氧化','石英变彩','海盐结晶'], 0, '长石砂岩暴露后发生风化，含铁矿物氧化，使岩体表面呈现红褐色。']
];
const test = document.querySelector('#test');
test.innerHTML = questions.map(([prompt, choices], i) => `
  <fieldset><legend>${i+1}. ${prompt}</legend>
  ${choices.map((choice,j) => `<label><input required type="radio" name="q${i}" value="${j}">${choice}</label>`).join('')}
  <p hidden></p></fieldset>`).join('') +
  '<button class="primary">提交答案</button><p id="score" role="status"></p>';
const submit = test.querySelector('button');
const score = test.querySelector('#score');
test.addEventListener('submit', event => {
  event.preventDefault();
  const answers = new FormData(test);
  let total = 0;
  questions.forEach(([,choices,key,reason],i) => {
    const correct = answers.get('q'+i) === String(key);
    if (correct) total++;
    const note = test.querySelectorAll('fieldset p')[i];
    note.textContent = (correct ? '答对了！' : '正确答案为「'+choices[key]+'」。') + reason;
    note.hidden = false;
  });
  score.textContent = `得分 ${total} / ${questions.length}，请向上查看逐题讲解。`;
  test.querySelectorAll('input').forEach(input => input.disabled = true);
  submit.type = 'reset';
  submit.textContent = '再试一次';
  score.scrollIntoView({block:'nearest'});
});
test.addEventListener('reset', () => {
  test.querySelectorAll('input').forEach(input => input.disabled = false);
  test.querySelectorAll('fieldset p').forEach(note => note.hidden = true);
  score.textContent = '';
  submit.type = 'submit';
  submit.textContent = '提交答案';
  test.querySelector('input').focus();
});

const siteButtons = document.querySelectorAll('#world [data-site]');
const places = document.querySelectorAll('#world .place');
function selectPlace(index) {
  siteButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.site) === index));
  });
  places.forEach((place, i) => place.hidden = i !== index);
}
siteButtons.forEach(button => button.addEventListener('click', () => {
  const index = Number(button.dataset.site);
  selectPlace(index);
  places[index].scrollIntoView({block:'nearest'});
}));
selectPlace(0);
document.querySelector('.world-tools').hidden = false;
