(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

  // abertura: barras tricolores, depois a cortina sobe
  function start(){
    document.body.classList.remove('loading');
    $$('.float').forEach(function(el,i){
      el.style.setProperty('--r',(el.dataset.r||0)+'deg');
      el.style.transitionDelay=(500+i*140)+'ms';
      setTimeout(function(){ el.classList.add('on'); },60);
    });
  }
  $$('.float').forEach(function(el){ el.style.setProperty('--r',(el.dataset.r||0)+'deg'); });
  if(reduce) start(); else setTimeout(start,1700);

  // revelar ao rolar
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target); } });
  },{threshold:.12});
  $$('.reveal,.imgr').forEach(function(el){ io.observe(el); });

  // fundo neoplástico: retângulos de Mondrian que se reorganizam devagar
  function neoLayout(n,aspect,keep0){
    var cells=[{x:0,y:0,w:1,h:1}];
    while(cells.length<n){
      var order=cells.map(function(c,i){return i}).filter(function(i){ return !(keep0&&i===0&&cells[0].w*cells[0].h<.5); })
        .sort(function(a,b){return cells[b].w*cells[b].h-cells[a].w*cells[a].h});
      var i=order[Math.random()<.7?0:Math.min(1,order.length-1)], c=cells[i];
      var r=keep0&&i===0 ? .6+Math.random()*.12 : .3+Math.random()*.4;
      var a,b;
      if(c.w*aspect>c.h){ a={x:c.x,y:c.y,w:c.w*r,h:c.h}; b={x:c.x+c.w*r,y:c.y,w:c.w*(1-r),h:c.h}; }
      else { a={x:c.x,y:c.y,w:c.w,h:c.h*r}; b={x:c.x,y:c.y+c.h*r,w:c.w,h:c.h*(1-r)}; }
      if(Math.random()<.5&&!(keep0&&i===0)){ var t=a; a=b; b=t; }
      cells[i]=a; cells.push(b);
    }
    return cells;
  }
  $$('[data-neo]').forEach(function(sec){
    var n=parseInt(sec.dataset.neo,10)||8;
    var box=sec.classList.contains('neo')?sec:document.createElement('div');
    if(box!==sec){ box.className='neo'; box.setAttribute('aria-hidden','true'); sec.prepend(box); }
    var colors=(sec.dataset.neoColors||'1:r,3:y,5:b').split(',').reduce(function(o,p){ var k=p.split(':'); o[k[0]]=k[1]; return o; },{});
    var photo=sec.dataset.photo, cells=[];
    for(var i=0;i<n;i++){
      var el=document.createElement('i'); if(colors[i]) el.className=colors[i];
      if(i===0&&photo){ var im=document.createElement('img'); im.src=photo; im.alt=''; el.appendChild(im); el.className='ph'; }
      box.appendChild(el); cells.push(el);
    }
    var place=function(){
      var r=box.getBoundingClientRect(), L=neoLayout(n,(r.width||1)/(r.height||1),!!photo);
      L.forEach(function(c,i){ var s=cells[i].style; s.left=c.x*100+'%'; s.top=c.y*100+'%'; s.width=c.w*100+'%'; s.height=c.h*100+'%'; });
    };
    place();
    if(reduce) return;
    var vis=false;
    new IntersectionObserver(function(es){ vis=es[0].isIntersecting; }).observe(box);
    setInterval(function(){ if(vis&&!document.hidden) place(); },parseInt(sec.dataset.neoEvery,10)||4800);
  });

  // carrossel de aulas: duplica as fotos para o loop não ter emenda
  $$('.rail-t').forEach(function(t){
    [].slice.call(t.children).forEach(function(im){
      var c=im.cloneNode(true); c.alt=''; c.setAttribute('aria-hidden','true'); t.appendChild(c);
    });
  });

  // imagens entre as palavras abrem quando aparecem (as do hero abrem com a cortina)
  var iio=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('on'); iio.unobserve(e.target); } });
  },{rootMargin:'0px 0px -15% 0px'});
  $$('.inl').forEach(function(el){ if(!el.closest('.hero')&&!el.closest('[data-lit]')) iio.observe(el); });

  // manifesto: cada palavra acende conforme a rolagem; as imagens contam como palavra
  var lit=$('[data-lit]');
  if(lit){
    [].slice.call(lit.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var frag=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(t){
          if(!t) return;
          if(/^\s+$/.test(t)){ frag.appendChild(document.createTextNode(' ')); return; }
          var s=document.createElement('span'); s.className='wd'; s.textContent=t; frag.appendChild(s);
        });
        lit.replaceChild(frag,n);
      } else if(n.nodeType===1){ n.classList.add('wd'); }
    });
  }
  var words=lit?$$('.wd',lit):[];

  var bars=$$('.progress i'), top=$('.top'), worlds=$('.worlds'), journey=$('.journey'), jtrack=$('.jtrack');
  var floats=$$('.float'), items=$$('.w'), hero=$('.hero'), sline=$('.sline'), stepsG=$('.steps-g');
  var hphoto=$('.hero-photo'), strip=$('.strip'), stripT=$('.strip-t');

  var mx=0,my=0,tx=0,ty=0;
  if(!reduce && matchMedia('(hover:hover)').matches){
    addEventListener('mousemove',function(e){ tx=(e.clientX/innerWidth-.5); ty=(e.clientY/innerHeight-.5); },{passive:true});
  }

  function frame(){
    var vh=innerHeight, vw=innerWidth;
    var h=document.documentElement.scrollHeight-vh;
    var p=h>0?scrollY/h:0;
    bars.forEach(function(b,i){ b.style.transform='scaleX('+Math.min(1,Math.max(0,p*3-i))+')'; });
    top.classList.toggle('solid',scrollY>40);

    if(worlds){
      var r=worlds.getBoundingClientRect();
      worlds.style.setProperty('--p',Math.min(1,Math.max(0,(-r.top)/(r.height-vh))).toFixed(3));
    }
    // jornada horizontal
    if(journey&&jtrack){
      var jr=journey.getBoundingClientRect();
      var jp=Math.min(1,Math.max(0,(-jr.top)/(jr.height-vh)));
      var dist=Math.max(0,jtrack.scrollWidth-vw+24);
      jtrack.style.transform='translate3d('+(-jp*dist).toFixed(1)+'px,0,0)';
    }
    // palavras do manifesto
    if(words.length){
      var lr=lit.getBoundingClientRect();
      var prog=Math.min(1,Math.max(0,(vh*.85-lr.top)/(vh*.55+lr.height)));
      var n=Math.round(prog*words.length);
      words.forEach(function(w,i){ w.classList.toggle('on',i<n); });
    }
    // linha dos passos
    if(stepsG){
      var sr=stepsG.getBoundingClientRect();
      stepsG.style.setProperty('--sl',Math.min(1,Math.max(0,(vh*.8-sr.top)/(vh*.5))).toFixed(3));
    }
    if(reduce) return;
    if(scrollY<vh*1.4){
      floats.forEach(function(el){ el.style.setProperty('--ty',(-scrollY*parseFloat(el.dataset.speed)*3).toFixed(1)+'px'); });
      if(hphoto) hphoto.style.setProperty('--ty',(scrollY*.28).toFixed(1)+'px');
    }
    // faixa de fotos do artista corre para o lado
    if(strip&&stripT){
      var sb=strip.getBoundingClientRect();
      if(sb.bottom>0&&sb.top<vh){
        var sp=Math.min(1,Math.max(0,(vh-sb.top)/(vh+sb.height)));
        var sd=Math.max(0,stripT.scrollWidth-vw);
        stripT.style.setProperty('--sx',(-sp*sd).toFixed(1)+'px');
      }
    }
    items.forEach(function(el){
      var b=el.getBoundingClientRect();
      if(b.bottom<-200||b.top>vh+200) return;
      var c=b.top+b.height/2-vh/2;
      el.style.setProperty('--ty',(c*parseFloat(el.dataset.speed)*-1.2).toFixed(1)+'px');
    });
  }
  var tick=false;
  function onScroll(){ if(!tick){ tick=true; requestAnimationFrame(function(){ tick=false; frame(); }); } }
  addEventListener('scroll',onScroll,{passive:true}); addEventListener('resize',onScroll); frame();

  // obras do hero seguem o mouse com suavidade
  if(!reduce){
    (function loop(){
      mx+=(tx-mx)*.06; my+=(ty-my)*.06;
      if(scrollY<innerHeight*1.2){
        floats.forEach(function(el){
          var m=parseFloat(el.dataset.m||10);
          el.style.setProperty('--mx',(mx*m*2).toFixed(1)+'px');
          el.style.setProperty('--my',(my*m*2).toFixed(1)+'px');
        });
        // a luz da foto segue o mouse
        if(hphoto){
          hphoto.style.setProperty('--lx',(55+mx*40).toFixed(1)+'%');
          hphoto.style.setProperty('--ly',(28+my*40).toFixed(1)+'%');
        }
      }
      requestAnimationFrame(loop);
    })();
  }

  // capítulos do artista trocam a foto fixa
  var imgs=$$('.ai');
  if(imgs.length){
    var cio=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          var i=e.target.dataset.i;
          imgs.forEach(function(m){ m.classList.toggle('on',m.dataset.i===i); });
        }
      });
    },{rootMargin:'-45% 0px -45% 0px'});
    $$('.chap').forEach(function(c){ cio.observe(c); });
  }

  // ampliar obra
  var lb=$('#lb'), lbi=$('img',lb), lbc=$('figcaption',lb);
  function openLb(fig){
    var im=$('img',fig); if(!im) return;
    lbi.src=im.currentSrc||im.src; lbi.alt=im.alt;
    var cap=$('figcaption',fig); lbc.innerHTML=cap?cap.innerHTML:'';
    lb.hidden=false; requestAnimationFrame(function(){ lb.classList.add('on'); });
    document.body.style.overflow='hidden';
  }
  function closeLb(){ lb.classList.remove('on'); setTimeout(function(){ lb.hidden=true; document.body.style.overflow=''; },350); }
  $$('.wall figure.w').forEach(function(f){ f.addEventListener('click',function(){ openLb(f); }); });
  lb.addEventListener('click',closeLb);
  addEventListener('keydown',function(e){ if(e.key==='Escape'&&!lb.hidden) closeLb(); });

  // rolagem suave (só mouse/trackpad no computador; no celular fica a rolagem nativa)
  var root=document.documentElement;
  if(!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches){
    root.classList.add('js-smooth');
    var target=scrollY, cur=scrollY, running=false;
    var maxY=function(){ return root.scrollHeight-innerHeight; };
    var step=function(){
      // outra rolagem (teclado, barra, busca) assume o controle
      if(Math.abs(scrollY-cur)>3){ cur=target=scrollY; running=false; return; }
      cur+=(target-cur)*.095;
      if(Math.abs(target-cur)<.6){ cur=target; running=false; }
      scrollTo(0,cur);
      if(running) requestAnimationFrame(step);
    };
    var go=function(y){
      target=Math.max(0,Math.min(maxY(),y));
      if(!running){ cur=scrollY; running=true; requestAnimationFrame(step); }
    };
    addEventListener('wheel',function(e){
      if(e.ctrlKey||!lb.hidden||Math.abs(e.deltaX)>Math.abs(e.deltaY)) return;
      e.preventDefault();
      if(document.body.classList.contains('loading')) return;
      var d=e.deltaY*(e.deltaMode===1?40:e.deltaMode===2?innerHeight:1);
      go((running?target:scrollY)+d);
    },{passive:false});
    addEventListener('scroll',function(){ if(!running){ target=cur=scrollY; } },{passive:true});
    $$('a[href^="#"]').forEach(function(a){
      a.addEventListener('click',function(e){
        var id=a.getAttribute('href'); if(id.length<2) return;
        var el=$(id); if(!el) return;
        e.preventDefault();
        go(el.getBoundingClientRect().top+scrollY-(id==='#jornada'?0:70));
        history.replaceState(null,'',id);
      });
    });
  }

  // formulário abre o WhatsApp com a mensagem pronta
  var f=$('#form');
  if(f) f.addEventListener('submit',function(e){
    e.preventDefault();
    var d=new FormData(f);
    var m='Olá! Meu nome é '+d.get('nome')+(d.get('idade')?', tenho '+d.get('idade')+' anos':'')+'. Quero saber mais sobre: '+d.get('curso')+'.';
    window.open('https://wa.me/5587988038014?text='+encodeURIComponent(m),'_blank','noopener');
  });
})();

// barra fixa do WhatsApp no celular: aparece depois que o hero sai da tela
(function(){
  var hero=document.querySelector('.hero'); if(!hero) return;
  new IntersectionObserver(function(es){ document.body.classList.toggle('past-hero',!es[0].isIntersecting); },{threshold:.15}).observe(hero);
})();
