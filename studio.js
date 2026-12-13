'use strict';
const games = [
  {id:'fighter', name:'전투기 키우기(개발중)'},
  {id:'island', name:'Night Flak', youtube:'xWelUemXEOc', tech:'Three.js', desc:'작은 섬 도시에서 30분간 이어지는 공격을 버텨야 합니다. 도시를 키워 수입을 늘릴지, 당장 방어에 투자할지 결정하세요.'},
  {id:'triaeon', name:'Triaeon: 오토배틀 전략', youtube:'1z1CHh-mpuU', tech:'Android', desc:'휴먼, 엘프, 마족 중 한 진영을 골라 부대를 편성합니다. 전투는 자동으로 진행되며, 유닛 배치와 강화 타이밍이 승부를 가릅니다.'}
];
const $ = selector => document.querySelector(selector);
const monitor = $('#monitor'), screenBox = $('#screen'), slot = $('#slot'), stack = $('#stack');
const releases = $('#releases'), releaseToggle = $('#release-toggle');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = -1, busy = false, queued = null, infoTimer;

const packs = games.map((game, i) => {
  const button = $('#pack').content.firstElementChild.cloneNode(true);
  button.querySelector('.label').textContent=game.name;
  button.querySelector('.cartridge').dataset.game=game.id;
  if(game.youtube){
    button.setAttribute('aria-label',game.name+' 게임팩 넣기');
    button.addEventListener('click',()=>select(i));
  }else{
    button.setAttribute('aria-label',game.name);
    button.disabled=true;
  }
  stack.append(button);
  return button;
});

// Leave the absent pack at its return position, but take its weight off the pile.
function arrange(inserted){
  let level=0;
  for(let i=packs.length-1; i>=0; i--){
    packs[i].style.setProperty('--level',level);
    packs[i].classList.toggle('absent',i===inserted);
    packs[i].disabled=!games[i].youtube || i===inserted;
    if(i!==inserted) level++;
  }
}
arrange(-1);

function showInfo(visible){
  clearTimeout(infoTimer);
  showReleases(false);
  const game=games[current];
  $('#info').hidden=!visible;
  $('#details').textContent=visible?'영상 보기':'게임 설명';
  $('#details').setAttribute('aria-expanded',String(visible));
  if(visible){
    screenBox.replaceChildren();
    return;
  }
  const frame=document.createElement('iframe');
  frame.title=game.name+' YouTube 영상';
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen=true;
  frame.src='https://www.youtube-nocookie.com/embed/'+game.youtube+'?autoplay=1&mute=1&playsinline=1&rel=0&enablejsapi=1&origin='+encodeURIComponent(location.origin);
  screenBox.replaceChildren(frame);
}
function showReleases(open){
  clearTimeout(infoTimer);
  releases.hidden=!open;
  releaseToggle.setAttribute('aria-expanded',String(open));
  releaseToggle.textContent=open?'돌아가기':'출시 정보';
  screenBox.inert=open;
  $('#info').inert=open;
  if(!open) return;
  for(const row of releases.querySelectorAll('[data-game]')){
    row.setAttribute('aria-current',String(row.dataset.game===games[current].id));
  }
  // Keep the loaded player and its position when the release list is open.
  screenBox.querySelector('iframe')?.contentWindow.postMessage(
    JSON.stringify({event:'command',func:'pauseVideo',args:[]}),
    'https://www.youtube-nocookie.com'
  );
}
$('#details').onclick=()=>showInfo($('#info').hidden);
releaseToggle.onclick=()=>showReleases(releases.hidden);
$('#eject').onclick=()=>select(-1);

