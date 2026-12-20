const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const img=n=>`img/${n}.webp`;
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- Figurinhas ----------
const coladas=PROJETOS.filter(p=>p.pct>70||p.destaque);
const daPagina=id=>coladas.filter(p=>p.aba===id);
const cod=p=>`${p.aba.slice(0,3).toUpperCase()} ${daPagina(p.aba).indexOf(p)+1}`;
const destino=p=>p.slug?`#p-${p.slug}`:p.link;
const figurinha=(p,i,tag='a')=>`<${tag} class="fig" ${tag==='a'?`href="${destino(p)}"`:''} style="--i:${i};--giro:${[-1.4,1.1,-.7,1.6][i%4]}deg"><img src="${img(p.capa)}" alt="" loading="lazy"><span class="nome">${p.nome}<span class="cod">${cod(p)}</span></span>${p.destaque?'<span class="brilho"></span>':''}</${tag}>`;

$$('.pagina').forEach(pag=>{
  const lista=daPagina(pag.id), total=PROJETOS.filter(p=>p.aba===pag.id).length, faltam=total-lista.length;
  if(!lista.length){$$(`a[href="#${pag.id}"]`).forEach(a=>a.remove());pag.remove();return}
  pag.style.setProperty('--antes',getComputedStyle(pag.previousElementSibling).getPropertyValue('--fundo'));
  pag.innerHTML=`<div class="topo">${pag.innerHTML}<p class="placar"><b>${lista.length}</b> de ${total} coladas</p></div><div class="vagas">`
    +lista.map((p,i)=>`<article class="vaga${p.destaque?' grande':''}"><div class="moldura">${figurinha(p,i)}</div><small>${p.status}</small><p>${p.txt}</p></article>`).join('')
    +(faltam?`<div class="vaga vazia"><div class="moldura"><b>+${faltam}</b>ainda por colar</div></div>`:'')+'</div>';
});

document.addEventListener('pointermove',e=>{
  const b=e.target.closest?.('.fig')?.querySelector('.brilho');
  if(b&&!calmo){const r=b.getBoundingClientRect();b.style.setProperty('--x',(e.clientX-r.left)/r.width*100+'%')}
});

// ---------- Pacotinho ----------
function sortear(){
  const monte=[...coladas];
  for(let i=monte.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[monte[i],monte[j]]=[monte[j],monte[i]]}
  $('.tiradas').innerHTML=monte.slice(0,3).map((p,i)=>figurinha(p,i)).join('').replaceAll('loading="lazy"','');
}
$('#pacote').onclick=e=>{
  const b=e.currentTarget, abre=()=>{b.classList.remove('rasga');sortear();if(!$('#sorteio').open)$('#sorteio').showModal()};
  b.classList.add('rasga');setTimeout(abre,calmo?0:380);
};
$('#outro').onclick=sortear;

// ---------- Página de cada projeto ----------
function mostrarProjeto(p){
  const comPagina=coladas.filter(x=>x.slug), prox=comPagina[(comPagina.indexOf(p)+1)%comPagina.length];
  $('#projeto').dataset.cor=p.aba;
  $('#projeto').innerHTML=`<div class="w">
    <a class="btn" href="#${p.aba}">← Voltar para o álbum</a>
    <div class="ficha"><div class="moldura">${figurinha(p,0,'div')}</div><div>
      <h1 tabindex="-1">${p.nome}</h1><p class="status">${p.status} · feito com ${p.tec}</p>
      ${p.sobre.map(t=>`<p>${t}</p>`).join('')}
      ${p.link?`<a class="btn cheio" href="${p.link}" target="_blank" rel="noopener">${p.acao}</a>`:'<p class="status">Ainda sem link público.</p>'}
    </div></div>
    <div class="fotos">${p.fotos.map((f,i)=>`<button><img src="${img(f)}" alt="${p.nome}, tela ${i+1}" loading="lazy"></button>`).join('')}</div>
    <p class="volta"><a class="btn" href="#p-${prox.slug}">Próxima figurinha: ${prox.nome} →</a></p></div>`;
}

