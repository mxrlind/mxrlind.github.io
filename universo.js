// Capa: cada projeto da lista (mesma regra: `visiveis`, em app.js) é um mundo girando em volta do nome.
// Distância = status, tamanho = pct, cor = categoria. Quem tem `mundo:` em projetos.js usa um desenho de MUNDOS; o resto é gerado.
const capa=$('#inicio'), atras=$('#atras'), frente=$('#frente'), painel=$('#painel');
const gA=atras.getContext('2d'), gF=frente.getContext('2d'), TAU=Math.PI*2, NOITE='#17123a';
const limita=(v,a,b)=>Math.min(b,Math.max(a,v)), mistura=(a,b,k)=>a+(b-a)*k;
const corDe=aba=>{const e=document.createElement('i');e.dataset.cor=aba;document.body.append(e);const c=getComputedStyle(e).getPropertyValue('--fundo').trim();e.remove();return c};

// ---------- Pincéis ----------
const disco=(g,x,y,r,cor)=>{g.fillStyle=cor;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const oval=(g,x,y,rx,ry,cor)=>{g.fillStyle=cor;g.beginPath();g.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU);g.fill()};
// desenha em pé na superfície, no ângulo a
function naBorda(g,a,R,fn){g.save();g.rotate(a+Math.PI/2);g.translate(0,-R);fn();g.restore()}
// esfera chapada, com sombra do lado oposto ao centro do universo
function esfera(g,R,cor,luz,pinta){
  g.save();g.beginPath();g.arc(0,0,R,0,TAU);g.clip();
  g.fillStyle=cor;g.fillRect(-R,-R,2*R,2*R);g.save();pinta?.();g.restore();
  g.fillStyle='#17123a59';g.beginPath();g.rect(-R,-R,2*R,2*R);g.arc(Math.cos(luz)*R*.34,Math.sin(luz)*R*.34,R*1.06,0,TAU,true);g.fill();
  g.restore();
}
function estrela(g,r,cor){g.fillStyle=cor;g.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10-Math.PI/2,q=i%2?r*.45:r;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill()}
const difAng=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

