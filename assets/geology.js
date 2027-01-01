'use strict';
const EN = document.documentElement.lang.toLowerCase().startsWith('en');
const L = (zh, en) => EN ? en : zh;

const canyonPhases = [
  {title:L('河流在地表流过','The river flows across the surface'), desc:L('河水沿低处流动，剖面上还看不到明显的峡谷。','Water follows the low ground; there is no obvious canyon in the cross-section yet.')},
  {title:L('河道下切，谷底变深','The channel cuts down'), desc:L('流水侵蚀河床，谷底降低，两侧的岩层逐渐露出。','Running water erodes the bed, the valley floor drops, and the rock layers on both sides gradually come into view.')},
  {title:L('继续下切，谷壁后退','Downcutting continues, walls retreat'), desc:L('谷壁受到侵蚀，可发生崩落并后退；不同岩层会形成不同坡形。','The walls erode, collapse, and retreat; different rock layers weather into different slope shapes.')},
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
  depth.setAttribute('aria-valuetext', EN ? `Stage ${next+1}: ${phase.title}, progress ${depth.value}%` : `阶段 ${next+1}：${phase.title}，相对进度 ${depth.value}%`);
  if (next !== currentPhase) {
    document.querySelector('#phase-number').textContent = EN ? `Stage 0${next+1} / 03` : `阶段 0${next+1} / 03`;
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
  document.querySelector('#rock-count').textContent = total ? (EN ? `Showing ${total} rock card${total === 1 ? '' : 's'}` : `显示 ${total} 张图鉴卡`) : L('没有匹配的岩石，请换个关键词或类别','No matching rocks — try another keyword or family');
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
    trigger.textContent = L('放大','Enlarge');
    trigger.setAttribute('aria-label', EN ? `View the ${name} photo` : `查看${name}照片`);
    trigger.addEventListener('click', () => {
      lastTrigger = trigger;
      document.querySelector('#dialog-title').textContent = EN ? `${name} · Rock photo` : `${name} · 岩石照片`;
      dialogImage.setAttribute('src', image.getAttribute('src'));
      dialogImage.alt = image.alt;
      dialog.showModal();
    });
    media.append(trigger);
  }
  dialog.addEventListener('close', () => lastTrigger?.focus());
}