// ---------- Navegação (#jogos, #floresta, #p-slug) ----------
const tituloBase=document.title, marcar=id=>$$('nav a').forEach(a=>a.hash==='#'+id&&id!=='inicio'?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
let telaAtual=null, saida={hash:null,y:0}, hashAtual='';
function abrir(clicou){
  const hash=location.hash.slice(1), p=coladas.find(p=>p.slug&&hash==='p-'+p.slug);
  if(p)mostrarProjeto(p);
  let alvo=p?$('#projeto'):document.getElementById(hash);
  if(!alvo?.closest('.tela'))alvo=$('#inicio');
  const tela=alvo.closest('.tela'), primeira=!telaAtual, mudou=tela!==telaAtual;
  $$('dialog[open]').forEach(d=>d.close());
  if(mudou&&telaAtual?.id==='album')saida={hash:hashAtual,y:scrollY};
  $$('.tela').forEach(t=>t.hidden=t!==tela);
  if(mudou||p||clicou){
    const volta=mudou&&!primeira&&tela.id==='album'&&hash===saida.hash;
    if(volta)scrollTo({top:saida.y,behavior:'instant'});
    else if(alvo===tela||alvo.id==='inicio')scrollTo({top:0,behavior:'instant'});
    else alvo.scrollIntoView({behavior:'instant'});
    if(!primeira&&tela.id!=='album')tela.querySelector('h1').focus({preventScroll:true});
  }
  if(tela.id!=='album')marcar(p?p.aba:'jogos');else if(primeira)marcar(alvo.id);
  document.title=p?`${p.nome} · Márcio Josué`:tela.id==='floresta'?'Floresta Física · Márcio Josué':tituloBase;
  telaAtual=tela;hashAtual=hash;
}
const olho=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)marcar(e.target.id)}),{rootMargin:'-45% 0px -54%'});
$$('#inicio,.pagina').forEach(s=>olho.observe(s));

// Fade entre telas; a figurinha do projeto voa do álbum para a página dela e volta.
const figDe=hash=>[...$$('a.fig')].filter(a=>a.hash==='#'+hash&&a.getClientRects().length).at(-1);
function transitar(fn,indo){
  if(calmo||!document.startViewTransition)return fn();
  const vindo=hashAtual, nomeadas=[], nomear=hash=>{const f=hash.startsWith('p-')&&figDe(hash);if(f){f.style.viewTransitionName='carta';nomeadas.push(f)}};
  const limpar=()=>nomeadas.splice(0).forEach(f=>f.style.viewTransitionName='');
  nomear(indo);
  const t=document.startViewTransition(()=>{limpar();fn();nomear(vindo)});
  t.ready.catch(()=>{}); // clique rápido pula a animação anterior
  t.finished.finally(limpar);
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  transitar(()=>{location.hash=a.hash;abrir(true)},a.hash.slice(1));
});
// botão voltar do navegador (o clique acima já abriu a tela, então aqui não há nada a fazer)
addEventListener('hashchange',()=>{const hash=location.hash.slice(1);if(hash!==hashAtual)transitar(()=>abrir(),hash)});

