(()=>{
// floor plan: tape labels highlight their room
document.querySelectorAll('.plan .tape').forEach(t=>{
  const rooms=document.querySelectorAll('.plan [data-room="'+t.dataset.for+'"]');
  const on=v=>rooms.forEach(r=>r.classList.toggle('on',v));
  t.addEventListener('pointerenter',()=>on(true));t.addEventListener('pointerleave',()=>on(false));
});
const TIERS={
  studio:{name:'studio',price:'$279',sqft:550,baths:1,link:'studio'},
  one:{name:'one-bedroom',price:'$299',sqft:800,baths:1,link:'onebr'},
  two:{name:'two-bedroom',price:'$379',sqft:1200,baths:2,link:'twobr'},
  three:{name:'three-bedroom',price:'$479',sqft:1600,baths:2,link:'threebr'}
};
const KINDS={moveout:'move-out',movein:'move-in',deep:'deep'};
const EMAIL='help@clipforge360.com';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const fmt=n=>n.toLocaleString('en-US');

const form=document.querySelector('#planner form');
const qform=document.querySelector('.qform');
if(form){
const out=form.querySelector('.result'),day=form.elements.namedItem('date'),area=form.elements.namedItem('area');
day.min=today();form.noValidate=false;
const syncSize=()=>{const t=TIERS[form.elements.namedItem('layout').value];const c=t?t.sqft:null;
  area.options[0].textContent=c?'Up to '+fmt(c)+' sq ft':'Any size';area.options[1].textContent=c?'More than '+fmt(c)+' sq ft':'Not applicable';};
form.addEventListener('change',e=>{if(e.target.name==='layout')syncSize()});syncSize();
form.addEventListener('input',()=>{out.hidden=true});
form.addEventListener('submit',e=>{e.preventDefault();day.min=today();if(!form.reportValidity())return;
const f=new FormData(form),kind=f.get('ctype'),kn=KINDS[kind],layout=f.get('layout'),t=TIERS[layout],d=new Date(day.value+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const ex=[];
if(!t)ex.push('four or more bedrooms or a different kind of clean');
else{if(f.get('area')!=='standard')ex.push(f.get('area')==='large'?'a '+t.name+' over '+fmt(t.sqft)+' sq ft':'an unconfirmed size');
  if(+f.get('baths')>t.baths)ex.push('more bathrooms than the '+t.name+' price covers ('+t.baths+')');}
const c=f.get('condition');
if(c==='lived'&&kind!=='deep')ex.push('a '+kn+' clean in a home that is still lived in (choose Deep clean if you are staying)');
else if(c==='occupied')ex.push('furniture, clutter or packing in progress');
else if(c==='heavy')ex.push('heavy buildup, damage or other concerns');
if(f.get('oven')||f.get('fridge'))ex.push('the requested '+['oven','fridge'].filter(k=>f.get(k)).join(' and ')+' interior cleaning');
let title,price='',detail,state='review';
if(f.get('zip')!=='30309'){title='Outside the pilot area';detail='Flat prices are for Midtown Atlanta, ZIP 30309 only. For another ZIP, you can still ask for a quote.';state='out'}
else if(ex.length){title='Needs a quote';detail='There’s no flat price for this one. A quote would need to cover '+ex.join('; ')+'.'}
else{title='Fits the standard scope';price=t.price;detail='Flat price for a '+kn+' clean of your '+(c==='standard'?'empty ':'')+t.name+' in 30309, up to '+fmt(t.sqft)+' sq ft and '+t.baths+' bathroom'+(t.baths>1?'s':'')+'. Covers all four parts of the base clean.';state='ok'}
out.dataset.state=state;out.querySelector('h3').textContent=title;out.querySelector('strong').textContent=price;out.querySelector('.result-detail').textContent=detail;out.querySelector('.result-date').textContent='Target date '+d+'. Availability is not confirmed.';
const L=t&&(window.PAY_LINKS||{})[t.link],pb=out.querySelector('.pay-btn'),pf=out.querySelector('.pay-fine'),ql=out.querySelector('.quote-link'),go=state==='ok'&&!!L;
pb.hidden=pf.hidden=!go;ql.hidden=go;ql.textContent=state==='ok'?'Request this clean by email':'Ask for a quote instead';
if(go)pb.href=L+(L.includes('?')?'&':'?')+'client_reference_id='+encodeURIComponent('KF-'+kind+'-'+layout+'-'+day.value);
if(!go&&qform){ql.onclick=()=>{qform.elements.namedItem('qzip').value=f.get('zip');qform.elements.namedItem('qdate').value=day.value;
  qform.elements.namedItem('details').value='Type: '+kn+' clean. Layout: '+(t?t.name:'4+ bedrooms or other')+'. Bathrooms: '+f.get('baths')+'. Condition: '+form.elements.namedItem('condition').selectedOptions[0].textContent+(state==='ok'?'. I would like to book the '+t.price+' flat-price '+kn+' clean.':'. Needs: '+(ex.join('; ')||'a quote outside 30309')+'.');}}
out.hidden=false;out.focus({preventScroll:true});out.scrollIntoView({block:'nearest',behavior:'smooth'});});
}
if(qform){const qd=qform.elements.namedItem('qdate');qd.min=today();
qform.addEventListener('submit',e=>{e.preventDefault();if(!qform.reportValidity())return;const g=n=>(qform.elements.namedItem(n).value||'').trim();
const body=['Type of clean: '+g('kind'),'ZIP: '+g('qzip'),'Target date: '+(g('qdate')||'flexible'),'Bedrooms or rooms: '+(g('rooms')||'-'),'Approximate sq ft: '+(g('sqft')||'-'),'','Details:',g('details'),'','Name:','Phone (optional):'].join('\n');
location.href='mailto:'+EMAIL+'?subject='+encodeURIComponent('Keyfold quote request: '+g('kind'))+'&body='+encodeURIComponent(body);});}
})();
