(function(){
  var $=function(id){return document.getElementById(id)};
  var f=function(n){return '$'+Math.round(n).toLocaleString('en-US')};
  var yr=$('yr');if(yr)yr.textContent=new Date().getFullYear();

  /* mobile menu */
  var mb=document.querySelector('.menu-btn'),nav=$('mainnav');
  if(mb&&nav){
    mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o?'true':'false');mb.setAttribute('aria-label',o?'Close menu':'Open menu')});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.focus()}});
  }

  /* reveal on scroll */
  var els=document.querySelectorAll('main section .wrap > *, .phero > *, .hero-grid > *');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el,i){el.classList.add('rv');el.style.transitionDelay=Math.min(i%4,3)*60+'ms';io.observe(el)});
  }

  /* pricing: add-budget calculator */
  var cp=$('cplan'),ex=$('extra');
  function upd(){if(!cp)return;var v=cp.value.split('|'),price=+v[0],incl=+v[1],x=+ex.value,fee=x*0.15;
    $('ev').textContent=f(x);$('pp').textContent=f(price);$('xb').textContent=f(x);$('xf').textContent=f(fee);
    $('tot').textContent=f(price+x+fee);$('ads').textContent=f(incl+x)}
  if(cp){cp.addEventListener('change',upd);ex.addEventListener('input',upd);upd()}

  /* pricing: select a plan */
  var picks=document.querySelectorAll('.plan-pick'),bar=$('picked'),nm=$('pickedName'),go=$('pickedGo');
  var calcMap={Starter:'1250|500',Growth:'2250|1000',Scale:'3950|2000'};
  function choose(el){
    picks.forEach(function(p){var on=p===el;p.classList.toggle('is-sel',on);p.setAttribute('aria-pressed',on?'true':'false')});
    var name=el.getAttribute('data-plan');
    if(nm)nm.textContent=name;if(bar)bar.hidden=false;
    if(go)go.href='audit.html?plan='+encodeURIComponent(name);
    try{sessionStorage.setItem('bvPlan',name)}catch(e){}
    if(cp&&calcMap[name]){cp.value=calcMap[name];upd()}
  }
  picks.forEach(function(p){
    p.addEventListener('click',function(){choose(p)});
    p.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(p)}});
  });

  /* audit form */
  var form=$('auditForm');
  if(form){
    var sel=$('planSel'),chip=$('planChip'),chipName=$('planChipName');
    var plan=new URLSearchParams(location.search).get('plan');
    if(!plan){try{plan=sessionStorage.getItem('bvPlan')}catch(e){}}
    if(plan&&sel&&[].some.call(sel.options,function(o){return o.value===plan||o.text===plan})){
      sel.value=plan;if(chip){chipName.textContent=plan;chip.hidden=false}
    }
    if(sel&&chip)sel.addEventListener('change',function(){chipName.textContent=sel.value;chip.hidden=sel.value==='Not sure yet'});
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var btn=form.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Sending…';
      var data=new URLSearchParams(new FormData(form)).toString();
      fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:data})
        .then(function(r){if(!r.ok)throw 0;form.classList.add('sent');try{sessionStorage.removeItem('bvPlan')}catch(e){}})
        .catch(function(){
          var fd=new FormData(form),lines=[];fd.forEach(function(v,k){if(k!=='form-name'&&k!=='company_site'&&v)lines.push(k.replace('_',' ')+': '+v)});
          location.href='mailto:mason@brandvane.marketing?subject='+encodeURIComponent('Free growth audit request')+'&body='+encodeURIComponent(lines.join('\n'));
          btn.disabled=false;btn.textContent='Request my free audit →';
        });
    });
  }
})();
