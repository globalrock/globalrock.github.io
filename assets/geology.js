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
  ['乌鲁鲁表面的红褐色主要来自什么？', ['含铁矿物氧化','石英变彩','海盐结晶'], 0, '长石砂岩暴露后发生风化，含铁矿物氧化，使岩体表面呈现红褐色。'],
  ['哪种矿物通常能划伤正长石？',['萤石','石英','石膏'],1,'石英硬度为 7，高于正长石的 6。'],
  ['冷稀盐酸落在哪种新鲜岩面上通常起泡最强？',['石英岩','花岗岩','石灰岩'],2,'方解石与酸反应，快速放出二氧化碳。'],
  ['哪种矿物常有红褐色条痕？',['赤铁矿','磁铁矿','黄铁矿'],0,'赤铁矿外表可能呈金属灰色，但粉末通常呈红褐色。'],
  ['地图上哪处峰林以石灰岩溶蚀为主？',['张家界','桂林喀斯特','富士山'],1,'含二氧化碳的水沿裂缝溶解石灰岩，长期形成峰林。'],
  ['悉尼北角海崖的砂层主要来自哪里？',['冰川','火山灰','古河流'],2,'三叠纪河流搬运并堆积砂粒，固结后成为砂岩。']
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

;(() => {
  const el = id => document.getElementById(id);
  const clues = ['有沉积层理吗？','有密集气孔、拿起来很轻吗？','有肉眼可辨的交锁晶体吗？','有明暗相间的矿物条带吗？','有沿平行面劈成薄片的特征吗？'];
  const path = [];
  function advance() {
    const n = path.length;
    el('steps').value = n;
    el('answers').hidden = n === clues.length;
    el('locate').hidden = !el('answers').hidden;
    if (n < clues.length) {
      el('prompt').textContent = (n+1) + ' / 5 · ' + clues[n];
      return;
    }
    const [layers, holes, crystals, bands, splits] = path;
    const [name, reason] = holes ? ['浮石','大量气孔与轻盈手感符合岩浆迅速脱气冷却的特征']
      : bands && crystals ? ['片麻岩','深浅矿物分带，晶粒清晰，符合高程度变质特征']
      : splits && crystals ? ['片岩','可见晶粒和片理并存，再找找定向排列的云母']
      : splits && layers ? ['页岩','层理明显且容易顺层分片，再看颗粒是否细如泥']
      : splits ? ['板岩','晶粒难辨，却有发育的板状劈理']
      : crystals ? ['花岗岩','晶粒交锁且无明显片理，再核对石英与长石']
      : layers || bands ? ['砂岩','有层状或带状构造，未见明显交锁晶体，再确认是否有砂粒感']
      : ['玄武岩','致密细粒、无层理，若颜色深更支持此判断，浅色则需考虑流纹岩'];
    el('prompt').textContent = '初判 · '+name+'。'+reason+'。';
    el('locate').onclick = () => {
      search.value = name;
      filterButtons[0].click();
      search.focus({preventScroll:true});
      el('atlas').scrollIntoView();
    };
  }
  [...el('answers').children].forEach((button,i) => button.onclick = () => {
    path.push(i === 0);
    advance();
    el('prompt').focus();
  });
  el('restart').onclick = () => { path.length = 0; advance(); el('prompt').focus(); };
  advance();

  const names = '滑石 石膏 方解石 萤石 磷灰石 正长石 石英 黄玉 刚玉 金刚石 指甲 铜币 钢刀'.split(' ');
  const ranks = [1,2,3,4,5,6,7,8,9,10,2.5,3,5.5];
  const sides = [el('left'),el('right')];
  function compare() {
    const [a,b] = sides.map((select,i) => {
      document.querySelectorAll('.rank')[i].style.width = select.value*10+'%';
      return select.selectedIndex;
    });
    const [high,low] = ranks[a] > ranks[b] ? [a,b] : [b,a];
    el('winner').textContent = ranks[a] === ranks[b] ? '平局！同级难分胜负，可能互留浅痕。'
      : names[high]+'胜出！通常能划伤'+names[low]+'，反过来就难了。';
  }
  sides.forEach((select,i) => {
    names.forEach((name,j) => select.add(new Option(name+' · '+ranks[j],ranks[j])));
    select.selectedIndex = i ? 12 : 6;
    select.onchange = compare;
  });
  compare();
  const glass = el('glass');
  el('acid').onchange = () => { glass.replaceChildren(); el('reaction').textContent='换好标本了，再滴一次试试。'; };
  el('drop').onclick = () => {
    const i = el('acid').selectedIndex;
    glass.replaceChildren();
    for(let k=0;k<[28,4,0,0][i];k++){
      const bubble = document.createElement('i');
      bubble.style.left = 20+Math.random()*60+'%';
      bubble.style.animationDelay = Math.random()+'s';
      glass.append(bubble);
    }
    el('reaction').textContent = ['剧烈起泡！方解石与酸反应，释放二氧化碳。','微弱或难以察觉。白云石在冷稀酸中反应慢，粉末更明显。','基本无气泡。石英和长石遇冷稀酸不放出二氧化碳。','基本无气泡。主要成分石英不属于碳酸盐。'][i];
  };
})();
