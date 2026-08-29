
/* ============================================================
   STATE — persisted in localStorage
============================================================ */
const State = {
  data:{ slaps:0, achievements:[], starsFound:[], secretFound:false, catchHigh:0, bossWon:false, loveMeterDone:false },
  load(){
    try{
      const raw = localStorage.getItem('vesta_morning_state');
      if(raw) this.data = Object.assign(this.data, JSON.parse(raw));
    }catch(e){ console.warn('state load failed', e); }
  },
  save(){
    try{ localStorage.setItem('vesta_morning_state', JSON.stringify(this.data)); }
    catch(e){ console.warn('state save failed', e); }
  }
};
State.load();

/* ============================================================
   TOASTS / ACHIEVEMENTS
============================================================ */
function toast(msg){
  const wrap = document.getElementById('toastWrap');
  const t = document.createElement('div');
  t.className='toast'; t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(()=>t.remove(), 3000);
}
function unlock(id, label){
  if(State.data.achievements.includes(id)) return;
  State.data.achievements.push(id);
  State.save();
  document.getElementById('achCount').textContent = State.data.achievements.length;
  toast('🏆 ' + label);
}
document.getElementById('achCount').textContent = State.data.achievements.length;

/* ============================================================
   BACKGROUND: stars, snow, sun/sky morph
============================================================ */
const starsEl = document.getElementById('stars');
const STAR_MESSAGES = [
  "I miss your voice.","You make me smile.","I'm proud of you.",
  "I can't wait for Russia.","You are my favorite person.","Good morning, Vesta.",
  "Я тебя люблю.","Every ordinary day is better with you."
];
let clickableIdx = 0;
for(let i=0;i<70;i++){
  const s = document.createElement('div');
  s.className='star';
  s.style.left = Math.random()*100+'%';
  s.style.top = Math.random()*60+'%';
  s.style.animationDelay = (Math.random()*3)+'s';
  starsEl.appendChild(s);
}
// 8 special clickable stars forming a loose "V"
const vPositions = [
  [10,10],[18,22],[26,34],[34,46],[42,34],[50,22],[58,10],[34,52]
];
vPositions.forEach((pos, i)=>{
  const s = document.createElement('div');
  s.className='star clickable';
  s.style.left = pos[0]+'%';
  s.style.top = pos[1]+'%';
  s.dataset.msg = STAR_MESSAGES[i];
  s.dataset.idx = i;
  if(State.data.starsFound.includes(i)) s.classList.add('found');
  s.addEventListener('click', ()=>{
    s.classList.add('found');
    toast('⭐ "' + s.dataset.msg + '"');
    if(!State.data.starsFound.includes(i)){
      State.data.starsFound.push(i);
      State.save();
      document.getElementById('starFoundCount').textContent = State.data.starsFound.length + ' / 8 found';
      if(State.data.starsFound.length === 8) unlock('constellation','Found the whole constellation');
    }
  });
  starsEl.appendChild(s);
});
document.getElementById('starFoundCount').textContent = State.data.starsFound.length + ' / 8 found';

// snow
const snowfield = document.getElementById('snowfield');
for(let i=0;i<28;i++){
  const f = document.createElement('div');
  f.className='snowflake';
  f.textContent = Math.random() > .5 ? '❄' : '·';
  f.style.left = Math.random()*100+'%';
  f.style.fontSize = (8+Math.random()*10)+'px';
  f.style.setProperty('--drift', (Math.random()*60-30)+'px');
  f.style.animationDuration = (8+Math.random()*10)+'s';
  f.style.animationDelay = (Math.random()*10)+'s';
  snowfield.appendChild(f);
}

document.getElementById('moon').addEventListener('click', ()=>{
  toast('🌙 "Even the moon thinks you should sleep more."');
});

function riseSun(){
  document.getElementById('sun').style.opacity = 1;
  document.getElementById('sun').style.bottom = '-60px';
  document.getElementById('moon').style.opacity = 0.15;
  document.documentElement.style.setProperty('--sky-1', 'var(--dawn-violet)');
  document.body.style.background = 'linear-gradient(180deg, var(--dawn-violet), var(--dawn-rose) 60%, var(--sunrise) 100%)';
  document.getElementById('sky').style.background = 'linear-gradient(180deg, var(--dawn-violet) 0%, var(--dawn-rose) 55%, var(--sunrise) 100%)';
}

/* ============================================================
   SCROLL REVEAL
============================================================ */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('show'); });
},{threshold:0.15});
revealEls.forEach(el=>io.observe(el));

/* scroll progress bar */
window.addEventListener('scroll', ()=>{
  const h = document.documentElement;
  const pct = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
  document.getElementById('progressbar').style.width = pct + '%';
});