// The back edge reaches the mouth first. From there the mouth is a fixed
// clipping plane: the shell keeps its depth as the transport pulls it in.
async function movePack(i, out){
  const button=packs[i], pack=button.querySelector('.cartridge');
  const box=pack.getBoundingClientRect(), dest=slot.getBoundingClientRect();
  const angle=parseFloat(getComputedStyle(button).getPropertyValue('--tilt'));
  // The drawn shell extends 6% of a spine to the left in perspective.
  const width=dest.width*.92, h=width/6;
  const cx=dest.left+dest.width*.527, cy=dest.top+dest.height/2;
  const x=box.left+box.width/2-cx, y=box.top+box.height/2-cy;
  const scale=parseFloat(getComputedStyle(pack).width)/width;
  const under=packs.slice(0,i).some(p=>!p.classList.contains('absent'));
  const flight=document.createElement('div');
  flight.className='flight';
  flight.setAttribute('aria-hidden','true');
  flight.style.cssText='width:'+width+'px;left:'+(cx-width/2)+'px;top:'+(cy-h/2)+'px';
  flight.append(pack.cloneNode(true));
  document.body.append(flight);
  pack.classList.add('moving');
  stack.classList.add('busy');

  const pose=(offset, dx, dy, size, tilt, cut, light=1, easing='linear')=>({
    offset,easing,
    transform:'translate('+dx+'px,'+dy+'px) rotate('+tilt+'deg) scale('+size+')',
    clipPath:'inset('+cut+'% -10% -8% -10%)',
    filter:'brightness('+light+')'
  });
  const dock=(at,depth,light,cut=-140,ease='linear')=>{
    const top=100*((dest.top-cy)/h-depth+.5);
    // Centre the spine as the last part of the side wall disappears.
    const dx=-dest.width*.027*(1-Math.min(1,depth/1.3));
    return pose(at,dx,depth*h,1,0,Math.max(top,cut),light,ease);
  };
  const pull=Math.min(y+h*scale*1.25,innerHeight-cy-h*scale*.65);
  const path=[
    pose(0,x,y,scale,angle,under?0:-140,1,'ease-in'),
    pose(.17,x*.86,pull,scale,angle*.8,-140,1,'cubic-bezier(.32,.52,.32,1)'),
    dock(.52,1.4,1),
    dock(.57,1.4,1,-140,'ease-in-out'),
    dock(.74,.68,.96,-140,'ease-in'),
    dock(.87,0,.58),
    dock(.91,0,.38,-1,'ease-out'),
    dock(1,0,.23,105)
  ];
  const flap=(offset,deg)=>({offset,transform:'rotateX('+deg+'deg)'});
  const duration=out?820:1120;
  const timing={duration,direction:out?'reverse':'normal',fill:'both'};
  let restack,door;
  try{
    if(!reduced.matches){
      // Leave clearance for the selected tape before closing the gap.
      restack=setTimeout(()=>arrange(out?-1:i),out?duration*.62:duration*.16);
      door=$('.door').animate([
        flap(0,0),flap(.33,0),flap(.5,-88),flap(.9,-88),flap(1,0)
      ],timing);
      await flight.animate(path,timing).finished;
    }
  }finally{
    clearTimeout(restack);
    door?.cancel();
    flight.remove();
    arrange(out?-1:i);
    pack.classList.remove('moving');
    stack.classList.remove('busy');
  }
}

async function select(i){
  if(i>=0 && !games[i].youtube) return;
  if(busy){
    queued=i;
    return;
  }
  if(i===current) return;
  busy=true;
  try{
    clearTimeout(infoTimer);
    screenBox.replaceChildren();
    monitor.classList.remove('boot','live');
    $('#eject').hidden=true;
    $('#player').hidden=true;
    if(current!==-1) await movePack(current,true);
    // A selection made during ejection can go straight into the empty deck.
    i=queued ?? i;
    queued=null;
    current=i;
    if(i<0){
      $('#start').hidden=false;
    } else {
      const game=games[i];
      $('#watch').href='https://www.youtube.com/watch?v='+game.youtube;
      $('#info h2').textContent=game.name;
      $('#tech').textContent=game.tech;
      $('#info p').textContent=game.desc;
      await movePack(i,false);
      if(queued!==null && queued!==i) return;
      $('#start').hidden=true;
      $('#player').hidden=false;
      $('#eject').hidden=false;
      showInfo(true);
      infoTimer=setTimeout(()=>showInfo(false),3200);
      monitor.classList.add('live');
    }
    monitor.classList.add('boot');
  }finally{
    busy=false;
    const next=queued;
    queued=null;
    if(next!==null && next!==current) select(next);
  }
}
