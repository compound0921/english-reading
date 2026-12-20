(() => {
  'use strict';
  const lessons=[...document.querySelectorAll('.lesson')];
  const total=8, page=Number(document.body.dataset.chapter||0);
  const byNumber=n=>lessons.find(el=>Number(el.dataset.chapter)===n);
  const STORE='complex-pages-guided-v1';
  let stored;
  try { stored = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (_) {}
  const state = {
    current: Number.isInteger(stored?.current) && stored.current >= 1 && stored.current <= total ? stored.current : 3,
    records: stored?.records && typeof stored.records === 'object' && !Array.isArray(stored.records) ? stored.records : {}
  };
  const rec = (n) => {
    const max=byNumber(n)?.querySelectorAll('.teaching-step').length||3;
    const x = state.records[n];
    if (!x || typeof x !== 'object' || !x.seen || typeof x.seen !== 'object') state.records[n] = {index:0,seen:{},completed:false,started:false};
    const v = state.records[n];
    if (!Number.isInteger(v.index) || v.index < 0 || v.index >= max) v.index = 0;
    return v;
  };
  const progress=document.querySelector('#course-progress');
  const setProgress=() => {
    const count=Object.values(state.records).filter(x=>x?.completed===true).length;
    if(progress)progress.value=count;
    document.querySelector('#course-progress-label').textContent='已学完 '+count+' / '+total+' 章';
    document.querySelectorAll('[data-status]').forEach(el=>{
      const k=el.dataset.status;
      if(state.records[k]?.completed)el.textContent='已学完';
      else if(state.records[k]?.started)el.textContent='学习中';
    });
    try{localStorage.setItem(STORE,JSON.stringify(state));}catch(_){}
  };
  if(page===0){
    const resume=document.querySelector('#resume-lesson');
    if(resume && state.records[state.current]?.started) {
      resume.href='chapter-'+String(state.current).padStart(2,'0')+'.html';
      resume.textContent='继续第 '+state.current+' 章 →';
    }
    setProgress();
    return;
  }
  function show(n, moveFocus = false) {
    n=Number(n);
    if (!Number.isInteger(n) || !byNumber(n)) return;
    state.current=n;
    const panel=byNumber(n), r=rec(n);
    const steps=[...panel.querySelectorAll('.teaching-step')];
    const overview=panel.querySelector('.lesson-intro');
    overview.hidden=r.started===true;
    panel.querySelector('.example-box').hidden=r.started!==true;
    panel.querySelector('.step-top').hidden=r.started!==true;
    panel.querySelector('.knowledge').hidden=r.started!==true;

    steps.forEach((step, i) => {
      step.hidden=r.started!==true || i!==r.index;
      const known=r.seen[i]===true;
      step.querySelector('.reveal-box').hidden=!known;
      step.querySelector('[data-act=reveal]').hidden=known;
      step.querySelector('[data-act=next]').disabled=!known;
      step.querySelector('[data-act=next]').textContent=i===steps.length-1?(r.completed?'本章已学完':'完成本章'):'下一步 →';
      if(i===steps.length-1 && r.completed)step.querySelector('[data-act=next]').disabled=true;
      const pre=step.querySelector('[data-act=prev]');
      pre.disabled=(i===0);
    });
    panel.querySelector('.step-order').textContent='第 '+(r.index+1)+' / '+steps.length+' 步';
    panel.querySelector('.chapter-done').hidden=!r.completed || !r.started;
    setProgress();
    if(moveFocus) (r.started ? panel.querySelector('.teaching-step:not([hidden]) h3') : overview.querySelector('h3')).focus({preventScroll:true});
  }
  function feedback(step, type, node) {
    const out=step.querySelector('.answer-feedback');
    out.replaceChildren();
    const lead=document.createElement('strong');
    lead.textContent=type==='right'?'答对了。 ':type==='wrong'?'差一点。 ':'先看这一小步。';
    out.append(lead);
    if(node)out.append(node.content.cloneNode(true));
    out.dataset.kind=type;
    out.hidden=false;
  }
  document.querySelector('#lesson-main').addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const panel=btn.closest('.lesson'), step=btn.closest('.teaching-step');
    if(!panel)return;
    const n=Number(panel.dataset.chapter), r=rec(n);
    if(btn.hasAttribute('data-option')){
      const right=btn.dataset.correct==='true';
      step.querySelectorAll('[data-option]').forEach(b=>{b.setAttribute('aria-pressed',String(b===btn));});
      feedback(step,right?'right':'wrong',btn.nextElementSibling);
      if(right){r.seen[r.index]=true;show(n);}
      return;
    }
    const act=btn.dataset.act;
    if(act==='start'){r.started=true;show(n,true);return;}
    if(act==='reveal'){r.seen[r.index]=true;feedback(step,'hint');show(n);return;}
    if(act==='prev' && r.index>0){r.index--;show(n,true);return;}
    if(act==='next' && r.seen[r.index]===true){
      const len=panel.querySelectorAll('.teaching-step').length;
      if(r.index+1<len){r.index++;show(n,true);}
      else{r.completed=true;show(n);panel.querySelector('.chapter-done').focus({preventScroll:true});}
      return;
    }
    if(act==='retry'){
      delete state.records[n];
      panel.querySelectorAll('.answer-feedback').forEach(b=>{b.hidden=true;b.replaceChildren();});
      panel.querySelectorAll('[data-option]').forEach(b=>b.setAttribute('aria-pressed','false'));
      show(n,true);
    }
  });
  document.documentElement.classList.add('interactive-on');
  show(page);
})();