/* ============================================================
   NAV DOTS
============================================================ */
const navSections = document.querySelectorAll('section[data-nav]');
const navdots = document.getElementById('navdots');
navSections.forEach((sec)=>{
  const dot = document.createElement('div');
  dot.className='navdot';
  dot.innerHTML = '<span class="label">'+sec.dataset.nav+'</span>';
  dot.addEventListener('click', ()=> sec.scrollIntoView({behavior:'smooth'}));
  navdots.appendChild(dot);
});
const dotEls = navdots.querySelectorAll('.navdot');
const navObserver = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    const idx = Array.from(navSections).indexOf(e.target);
    if(e.isIntersecting) dotEls.forEach((d,i)=>d.classList.toggle('active', i===idx));
  });
},{threshold:0.5});
navSections.forEach(s=>navObserver.observe(s));

/* ============================================================
   OPENING SEQUENCE
============================================================ */
setTimeout(()=>document.getElementById('openLine1').classList.add('show'), 600);
setTimeout(()=>document.getElementById('openLine2').classList.add('show'), 1800);
setTimeout(()=>document.getElementById('openLine3').classList.add('show'), 3000);
setTimeout(()=>document.getElementById('openMain').classList.add('show'), 4200);

document.getElementById('openBtn').addEventListener('click', ()=>{
  riseSun();
  spawnHearts(18);
  document.getElementById('sec-open').classList.add('hidden');
  const greet = document.getElementById('sec-greet');
  greet.classList.remove('hidden');
  greet.scrollIntoView({behavior:'instant'});
  typeGreeting();
  unlock('morning','Good Morning');
});

function typeGreeting(){
  const el = document.getElementById('typedGreeting');
  const text = "Доброе утро, Веста ❤️";
  el.classList.add('typewriter');
  let i=0;
  const iv = setInterval(()=>{
    el.textContent = text.slice(0,i+1);
    i++;
    if(i>=text.length){
      clearInterval(iv);
      el.classList.remove('typewriter');
      document.getElementById('greetSub').style.opacity=1;
      document.getElementById('greetSub2').style.opacity=1;
      document.querySelectorAll('#sec-greet .reveal').forEach(e=>e.classList.add('show'));
    }
  }, 90);
}
document.getElementById('scrollDownBtn').addEventListener('click', ()=>{
  document.getElementById('sec-letter').scrollIntoView({behavior:'smooth'});
});

function spawnHearts(n){
  for(let i=0;i<n;i++){
    setTimeout(()=>{
      const h = document.createElement('div');
      h.className='heartfloat';
      h.textContent = ['❤️','💛','💕','✨'][Math.floor(Math.random()*4)];
      h.style.left = (10+Math.random()*80)+'%';
      h.style.bottom = '0px';
      h.style.position='fixed';
      h.style.zIndex = 40;
      document.body.appendChild(h);
      setTimeout(()=>h.remove(), 2700);
    }, i*90);
  }
}

/* ============================================================
   LOVE LETTER — reveal paragraph by paragraph
============================================================ */
const letterParas = [
  {t:"I've been thinking about what you said last night."},
  {t:"And honestly, it hurt — not because I think you're wrong for feeling that way, but because the last thing I ever want is for you to look at me and feel like I've become the person you were afraid I would become."},
  {t:"almost deleted this sentence four times.", n:true},
  {t:"You once told me you hated when someone gives everything while trying to win your heart, and then slowly stops trying once the relationship becomes real."},
  {t:"I don't want to be that guy."},
  {t:"I know I haven't been putting in enough effort lately. I won't hide behind excuses."},
  {t:"this part is embarrassing. please continue.", n:true},
  {t:"I want to keep choosing you after the exciting beginning, during the boring days, during the difficult days, during the distance, and during the days when we don't understand each other perfectly."},
  {t:"Saying 'I haven't changed' isn't enough. So instead of just telling you, I want to keep showing you."},
  {t:"I may not always get everything right. I may sometimes be stupid, distracted, lazy, or accidentally behave like an idiot."},
  {t:"But I don't want to stop putting effort into you. Not because I have to. Because you're worth it."},
  {t:"okay, enough emotional damage. almost done.", n:true},
  {t:"These two years of distance aren't the end of our story. They're just the part where we have to love each other from two different places."},
  {t:"One day, I'll be in Russia. And when that day comes, I want us to look back at these two years and say: we actually made it."},
  {t:"Until then... I still choose you. Every day."},
  {t:"Доброе утро, моя Веста. ❤️", ru:true}
];
const letterBody = document.getElementById('letterBody');
letterParas.forEach(p=>{
  const div = document.createElement('p');
  div.className = 'letter-line' + (p.n?' note':'') + (p.ru?' ru':'');
  div.textContent = p.t;
  letterBody.appendChild(div);
});
const sig = document.createElement('p');
sig.className='letter-sig';
sig.textContent = '— Rohit';
letterBody.appendChild(sig);

const letterLines = document.querySelectorAll('.letter-line');
const letterIO = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting) e.target.classList.add('show');
  });
},{threshold:0.4});
letterLines.forEach(l=>letterIO.observe(l));

const letterEndIO = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){ document.getElementById('hugTrigger').style.display='block'; unlock('letter','Read the whole letter'); }
  });
},{threshold:0.5});
letterEndIO.observe(sig);