// ---------- Mundos caprichados: desenha(g,R,m,t,dt) e toque(m,angulo) ----------
const MUNDOS={
  floresta:{dica:'Clique no planeta para derrubar uma árvore.',
    nasce(m){m.giro=0;m.arvores=Array.from({length:15},(_,i)=>({a:i*TAU/15+Math.sin(i*7)*.1,h:.3+.16*Math.abs(Math.sin(i*3.7)),q:0,v:0,caiu:0,cresce:1}))},
    desenha(g,R,m,t,dt){
      m.giro=t*.06;
      for(const x of m.arvores){
        if(x.v){x.v+=dt*.0000032*Math.sin(Math.abs(x.q)+.12)*Math.sign(x.v);x.q+=x.v*dt;if(Math.abs(x.q)>1.5){x.q=1.5*Math.sign(x.q);x.v=0;x.caiu=2600}}
        else if(x.caiu>0&&(x.caiu-=dt)<=0){x.q=0;x.cresce=0}
        x.cresce=Math.min(1,x.cresce+dt/900);
        naBorda(g,x.a+m.giro,R*.985,()=>{
          g.rotate(x.q);const h=x.h*R*x.cresce;
          g.fillStyle='#c9774b';g.fillRect(-h*.06,-h*.3,h*.12,h*.32);
          g.fillStyle='#35c67f';for(const [y,l] of [[.2,.3],[.42,.24],[.64,.17]]){g.beginPath();g.moveTo(-h*l,-h*y);g.lineTo(0,-h*(y+.38));g.lineTo(h*l,-h*y);g.fill()}
        });
      }
      esfera(g,R,m.cor,m.luz,()=>{g.rotate(m.giro);oval(g,-.35*R,-.2*R,.42*R,.28*R,'#159057');oval(g,.4*R,.45*R,.5*R,.3*R,'#159057');oval(g,.3*R,-.35*R,.24*R,.15*R,'#8fd5f5');oval(g,-.3*R,.5*R,.13*R,.08*R,'#8fd5f5')});
    },
    toque(m,ang){
      const x=m.arvores.filter(x=>!x.v&&!x.q&&x.cresce===1).sort((a,b)=>Math.abs(difAng(a.a+m.giro,ang))-Math.abs(difAng(b.a+m.giro,ang)))[0];
      if(x)x.v=.0004*(difAng(ang,x.a+m.giro)>0?-1:1);
    }},

  campo:{dica:'Clique no planeta para dar um chute.',
    nasce(m){m.chute=1;m.bola=0},
    desenha(g,R,m,t,dt){
      m.chute=Math.min(1,m.chute+dt/1700);m.bola+=dt*(m.chute<1?.0024:.00028);
      for(let i=0;i<9;i++){
        const a=t*.28+i*TAU/9+Math.sin(t*.5+i*2)*.12, cor=i%2?'#ff6242':'#fff', p=Math.sin(t*9+i)*.5;
        naBorda(g,a,R,()=>{
          const h=R*.2;g.strokeStyle=cor;g.lineCap='round';g.lineWidth=h*.17;
          g.beginPath();g.moveTo(0,-h*.42);g.lineTo(p*h*.5,0);g.moveTo(0,-h*.42);g.lineTo(-p*h*.5,0);g.stroke();
          g.lineWidth=h*.34;g.beginPath();g.moveTo(0,-h*.5);g.lineTo(h*.07,-h*.82);g.stroke();disco(g,h*.12,-h*1.2,h*.2,cor);
        });
      }
      naBorda(g,m.bola,R,()=>disco(g,0,-R*.06-Math.sin(m.chute*Math.PI)*R*.5,R*.06,'#fff'));
      esfera(g,R,m.cor,m.luz,()=>{
        g.rotate(-.35);
        [.98,.8,.6,.36,.12].forEach((k,i)=>oval(g,0,0,R*k,R*1.02,i%2?m.cor:'#159057'));
        g.strokeStyle='#ffffffd0';g.lineWidth=R*.025;g.beginPath();g.moveTo(0,-R);g.lineTo(0,R);g.stroke();
        g.beginPath();g.ellipse(0,0,R*.27,R*.29,0,0,TAU);g.stroke();disco(g,0,0,R*.04,'#fff');
        for(const l of [-1,1]){g.beginPath();g.ellipse(l*R*1.02,0,R*.4,R*.48,0,0,TAU);g.stroke();g.beginPath();g.ellipse(l*R*1.02,0,R*.18,R*.24,0,0,TAU);g.stroke()}
      });
    },
    toque(m){if(m.chute===1)m.chute=0}},

  moeda:{dica:'Clique na moeda. Você sabe que quer.',
    nasce(m){m.moedas=[];m.pulso=0;m.auto=0;m.conta=0},
    solta(m,n){for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*1.9;m.moedas.push({x:Math.cos(a),y:Math.sin(a),vx:Math.cos(a)*.0011,vy:Math.sin(a)*.0016-.0004,v:1})}},
    desenha(g,R,m,t,dt){
      if(!calmo&&(m.auto+=dt)>1300){m.auto=0;this.solta(m,1)}
      m.pulso=Math.max(0,m.pulso-dt/220);
      m.moedas=m.moedas.filter(c=>(c.v-=dt/1500)>0);
      for(const c of m.moedas){c.vy+=dt*.0000026;c.x+=c.vx*dt;c.y+=c.vy*dt;g.globalAlpha=m.alfa*Math.min(1,c.v*3);disco(g,c.x*R,c.y*R,R*.1,'#ffc928');disco(g,c.x*R,c.y*R,R*.055,'#d9920c')}
      g.globalAlpha=m.alfa;
      g.save();g.scale(1-m.pulso*.08,1-m.pulso*.08);
      disco(g,0,0,R,'#d9920c');
      g.save();g.rotate(t*.15);g.fillStyle='#ffc928';for(let i=0;i<28;i++){g.rotate(TAU/28);g.fillRect(-R*.05,-R,R*.1,R*.2)}g.restore();
      disco(g,0,0,R*.88,'#ffc928');disco(g,0,0,R*.72,'#eeb013');estrela(g,R*.46,'#fff3c4');
      g.restore();
      if(m.conta&&m.f>.5){g.fillStyle='#fff';g.textAlign='center';g.font=`400 ${R*.2}px "Dela Gothic One",sans-serif`;g.fillText('+'+m.conta,0,R*1.32)}
    },
    toque(m){m.pulso=1;m.conta++;this.solta(m,5)}},

  estoque:{dica:'Clique no planeta para vender uma caixa. O estoque se repõe.',
    nasce(m){m.giro=0;m.pilhas=Array.from({length:11},(_,i)=>({a:i*TAU/11,max:1+(i*5)%3,n:1+(i*5)%3,cai:0}));m.voando=[];m.repor=0},
    desenha(g,R,m,t,dt){
      m.giro=t*.05;const b=R*.2;
      const caixa=()=>{g.fillStyle='#f0ab68';g.fillRect(-b/2,-b,b,b*.96);g.fillStyle='#c9774b';g.fillRect(-b*.09,-b,b*.18,b*.96);g.fillRect(-b/2,-b*.14,b,b*.1)};
      if((m.repor+=dt)>1400){m.repor=0;const p=m.pilhas.find(p=>p.n<p.max);if(p){p.n++;p.cai=1}}
      for(const p of m.pilhas){
        p.cai=Math.max(0,p.cai-dt/420);
        naBorda(g,p.a+m.giro,R*.98,()=>{for(let i=0;i<p.n;i++){g.save();g.translate(0,-i*b-(i===p.n-1?p.cai**2*R*.7:0));caixa();g.restore()}});
      }
      m.voando=m.voando.filter(v=>(v.k+=dt/900)<1);
      for(const v of m.voando)naBorda(g,v.a,R+v.alto*b+v.k*R*.9,()=>{g.globalAlpha=m.alfa*(1-v.k);g.rotate(v.k*3);caixa()});
      esfera(g,R,m.cor,m.luz,()=>{g.rotate(-.3);for(const y of [-.62,-.1,.44])oval(g,0,y*R,R*1.1,R*.13,'#4a67f0')});
    },
    toque(m,ang){
      const p=m.pilhas.filter(p=>p.n).sort((a,b)=>Math.abs(difAng(a.a+m.giro,ang))-Math.abs(difAng(b.a+m.giro,ang)))[0];
      if(p){p.n--;m.repor=0;m.voando.push({a:p.a+m.giro,alto:p.n,k:0})}
    }},

  estadio:{dica:'Clique no estádio para puxar a ola.',
    nasce(m){m.ola=9;m.torcida=Array.from({length:420},(_,i)=>({a:i*2.39996,k:.6+.34*Math.abs(Math.sin(i*12.9898)*437.58%1),c:['#fff','#ff6242','#ffc928','#8fd5f5'][i%4]}))},
    desenha(g,R,m,t,dt){
      m.ola=Math.min(9,m.ola+dt/2600*TAU);
      const y0=-.2*R, rx=R*.98, ry=R*.5;
      // só a parte de baixo da esfera; em cima abre a arquibancada
      g.save();g.beginPath();g.rect(-R,y0,2*R,2*R);g.clip();
      esfera(g,R,m.cor,m.luz,()=>{g.strokeStyle='#17123a30';g.lineWidth=R*.035;for(let i=0;i<5;i++){g.beginPath();g.ellipse(0,y0,i*R*.235,R*1.15,0,0,Math.PI);g.stroke()}g.beginPath();g.moveTo(0,y0);g.lineTo(0,R);g.stroke()});
      g.restore();
      oval(g,0,y0,rx,ry,'#ffd3e6');oval(g,0,y0,rx*.95,ry*.94,'#2b2266');
      for(const p of m.torcida){
        const pula=m.ola<TAU?Math.max(0,1-Math.abs(difAng(m.ola-Math.PI,p.a))*2.4):0;
        g.globalAlpha=m.alfa*(pula||Math.sin(t*2.2+p.a*9)>.55?1:.5);
        disco(g,Math.cos(p.a)*rx*p.k,y0+Math.sin(p.a)*ry*p.k-pula*R*.07,R*(.014+pula*.012),p.c);
      }
      g.globalAlpha=m.alfa;const yc=y0+R*.02;
      oval(g,0,yc,rx*.55,ry*.53,'#159057');
      g.strokeStyle='#fff';g.lineWidth=R*.014;g.beginPath();g.ellipse(0,yc,rx*.47,ry*.42,0,0,TAU);g.moveTo(0,yc-ry*.42);g.lineTo(0,yc+ry*.42);g.stroke();
      g.beginPath();g.ellipse(0,yc,rx*.11,ry*.12,0,0,TAU);g.stroke();
    },
    toque(m){if(m.ola>TAU)m.ola=0}},
};
// Mundos gerados: quatro jeitos de superfície
const GERADO={dica:'',nasce(m){m.treme=0},toque(m){m.treme=1},desenha(g,R,m,t,dt){
  const claro='#ffffff38', escuro='#17123a38', s=m.semente;
  m.treme=Math.max(0,m.treme-dt/500);g.rotate(Math.sin(m.treme*18)*m.treme*.12);
  const anel=frente=>{g.save();g.rotate(-.4);g.strokeStyle='#b9b3e6';g.lineWidth=R*.13;g.beginPath();g.ellipse(0,0,R*1.55,R*.38,0,frente?0:Math.PI,frente?Math.PI:TAU);g.stroke();g.restore()};
  if(m.tipo===2)anel(false);
  esfera(g,R,m.cor,m.luz,()=>{
    if(m.tipo===0){g.rotate(-.3+s%.5);[[-.7,.14],[-.28,.1],[.12,.2],[.62,.12]].forEach(([y,l],i)=>oval(g,0,y*R,R*1.2,l*R,i%2?claro:escuro))}
    else if(m.tipo===1){g.rotate(s+t*.05);[[-.4,-.3,.25],[.35,-.45,.14],[.3,.25,.3],[-.35,.45,.17],[-.75,.1,.12]].forEach(([x,y,r])=>{disco(g,x*R,y*R,r*R,escuro);disco(g,(x+.03)*R,(y+.03)*R,r*R*.75,claro)})}
    else if(m.tipo===2)oval(g,0,0,R*1.2,R*.2,escuro);
    else{g.rotate(s+t*.05);oval(g,-.4*R,-.3*R,.5*R,.28*R,claro);oval(g,.5*R,.2*R,.35*R,.45*R,claro);oval(g,-.2*R,.65*R,.4*R,.18*R,claro)}
  });
  if(m.tipo===2)anel(true);
}};

