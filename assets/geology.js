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
  function compare() {
    const [a,b] = sides.map(s => s.selectedIndex);
    sides.forEach((_,i) => paintFighter(i));
    fighters.forEach(f => f.classList.remove('winner'));
    const tie = ranks[a] === ranks[b];
    const [high,low] = ranks[a] > ranks[b] ? [a,b] : [b,a];
    if (!tie) fighters[ranks[a] > ranks[b] ? 0 : 1].classList.add('winner');
    el('winner').textContent = tie
      ? L('平局：两者都是 '+ranks[a]+' 级，谁也划不动谁，可能互留浅痕。',
          'A tie: both are hardness '+ranks[a]+', so neither can scratch the other — they may leave faint marks.')
      : EN ? names[high]+' ('+ranks[high]+') is harder than '+names[low].toLowerCase()+' ('+ranks[low]+'), so '+names[high].toLowerCase()+' can scratch it — not the other way around.'
      : names[high]+' '+ranks[high]+' 级，比'+names[low]+' '+ranks[low]+' 级硬，所以'+names[high]+'能划伤'+names[low]+'，反过来不行。';
  }
  sides.forEach((select,i) => {
    names.forEach((name,j) => select.add(new Option(name+' · '+ranks[j],ranks[j])));
    select.selectedIndex = i ? 12 : 6;
    select.onchange = compare;
  });
  compare();

  /* ---- Acid-drop test: pick a rock, see the real result ---- */
  const acidResults = [
    L('石灰岩 → 剧烈冒泡。上面的真实特写就是它：酸和碳酸钙反应，放出二氧化碳气泡。',
      'Limestone → strong fizzing. That is exactly the real close-up above: acid reacts with calcium carbonate and releases carbon dioxide bubbles.'),
    L('白云岩 → 几乎不冒泡。冷稀酸对它反应很慢，把岩石磨成粉才看得到一点点泡。',
      'Dolostone → barely fizzes. Cold, dilute acid reacts with it very slowly; you only see a few bubbles on powdered rock.'),
    L('花岗岩 → 没反应。石英和长石不含碳酸盐，酸滴上去只是把表面打湿。',
      'Granite → no reaction. Quartz and feldspar contain no carbonate, so the drop just wets the surface.'),
    L('石英岩 → 没反应。它几乎全是石英，和视频里的燧石一样，酸滴上去毫无动静。',
      'Quartzite → no reaction. It is almost pure quartz, like the chert in the video — the acid does nothing.'),
  ];
  function showAcid(index) {
    document.querySelectorAll('[data-acid]').forEach(b =>
      b.setAttribute('aria-pressed', String(Number(b.dataset.acid) === index)));
    el('reaction').textContent = acidResults[index];
  }
  document.querySelectorAll('[data-acid]').forEach(btn =>
    btn.onclick = () => showAcid(Number(btn.dataset.acid)));
  showAcid(0);

  /* ---- Real experiment videos: click to load ---- */
  document.querySelectorAll('.video-card').forEach(card => {
    card.querySelector('.video-play').onclick = () => {
      const frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + card.dataset.video +
        '?autoplay=1&rel=0' + (card.dataset.start ? '&start=' + card.dataset.start : '');
      frame.title = L('真实实验视频','Real experiment video');
      frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      card.classList.add('playing');
      card.replaceChildren(frame);
    };
  });
})();