document.getElementById('hugBtn').addEventListener('click', ()=>{
  spawnHearts(10);
  document.getElementById('hugResult').textContent = 'Hug delivered. Emotional distance: 0.';
});

/* ============================================================
   "I LISTENED" section
============================================================ */
const listenData = [
  {heard:"You feel like I've changed.", resp:"I understand why that would hurt."},
  {heard:"You feel like I'm not putting in enough effort.", resp:"You're right. I can do better."},
  {heard:"You don't want a man who stops trying after getting into a relationship.", resp:"Neither do I want to become that man."}
];
const listenList = document.getElementById('listenList');
listenData.forEach(item=>{
  const div = document.createElement('div');
  div.className='listen-item';
  div.innerHTML = '<p class="heard">"'+item.heard+'"</p><p class="resp">'+item.resp+'</p>';
  div.addEventListener('click', ()=>{
    div.classList.toggle('open');
    checkListenDone();
  });
  listenList.appendChild(div);
});
function checkListenDone(){
  const allOpen = [...listenList.children].every(c=>c.classList.contains('open'));
  if(allOpen){
    document.getElementById('listenFinal').style.display='block';
    document.getElementById('listenFinal').classList.add('show');
    unlock('listened','You Listened Back');
  }
}

/* ============================================================
   PROOF CARDS
============================================================ */
const proofData = [
  {f:"I still notice the little things.", b:"Your random stories. Your moods. The little things you think I don't notice. I do."},
  {f:"I still want to impress you.", b:"Unfortunately my current budget is ₹0.37, so this website is my luxury gift."},
  {f:"I still want your attention.", b:"Actually, please give me approximately all of it."},
  {f:"I still get excited when you text me.", b:"See below. ⬇️", special:true}
];
const proofGrid = document.getElementById('proofGrid');
proofData.forEach(p=>{
  const card = document.createElement('div');
  card.className='flipcard';
  card.innerHTML = '<div class="front">'+p.f+'</div><div class="back">'+p.b+'</div>';
  card.addEventListener('click', ()=>{
    card.classList.toggle('open');
    if(p.special && card.classList.contains('open')) triggerNotif();
  });
  proofGrid.appendChild(card);
});
function triggerNotif(){
  document.getElementById('phoneNotifWrap').style.display='block';
  spawnHearts(24);
  unlock('proof','Evidence Collected');
}

/* ============================================================
   GAME 1: SLAP ROHIT
============================================================ */
const slapMsgs = ["OW 😭","Okay okay, I deserved that.","NOT THE SECOND ONE 😭","Vesta has chosen violence.","I will now increase boyfriend effort by 17%.","Please stop. My dignity is leaving my body.","Okay, message received.","THAT ONE WAS PERSONAL.","Character development occurring...","Fine. I'll text more."];
let slaps = State.data.slaps;
document.getElementById('slapcount').textContent = slaps;
const avatar = document.getElementById('rohit-avatar');
const mouth = document.getElementById('mouth');
document.getElementById('slapBtn').addEventListener('click', ()=>{
  slaps++;
  State.data.slaps = slaps; State.save();
  document.getElementById('slapcount').textContent = slaps;
  document.getElementById('slapmsg').textContent = slapMsgs[Math.floor(Math.random()*slapMsgs.length)];
  avatar.classList.remove('shake'); void avatar.offsetWidth; avatar.classList.add('shake');
  mouth.setAttribute('d','M50 108 Q75 95 100 108');
  setTimeout(()=>mouth.setAttribute('d','M50 100 Q75 118 100 100'), 300);
  const fx = document.getElementById('slapfxEl');
  fx.style.opacity=1; fx.style.transform='translate(-50%,-20px) scale(1.4)';
  setTimeout(()=>{ fx.style.opacity=0; fx.style.transform='none'; }, 350);
  if(slaps===1) unlock('slap1','First Slap');
  if(slaps===10) { unlock('slap10','Vesta Has Successfully Humbled Rohit'); document.getElementById('slapmsg').textContent='Achievement unlocked: Vesta has successfully humbled Rohit.'; }
  if(slaps===25) { unlock('slap25','Character Development'); document.getElementById('slapmsg').textContent='ROHIT HAS ENTERED CHARACTER DEVELOPMENT.'; }
  if(slaps===50) { unlock('slap50','Lesson Learned'); document.getElementById('slapmsg').textContent='Okay. I understand. I REALLY understand. You may now stop beating your Indian boyfriend. He has learned his lesson. ❤️'; }
});