// ---------- Campo da capa: dois times rastreados, a bola vai para quem está perto do mouse ----------
const campo=$('#campo'), k=campo.getContext('2d');
const FORMACAO=[[.06,.5],[.2,.14],[.17,.37],[.17,.63],[.2,.86],[.38,.28],[.34,.5],[.38,.72],[.58,.16],[.62,.5],[.58,.84]];
const time=lado=>FORMACAO.map(([x,y],i)=>({n:i+1,bx:lado?1-x:x+.12,by:y,x:lado?1-x:x+.12,y,fase:i*1.7+lado}));
const casa=time(0), fora=time(1), bola={x:.5,y:.5};
const perto=(lista,o)=>[...lista].sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y));
let dono=casa[6], mouse=null, passe=0, quadro=0, ultimo=0;
const emPe=()=>campo.clientHeight>campo.clientWidth;
const naTela=o=>emPe()?[o.y*campo.clientWidth,(1-o.x)*campo.clientHeight]:[o.x*campo.clientWidth,o.y*campo.clientHeight];
function jogar(t,dt){
  if((passe-=dt)<0){dono=mouse?perto(casa,mouse)[0]:perto(casa,dono)[1+Math.random()*3|0];passe=mouse?250:1500}
  const marca=perto(fora,bola).slice(0,2);
  for(const j of [...casa,...fora]){
    let x=j.bx+(bola.x-.5)*.3+Math.sin(t/1700+j.fase)*.012, y=j.by+(bola.y-.5)*.22+Math.cos(t/1400+j.fase)*.016;
    if(marca.includes(j)){x+=(bola.x-x)*.5;y+=(bola.y-y)*.5}
    const s=1-Math.exp(-dt/650);j.x+=(x-j.x)*s;j.y+=(y-j.y)*s;
  }
  const s=1-Math.exp(-dt/150);bola.x+=(dono.x-bola.x)*s;bola.y+=(dono.y-bola.y)*s;
}
function pintar(){
  const r=Math.min(devicePixelRatio,2), w=campo.clientWidth, h=campo.clientHeight;
  if(campo.width!==Math.round(w*r)||campo.height!==Math.round(h*r)){campo.width=Math.round(w*r);campo.height=Math.round(h*r)}
  k.setTransform(r,0,0,r,0,0);k.clearRect(0,0,w,h);k.font='500 10px "Martian Mono",monospace';
  const [bx,by]=naTela(bola);
  k.strokeStyle='#ff624266';k.setLineDash([3,6]);k.beginPath();
  for(const j of perto(casa,dono).slice(1,4)){k.moveTo(bx,by);k.lineTo(...naTela(j))}
  k.stroke();k.setLineDash([]);
  for(const [lista,cor] of [[fora,'#6a62a8'],[casa,'#c9563f']])for(const j of lista){
    const [x,y]=naTela(j);k.strokeStyle=k.fillStyle=cor;
    k.beginPath();k.arc(x,y,5,0,7);lista===casa?k.fill():k.stroke();k.fillText(j.n,x+10,y+4);
  }
  k.fillStyle='#fff';k.beginPath();k.arc(bx,by,3.5,0,7);k.fill();
  k.strokeStyle='#ffffff80';k.strokeRect(bx-12,by-12,24,24);
  k.fillStyle='#b9b3e6';k.fillText(`x ${(bola.x*105).toFixed(1)}  y ${(bola.y*68).toFixed(1)}`,bx-12,by-19); // metros, campo de 105 x 68
  // some atrás do texto corrido, para não atrapalhar a leitura
  const c=campo.getBoundingClientRect(), t=$('.capa-texto').getBoundingClientRect(), topo=$('.chamada').getBoundingClientRect().top, x0=t.left-c.left-20, x1=t.right-c.left+20;
  const some=k.createLinearGradient(x0,0,x1,0);some.addColorStop(.8,'#000000d9');some.addColorStop(1,'#0000');
  k.globalCompositeOperation='destination-out';k.fillStyle=some;k.fillRect(x0,topo-c.top,x1-x0,t.bottom-topo+8);k.globalCompositeOperation='source-over';
}
function rodar(t){jogar(t,Math.min(t-(ultimo||t),50));ultimo=t;pintar();quadro=requestAnimationFrame(rodar)}
$('#inicio').addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  const r=campo.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
  mouse=emPe()?{x:1-y,y:x}:{x,y};
});
$('#inicio').addEventListener('pointerleave',()=>mouse=null);
if(calmo)new ResizeObserver(pintar).observe(campo);
else new IntersectionObserver(es=>{cancelAnimationFrame(quadro);ultimo=0;if(es.at(-1).isIntersecting)quadro=requestAnimationFrame(rodar)}).observe(campo);