const questions = EN ? [
  ['When quartz-rich sandstone becomes quartzite, what mainly happened?', ['It melted completely','It recrystallized in the solid state','It was deposited all over again'], 1, 'During metamorphism, the original quartz grains recrystallize into an interlocking mosaic.'],
  ['A clear specimen has three sets of cleavage that do not meet at right angles, and a hardness of about 3. What is it most likely to be?', ['Calcite','Quartz','Muscovite'], 0, 'Calcite often breaks into rhombohedra. Quartz has no obvious cleavage, and muscovite has only one set of perfect cleavage.'],
  ['In a stack of sedimentary layers that has not been flipped over, which layer was deposited first?', ['The top layer','The middle layer','The bottom layer'], 2, 'By the principle of superposition, later sediment buries the sediment that came before it.'],
  ['What mainly formed the polygonal columns at Giant\'s Causeway?', ['Waves rounding the rock','Lava shrinking as it cooled','Groundwater dissolving the rock'], 1, 'As lava cools it contracts and cracks, and the cracks work inward to form columnar joints.'],
  ['Where does the red-brown color of Uluru\'s surface mainly come from?', ['Iron minerals oxidizing','Quartz changing color','Sea salt crystallizing'], 0, 'Once the feldspar-rich sandstone is exposed and weathers, its iron minerals oxidize and stain the surface red-brown.'],
  ['Which mineral can usually scratch orthoclase?', ['Fluorite','Quartz','Gypsum'], 1, 'Quartz is hardness 7, harder than orthoclase at 6.'],
  ['Cold, dilute hydrochloric acid usually fizzes most strongly on a fresh surface of which rock?', ['Quartzite','Granite','Limestone'], 2, 'Calcite reacts with the acid and releases carbon dioxide quickly.'],
  ['Which mineral often has a reddish-brown streak?', ['Hematite','Magnetite','Pyrite'], 0, 'Hematite can look metallic gray on the outside, but its powder is usually reddish brown.'],
  ['Which peak forest on the map is mainly shaped by limestone dissolving?', ['Zhangjiajie','Guilin karst','Mount Fuji'], 1, 'Water carrying carbon dioxide dissolves limestone along cracks, and over time that builds a peak forest.'],
  ['Where did most of the sand in Sydney\'s North Head sea cliffs come from?', ['Glaciers','Volcanic ash','Ancient rivers'], 2, 'Triassic rivers carried and deposited the sand, which later cemented into sandstone.']
] : [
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
  '<button class="primary">'+L('提交答案','Submit answers')+'</button><p id="score" role="status"></p>';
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
    note.textContent = (correct ? L('答对了！','Correct! ') : (EN ? 'The correct answer is “'+choices[key]+'.” ' : '正确答案为「'+choices[key]+'」。')) + reason;
    note.hidden = false;
  });
  score.textContent = EN ? `You scored ${total} out of ${questions.length}. Scroll up for the explanation of each question.` : `得分 ${total} / ${questions.length}，请向上查看逐题讲解。`;
  test.querySelectorAll('input').forEach(input => input.disabled = true);
  submit.type = 'reset';
  submit.textContent = L('再试一次','Try again');
  score.scrollIntoView({block:'nearest'});
});
test.addEventListener('reset', () => {
  test.querySelectorAll('input').forEach(input => input.disabled = false);
  test.querySelectorAll('fieldset p').forEach(note => note.hidden = true);
  score.textContent = '';
  submit.type = 'submit';
  submit.textContent = L('提交答案','Submit answers');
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
  const ASSET = EN ? '../assets/' : 'assets/';
  /* ---- Rock ID wizard ---- */
  const clues = EN ? ['Does it have sedimentary layering?','Is it full of tiny holes and surprisingly light?','Can you see interlocking crystals with the naked eye?','Does it have alternating light and dark mineral bands?','Does it split into thin sheets along parallel planes?']
    : ['有沉积层理吗？','有密集气孔、拿起来很轻吗？','有肉眼可辨的交锁晶体吗？','有明暗相间的矿物条带吗？','有沿平行面劈成薄片的特征吗？'];
  const clueArt = [
    ['rock-13.webp', L('比如这样 · 页岩的层理','Like this · Layering in shale')],
    ['rock-9.webp', L('比如这样 · 浮石的气孔','Like this · Holes in pumice')],
    ['rock-0.jpg', L('比如这样 · 花岗岩的晶粒','Like this · Crystals in granite')],
    ['rock-5.jpg', L('比如这样 · 片麻岩的条带','Like this · Bands in gneiss')],
    ['rock-4.jpg', L('比如这样 · 板岩的劈理','Like this · Cleavage in slate')],
  ];
  const trailLabels = EN ? ['Layers','Holes','Crystals','Bands','Splits'] : ['层理','气孔','晶体','条带','劈片'];
  const path = [];
  function setStage(src, badge, cap) {
    const img = el('clue-img');
    img.style.opacity = 0;
    const next = new Image();
    next.onload = () => { img.src = src; img.style.opacity = 1; };
    next.src = src;
    el('clue-badge').textContent = badge;
    el('clue-cap').textContent = cap;
  }
  function advance() {
    const n = path.length;
    el('steps').value = n;
    el('answers').hidden = n === clues.length;
    el('locate').hidden = !el('answers').hidden;
    el('trail').innerHTML = path.map((yes,i) =>
      `<li class="${yes ? 'yes' : 'no'}">${yes ? '✓' : '✕'} ${trailLabels[i]}</li>`).join('');
    if (n < clues.length) {
      el('prompt').textContent = (n+1) + ' / 5 · ' + clues[n];
      setStage(ASSET + clueArt[n][0], L('线索 ','Clue ') + (n+1) + ' / 5', clueArt[n][1]);
      return;
    }
    const [layers, holes, crystals, bands, splits] = path;
    const R = EN ? {
      pumice:['Pumice','rock-9.webp','Lots of holes and a light feel fit magma that degassed and cooled fast'],
      gneiss:['Gneiss','rock-5.jpg','Light and dark mineral bands with clear grains fit high-grade metamorphism'],
      schist:['Schist','rock-21.webp','Visible grains plus foliation — now look for aligned mica'],
      shale:['Shale','rock-13.webp','Clear layering that splits along the layers — check whether the grains are mud-fine'],
      slate:['Slate','rock-4.jpg','Grains are hard to pick out, but the slaty cleavage is well developed'],
      granite:['Granite','rock-0.jpg','Interlocking grains with no obvious foliation — double-check the quartz and feldspar'],
      sandstone:['Sandstone','rock-2.jpg','Layered or banded, with no clear interlocking crystals — check for a sandy feel'],
      basalt:['Basalt','rock-1.jpg','Dense, fine-grained, and unlayered; a dark color supports this, while a pale rock points more to rhyolite'],
    } : {
      pumice:['浮石','rock-9.webp','大量气孔与轻盈手感符合岩浆迅速脱气冷却的特征'],
      gneiss:['片麻岩','rock-5.jpg','深浅矿物分带，晶粒清晰，符合高程度变质特征'],
      schist:['片岩','rock-21.webp','可见晶粒和片理并存，再找找定向排列的云母'],
      shale:['页岩','rock-13.webp','层理明显且容易顺层分片，再看颗粒是否细如泥'],
      slate:['板岩','rock-4.jpg','晶粒难辨，却有发育的板状劈理'],
      granite:['花岗岩','rock-0.jpg','晶粒交锁且无明显片理，再核对石英与长石'],
      sandstone:['砂岩','rock-2.jpg','有层状或带状构造，未见明显交锁晶体，再确认是否有砂粒感'],
      basalt:['玄武岩','rock-1.jpg','致密细粒、无层理，若颜色深更支持此判断，浅色则需考虑流纹岩'],
    };
    const [name, photo, reason] = holes ? R.pumice
      : bands && crystals ? R.gneiss
      : splits && crystals ? R.schist
      : splits && layers ? R.shale
      : splits ? R.slate
      : crystals ? R.granite
      : layers || bands ? R.sandstone
      : R.basalt;
    el('prompt').textContent = EN ? 'First guess · '+name+'. '+reason+'.' : '初判 · '+name+'。'+reason+'。';
    setStage(ASSET + photo, L('初判','First guess'), name);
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

  /* ---- Mohs hardness face-off ---- */
  const names = EN ? ['Talc','Gypsum','Calcite','Fluorite','Apatite','Orthoclase','Quartz','Topaz','Corundum','Diamond','Fingernail','Copper coin','Steel knife']
    : '滑石 石膏 方解石 萤石 磷灰石 正长石 石英 黄玉 刚玉 金刚石 指甲 铜币 钢刀'.split(' ');
  const ranks = [1,2,3,4,5,6,7,8,9,10,2.5,3,5.5];
  const photos = [null,'mineral-gypsum.webp','mineral-calcite.webp','mineral-fluorite.webp',null,'mineral-feldspar.webp','mineral-quartz.webp',null,null,null,null,null,null];
  const sides = [el('left'),el('right')];
  const fighters = [el('fighter-a'),el('fighter-b')];
  function paintFighter(i) {
    const j = sides[i].selectedIndex, f = fighters[i];
    const photo = f.querySelector('.fighter-photo'), img = photo.querySelector('img');
    if (photos[j]) { photo.classList.remove('no-photo'); img.src = ASSET + photos[j]; }
    else { photo.classList.add('no-photo'); img.removeAttribute('src'); }
    photo.querySelector('.fighter-initial').textContent = EN ? names[j][0] : names[j][0];
    f.querySelector('.fighter-name').textContent = names[j];
    f.querySelector('.fighter-rank').textContent = ranks[j];
    f.querySelector('.rank').style.width = ranks[j]*10+'%';
    document.querySelector(i ? '.marker-b' : '.marker-a').style.left = ((ranks[j]-1)/9*100)+'%';
  }
  function compare(animate) {
    const [a,b] = sides.map(s => s.selectedIndex);
    sides.forEach((_,i) => paintFighter(i));
    fighters.forEach(f => f.classList.remove('winner','scratched','lunge-a','lunge-b','shake'));
    const tie = ranks[a] === ranks[b];
    const [high,low] = ranks[a] > ranks[b] ? [a,b] : [b,a];
    const winSide = ranks[a] > ranks[b] ? 0 : 1;
    if (!tie) {
      fighters[winSide].classList.add('winner');
      fighters[1-winSide].classList.add('scratched');
      if (animate) {
        void fighters[winSide].offsetWidth;
        fighters[winSide].classList.add(winSide ? 'lunge-b' : 'lunge-a');
        fighters[1-winSide].classList.add('shake');
      }
    } else if (animate) {
      fighters.forEach(f => { void f.offsetWidth; f.classList.add('shake'); });
    }
    el('winner').textContent = tie
      ? L('平局！同级难分胜负，可能互留浅痕。','A tie! Same hardness, so neither clearly wins — they may leave faint marks on each other.')
      : EN ? names[high]+' wins! It can usually scratch '+names[low].toLowerCase()+'; the other way around is much harder.'
      : names[high]+'胜出！通常能划伤'+names[low]+'，反过来就难了。';
  }
  sides.forEach((select,i) => {
    names.forEach((name,j) => select.add(new Option(name+' · '+ranks[j],ranks[j])));
    select.selectedIndex = i ? 12 : 6;
    select.onchange = () => compare(true);
  });
  el('duel-btn').onclick = () => compare(true);
  compare(false);
  new IntersectionObserver((entries,obs) => {
    if (entries.some(e => e.isIntersecting)) { compare(true); obs.disconnect(); }
  }, {threshold:.35}).observe(el('duel-btn'));

  /* ---- Acid-drop test ---- */
  const acidRocks = [
    {img:'rock-3.jpg', bubbles:46, fizz:100, verdict:L('剧烈冒泡！','Strong fizz!'), label:L('剧烈','Strong'),
     text:L('剧烈起泡！方解石与酸反应，释放二氧化碳。','Strong fizzing! Calcite reacts with the acid and releases carbon dioxide.')},
    {img:'rock-15.webp', bubbles:7, fizz:22, verdict:L('只有一点点泡','Just a few bubbles'), label:L('微弱','Weak'),
     text:L('微弱或难以察觉。白云石在冷稀酸中反应慢，粉末更明显。','Weak or barely noticeable. Dolomite reacts slowly in cold, dilute acid; powdered dolomite reacts more clearly.')},
    {img:'rock-0.jpg', bubbles:0, fizz:0, verdict:L('✕ 没反应','✕ No reaction'), label:L('无气泡','No bubbles'),
     text:L('基本无气泡。石英和长石遇冷稀酸不放出二氧化碳。','Basically no bubbles. Quartz and feldspar do not release carbon dioxide in cold, dilute acid.')},
    {img:'rock-19.webp', bubbles:0, fizz:0, verdict:L('✕ 没反应','✕ No reaction'), label:L('无气泡','No bubbles'),
     text:L('基本无气泡。主要成分石英不属于碳酸盐。','Basically no bubbles. Quartz, the main ingredient, is not a carbonate.')},
  ];
  let acidIndex = 0;
  const glass = el('glass');
  function resetAcid() {
    glass.replaceChildren();
    el('acid-verdict').className = '';
    el('fizz-fill').style.width = '0';
    el('fizz-label').textContent = L('还没滴','No drop yet');
  }
  document.querySelectorAll('[data-acid]').forEach(btn => btn.onclick = () => {
    acidIndex = Number(btn.dataset.acid);
    document.querySelectorAll('[data-acid]').forEach(b =>
      b.setAttribute('aria-pressed', String(b === btn)));
    el('acid-img').src = ASSET + acidRocks[acidIndex].img;
    resetAcid();
    el('reaction').textContent = L('换好标本了，再滴一次试试。','New sample in place — add another drop and see.');
  });
  el('drop').onclick = () => {
    const rock = acidRocks[acidIndex];
    resetAcid();
    const drop = el('droplet');
    drop.classList.remove('fall'); void drop.offsetWidth; drop.classList.add('fall');
    setTimeout(() => {
      if (rock.bubbles) {
        const foam = document.createElement('span');
        foam.className = 'foam on';
        glass.append(foam);
      }
      for (let k = 0; k < rock.bubbles; k++) {
        const bubble = document.createElement('i');
        const size = 5 + Math.random()*13;
        bubble.style.width = bubble.style.height = size+'px';
        bubble.style.left = (24 + Math.random()*52)+'%';
        bubble.style.animationDelay = (Math.random()*1.5)+'s';
        bubble.style.animationDuration = (1.5 + Math.random()*1.3)+'s';
        glass.append(bubble);
      }
      el('fizz-fill').style.width = rock.fizz+'%';
      el('fizz-label').textContent = rock.label;
      const verdict = el('acid-verdict');
      verdict.textContent = rock.verdict;
      verdict.className = 'show';
      el('reaction').textContent = rock.text;
    }, 520);
  };
})();