/* ============================================================
   GAME 2: CATCH THE HEARTS (canvas)
============================================================ */
(function(){
  const canvas = document.getElementById('catchCanvas');
  const ctx = canvas.getContext('2d');
  let W = canvas.width, H = canvas.height;
  let basketX = W/2;
  let items = [];
  let score = 0, timeLeft = 30, running = false, rafId=null, spawnIv=null, timerIv=null;
  const TYPES = [
    {e:'❤️', pts:1, w:1.0},
    {e:'💛', pts:5, w:.35},
    {e:'🥔', pts:-5, w:.25}
  ];
  function resizeCanvas(){
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width; canvas.height = rect.height;
    W = canvas.width; H = canvas.height; basketX = W/2;
  }
  window.addEventListener('resize', resizeCanvas);

  function pickType(){
    const r = Math.random(); let acc=0;
    for(const t of TYPES){ acc += t.w; if(r<=acc/1.6) return t; }
    return TYPES[0];
  }
  function spawnItem(){
    items.push({x:Math.random()*(W-30)+15, y:-20, type:pickType(), speed:1.6+Math.random()*1.8});
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    // basket
    ctx.font = '32px serif';
    ctx.fillText('🧺', basketX-16, H-14);
    items.forEach(it=>{
      ctx.font='24px serif';
      ctx.fillText(it.type.e, it.x-12, it.y);
    });
  }
  function loop(){
    if(!running) return;
    items.forEach(it=> it.y += it.speed);
    // collision with basket
    items = items.filter(it=>{
      if(it.y > H-40 && it.y < H-5 && Math.abs(it.x-basketX) < 30){
        score += it.type.pts;
        if(it.type.pts < 0) toast('WHY DID YOU CATCH THE POTATO 😭');
        document.getElementById('catchScore').textContent = score;
        return false;
      }
      return it.y < H+20;
    });
    draw();
    rafId = requestAnimationFrame(loop);
  }
  function startGame(){
    resizeCanvas();
    score=0; timeLeft=30; items=[];
    document.getElementById('catchScore').textContent = 0;
    document.getElementById('catchResult').textContent = '';
    running = true;
    loop();
    spawnIv = setInterval(spawnItem, 550);
    timerIv = setInterval(()=>{
      timeLeft--;
      document.getElementById('catchTimer').textContent = timeLeft+'s';
      if(timeLeft<=0) endGame();
    },1000);
  }
  function endGame(){
    running = false;
    clearInterval(spawnIv); clearInterval(timerIv);
    cancelAnimationFrame(rafId);
    const finalScore = Math.max(0,score);
    document.getElementById('catchResult').textContent = 'You caught ' + finalScore + ' points worth of hearts. Rohit owes you ' + finalScore + ' kisses.';
    if(finalScore > State.data.catchHigh){ State.data.catchHigh = finalScore; State.save(); }
    unlock('catch','Heart Catcher');
  }
  document.getElementById('catchStart').addEventListener('click', startGame);
  function moveBasket(clientX){
    const rect = canvas.getBoundingClientRect();
    basketX = clientX - rect.left;
    basketX = Math.max(20, Math.min(W-20, basketX));
  }
  canvas.addEventListener('mousemove', e=> moveBasket(e.clientX));
  canvas.addEventListener('touchmove', e=>{ moveBasket(e.touches[0].clientX); e.preventDefault(); }, {passive:false});
  resizeCanvas();
  draw();
})();

/* ============================================================
   GAME 3: DISTANCE BOSS FIGHT
============================================================ */
(function(){
  let hp = 100;
  const lines = ["You can't defeat me!","Ha! Is that all you've got?","I feed on missed calls!","Not enough... try again.","I'm weakening...","Okay this actually hurts.","No... not the Russia attack..."];
  const bar = document.getElementById('bossbar');
  const lineEl = document.getElementById('bossline');
  document.querySelectorAll('#attackBtns button').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      if(hp<=0) return;
      const dmg = parseInt(btn.dataset.dmg,10);
      hp = Math.max(0, hp-dmg);
      bar.style.width = hp+'%';
      lineEl.textContent = hp>0 ? lines[Math.floor(Math.random()*lines.length)] : '"...I yield."';
      if(hp===0 && !State.data.bossWon){
        State.data.bossWon = true; State.save();
        document.getElementById('bossWin').style.display='block';
        document.getElementById('bossWin').classList.add('show');
        spawnHearts(14);
        unlock('boss','Distance Defeated');
      }
    });
  });
  if(State.data.bossWon){
    hp=0; bar.style.width='0%';
    document.getElementById('bossWin').style.display='block';
    document.getElementById('bossWin').classList.add('show');
  }
})();

/* ============================================================
   GAME 4: QUIZ
============================================================ */
(function(){
  const questions = [
    {q:"Who is more likely to say 'I'm not hungry' and then steal your food?", opts:["Rohit","Vesta","Obviously Rohit, again"], correct:2},
    {q:"Who falls asleep first on calls?", opts:["Rohit, mid-sentence","Vesta","Neither, they argue about who's cuter instead"], correct:0},
    {q:"Who is more likely to miss the other after exactly 7 minutes?", opts:["Rohit","Vesta","Both, simultaneously, tragically"], correct:2},
    {q:"Who is secretly the bigger simp?", opts:["Rohit","Vesta","It's Rohit. It was always Rohit."], correct:2},
    {q:"Who loves Vesta more?", opts:["Rohit","Also Rohit","Statistically, Rohit"], correct:2}
  ];
  let idx = 0, correctCount = 0;
  const box = document.getElementById('quizBox');
  function render(){
    if(idx >= questions.length){
      const pct = Math.round((correctCount/questions.length)*100)+40; // rigged to be flattering
      box.innerHTML = '<p class="eyebrow">Relationship Knowledge</p><h3 style="font-size:2rem;color:var(--sunrise-gold);">'+Math.min(pct,100)+'%</h3><p class="small mt">Congratulations. You know your idiot very well.</p>';
      unlock('quiz','Relationship Expert');
      return;
    }
    const q = questions[idx];
    box.innerHTML = '<p class="quiz-q">'+q.q+'</p><div class="quiz-opts">'+
      q.opts.map((o,i)=>'<button data-i="'+i+'">'+o+'</button>').join('')+'</div>';
    box.querySelectorAll('.quiz-opts button').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        box.querySelectorAll('.quiz-opts button').forEach(b=>b.disabled=true);
        btn.classList.add('picked');
        if(parseInt(btn.dataset.i,10) === q.correct) correctCount++;
        setTimeout(()=>{ idx++; render(); }, 500);
      });
    });
  }
  render();
})();

