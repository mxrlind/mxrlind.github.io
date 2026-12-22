const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const img=n=>`img/${n}.webp`;
// no celular entra a versão leve, que o empacotar.py cria em img/celular; o src é sempre a grande, e é ela que o zoom abre
const figura=(n,alt='')=>`<picture><source media="(max-width:640px)" srcset="img/celular/${n}.webp"><img src="${img(n)}" alt="${alt}" loading="lazy"></picture>`;
// foto nova ainda sem versão leve: fica a grande
addEventListener('error',e=>{if(e.target.matches?.('picture img'))e.target.previousElementSibling?.remove()},true);
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- Projetos ----------
// quem aparece na lista, na ordem das páginas
const visiveis=[...$$('.pagina')].flatMap(pag=>PROJETOS.filter(p=>p.aba===pag.id&&(p.pct>70||p.destaque)));
const foto=p=>`<span class="foto">${figura(p.capa)}</span>`, rota=p=>p.slug?`#p-${p.slug}`:p.link;
const item=p=>`<a class="item${p.destaque?' grande':''}" href="${rota(p)}">
  <span class="texto"><span class="estado">${p.status}</span><h3>${p.nome}</h3><span class="txt">${p.txt}</span></span>${foto(p)}</a>`;
// capa: os mesmos projetos numa faixa que não acaba; a segunda volta é só a emenda, fora do teclado e do leitor de tela
const naFaixa=p=>`<a class="cartao" href="${rota(p)}" data-cor="${p.aba}">${foto(p)}<span class="nome">${p.nome}</span></a>`;
$('.faixa').innerHTML=`<div>${visiveis.map(naFaixa).join('')}</div><div inert>${visiveis.map(naFaixa).join('')}</div>`;
// teclado: projeto com foco fora da tela faz a faixa andar até ele
$('.esteira').addEventListener('focusin',e=>{
  const r=e.target.getBoundingClientRect(), a=$('.faixa').getAnimations()[0];
  if(a&&(r.left<0||r.right>innerWidth))a.currentTime=Math.max(0,e.target.offsetLeft-innerWidth*.05)/$('.faixa').scrollWidth*2*a.effect.getTiming().duration;
});

$$('.pagina').forEach(pag=>{
  const daqui=visiveis.filter(p=>p.aba===pag.id);
  if(!daqui.length){$$(`a[href="#${pag.id}"]`).forEach(a=>a.closest('.frase')?a.replaceWith(a.textContent):a.remove());pag.remove();return}
  pag.style.setProperty('--antes',getComputedStyle(pag.previousElementSibling).getPropertyValue('--fundo'));
  pag.innerHTML+=daqui.map(item).join('');
});

// ---------- Sobre: cada tecnologia aponta para os projetos que a usam (campo `usa`) ----------
const junta=new Intl.ListFormat('pt-BR'), usos=new Map();
for(const t of new Set(visiveis.flatMap(p=>p.usa||[]))){
  const ps=visiveis.filter(p=>p.usa?.includes(t)), chave=ps.map(p=>p.nome).join(); // usadas nos mesmos projetos ficam na mesma linha
  usos.has(chave)?usos.get(chave).ts.push(t):usos.set(chave,{ts:[t],ps});
}
$('#tecnologias').innerHTML=[...usos.values()].sort((a,b)=>b.ps.length-a.ps.length)
  .map(({ts,ps})=>`<div><dt>${junta.format(ts)}</dt><dd>${ps.map(p=>`<a href="${rota(p)}"><i data-cor="${p.aba}"></i>${p.nome}</a>`).join('')}</dd></div>`).join('');

// ---------- Página de cada projeto ----------
function mostrarProjeto(p){
  const comPagina=visiveis.filter(x=>x.slug), prox=comPagina[(comPagina.indexOf(p)+1)%comPagina.length];
  $('#projeto').dataset.cor=p.aba;
  $('#projeto').innerHTML=`<div class="w">
    <a class="btn" href="#${p.aba}">← Voltar para os projetos</a>
    <div class="ficha">${foto(p)}<div>
      <h1 tabindex="-1">${p.nome}</h1><p class="status">${p.status} · feito com ${p.tec}</p>
      ${p.sobre.map(t=>`<p>${t}</p>`).join('')}
      ${p.link?`<a class="btn cheio" href="${p.link}" target="_blank" rel="noopener">${p.acao}</a>`:'<p class="status">Ainda sem link público.</p>'}
    </div></div>
    <div class="fotos">${p.fotos.map((f,i)=>`<button>${figura(f,`${p.nome}, tela ${i+1}`)}</button>`).join('')}</div>
    <p class="volta"><a class="btn" href="#p-${prox.slug}">Próximo projeto: ${prox.nome} →</a></p></div>`;
}