// ---------- Floresta Física ----------
const cenas=$$('.mata>img');
$$('.hora button').forEach((b,i,todos)=>b.onclick=()=>{
  todos.forEach((o,j)=>o.setAttribute('aria-pressed',i===j));
  cenas.forEach((c,j)=>c.classList.toggle('on',i===j));
});
$('#posts').innerHTML=DIARIO.map(p=>`<article class="post"><time>${p.data}</time><div><h3>${p.titulo}</h3><p>${p.texto}</p>${p.video?`<a href="${p.video}">Ver o vídeo</a>`:''}</div>${p.img?`<img src="${img(p.img)}" alt="" loading="lazy">`:''}</article>`).join('');
$('#fotos').innerHTML=[['gelo','Lago congelado'],['matilha','A matilha à noite'],['urso','Urso na beira'],['cachoeira','Cachoeira'],['serraria','Serraria na roda d’água'],['tora','Árvore no chão'],['casa','Cabana de toras'],['ruina','Ruína'],['lago','Amanhecer']]
  .map(([f,t])=>`<button><img src="${img(f)}" alt="" width="1600" height="900" style="height:auto" loading="lazy"><span>${t}</span></button>`).join('');
document.addEventListener('click',e=>{
  const b=e.target.closest('.fotos button');if(!b)return;
  const z=$('#zoom img'), i=b.querySelector('img');z.src=i.src;z.alt=i.alt||b.textContent;$('#zoom').showModal();
});

// Árvore: pêndulo invertido (aceleração cresce com o seno da inclinação), quica no chão.
const cv=$('#machado canvas'), g=cv.getContext('2d'), chao=370, GOLPES=4, PASSO=1000/60;
let golpes,ang,vel,quieta,rodando,antes,sobra;
const avisar=t=>$('#aviso').textContent=t;
function plantar(){cancelAnimationFrame(rodando);golpes=ang=vel=0;quieta=false;avisar(`${GOLPES} golpes para cair.`);desenhar()}
function desenhar(){
  g.clearRect(0,0,1000,420);
  g.fillStyle='#0b7542';g.fillRect(0,chao,1000,50);
  g.fillStyle='#17123a';g.fillRect(408,chao-34,34,34);
  g.save();g.translate(425,chao-34);g.rotate(ang);
  g.fillRect(-17,-250,34,250);
  g.fillStyle='#0b7542';
  for(const [y,l] of [[-120,95],[-180,78],[-235,60]]){g.beginPath();g.moveTo(-l,y);g.lineTo(0,y-100);g.lineTo(l,y);g.fill()}
  if(golpes&&golpes<GOLPES){g.fillStyle='#ffc928';g.beginPath();g.moveTo(17,-22);g.lineTo(17-golpes*8,-12);g.lineTo(17,-2);g.fill()}
  g.restore();
}
function passo(){
  const limite=Math.PI/2-.14;
  vel+=.0009*Math.sin(ang+.05);ang+=vel;
  if(ang>=limite){ang=limite;vel*=-.25;if(Math.abs(vel)<.004)quieta=true}
}
// passo fixo: a árvore cai no mesmo tempo em telas de 60 ou 144 Hz
function cair(agora){
  sobra+=Math.min(agora-(antes??agora),100);antes=agora;
  while(sobra>=PASSO&&!quieta){passo();sobra-=PASSO}
  desenhar();
  if(quieta)avisar('Madeira! A árvore caiu.');else rodando=requestAnimationFrame(cair);
}
function golpear(){
  if(golpes>=GOLPES)return;
  if(++golpes<GOLPES){const n=GOLPES-golpes;avisar(n>1?`Faltam ${n}.`:'Falta 1.');ang=-.03;desenhar();setTimeout(()=>{if(golpes<GOLPES){ang=0;desenhar()}},90)}
  else{avisar('Está caindo…');ang=0;antes=undefined;sobra=0;rodando=requestAnimationFrame(cair)}
}
$('#golpe').onclick=cv.onclick=golpear;
$('#replantar').onclick=plantar;
plantar();

abrir();