/* ============================================================
   EFFORT TRACKER (never claims 100%)
============================================================ */
const effortLabels = ["Communication","Affection","Listening","Surprises","Making you laugh","Calling","Being present","Growing together"];
if(!State.data.effortRatings) State.data.effortRatings = {};
const effortBox = document.getElementById('effortBox');
effortLabels.forEach(label=>{
  const saved = State.data.effortRatings[label] ?? 0;
  const row = document.createElement('div');
  row.className='effort-row';
  row.innerHTML =
    '<div class="lbl">'+label+'</div>'+
    '<input type="range" min="0" max="100" value="'+saved+'" class="effort-slider" data-label="'+label+'">'+
    '<div class="effort-val" id="val-'+label.replace(/\s+/g,'-')+'">'+saved+'%</div>';
  effortBox.appendChild(row);
});
effortBox.querySelectorAll('.effort-slider').forEach(slider=>{
  slider.addEventListener('input', ()=>{
    const label = slider.dataset.label;
    const valEl = document.getElementById('val-'+label.replace(/\s+/g,'-'));
    valEl.textContent = slider.value + '%';
    State.data.effortRatings[label] = parseInt(slider.value,10);
    State.save();
  });
  slider.addEventListener('change', ()=> unlock('effort_rated','Rated Rohit\'s Effort'));
});

/* ============================================================
   PROMISE CARDS
============================================================ */
const promises = [
  {f:"I will keep trying.", b:"Not just today because I made a website. Every ordinary day too."},
  {f:"I will keep listening.", b:"Even when it's uncomfortable. Especially then."},
  {f:"I will keep flirting with you.", b:"Two years apart is not an excuse to get boring."},
  {f:"I will keep annoying you.", b:"This one isn't really a promise. It's a personality trait."},
  {f:"I will keep making you laugh.", b:"Preferably not by falling asleep mid-call, but no promises."},
  {f:"I will keep learning how to love you better.", b:"I don't have it figured out. I'm not pretending to."},
  {f:"I will keep choosing you.", b:"On the exciting days and on the completely unremarkable ones."}
];
const promiseGrid = document.getElementById('promiseGrid');
promises.forEach(p=>{
  const card = document.createElement('div');
  card.className='flipcard';
  card.innerHTML = '<div class="front">'+p.f+'</div><div class="back">'+p.b+'</div>';
  card.addEventListener('click', ()=>card.classList.toggle('open'));
  promiseGrid.appendChild(card);
});

/* ============================================================
   OPEN WHEN ENVELOPES
============================================================ */
const envelopes = [
  {t:"Open when you're sad", m:"Come here. You don't have to explain it or fix it right now. I'm not going anywhere, even from this far away."},
  {t:"Open when you miss me", m:"I miss you too, right now, probably more embarrassingly than you'd expect. The distance doesn't get easier, we just get better at holding it."},
  {t:"Open when you're angry at me", m:"Your feelings are allowed to be loud. I want to listen, actually listen, not just wait for my turn to explain myself."},
  {t:"Open when you need a laugh", m:"Rohit once tried to explain long division to a Russian girl in broken Russian. It went about as well as you'd imagine."},
  {t:"Open when you wonder if I still love you", m:"Yes. Also yes. Also, still yes. Ask again tomorrow, I'll say it again."},
  {t:"Open when you want to know our future", m:"Two people, two countries, one very stubborn plan. I'll be in Russia. Until then, I'm here, every day, from wherever I am."}
];
const envGrid = document.getElementById('envGrid');
envelopes.forEach(e=>{
  const div = document.createElement('div');
  div.className='env';
  div.innerHTML = '💌 '+e.t+'<div class="msg">'+e.m+'</div>';
  div.addEventListener('click', ()=>{ div.classList.toggle('open'); unlock('env_'+e.t.slice(0,8),'Opened a letter'); });
  envGrid.appendChild(div);
});

