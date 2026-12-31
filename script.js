const phrases = [
  {text:'какое же вы чудо~'},
  {text:'ах~'},
  {text:'совершенно невероятный~'},
  {text:'обожаю безмерно и безбожно~'},
  {text:'а вы всё равно лучше~'},
  {text:'ну вы же вообще! вообще!!'},
  {text:'нет, вы ещё вообщей~'},
  {text:'нет, вы~'},
  {text:'этот бессмысленный и беспощадный спор не закончится~'},
  {text:'вы прекрасны, повелитель моего сердца~'},
  {text:'а вы всё равно лучше~'},
  {text:'очаровательны! вы!~'},
  {text:'ты!'},
  {text:'вы всё ещё прелестней~'},
  {text:'да, когда-нибудь я просто начну сначала~', firstOnly:true},
  {text:'вы чудо~'},
  {text:'самое восхитительное и невозможное~'},
  {text:'нет, вы~', firstOnly:true},
  {text:'пидора ответ!', firstOnly:true},
  {text:'всё равно вы лучше~'},
  {text:'нет, это всё вы~'},
  {text:'мы оба?~'},
  {text:'о, вы хотите ещё?', firstOnly:true}
];
const recurring = phrases.filter(phrase => !phrase.firstOnly);
// Shuffle the "нет, вы~" / "ты!" exchange as one indivisible block.
const recurringBlocks = recurring
  .filter(phrase => phrase.text !== 'ты!')
  .map(phrase => phrase.text === 'нет, вы~'
    ? [phrase, recurring.find(item => item.text === 'ты!')]
    : [phrase]);
let round = 1;
let queue = [...phrases];

function shuffle(items) {
  const shuffled = [...items];
  for (let i=shuffled.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function nextPhrase() {
  if (queue.length===0) {
    round++;
    queue = round===2
      ? [recurringBlocks[0], ...shuffle(recurringBlocks.slice(1))].flat()
      : shuffle(recurringBlocks).flat();
  }
  return queue.shift();
}
let index = 0;
const garden=document.getElementById('garden'), plant=document.getElementById('plant');
const message=document.getElementById('message'), hint=document.getElementById('hint');
const messageArea=document.getElementById('message-area');
const messagePlaces=['top-left','top-center','top-right','middle-left','middle-right','lower-left','lower-right'];
let previousPlace='';
function chooseMessagePlace() {
  const available=messagePlaces.filter(place=>place!==previousPlace);
  let chosen=available[Math.floor(Math.random()*available.length)];
  messageArea.dataset.place=chosen;
  // A long message must not spill up into the spider's path on narrow screens.
  if(chosen.startsWith('lower') && message.offsetHeight>messageArea.clientHeight) {
    const safe=available.filter(place=>!place.startsWith('lower'));
    chosen=safe[Math.floor(Math.random()*safe.length)];
    messageArea.dataset.place=chosen;
  }
  previousPlace=chosen;
}
const spider=document.querySelector('.spider'), sparks=document.getElementById('sparks');
function replay(el, className) {
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}
const idleDelay = 20000;
let idleTimer;
// Follow individual silk spokes, staying within the protected upper-right corridor.
const spiderRoute = [
  [72,36], [72,20], [72,36], [86,25], [72,36], [91,35.5], [72,36], [89,22]
];
let spiderStep=0;
let spiderPosition=[92,16];
let spiderAngle=-140;
let walkingTimer;
function animateSpider() {
  const next=spiderRoute[spiderStep];
  spiderStep=(spiderStep+1)%spiderRoute.length;
  const dx=(next[0]-spiderPosition[0])*2/3;
  const dy=next[1]-spiderPosition[1];
  const heading=Math.atan2(dx,-dy)*180/Math.PI;
  // Turn by the shortest angle instead of spinning all the way around.
  spiderAngle+=((heading-spiderAngle+540)%360+360)%360-180;
  spider.style.setProperty('--spider-x', next[0]+'%');
  spider.style.setProperty('--spider-y', next[1]+'%');
  spider.style.setProperty('--spider-angle', spiderAngle+'deg');
  spiderPosition=next;
  garden.classList.add('awakened');
  replay(spider,'walking');
  clearTimeout(walkingTimer);
  walkingTimer=setTimeout(()=>spider.classList.remove('walking'),1000);
}
function showMessage(phrase) {
  message.textContent=phrase.text;
  message.hidden=false;
  chooseMessagePlace();
  replay(message,'show');
}
function scheduleIdle() {
  clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>{
    animateSpider();
    showMessage({text:'а я всё ещё здесь~'});
  },idleDelay);
}
function touch() {
  const first=index===0;
  animateSpider();
  replay(plant,'touched');
  showMessage(nextPhrase());
  scheduleIdle();
  if(first) hint.textContent='Ну нет же… коснитесь ещё раз!';
  else if(index===3) hint.textContent='этот спор не имеет конца~';
  for(let i=0;i<5;i++){
    const spark=document.createElement('span');
    spark.className='spark';
    spark.textContent=i%2?'✧':'·';
    spark.style.left=(24+Math.random()*52)+'%';
    spark.style.top=(35+Math.random()*28)+'%';
    spark.style.setProperty('--dx',(Math.random()*80-40)+'px');
    spark.style.animationDelay=Math.random()*100+'ms';
    sparks.append(spark);
    setTimeout(()=>spark.remove(),1200);
  }
  index++;
}
plant.addEventListener('click',touch);

document.querySelectorAll('.mushroom').forEach(mushroom=>{
  mushroom.addEventListener('click',()=>{
    animateSpider();
    showMessage({text:mushroom.dataset.reply});
    scheduleIdle();
  });
});
scheduleIdle();
