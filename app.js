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
function abrir(){
  const hash=location.hash.slice(1), p=coladas.find(p=>p.slug&&hash==='p-'+p.slug);
  if(p)mostrarProjeto(p);
  let alvo=p?$('#projeto'):document.getElementById(hash);
  if(!alvo?.closest('.tela'))alvo=$('#inicio');
  const tela=alvo.closest('.tela'), primeira=!telaAtual, mudou=tela!==telaAtual;
  $$('dialog[open]').forEach(d=>d.close());
  if(mudou&&telaAtual?.id==='album')saida={hash:hashAtual,y:scrollY};
  $$('.tela').forEach(t=>t.hidden=t!==tela);
  if(mudou||p){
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
addEventListener('hashchange',abrir);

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