/* ---- Mystery Rock Challenge: unknown specimen, clues, elimination ---- */
(() => {
  const box = document.querySelector('#mystery-box');
  if (!box) return;
  const ASSET = EN ? '../assets/' : 'assets/';
  const cases = [
    { img:'rock-9.webp', answer:0,
      options:[L('浮石','Pumice'),L('多孔玄武岩','Vesicular basalt'),L('砂岩','Sandstone'),L('燧石','Chert')],
      clues:[L('拿在手里轻得不像石头。','It feels far too light for a rock.'),
             L('表面全是气孔，孔壁薄得像泡沫。','It is full of bubbles with foam-thin walls.'),
             L('放进水里，它先漂着。','Dropped in water, it floats at first.')],
      why:L('气孔占了大部分体积，平均密度比水小——这是浮石。多孔玄武岩也有气孔，但沉得多，沉底没商量。','Bubbles take up most of its volume, so its average density is below water — that is pumice. Vesicular basalt has bubbles too, but it is far heavier and sinks.') },
    { img:'rock-3.jpg', answer:1,
      options:[L('砂岩','Sandstone'),L('石灰岩','Limestone'),L('花岗岩','Granite'),L('板岩','Slate')],
      clues:[L('断面上密密麻麻全是贝壳碎片。','The broken surface is packed with shell fragments.'),
             L('钢刀能划动它，不算硬。','A steel knife scratches it; it is not very hard.'),
             L('滴一滴冷稀盐酸，立刻冒泡。','A drop of cold dilute acid fizzes at once.')],
      why:L('贝壳碎片＋遇酸冒泡，是石灰岩的招牌。砂岩看的是砂粒，花岗岩有嵌合的晶粒，板岩会裂成薄板——都对不上。','Shell fragments plus fizzing in acid is limestone\u2019s signature. Sandstone shows sand grains, granite interlocking crystals, slate flat sheets — none fit.') },
    { img:'rock-5.jpg', answer:2,
      options:[L('花岗岩','Granite'),L('页岩','Shale'),L('片麻岩','Gneiss'),L('大理岩','Marble')],
      clues:[L('深色和浅色矿物排成弯曲的条带。','Dark and light minerals form wavy bands.'),
             L('晶粒粗，肉眼分得清石英和长石。','Crystals are coarse; quartz and feldspar are easy to tell apart.'),
             L('条带不是沉积层，是变质时矿物重新排列的。','The bands are not sedimentary layers; minerals rearranged during metamorphism.')],
      why:L('粗晶＋深浅条带＝片麻岩。花岗岩成分相近但没有条带；页岩的层是沉积的，颗粒也细得多。','Coarse crystals plus light/dark banding means gneiss. Granite is similar in makeup but unbanded; shale layers are sedimentary and far finer.') },
    { img:'rock-8.webp', answer:0,
      options:[L('黑曜石','Obsidian'),L('燧石','Chert'),L('煤','Coal'),L('玄武岩','Basalt')],
      clues:[L('通体漆黑，表面像玻璃一样反光。','Jet black, with a glassy shine.'),
             L('断口是一圈圈贝壳纹，边缘锋利。','The fracture shows shell-like ripples with sharp edges.'),
             L('找不到任何晶体——它冷却得太快。','No crystals at all — it cooled too fast.')],
      why:L('天然玻璃就是黑曜石：熔岩骤冷，晶体来不及长。燧石也硬，但不透明、没玻璃光泽；煤轻得多，还能燃烧。','Natural glass is obsidian: lava chilled so fast crystals never grew. Chert is hard too but opaque; coal is much lighter and burns.') },
    { img:'rock-2.jpg', answer:3,
      options:[L('石英岩','Quartzite'),L('砾岩','Conglomerate'),L('石灰岩','Limestone'),L('砂岩','Sandstone')],
      clues:[L('近看全是砂粒，颗粒边界清清楚楚。','Up close it is all sand grains with clear boundaries.'),
             L('露头上有倾斜的细层，像古河床的痕迹。','The outcrop shows tilted fine layers, like an old riverbed.'),
             L('悉尼海崖就是这种岩石。','Sydney\u2019s sea cliffs are made of this rock.')],
      why:L('砂粒＋层理＝砂岩，悉尼的霍克斯伯里砂岩正是古河流堆积的。石英岩的裂纹会穿过颗粒，砾岩的颗粒要大得多。','Sand grains plus layering means sandstone — Sydney\u2019s Hawkesbury sandstone is exactly that, laid down by ancient rivers. Quartzite cracks through grains; conglomerate grains are far bigger.') },
    { img:'mineral-pyrite.webp', answer:1,
      options:[L('真金','Real gold'),L('黄铁矿','Pyrite'),L('黄铜矿','Chalcopyrite'),L('赤铁矿','Hematite')],
      clues:[L('金光闪闪，晶面上有平行细纹。','It glitters gold, with fine parallel lines on the crystal faces.'),
             L('在瓷板上一划，条痕是绿黑色的。','On a streak plate it leaves a greenish-black streak.'),
             L('锤子一敲，它碎了——没有延展性。','Hit it and it shatters — no malleability.')],
      why:L('“愚人金”黄铁矿：条痕绿黑、性脆。真金的条痕是金黄色，还能压扁不碎——两条就能排除。','Fool\u2019s gold, pyrite: greenish-black streak and brittle. Real gold streaks yellow and flattens without breaking — two clues rule it out.') },
  ];
  const img = document.querySelector('#mystery-img');
  const progress = document.querySelector('#mystery-progress');
  const scoreEl = document.querySelector('#mystery-score');
  const clueList = document.querySelector('#mystery-clues');
  const clueBtn = document.querySelector('#mystery-clue-btn');
  const optionsEl = document.querySelector('#mystery-options');
  const feedback = document.querySelector('#mystery-feedback');
  const nextBtn = document.querySelector('#mystery-next');
  let idx = 0, cluesShown = 0, score = 0, answered = false;

  function render() {
    const c = cases[idx];
    answered = false; cluesShown = 0;
    img.src = ASSET + c.img;
    img.alt = L('神秘标本照片，名称暂时保密','Mystery specimen photo, name withheld for now');
    progress.textContent = L(`标本 ${idx + 1} / ${cases.length}`, `Specimen ${idx + 1} of ${cases.length}`);
    scoreEl.textContent = L(`得分 ${score}`, `Score ${score}`);
    clueList.innerHTML = '';
    feedback.textContent = L('先看照片，心里有候选了再揭线索——线索越少，分越高。','Study the photo first. Reveal clues only when you need them — fewer clues, more points.');
    clueBtn.disabled = false;
    clueBtn.textContent = L('揭开一条线索','Reveal a clue');
    nextBtn.hidden = true;
    optionsEl.innerHTML = '';
    c.options.forEach((label, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label;
      b.onclick = () => answer(i, b);
      optionsEl.appendChild(b);
    });
  }
  clueBtn.onclick = () => {
    const c = cases[idx];
    if (answered || cluesShown >= c.clues.length) return;
    const li = document.createElement('li');
    li.textContent = c.clues[cluesShown++];
    clueList.appendChild(li);
    if (cluesShown >= c.clues.length) {
      clueBtn.disabled = true;
      clueBtn.textContent = L('线索揭完了','No clues left');
    }
  };
  function answer(i, btn) {
    if (answered) return;
    answered = true;
    const c = cases[idx];
    const right = i === c.answer;
    const points = right ? (4 - cluesShown) : 0;
    score += points;
    [...optionsEl.children].forEach((b, j) => {
      b.disabled = true;
      if (j === c.answer) b.classList.add('right');
      else if (j === i) b.classList.add('wrong');
    });
    clueBtn.disabled = true;
    img.alt = c.options[c.answer];
    scoreEl.textContent = L(`得分 ${score}`, `Score ${score}`);
    feedback.textContent = (right
      ? L(`鉴定正确，+${points} 分。`, `Correct ID, +${points} points. `)
      : L(`这次认错了，答案是${c.options[c.answer]}。`, `Not this time — it is ${c.options[c.answer]}. `)) + c.why;
    nextBtn.hidden = false;
    nextBtn.textContent = idx + 1 < cases.length
      ? L('下一件标本','Next specimen')
      : L('看最终得分','See your final score');
    nextBtn.focus();
  }
  let finished = false;
  nextBtn.onclick = () => {
    if (finished) { finished = false; idx = 0; score = 0; render(); return; }
    if (idx + 1 < cases.length) { idx++; render(); return; }
    finished = true;
    const max = cases.length * 4;
    progress.textContent = L('挑战完成','Challenge complete');
    feedback.textContent = L(`最终得分 ${score} / ${max}。`, `Final score: ${score} of ${max}. `) +
      (score >= max - 4 ? L('地质学家的眼睛——线索没揭几条就认出来了。','A geologist\u2019s eye — you barely needed the clues.')
        : score >= max / 2 ? L('不错，鉴定身份证再翻一遍，下次能更少用线索。','Solid. One more pass through the ID cards and you will need fewer clues.')
        : L('没关系，回到图鉴把身份证看一遍，再来挑战。','No worries — revisit the ID cards in the guide, then try again.'));
    nextBtn.textContent = L('再来一轮','Play again');
  };
  render();
})();

