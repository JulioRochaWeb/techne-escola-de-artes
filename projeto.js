(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};

  // abertura
  setTimeout(function(){ document.body.classList.remove('loading'); }, reduce?0:1500);

  // contadores
  function count(el){
    var to=+el.dataset.count, br=el.dataset.fmt==='br', t0=null, dur=reduce?0:1600;
    var fmt=function(v){ return br?Math.round(v).toLocaleString('pt-BR'):String(Math.round(v)); };
    if(!dur){ el.textContent=fmt(to); return; }
    (function step(t){ if(!t0) t0=t; var k=clamp((t-t0)/dur,0,1); k=1-Math.pow(1-k,3); el.textContent=fmt(to*k); if(k<1) requestAnimationFrame(step); })(performance.now());
  }

  // revelar ao rolar
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting) return;
      e.target.classList.add('on'); io.unobserve(e.target);
      $$('[data-count]',e.target).forEach(count);
    });
  },{threshold:.15});
  $$('.reveal,.imgr,.bar').forEach(function(el){ io.observe(el); });

  // composição de Mondrian: divisões binárias com n células
  function layout(n,aspect){
    var cells=[{x:0,y:0,w:1,h:1}];
    while(cells.length<n){
      var i=cells.map(function(c,k){return k}).sort(function(a,b){return cells[b].w*cells[b].h-cells[a].w*cells[a].h})[Math.random()<.75?0:1]||0;
      var c=cells[i], r=.34+Math.random()*.32, a, b;
      if(c.w*aspect>c.h){ a={x:c.x,y:c.y,w:c.w*r,h:c.h}; b={x:c.x+c.w*r,y:c.y,w:c.w*(1-r),h:c.h}; }
      else { a={x:c.x,y:c.y,w:c.w,h:c.h*r}; b={x:c.x,y:c.y+c.h*r,w:c.w,h:c.h*(1-r)}; }
      cells[i]=a; cells.push(b);
    }
    return cells;
  }
  function put(el,c){ var s=el.style; s.left=c.x*100+'%'; s.top=c.y*100+'%'; s.width=c.w*100+'%'; s.height=c.h*100+'%'; }

  // abertura: a estrutura da composição é fixa; só as proporções mudam,
  // então as linhas deslizam juntas e as células nunca se sobrepõem
  $$('[data-mondri]').forEach(function(box){
    var n=+box.dataset.mondri, photos=(box.dataset.photos||'').split(',').filter(Boolean);
    var r0=box.getBoundingClientRect(), aspect=(r0.width||1)/(r0.height||1);
    var tree={}, leaves=[{x:0,y:0,w:1,h:1,node:tree}];
    while(leaves.length<n){
      leaves.sort(function(a,b){return b.w*b.h-a.w*a.h});
      var c=leaves.shift(), nd=c.node, r=.4+Math.random()*.2;
      nd.v=c.w*aspect>c.h; nd.r=r; nd.a={}; nd.b={};
      if(nd.v){ leaves.push({x:c.x,y:c.y,w:c.w*r,h:c.h,node:nd.a},{x:c.x+c.w*r,y:c.y,w:c.w*(1-r),h:c.h,node:nd.b}); }
      else { leaves.push({x:c.x,y:c.y,w:c.w,h:c.h*r,node:nd.a},{x:c.x,y:c.y+c.h*r,w:c.w,h:c.h*(1-r),node:nd.b}); }
    }
    leaves.sort(function(a,b){return b.w*b.h-a.w*a.h});
    var tint=['r','y','b','w','r'];
    leaves.forEach(function(l,i){
      var el=document.createElement('i');
      if(i<photos.length){ var im=document.createElement('img'); im.src=photos[i]; im.alt=''; el.appendChild(im); }
      else el.className=tint[(i-photos.length)%tint.length];
      l.node.el=el; box.appendChild(el);
    });
    function walk(nd,x,y,w,h){
      if(nd.el){ put(nd.el,{x:x,y:y,w:w,h:h}); return; }
      if(nd.v){ walk(nd.a,x,y,w*nd.r,h); walk(nd.b,x+w*nd.r,y,w*(1-nd.r),h); }
      else { walk(nd.a,x,y,w,h*nd.r); walk(nd.b,x,y+h*nd.r,w,h*(1-nd.r)); }
    }
    function jitter(nd){ if(nd.el) return; nd.r=clamp(nd.r+(Math.random()-.5)*.22,.3,.7); jitter(nd.a); jitter(nd.b); }
    walk(tree,0,0,1,1);
    if(!reduce) setInterval(function(){ if(!document.hidden&&scrollY<innerHeight){ jitter(tree); walk(tree,0,0,1,1); } },3200);
  });

  // fundos neoplásticos discretos
  $$('[data-neo]').forEach(function(box){
    var n=+box.dataset.neo||7, colors=(box.dataset.neoColors||'').split(',').reduce(function(o,p){var k=p.split(':'); o[k[0]]=k[1]; return o;},{}), els=[];
    for(var i=0;i<n;i++){ var el=document.createElement('i'); if(colors[i]) el.className=colors[i]; box.appendChild(el); els.push(el); }
    var vis=false;
    function place(){ var r=box.getBoundingClientRect(); layout(n,(r.width||1)/(r.height||1)).forEach(function(c,i){ put(els[i],c); }); }
    place();
    new IntersectionObserver(function(es){ vis=es[0].isIntersecting; }).observe(box);
    if(!reduce) setInterval(function(){ if(vis&&!document.hidden) place(); },4200);
  });

  // texto que acende palavra por palavra
  $$('[data-lit]').forEach(function(lit){
    [].slice.call(lit.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var f=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(t){
          if(!t) return;
          if(/^\s+$/.test(t)){ f.appendChild(document.createTextNode(' ')); return; }
          var s=document.createElement('span'); s.className='wd'; s.textContent=t; f.appendChild(s);
        });
        lit.replaceChild(f,n);
      } else if(n.nodeType===1) n.classList.add('wd');
    });
  });
  var lits=$$('[data-lit]').map(function(l){ return {el:l, w:$$('.wd',l)}; });

  // índice de capítulos
  var chaps=$$('[data-ch]:not([data-skip])'), ix=$('.chap-ix ol'), items=[];
  chaps.forEach(function(s){
    var li=document.createElement('li'); li.innerHTML='<span></span><i></i>'; li.firstChild.textContent=s.dataset.ch;
    li.addEventListener('click',function(){ s.scrollIntoView({behavior:reduce?'auto':'smooth'}); });
    ix.appendChild(li); items.push(li);
  });

  // orçamento: abas
  $$('.orc-tabs button').forEach(function(b){
    b.addEventListener('click',function(){
      $$('.orc-tabs button').forEach(function(x){ x.setAttribute('aria-selected',x===b?'true':'false'); });
      $$('.orc-d dl').forEach(function(d){ d.hidden=d.dataset.panel!==b.dataset.tab; });
    });
  });

  var bars=$$('.progress i'), mondri=$('.mondri'), pin=$('.pin'), hs=$('.hs'), hsT=$('.hs-track'), tl=$('.tl'), tls=$$('.tl-s'), par=$$('[data-speed]');
  var pinP=pin?$$('.pc-p li',pin):[], pinI=pin?$$('.pc-i li',pin):[], dots=pin?$$('.pin-dots i',pin):[], steps=pin?+pin.dataset.steps:0;
  if(pin) pin.style.setProperty('--steps',steps);

  function sizeHs(){ if(!hs||reduce) return; hs.style.height=(hsT.scrollWidth-innerWidth+innerHeight)+'px'; }
  sizeHs(); addEventListener('resize',sizeHs); addEventListener('load',sizeHs);

  var last=-1;
  function frame(){
    var y=scrollY, vh=innerHeight;
    if(y!==last){
      last=y;
      var doc=document.documentElement.scrollHeight-vh, p=doc>0?y/doc:0;
      bars.forEach(function(b,i){ b.style.transform='scaleX('+clamp(p*3-i,0,1)+')'; });

      if(mondri&&y<vh*1.2&&!reduce){ mondri.style.setProperty('--ty',(y*.25).toFixed(1)+'px'); mondri.style.setProperty('--hs',(1-y/vh*.08).toFixed(3)); }

      lits.forEach(function(l){
        var r=l.el.getBoundingClientRect(), k=clamp((vh*.85-r.top)/(r.height+vh*.35),0,1), n=Math.round(k*l.w.length);
        l.w.forEach(function(w,i){ w.classList.toggle('on',reduce||i<n); });
      });

      if(pin&&!reduce){
        var pr=pin.getBoundingClientRect(), pp=clamp(-pr.top/(pr.height-vh),0,.9999), st=Math.floor(pp*steps), fr=pp*steps-st;
        pinP.forEach(function(li,i){ li.classList.toggle('on',i===st); li.classList.toggle('out',i<st); });
        pinI.forEach(function(li,i){ li.classList.toggle('on',i===st&&fr>.35); li.classList.toggle('out',i<st); });
        dots.forEach(function(d,i){ d.classList.toggle('on',i<=st); });
        pin.classList.toggle('cross',fr>.35);
      }

      if(hs&&!reduce){
        var hr=hs.getBoundingClientRect(), hp=clamp(-hr.top/(hr.height-vh),0,1);
        hsT.style.transform='translate3d('+(-hp*(hsT.scrollWidth-innerWidth)).toFixed(1)+'px,0,0)';
      }

      if(tl){
        var tr=tl.getBoundingClientRect(), tp=reduce?1:clamp((vh*.8-tr.top)/(tr.height+vh*.3),0,1);
        tl.style.setProperty('--tl',tp.toFixed(3));
        tls.forEach(function(s,i){ s.classList.toggle('on',tp>=i/tls.length); });
      }

      if(!reduce) par.forEach(function(el){
        var r=el.getBoundingClientRect(); if(r.bottom<-200||r.top>vh+200) return;
        el.style.setProperty('--ty',((r.top+r.height/2-vh/2)*+el.dataset.speed).toFixed(1)+'px');
      });

      var cur=0; chaps.forEach(function(s,i){ if(s.getBoundingClientRect().top<vh*.45) cur=i; });
      items.forEach(function(li,i){ li.classList.toggle('on',i===cur); });
    }
    requestAnimationFrame(frame);
  }
  if(reduce){ pinP.concat(pinI).forEach(function(li){ li.classList.add('on'); }); }
  requestAnimationFrame(frame);
})();