// ---------- Navegação (#jogos, #floresta, #p-slug) ----------
const tituloBase=document.title, marcar=id=>$$('nav a').forEach(a=>a.hash==='#'+id&&id!=='inicio'?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
let telaAtual=null, saida={hash:null,y:0}, hashAtual='';
function abrir(clicou){
  const hash=location.hash.slice(1), p=visiveis.find(p=>p.slug&&hash==='p-'+p.slug);
  if(p)mostrarProjeto(p);
  let alvo=p?$('#projeto'):document.getElementById(hash);
  if(!alvo?.closest('.tela'))alvo=$('#inicio');
  const tela=alvo.closest('.tela'), primeira=!telaAtual, mudou=tela!==telaAtual;
  $$('dialog[open]').forEach(d=>d.close());
  const faixa=()=>$('.faixa').getAnimations()[0]; // escondida, a faixa recomeça do zero; na volta ela continua de onde a pessoa saiu
  if(mudou&&telaAtual?.id==='lista')saida={hash:hashAtual,y:scrollY,t:faixa()?.currentTime};
  $$('.tela').forEach(t=>t.hidden=t!==tela);
  if(mudou&&tela.id==='lista'&&saida.t&&faixa())faixa().currentTime=saida.t;
  if(mudou||p||clicou){
    const volta=mudou&&!primeira&&tela.id==='lista'&&hash===saida.hash;
    const cartao=mudou&&clicou==='voltar'&&tela.id==='lista'&&fotoDe(hashAtual); // "Voltar para os projetos" devolve ao card de onde a pessoa saiu
    if(cartao)cartao.scrollIntoView({block:'center',behavior:'instant'});
    else if(volta)scrollTo({top:saida.y,behavior:'instant'});
    else if(alvo===tela||alvo.id==='inicio')scrollTo({top:0,behavior:'instant'});
    else alvo.scrollIntoView({behavior:'instant'});
    if(!primeira&&tela.id!=='lista')tela.querySelector('h1').focus({preventScroll:true});
  }
  if(tela.id!=='lista'){marcar(p?p.aba:'jogos');$('.capa').classList.remove('entra')} // a entrada da capa só roda na primeira vez
  else if(primeira)marcar(alvo.id);
  document.title=p?`${p.nome} · Márcio Josué`:tela.id==='floresta'?'Floresta Física · Márcio Josué':tituloBase;
  telaAtual=tela;hashAtual=hash;history.scrollRestoration='auto';
}
const olho=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)marcar(e.target.id)}),{rootMargin:'-45% 0px -54%'});
$$('#inicio,.pagina,#sobre').forEach(s=>olho.observe(s));

// Fade entre telas; a foto do projeto voa do card que está na tela (lista ou faixa da capa) para a página dele e volta.
const fotoDe=hash=>[...$$('a.item')].find(a=>a.hash==='#'+hash&&a.getClientRects().length)?.querySelector('.foto');
const naTela=e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
function transitar(fn,indo){
  if(calmo||!document.startViewTransition)return fn();
  const vindo=hashAtual, nomeadas=[], nomear=hash=>{const f=hash.startsWith('p-')&&[...$$(`[href="#${hash}"] .foto`)].find(naTela);if(f){f.style.viewTransitionName='foto';nomeadas.push(f)}};
  const limpar=()=>nomeadas.splice(0).forEach(f=>f.style.viewTransitionName='');
  nomear(indo);
  const t=document.startViewTransition(()=>{limpar();fn();nomear(vindo)});
  t.ready.catch(()=>{}); // clique rápido pula a animação anterior
  t.finished.finally(limpar);
}
// ao trocar de tela, quem devolve a rolagem é o abrir(); se ficar com o navegador, ele rola a tela antiga antes do fade
const ir=(hash,clicou=true)=>transitar(()=>{
  if(document.getElementById(hash.slice(1))?.closest('.tela')!==telaAtual)history.scrollRestoration='manual';
  location.hash=hash;abrir(clicou);
},hash.slice(1));
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  ir(a.hash,a.closest('.tela')?'voltar':true);
});
// botão voltar do navegador (o clique acima já abriu a tela, então aqui não há nada a fazer)
addEventListener('hashchange',()=>{const hash=location.hash.slice(1);if(hash!==hashAtual)transitar(()=>abrir(),hash)});

// ---------- Floresta Física ----------
const cenas=$$('.mata img');
$$('.hora button').forEach((b,i,todos)=>b.onclick=()=>{
  todos.forEach((o,j)=>o.setAttribute('aria-pressed',i===j));
  cenas.forEach((c,j)=>c.classList.toggle('on',i===j));
});
$('#posts').innerHTML=DIARIO.map(p=>`<article class="post"><time>${p.data}</time><div><h3>${p.titulo}</h3><p>${p.texto}</p>${p.video?`<a href="${p.video}">Ver o vídeo</a>`:''}</div>${p.img?figura(p.img):''}</article>`).join('');
$('#fotos').innerHTML=[['gelo','Lago congelado'],['matilha','A matilha à noite'],['urso','Urso na beira'],['cachoeira','Cachoeira'],['serraria','Serraria na roda d’água'],['tora','Árvore no chão'],['casa','Cabana de toras'],['ruina','Ruína'],['lago','Amanhecer']]
  .map(([f,t])=>`<button>${figura(f)}<span>${t}</span></button>`).join('');
document.addEventListener('click',e=>{
  const b=e.target.closest('.fotos button');if(!b)return;
  const z=$('#zoom img'), i=b.querySelector('img');
  z.src=i.currentSrc;z.src=i.src; // abre na hora com a foto que já está na tela, e a grande entra no lugar quando chegar
  z.alt=i.alt||b.textContent;$('#zoom').showModal();
});

// Analytics: clique em projeto (cartão, item da lista ou link da ficha) vai para o dataLayer do GTM
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a)return;
  const externo=a.target==='_blank';
  if(!externo&&!a.closest('.item,.cartao,#projeto'))return;
  window.dataLayer=window.dataLayer||[];
  dataLayer.push({event:'clique_projeto',texto:a.textContent.trim().slice(0,80),destino:a.href,tipo:externo?'externo':'interno'});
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