/* ============================================================
   TERMS MODAL
============================================================ */
document.getElementById('openTerms').addEventListener('click', ()=> document.getElementById('termsModal').classList.add('show'));
document.getElementById('acceptTerms').addEventListener('click', ()=>{
  document.getElementById('termsModal').classList.remove('show');
  toast('Contract accepted. No refunds. ❤️');
  unlock('contract','Signed the Contract');
});
const declineBtn = document.getElementById('declineBtn');
declineBtn.addEventListener('mouseenter', runAway);
declineBtn.addEventListener('touchstart', (e)=>{ e.preventDefault(); runAway(); }, {passive:false});
function runAway(){
  const box = declineBtn.closest('.modal-box');
  const maxX = box.clientWidth - declineBtn.offsetWidth - 40;
  const maxY = box.clientHeight - declineBtn.offsetHeight - 40;
  declineBtn.style.position='absolute';
  declineBtn.style.left = Math.max(10,Math.random()*maxX)+'px';
  declineBtn.style.top = Math.max(10,Math.random()*maxY)+'px';
}

/* ============================================================
   LOVE METER
============================================================ */
document.getElementById('loveMeterBtn').addEventListener('click', function(){
  const el = document.getElementById('loveMeter');
  const seq = ['12%','48%','93%','100%','999%','ERROR','∞'];
  let i=0;
  this.disabled = true;
  const iv = setInterval(()=>{
    el.textContent = seq[i];
    i++;
    if(i>=seq.length){
      clearInterval(iv);
      toast('The calculator has resigned.');
      unlock('lovemeter','Broke the Love Calculator');
      this.disabled=false;
    }
  }, 450);
});

/* ============================================================
   SECRET EASTER EGG — hidden heart appended to letter section
============================================================ */
(function(){
  const holder = document.getElementById('sec-listen');
  const heart = document.createElement('div');
  heart.id='secretHeart';
  heart.textContent='❤';
  heart.style.left = '6%';
  heart.style.top = '4%';
  holder.appendChild(heart);
  heart.addEventListener('click', ()=>{
    document.getElementById('secretModal').classList.add('show');
    if(!State.data.secretFound){ State.data.secretFound = true; State.save(); unlock('secret','Secret Finder'); }
  });
})();

/* ============================================================
   FINAL SCREEN
============================================================ */
document.getElementById('yesBtn').addEventListener('click', ()=>{
  document.getElementById('finalResp').textContent = 'YEEEEES 😭❤️ Rohit survives another day.';
  document.getElementById('finalStage1').classList.add('hidden');
  document.getElementById('finalStage2').classList.remove('hidden');
  launchConfetti();
  unlock('finale','Mission Complete');
});
document.getElementById('noBtn').addEventListener('click', ()=>{
  document.getElementById('finalResp').textContent = "Fair. Then I'll keep trying.";
  setTimeout(()=> document.getElementById('sec-arcade-intro').scrollIntoView({behavior:'smooth'}), 900);
});

/* ============================================================
   CONFETTI
============================================================ */
function launchConfetti(){
  const canvas = document.getElementById('confettiCanvas');
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const colors = ['#e8543e','#ffcf7a','#c65b7c','#ff8a5c','#fff6ec'];
  let pieces = Array.from({length:140}, ()=>({
    x:Math.random()*canvas.width, y:-20-Math.random()*canvas.height*0.5,
    r: 4+Math.random()*5, c: colors[Math.floor(Math.random()*colors.length)],
    vy: 2+Math.random()*3, vx: -1.5+Math.random()*3, rot: Math.random()*360, vr: -6+Math.random()*12
  }));
  let frames=0;
  function tick(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pieces.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr;
      ctx.save();
      ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
      ctx.fillStyle=p.c;
      ctx.fillRect(-p.r/2,-p.r/2,p.r,p.r*1.6);
      ctx.restore();
    });
    frames++;
    if(frames < 260) requestAnimationFrame(tick);
    else ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  tick();
}

/* ============================================================
   SOUND TOGGLE (Web Audio API, no autoplay)
============================================================ */
let audioCtx=null, soundOn=false;
document.getElementById('soundToggle').addEventListener('click', function(){
  soundOn = !soundOn;
  this.textContent = soundOn ? '🔊' : '🔇';
  if(soundOn && !audioCtx){
    try{ audioCtx = new (window.AudioContext||window.webkitAudioContext)(); playAmbientPing(); }
    catch(e){ console.warn('audio unavailable', e); }
  }
});
function playAmbientPing(){
  if(!audioCtx || !soundOn) return;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type='sine'; o.frequency.value = 660;
  g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  g.gain.linearRampToValueAtTime(0.05, audioCtx.currentTime+0.4);
  g.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime+2.2);
  o.connect(g).connect(audioCtx.destination);
  o.start(); o.stop(audioCtx.currentTime+2.3);
  setTimeout(playAmbientPing, 6000);
}

/* ============================================================
   LANGUAGE TOGGLE (lightweight — flips a couple of key lines)
============================================================ */
let ruMode = true;
const langPairs = [
  {id:'openPre', en:"02:47 somewhere out there...", ru:"02:47 где-то там..."}
];
document.getElementById('langToggle').addEventListener('click', ()=>{
  ruMode = !ruMode;
  langPairs.forEach(p=>{
    const el = document.getElementById(p.id);
    if(el) el.textContent = ruMode ? p.ru : p.en;
  });
  toast(ruMode ? 'Русский' : 'English');
});

