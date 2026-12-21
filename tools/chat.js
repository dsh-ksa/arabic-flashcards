/* ---- Chat with Fahad ---- */
const OBJ=[['p4-6','دجاج','dajaj','chicken',1],['p4-7','لحم','lahm','meat',1],['p4-8','خبز','khubz','bread',1],['p4-9','رز','ruz','rice',1],['p4-10','فواكه','fawakeh','fruit',1],['p3-11','شاي','shay','tea',0],['p3-12','قهوة','qahwa','coffee',0],['p3-13','حليب','haleeb','milk',0]];
const QV=[ // question clip (you m / you pl), answer forms for I / we, English
 {v:'want',m:'p4-2',pl:null,a:['أبي','abi'],en:'want',food:0},
 {v:'eat',m:'p4-12',pl:'p4-14',a:['آكل','aakel'],we:['ناكل','nakul'],en:'eat',food:1},
 {v:'like',m:'p4-16',pl:'p4-18',a:['أحب','aheeb'],en:'like',food:0}];
const ANA=['أنا','ana'],EHNA=['إحنا','ehna'],KY=[['كل','kul'],['يوم','youm']];
const FIXED={
 greet:{c:['p1-2'],tr:'ahleen!',en:'Hi!',hint:'Greet him back',alts:[[['هلا','hala'],['فيك','feek']],[['أهلين','ahleen']],[['هلا','hala'],['والله','wallah']],[['أهلا','ahlan'],['وسهلا','wa sahlan']]]},
 howru:{c:['p1-5'],tr:'keef halak?',en:'How are you?',hint:'Say you are fine',alts:[[['بخير','bkheer']],[['تمام','tamaam']],[['الحمد','alhamdu'],['لله','lillah']],[['زين','zain']],[['كويس','kwayyis']],[['طيب','tayyib']],[['ماشي','mashi'],['الحال','al-haal']]]},
 name:{c:['p1-14'],tr:'eish ismak?',en:'What is your name?',hint:'Tell him your name (ismi …)',alts:[[['اسمي','ismi']]]},
 from:{c:['p2-1'],tr:'min wein ent?',en:'Where are you from?',hint:'Say where you are from (ana min …)',alts:[[['أنا','ana'],['من','min']]]},
 live:{c:['p2-5'],tr:'wein aaysh?',en:'Where do you live?',hint:'Say where you live (aaysh fi …)',alts:[[['عايش','aaysh'],['في','fi']],[['ساكن','sakin'],['في','fi']]]},
 work:{c:['p2-9'],tr:'wein tishtagel?',en:'Where do you work?',hint:'Say where you work (ana ashtagel …)',alts:[[['أنا','ana'],['أشتغل','ashtagel']]]},
 age:{c:['p1-17'],tr:'kam umrak?',en:'How old are you?',hint:'Say your age (umri …)',alts:[[['عمري','umri']]]}};