/* ---- Sydney field checklist ---- */
(() => {
  const box = document.querySelector('#field-check');
  if (!box) return;
  const boxes = [...box.querySelectorAll('input[type="checkbox"]')];
  const status = document.querySelector('#field-check-status');
  function update() {
    const found = boxes.filter(b => b.checked).length;
    boxes.forEach(b => b.closest('label').classList.toggle('done', b.checked));
    status.textContent = found === boxes.length
      ? L(`已找到 ${found} / ${boxes.length} · 全齐了，你已经会用地质学家的眼睛看悉尼了。`,
          `Found ${found} of ${boxes.length} · That's all of them — you're seeing Sydney with a geologist's eyes.`)
      : L(`已找到 ${found} / ${boxes.length}`, `Found ${found} of ${boxes.length}`);
  }
  boxes.forEach(b => b.addEventListener('change', update));
  update();
})();

/* ---- Thin-section PPL/XPL compare ---- */
(() => {
  const stage = document.querySelector('.thin-stage');
  if (!stage) return;
  const ASSET = EN ? '../assets/' : 'assets/';
  const specimens = [
    { ppl:'thin-hyalo-ppl.webp', xpl:'thin-hyalo-xpl.webp',
      caption:L('玻璃碎屑岩：熔岩遇水骤冷炸成的玻璃碎块。单偏光下碎块发白；正交偏光下玻璃没有晶体结构，整片变黑，只有里面的小晶体亮起来——黑得最彻底的，往往是玻璃。',
        'Hyaloclastite: glass shards from lava shattered by sudden chilling in water. In plane-polarized light the shards look pale; under crossed polars the glass, having no crystal structure, goes completely black while tiny crystals inside light up. The blackest thing in view is often glass.'),
      credit:'<a href="https://commons.wikimedia.org/wiki/File:Hyaloklastit_1_LPL.jpg">Hyaloklastit LPL</a> / <a href="https://commons.wikimedia.org/wiki/File:Hyaloklastit_1_XPL.jpg">XPL</a> · Ringwoodit · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>' },
    { ppl:'thin-schal-ppl.webp', xpl:'thin-schal-xpl.webp',
      caption:L('多孔熔岩碎块（Schalstein，德国拉恩-迪尔地区）：气孔被后来生成的方解石和层状硅酸盐填满。正交偏光下碳酸盐亮起彩色干涉色，气孔的轮廓反而更清楚。',
        'Vesicular lava fragments (Schalstein, Lahn-Dill area, Germany): gas bubbles later filled with calcite and sheet silicates. Under crossed polars the carbonate lights up with interference colors and the bubble outlines stand out even more clearly.'),
      credit:'<a href="https://commons.wikimedia.org/wiki/File:Schalstein_LPL.jpg">Schalstein LPL</a> / <a href="https://commons.wikimedia.org/wiki/File:Schalstein_XPL.jpg">XPL</a> · Ringwoodit · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>' },
    { ppl:'thin-spilit-ppl.webp', xpl:'thin-spilit-xpl.webp',
      caption:L('细碧岩：海底玄武岩被海水蚀变后的样子。单偏光下只是一片灰绿；正交偏光下，密密麻麻的长石小板条现出灰白条纹——细粒岩石的秘密都在镜下。',
        'Spilite: submarine basalt altered by seawater. In plane-polarized light it is just gray-green; under crossed polars, dense little feldspar laths show gray-white striping — the secrets of fine-grained rocks live under the microscope.'),
      credit:'<a href="https://commons.wikimedia.org/wiki/File:Spilit_LPL.jpg">Spilit LPL</a> / <a href="https://commons.wikimedia.org/wiki/File:Spilit_XPL.jpg">XPL</a> · Ringwoodit · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>' },
  ];
  const ppl = document.querySelector('#thin-ppl');
  const xpl = document.querySelector('#thin-xpl');
  const slider = document.querySelector('#thin-slider');
  const caption = document.querySelector('#thin-caption');
  const credit = document.querySelector('#thin-credit');
  const buttons = [...document.querySelectorAll('[data-thin]')];
  function show(i) {
    const s = specimens[i];
    ppl.src = ASSET + s.ppl;
    xpl.src = ASSET + s.xpl;
    caption.textContent = s.caption;
    credit.innerHTML = s.credit;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  }
  buttons.forEach((b, i) => b.onclick = () => show(i));
  slider.addEventListener('input', () => {
    xpl.style.clipPath = `inset(0 0 0 ${slider.value}%)`;
  });
  show(0);
})();