/* ============================================================
   ACHIEVEMENTS PANEL (simple summary toast)
============================================================ */
document.getElementById('achBtn').addEventListener('click', ()=>{
  toast(State.data.achievements.length + ' achievements unlocked so far ❤️');
});

/* ============================================================
   GAME 5: MEMORY MATCH
============================================================ */
(function(){
  const icons = ['❤️','🇷🇺','🇮🇳','☀️','🌙','✈️','🐱','💋'];
  let deck = [...icons, ...icons].sort(()=>Math.random()-0.5);
  const grid = document.getElementById('memoryGrid');
  let flipped = [], matched = 0, moves = 0, lock=false;
  deck.forEach((icon, i)=>{
    const card = document.createElement('div');
    card.className='memory-card';
    card.dataset.icon = icon;
    card.innerHTML = '<span class="back-icon">🎀</span><span class="face">'+icon+'</span>';
    card.addEventListener('click', ()=>{
      if(lock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
      card.classList.add('flipped');
      flipped.push(card);
      if(flipped.length===2){
        moves++;
        document.getElementById('memoryStatus').textContent = 'Moves: '+moves;
        lock = true;
        setTimeout(()=>{
          if(flipped[0].dataset.icon === flipped[1].dataset.icon){
            flipped.forEach(c=>{ c.classList.remove('flipped'); c.classList.add('matched'); });
            matched++;
            if(matched === icons.length){
              document.getElementById('memoryStatus').textContent = 'Memory unlocked: we make a pretty good team. (' + moves + ' moves)';
              unlock('memory','Memory Match Complete');
            }
          } else {
            flipped.forEach(c=> c.classList.remove('flipped'));
          }
          flipped = [];
          lock = false;
        }, 700);
      }
    });
    grid.appendChild(card);
  });
})();

/* ============================================================
   GAME 6: REASONS I LOVE YOU GENERATOR
============================================================ */
(function(){
  const reasons = [
    "The way you say things bluntly and it's somehow the funniest thing I've heard all day.",
    "You remember tiny details about my life that I forgot I even mentioned.",
    "You call things out honestly instead of pretending everything's fine.",
    "Your voice is genuinely my favorite sound, even over a bad connection.",
    "You make fun of me in a way that somehow feels like affection.",
    "You're stubborn about the things that matter.",
    "You never let me get away with being lazy about us.",
    "The way you laugh when you don't want to but can't help it.",
    "You're the only person whose 'good morning' texts I actually wait for.",
    "You ask real questions, not small talk.",
    "You still choose to be in this even when distance makes it hard.",
    "Your standards are high, and you don't apologize for that.",
    "You've never once pretended to like something just to please me.",
    "You make ordinary Tuesdays feel like something.",
    "You're honest even when it costs you comfort.",
    "You still tell me when I've messed up instead of just quietly giving up on me.",
    "You have opinions about everything and I love arguing with you about them.",
    "Two years of distance and you're still here, which says a lot about you.",
    "You make me want to actually be better, not just say I will.",
    "The way you say 'Rohit' when you're annoyed at me is somehow still cute.",
    "You never let me settle into being average.",
    "You're the same person in private that you are in public.",
    "You take care of the people you love without making it a whole performance.",
    "Even from thousands of kilometers away, you feel close.",
    "You're funny in a dry, unexpected way that catches me off guard.",
    "You remind me that effort is a decision, not a mood.",
    "You believe in this relationship enough to still call me out when it slips.",
    "You're worth every single boring logistics conversation about time zones.",
    "You make me actually excited about a future in a country I've never lived in.",
    "Simply put — you're Vesta, and there's only one of you."
  ];
  let seen = new Set();
  const card = document.getElementById('reasonCard');
  const countEl = document.getElementById('reasonCount');
  document.getElementById('reasonBtn').addEventListener('click', ()=>{
    if(seen.size >= reasons.length) seen.clear();
    let idx;
    do{ idx = Math.floor(Math.random()*reasons.length); } while(seen.has(idx) && seen.size < reasons.length);
    seen.add(idx);
    card.textContent = reasons[idx];
    countEl.textContent = seen.size + ' reasons discovered';
    if(seen.size === reasons.length) unlock('reasons','Found Every Reason (for now)');
  });
})();

/* ============================================================
   GAME 7: DISTANCE CLICKER
============================================================ */
(function(){
  let km = 6000;
  const total = 6000;
  const bar = document.getElementById('clickerBar');
  const kmEl = document.getElementById('clickerKm');
  const msgEl = document.getElementById('clickerMsg');
  document.getElementById('clickerBtn').addEventListener('click', function(){
    if(km<=0) return;
    const step = km > 500 ? Math.ceil(Math.random()*40)+10 : 1;
    km = Math.max(0, km - step);
    kmEl.textContent = km + ' km';
    bar.style.width = (km/total*100) + '%';
    if(km === 0){
      msgEl.textContent = "Distance defeated. Now we just need an airplane.";
      unlock('clicker','Distance Clicker Champion');
      this.disabled = true;
      this.textContent = '✈️ Distance: 0 km';
    } else if(km < total*0.5 && km >= total*0.5 - step){
      msgEl.textContent = "Halfway closer already.";
    } else if(km < 100){
      msgEl.textContent = "Almost there...";
    }
  });
})();

/* ============================================================
   GAME 8: BUILD YOUR PERFECT MORNING
============================================================ */
(function(){
  const options = [
    {e:'☕', l:'Coffee'},{e:'🎵', l:'Music'},{e:'❄️', l:'Snow'},{e:'🌅', l:'Sunrise'},
    {e:'💌', l:'Love letter'},{e:'😂', l:'Meme'},{e:'🤗', l:'Hug'},{e:'📱', l:'Call'}
  ];
  const wrap = document.getElementById('morningChips');
  const selected = new Set();
  options.forEach(o=>{
    const chip = document.createElement('button');
    chip.className='chip';
    chip.textContent = o.e + ' ' + o.l;
    chip.addEventListener('click', ()=>{
      chip.classList.toggle('selected');
      if(selected.has(o.l)) selected.delete(o.l); else selected.add(o.l);
      renderResult();
    });
    wrap.appendChild(chip);
  });
  function renderResult(){
    const box = document.getElementById('morningResult');
    if(selected.size === 0){ box.style.display='none'; return; }
    box.style.display='block';
    box.innerHTML = '<p class="eyebrow" style="margin-bottom:6px;">Your perfect morning</p><p>'+[...selected].join(' + ')+'</p><p class="small mt">Missing one thing... <b style="color:var(--sunrise-gold)">Rohit.</b></p>';
    if(selected.size === options.length) unlock('morning_builder','Built the Perfect Morning');
  }
})();

/* ============================================================
   SPECIAL LETTER — sealed, opens on click
============================================================ */
document.getElementById('kittySeal').innerHTML =
  '<circle cx="50" cy="42" r="16" fill="#fff"/>' +
  '<path d="M36 30 L30 18 L42 26 Z" fill="#fff"/>' +
  '<path d="M64 30 L70 18 L58 26 Z" fill="#fff"/>' +
  '<circle cx="43" cy="42" r="1.6" fill="#1c1730"/>' +
  '<circle cx="57" cy="42" r="1.6" fill="#1c1730"/>' +
  '<path d="M46 47 Q50 50 54 47" stroke="#1c1730" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
  '<path d="M27 44 L36 44 M27 47 L36 48 M64 44 L73 44 M64 47 L73 48" stroke="#fff" stroke-width="1.2"/>' +
  '<ellipse cx="63" cy="34" rx="6" ry="4" fill="#ffcf7a" transform="rotate(-20 63 34)"/>' +
  '<ellipse cx="70" cy="34" rx="6" ry="4" fill="#ffcf7a" transform="rotate(20 70 34)"/>' +
  '<circle cx="66.5" cy="34" r="2.4" fill="#c65b7c"/>';

const specialLetterParas = [
  "Vesta. Not \"Vesta the girlfriend I built an arcade for.\" Just Vesta. The actual you.",
  "I wanted one part of this morning to not be a game, not be a joke, not have a slap counter attached to it.",
  "So here it is, plainly: I know I've been careless with something that isn't casual to you. You gave me a real thing and lately I've been treating it like it would just stay fine on its own. It won't. I get that now.",
  "You don't owe this website your forgiveness. You don't owe it a smile. If today you just read this and feel nothing has changed yet — that's fair, because nothing has actually changed yet. Only my intention has, and intentions are cheap until they turn into Tuesdays where I actually call when I said I would.",
  "What I want you to take from this letter, specifically, is smaller than everything else on this page: I see you. Not the version of you that's easy to love on your best days. The whole version — blunt, particular, occasionally furious with me, Russian winter and all of it.",
  "Two years is a long time to ask someone to keep believing in a person across a screen. I'm not going to make that easier by promising perfection. I'm going to try to make it easier by actually showing up, in the small, boring, unfilmed ways, starting today and not just this morning.",
  "I love you. Not in the '87% effort' joking way from the top of this page — in the plain, unfunny, actually-meant way.",
  "Спасибо, что ты всё ещё здесь.",
  "— Rohit, no jokes this time."
];
const specialBody = document.getElementById('specialLetterBody');
specialLetterParas.forEach(t=>{
  const p = document.createElement('p');
  p.className = 'letter-line';
  if(t.startsWith('Спасибо')) p.classList.add('ru');
  p.textContent = t;
  specialBody.appendChild(p);
});
document.getElementById('wax-seal').addEventListener('click', function(){
  this.classList.add('opened');
  document.getElementById('specialLetterBody').classList.remove('hidden');
  const lines = specialBody.querySelectorAll('.letter-line');
  lines.forEach((l,i)=> setTimeout(()=> l.classList.add('show'), i*350));
  spawnHearts(12);
  unlock('special_letter','Opened the Sealed Letter');
});