function genTurn(){
  const q=rnd(QV),pl=q.pl&&Math.random()<.35,objs=OBJ.filter(o=>q.food?o[4]:1),o=rnd(objs);
  const ky=q.v!=='want'&&Math.random()<.4;
  const twist=Math.random()<.3?rnd(objs.filter(x=>x!==o)):null,ao=twist||o;
  const qtr=(pl?{want:'ento taboon',eat:'ento takloon',like:'ento teboon'}:{want:'ent tabi',eat:'ent takul',like:'ent taheeb'})[q.v];
  const c=[pl?q.pl:q.m,o[0]].concat(ky?['p5-15']:[]);
  const ans=(pl?[EHNA,q.we]:[ANA,q.a]).concat([[ao[1],ao[2]]]).concat(ky?KY:[]);
  const who=pl?'you all':'you',en=`Do ${who} ${q.en} ${o[3]}${ky?' every day':''}?`;
  const hint=`Answer that ${pl?'you all (we)':'you'} ${q.en} ${twist?twist[3]+' instead':'it'}${ky?' every day':''}`;
  return {c,tr:qtr+' '+o[2]+(ky?' kul youm':'')+'?',en,hint,alts:[ans],gen:1};
}
const norm=s=>String(s).replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064Aa-z0-9\s]/gi,' ').toLowerCase().split(/\s+/).filter(Boolean);
const lat=s=>String(s).toLowerCase().replace(/[^a-z\s]/g,' ').split(/\s+/).filter(Boolean);
function ed(a,b){const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
const near=(w,list)=>list.some(h=>h===w||(w.length>3&&ed(w,h)<=1)||(h.length>3&&(h.endsWith(w)||w.endsWith(h))&&Math.abs(h.length-w.length)<=2));
function score(heard,isLat){
  let best=null;
  for(const alt of turn.alts){
    const hs=isLat?lat(heard):norm(heard);
    const m=alt.map(([a,t])=>near(isLat?lat(t).join(''):norm(a).join(''),isLat?hs.concat([hs.join('')]):hs.concat([hs.join('')])));
    const sc=m.filter(Boolean).length/alt.length;
    if(!best||sc>best.sc)best={alt,m,sc};
  }
  return best;
}
let turns=[],ti=0,turn=null,cok=0,rec=null;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function playSeq(ids){let k=0;const go=()=>{if(k>=ids.length)return;const id=ids[k++];if(!AUD.has(id))return go();player.onended=()=>setTimeout(go,90);try{player.src='audio/'+id+'.mp3';player.play().catch(()=>{})}catch(e){}};try{player.pause()}catch(e){}go()}
function bubble(who,html){const d=document.createElement('div');d.className='bub '+who;d.innerHTML=html;$('cLog').appendChild(d);d.scrollIntoView({block:'end',behavior:'smooth'});return d}
function startChat(){
  const mid=shuf(['name','from','live','work','age']).slice(0,2).map(k=>FIXED[k]);
  turns=[FIXED.greet,FIXED.howru,mid[0],genTurn(),mid[1],genTurn(),genTurn()];ti=0;cok=0;$('cLog').innerHTML='';nextTurn();
}
function nextTurn(){
  $('cYou').hidden=true;
  if(ti>=turns.length){bubble('fahad',`<b>Well done!</b><div class="small">You answered ${cok} of ${turns.length} well.</div><button class="primary" id="cAgain">New conversation</button>`);return}
  turn=turns[ti++];
  bubble('fahad',`<div class="tr2">${esc(turn.tr)}</div><div class="small">${esc(turn.en)}${turn.gen?' · new sentence':''}</div><button class="replay" data-rp="${ti-1}">Play ▸</button>`);
  playSeq(turn.c);
  $('cHint').textContent=turn.hint;$('cFb').innerHTML='';$('cYou').hidden=false;$('cText').value='';
  $('cMic').hidden=!SR;$('cTyped').hidden=!!SR&&!micFailed;
}
let micFailed=false,lastOk=false;
function judge(text,isLat){
  const b=score(text,isLat),ok=b.sc>=.6;
  const words=b.alt.map(([a,t],i)=>`<span class="${b.m[i]?'hit':'miss'}">${esc(t)}</span>`).join(' ');
  bubble('you',`<div class="tr2">${words}</div><div class="small">${isLat?'You typed':'Heard'}: <span class="${isLat?'':'ar'}">${esc(text)}</span></div>`);
  if(ok)cok++;lastOk=ok;
  const sample=turn.alts[0].map(x=>x[1]).join(' ');
  $('cFb').innerHTML=`<p class="${ok?'good':'bad'}">${ok?'Good!':'Not quite. Green words were heard, red ones were missing.'}</p>${ok?'':`<p class="small">Try: <b>${esc(sample)}</b></p>`}<div class="row"><button id="cRetry">Try again</button><button class="primary" id="cNext">Next ▸</button></div>`;
}
function listen(){
  if(!SR)return;
  try{rec&&rec.abort()}catch(e){}
  rec=new SR();rec.lang='ar-SA';rec.interimResults=false;rec.maxAlternatives=5;
  $('cMic').textContent='Listening… tap to stop';$('cMic').classList.add('on');
  let got=false;
  rec.onresult=e=>{got=true;const alts=[...e.results[0]].map(r=>r.transcript);let best=alts[0];let bs=-1;for(const a of alts){const s=score(a,false).sc;if(s>bs){bs=s;best=a}}judge(best,false)};
  rec.onerror=e=>{micFailed=true;$('cTyped').hidden=false;$('cFb').innerHTML=`<p class="small">${e.error==='not-allowed'||e.error==='service-not-allowed'?'The microphone is blocked here. Type what you said in transliteration below.':'I couldn\'t hear that. Try again, or type it below.'}</p>`};
  rec.onend=()=>{$('cMic').textContent='🎤 Tap and speak';$('cMic').classList.remove('on');if(!got&&!$('cFb').innerHTML)$('cFb').innerHTML='<p class="small">Nothing heard. Tap the mic and speak a bit louder.</p>'};
  try{rec.start()}catch(e){micFailed=true;$('cTyped').hidden=false}
}
$('vChat').addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.id==='cStart'||t.id==='cAgain'){$('cIntro').hidden=true;return startChat()}
  if(t.dataset.rp!=null)return playSeq(turns[+t.dataset.rp].c);
  if(t.id==='cMic'){if(t.classList.contains('on')){try{rec.stop()}catch(err){}}else{$('cFb').innerHTML='';listen()}return}
  if(t.id==='cRetry'){$('cFb').innerHTML='';const l=$('cLog').lastElementChild;if(l&&l.classList.contains('you'))l.remove();if(lastOk)cok--;lastOk=false;return}
  if(t.id==='cNext')return nextTurn();
  if(t.id==='cSend'){const v=$('cText').value.trim();if(v)judge(v,!/[\u0600-\u06FF]/.test(v)?true:false);return}
  if(t.id==='cShow'){$('cFb').innerHTML=`<p class="small">Answer: <b>${esc(turn.alts[0].map(x=>x[1]).join(' '))}</b> <span class="ar">${esc(turn.alts[0].map(x=>x[0]).join(' '))}</span></p><div class="row"><button class="primary" id="cNext">Next ▸</button></div>`}
});