// ---------- O sistema ----------
const PERTO={'No ar':0,'Em uso':0,'À venda':0,'Em desenvolvimento':1};
const aneis=[[],[],[]];
const mundos=visiveis.map((p,i)=>{
  const anel=PERTO[p.status]??2, m={p,anel,cor:corDe(p.aba),r:20+(Math.max(p.pct,55)-50)*.9,tipo:i%4,semente:i*2.4,f:0,alfa:1,jeito:MUNDOS[p.mundo]||GERADO};
  m.jeito.nasce(m);aneis[anel].push(m);return m;
});
aneis.forEach((ms,a)=>ms.forEach((m,i)=>m.ang=i/ms.length*TAU+a*.7+.5));
const estrelas=Array.from({length:110},(_,i)=>[(i*.61803)%1,(i*.41421+i*i*.0137)%1,.5+(i%5)*.22]);

let L=0,A=0,area=0,cy=0,esc=1,emPe=false, foco=null,sobre=null,ritmo=1,u=1,mergulho=0,aoChegar=null,relogio=0,antesU=0,quadroU=0,mx=0,my=0,ax=0,ay=0;
function medir(){
  const r=Math.min(devicePixelRatio,2);L=capa.clientWidth;A=capa.clientHeight;
  if(!L)return;
  for(const c of [atras,frente]){const w=Math.round(L*r),h=Math.round(A*r);if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
  gA.setTransform(r,0,0,r,0,0);gF.setTransform(r,0,0,r,0,0);
  area=$('.capa-pe').offsetTop;cy=area*.5;emPe=L<760;esc=emPe?L/375*.5:Math.min(L/1440,area/700);
  capa.style.setProperty('--cy',cy+'px');
}
// abre: com alguém em foco, os outros se afastam
const orbita=a=>{const abre=1+(1-u)*.5;return [L*(emPe?[.33,.405,.46]:[.275,.375,.455])[a]*abre,area*[.27,.355,.43][a]*(1+my*.07)*abre]};
function posicionar(m){
  const [rx,ry]=orbita(m.anel), d=Math.sin(m.ang);
  let x=L/2+Math.cos(m.ang)*rx+mx*14*(d+1.4), y=cy+d*ry, R=m.r*esc*(1+.2*d);
  m.luz=Math.atan2(cy-y,L/2-x);m.fundo=d;
  if(m.f){ // chegando perto da câmera
    const alvo=emPe?[L*.5,A*.235,Math.min(L*.26,A*.145)]:[L*.71,A*.5,Math.min(L*.19,A*.29)];
    x=mistura(x,alvo[0],m.f);y=mistura(y,alvo[1],m.f);R*=(alvo[2]/R)**m.f;
    m.luz=mistura(m.luz,-2.4,m.f);
    if(mergulho&&m===foco){const k=mergulho**2.4;x=mistura(x,L/2,k);y=mistura(y,A/2,k);R=mistura(R,Math.hypot(L,A)*.75,k)}
  }
  m.x=x;m.y=y;m.R=R;
  m.alfa=Math.max(u,m.f);
}
function desenharMundo(g,m,dt){
  if(m.alfa<.01)return;
  g.save();g.translate(m.x,m.y);g.globalAlpha=m.alfa;m.jeito.desenha(g,m.R,m,relogio,dt);g.restore();
}
function rotular(m){
  gF.font='800 17px "Sofia Sans",sans-serif';gF.textAlign='center';gF.textBaseline='alphabetic';gF.lineJoin='round';gF.lineWidth=6;gF.strokeStyle=NOITE;
  const meio=gF.measureText(m.p.nome).width/2+10, x=limita(m.x,meio,L-meio), cima=m.y-m.R*1.5-10, y=cima<22?m.y+m.R*1.5+24:cima;
  gF.fillStyle='#fff';gF.strokeText(m.p.nome,x,y);gF.fillText(m.p.nome,x,y);
}
function desenharUniverso(agora){
  quadroU=requestAnimationFrame(desenharUniverso);
  const dt=Math.min(agora-(antesU||agora),50);antesU=agora;
  if(!L)return;
  const puxa=ms=>calmo?1:1-Math.exp(-dt/ms);
  ritmo+=((foco?0:sobre?.08:1)-ritmo)*puxa(200);u+=((foco?0:1)-u)*puxa(230);
  mx+=(ax-mx)*puxa(150);my+=(ay-my)*puxa(150);
  if(!calmo)relogio+=dt/1000;
  for(const m of mundos){
    if(!calmo)m.ang+=dt/1000*[.06,.043,.03][m.anel]*ritmo;
    m.f+=((m===foco?1:0)-m.f)*puxa(230);if(m.f<.002)m.f=0;
    posicionar(m);
  }
  gA.clearRect(0,0,L,A);gF.clearRect(0,0,L,A);
  for(const [x,y,r] of estrelas)disco(gA,x*L-mx*8*r,y*A-my*8*r,r,'#6a62a8');
  aneis.forEach((_,a)=>{
    const [rx,ry]=orbita(a), x=L/2+mx*20;
    for(const [g,de] of [[gA,Math.PI],[gF,0]]){g.globalAlpha=u;g.strokeStyle='#453e78';g.lineWidth=1.5;g.beginPath();g.ellipse(x,cy,rx,ry,0,de,de+Math.PI);g.stroke();g.globalAlpha=1}
  });
  for(const m of [...mundos].sort((a,b)=>a.f-b.f||a.fundo-b.fundo))desenharMundo(m.fundo<0&&m.f<.02?gA:gF,m,dt);
  if(sobre&&!foco)rotular(sobre);
  if(mergulho){
    mergulho=Math.min(1,mergulho+dt/420);
    gF.globalAlpha=limita((mergulho-.45)/.45,0,1);gF.fillStyle=foco.cor;gF.fillRect(0,0,L,A);gF.globalAlpha=1;
    if(mergulho===1&&aoChegar){const ir=aoChegar;aoChegar=null;ir()}
  }
}

// ---------- Chegar perto, entrar e voltar ----------
function focar(m,historico=true){
  if(mergulho)return;
  if(historico)history[foco?'replaceState':'pushState']({mundo:mundos.indexOf(m)},'');
  foco=m;sobre=null;const p=m.p, pagina=p.slug?`#p-${p.slug}`:p.link?.startsWith('#')?p.link:null;
  painel.dataset.mundo=p.aba;painel.hidden=false;capa.classList.add('perto');
  painel.querySelector('.estado').textContent=p.status;
  painel.querySelector('h2').textContent=p.nome;
  painel.querySelector('.txt').textContent=p.txt;
  painel.querySelector('.dica').textContent=m.jeito.dica;
  const b=$('#entrar');b.hidden=!pagina&&!p.link;
  if(!b.hidden){b.href=pagina||p.link;b.textContent=pagina?'Entrar neste mundo':p.acao;b.target=pagina?'':'_blank';b.rel='noopener'}
  painel.querySelector('h2').focus({preventScroll:true});
}
function fechar(){const tinha=painel.contains(document.activeElement);foco=null;painel.hidden=true;capa.classList.remove('perto');if(tinha)$('#visitar').focus({preventScroll:true})}
function afastar(){if(!foco||mergulho)return;fechar();history.back()}
// o mundo aberto mora no histórico: o voltar do navegador fecha, e voltar de um projeto reabre
function sincronizar(){const m=mundos[history.state?.mundo];if(m)focar(m,false);else if(foco&&!mergulho)fechar()}
addEventListener('popstate',sincronizar);
$('.marca').addEventListener('click',e=>{if(foco){e.preventDefault();e.stopPropagation();scrollTo({top:0,behavior:'instant'});afastar()}});
const vizinho=n=>focar(mundos[(mundos.indexOf(foco)+n+mundos.length)%mundos.length]);
$('#visitar').onclick=()=>focar(mundos[0]);
$('#afastar').onclick=afastar;
$('#anterior').onclick=()=>vizinho(-1);
$('#proximo').onclick=()=>vizinho(1);
$('#entrar').onclick=e=>{
  const a=e.currentTarget, hash=a.hash;
  if(a.target==='_blank'||calmo||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();e.stopPropagation();
  if(mergulho)return;
  capa.classList.add('mergulha');mergulho=.001;
  aoChegar=()=>ir(hash);
};
addEventListener('keydown',e=>{
  if(!foco||!capa.offsetParent&&!capa.getClientRects().length)return;
  if(e.key==='Escape')afastar();else if(e.key==='ArrowRight')vizinho(1);else if(e.key==='ArrowLeft')vizinho(-1);
});

const noPonto=e=>{const r=frente.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
const noFoco=(x,y)=>Math.hypot(foco.x-x,foco.y-y)<foco.R*1.5;
// o mais à frente entre os que estão debaixo do ponteiro
const achar=(x,y)=>mundos.filter(m=>Math.hypot(m.x-x,m.y-y)<Math.max(m.R*1.15,emPe?24:20)).sort((a,b)=>b.fundo-a.fundo)[0]||null;
frente.onpointermove=e=>{
  if(e.pointerType==='touch')return;
  const [x,y]=noPonto(e);sobre=foco?null:achar(x,y);
  if(!calmo){ax=x/L*2-1;ay=y/A*2-1}
  frente.style.cursor=sobre||foco&&noFoco(x,y)?'pointer':'';
};
frente.onpointerleave=()=>sobre=null;
frente.onclick=e=>{
  const [x,y]=noPonto(e);
  if(!foco){const m=achar(x,y);if(m)focar(m)}
  else if(noFoco(x,y))foco.jeito.toque(foco,Math.atan2(y-foco.y,x-foco.x));
  else afastar();
};

sincronizar();
new ResizeObserver(medir).observe(capa);
new IntersectionObserver(es=>{
  cancelAnimationFrame(quadroU);antesU=0;
  if(es.at(-1).isIntersecting)quadroU=requestAnimationFrame(desenharUniverso);
  else if(mergulho){ // entrou num mundo: na volta, a capa já está aberta de novo
    mergulho=0;foco=null;u=1;mundos.forEach(m=>m.f=0);painel.hidden=true;capa.classList.remove('perto','mergulha');
  }
}).observe(capa);
