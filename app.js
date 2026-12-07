'use strict';
const main=document.querySelector('#main');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ready=e=>Boolean(e.rules&&e.version);
let busy=false,capacity={},activeKey='',current=null,oldUrl='';
function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function availability(k){
 const a=capacity[k];
 if(!ready(EVENTS[k]))return 'Règlement à venir';
 if(!a)return '';
 if(a.full)return 'Complet';
 if(!a.opened)return 'Inscriptions fermées';
 if(a.free===0)return 'Complet';
 if(a.free===null)return 'Inscriptions ouvertes';
 return a.free+' place'+(a.free>1?'s':'')+' disponible'+(a.free>1?'s':'');
}
function closed(k){const a=capacity[k];return !!a&&(a.full||!a.opened||a.free===0)}
function home(){
 main.innerHTML='<section class="hero"><div><p class="eyebrow">AAPPMA · Gundershoffen</p><h1>Les concours de pêche</h1><p>Choisissez votre épreuve pour consulter son règlement et vous inscrire en ligne.</p></div><img src="assets/breitmatt.webp" alt="Carpe à la surface d’un étang"></section><h2>Choisir un concours</h2><section class="cards">'+Object.entries(EVENTS).map(([k,e])=>'<article class="card"><span class="eyebrow">'+esc(e.date)+'</span><h3>'+esc(e.title)+'</h3><span>'+esc(e.place)+'</span><p class="tag">'+e.format+' · '+euros(e.base)+(e.team===2?' par équipe':' par pêcheur')+'</p><span>'+availability(k)+'</span><a class="action" href="#'+k+'">'+(ready(e)&&!closed(k)?'Accéder au formulaire':'Consulter les informations')+'</a><a href="#liste/'+k+'">Voir les inscrits</a></article>').join('')+'</section>';
}
function participant(i,team){
 const type={mail:'email',tel:'tel'},auto={nom:'family-name',prenom:'given-name',adresse:'street-address',cp:'postal-code',ville:'address-level2',tel:'tel',mail:'email'};
 return '<fieldset><legend>'+ (team===2?'Pêcheur '+(i+1):'Coordonnées du pêcheur')+'</legend><div class="grid">'+FIELDS.map(([key,label])=>'<label class="'+(key==='adresse'?'wide':'')+'">'+label+'<input required maxlength="'+(key==='tel'?25:160)+'" type="'+(type[key]||'text')+'" autocomplete="section-p'+i+' '+auto[key]+'" name="p'+i+'_'+key+'" '+(key==='tel'?'pattern="[+0-9 \\(\\).\\-]{6,25}"':'')+'></label>').join('')+'</div></fieldset>';
}
function formView(k){
 const e=EVENTS[k],available=ready(e)&&!closed(k);
 main.innerHTML='<a class="back" href="#">‹ Tous les concours</a><section class="panel"><p class="eyebrow">'+esc(e.date)+'</p><h1>'+esc(e.title)+'</h1><p><strong>'+esc(e.place)+'</strong> · '+e.format+'</p><p>'+esc(e.start)+'</p><p>'+esc(e.hours)+'</p><a href="#liste/'+k+'">Voir les inscrits</a></section>'+
 (!available?'<div class="warning">'+(ready(e)?availability(k)+'.':'Le formulaire sera ouvert après publication du règlement de ce concours.')+' Renseignements au <a href="tel:+33637703731">06 37 70 37 31</a>.</div>':'')+
 (!SETTINGS.endpoint?'<p class="warning">Les inscriptions en ligne ne sont pas encore activées. Renseignements au 06 37 70 37 31.</p>':'')+'<form id="registration">'+Array.from({length:e.team},(_,i)=>participant(i,e.team)).join('')+
 (e.meals.length?'<fieldset><legend>Repas en supplément</legend>'+e.meals.map(([name,price],i)=>'<label class="meal"><span>'+esc(name)+' · '+euros(price)+'</span><input aria-label="Quantité pour '+esc(name)+'" name="meal'+i+'" type="number" step="1" min="0" max="99" value="0" required></label>').join('')+'</fieldset>':'')+
 '<fieldset><legend>Comment souhaitez-vous payer ?</legend><label class="check"><input type="radio" name="payment" value="Chèque" required> Par chèque</label><label class="check"><input type="radio" name="payment" value="Virement" required> Par virement bancaire</label><p class="small" id="paymentHint" aria-live="polite"></p></fieldset>'+
 '<div class="summary"><span>Total à régler</span><strong id="total"></strong></div>'+
 (available?(e.rulesText?'<details class="panel"><summary>Lire le règlement du concours</summary><p style="white-space:pre-wrap">'+esc(e.rulesText)+'</p></details>':'<a href="'+esc(e.rules)+'" target="_blank" rel="noopener">Lire le règlement et les conditions du concours (PDF)</a>')+(e.team===2?[1,2].map(i=>'<label class="check"><input required type="checkbox" name="consent'+i+'"><span>Pêcheur '+i+' — Je certifie mes coordonnées exactes et j’accepte le règlement du concours.</span></label>').join(''):'<label class="check"><input type="checkbox" name="accepted" required><span>Je certifie que les informations sont exactes et j’accepte le règlement de pêche de ce concours.</span></label>')+'':'')+
 '<p class="small">Votre prénom et l’initiale de votre nom figureront dans la liste publique du concours. Votre inscription sera enregistrée en ligne. L’association la confirmera à réception du paiement.</p><button id="submit">Enregistrer mon inscription</button><p id="feedback" role="status"></p></form><section id="result" class="result" aria-live="polite"></section>';
 const f=document.querySelector('#registration');if(!available||!SETTINGS.endpoint){f.hidden=true;return}
 function update(){const method=f.elements.payment.value;document.querySelector('#paymentHint').textContent=method==='Virement'?'Le RIB et le libellé à recopier seront affichés après l’enregistrement. Aucun courrier à envoyer.':method==='Chèque'?'Après l’enregistrement, imprimez le coupon à joindre à votre chèque.':'';const values=e.meals.map((_,i)=>Number(f.elements['meal'+i].value));document.querySelector('#total').textContent=values.every(x=>Number.isInteger(x)&&x>=0&&x<=99)?euros(totalCents(e,values)):'Vérifiez les quantités'}
 f.addEventListener('input',update);update();f.addEventListener('submit',submit);
}
function route(){
 if(busy)return;
 if(location.hash!=="#administration" && SETTINGS.endpoint && !catalogReady){showLoading();return}
 const k=location.hash.slice(1);activeKey=Object.hasOwn(EVENTS,k)?k:'';
 if(oldUrl){URL.revokeObjectURL(oldUrl);oldUrl=''}current=null;
 if(k==='administration')adminPage();else if(k.startsWith('liste/')&&Object.hasOwn(EVENTS,k.slice(6)))listPage(k.slice(6));else if(activeKey)formView(activeKey);else home();window.scrollTo(0,0);
}
async function copyText(button,text){
 try{await navigator.clipboard.writeText(text);button.textContent='Copié'}catch{button.textContent='Sélectionnez le texte pour le copier'}
}
function drawResult(e,d,amount){
 document.querySelector('#registration').hidden=true;
 const result=document.querySelector('#result');result.classList.add('panel');
 result.innerHTML='<p class="eyebrow">Inscription enregistrée en ligne</p><h2>Paiement par '+(d.payment==='Chèque'?'chèque':'virement')+'</h2><p>'+esc(e.title)+' · '+esc(e.date)+'</p><p>Montant à régler <strong>'+euros(amount)+'</strong></p><p>Référence de réservation <strong>'+esc(d.id)+'</strong></p>';
 if(d.payment==='Virement'){
  result.insertAdjacentHTML('beforeend','<p>Effectuez le virement depuis votre banque. Inscrivez <strong>'+esc(d.id)+'</strong> dans le libellé pour que le trésorier retrouve votre inscription.</p><div class="bank"><dl><dt>Titulaire (libellé du RIB)</dt><dd>ASSO AGREEE POUR LA PECHE ET LA PROTEC</dd><dt>IBAN</dt><dd>FR76 1027 8018 9400 0120 0714 091</dd><dt>BIC</dt><dd>CMCIFR2A</dd><dt>Libellé du virement</dt><dd>'+esc(d.id)+'</dd></dl><button id="copyIban" class="secondary">Copier l’IBAN</button><button id="copyRef" class="secondary">Copier le libellé</button><details><summary>Afficher le RIB original</summary><img src="assets/rib-association.webp" alt="Relevé d’identité bancaire de l’association" style="width:100%;max-width:737px"></details></div><p>Aucun document à imprimer ni à envoyer.</p>');
  document.querySelector('#copyIban').onclick=ev=>copyText(ev.currentTarget,'FR7610278018940001200714091');
  document.querySelector('#copyRef').onclick=ev=>copyText(ev.currentTarget,d.id);
 }else{
  const coupon='<article id="coupon"><h2>Coupon à joindre au chèque</h2><p>'+esc(e.title)+' · '+esc(e.date)+'</p><p>'+d.people.map(p=>esc(p.prenom+' '+p.nom)).join(' et ')+'</p><p>Référence <strong>'+esc(d.id)+'</strong></p><p>Chèque de <strong>'+euros(amount)+'</strong> à l’ordre de <strong>AAPPMA Gundershoffen</strong></p><address>AAPPMA Gundershoffen<br>Allée Frédéric Goetz<br>67110 Gundershoffen</address></article>';
  result.insertAdjacentHTML('beforeend','<p>Imprimez ce coupon et envoyez-le avec votre chèque à l’adresse indiquée.</p>'+coupon+'<button id="print">Imprimer le coupon</button><button id="download" class="secondary">Télécharger le coupon PDF</button><p id="downloadStatus" role="status"></p>');
  document.querySelector('#print').onclick=()=>window.print();
  document.querySelector('#download').onclick=async()=>{try{const blob=await makeBulletin(e,d,amount);if(oldUrl)URL.revokeObjectURL(oldUrl);oldUrl=URL.createObjectURL(blob);const a=document.createElement('a');a.href=oldUrl;a.download='Coupon-cheque-'+d.id+'.pdf';a.click()}catch{document.querySelector('#downloadStatus').textContent='Utilisez le bouton Imprimer le coupon.'}};
 }
 result.scrollIntoView();
}
async function submit(event){
 event.preventDefault();if(busy)return;
 const f=event.target,k=activeKey,e=EVENTS[k],msg=document.querySelector('#feedback'),btn=document.querySelector('#submit');
 if(!ready(e)||!f.reportValidity())return;
 const val=n=>f.elements[n].value.trim(),people=Array.from({length:e.team},(_,i)=>Object.fromEntries(FIELDS.map(([n])=>[n,val('p'+i+'_'+n)])));
 if(people.some(p=>Object.values(p).some(v=>!v))){msg.textContent='Complétez tous les champs de coordonnées.';return}
 const data={event:k,people,meals:e.meals.map((_,i)=>Number(val('meal'+i))),payment:val('payment'),date:today(),accepted:e.team===2?[1,2].every(i=>f.elements['consent'+i].checked):f.elements.accepted.checked,version:e.version};
 if(e.team===2)data.consents=[1,2].map(i=>f.elements['consent'+i].checked);
 const fingerprint=JSON.stringify(data);
 if(!current||current.fingerprint!==fingerprint)current={fingerprint,id:'A27-'+crypto.randomUUID().replaceAll('-','').slice(-16).toUpperCase()};
 data.id=current.id;busy=true;btn.disabled=true;msg.textContent='Préparation du bulletin…';
 try{
 msg.textContent='Transmission à l’association…';
 const response=await fetch(SETTINGS.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(data),signal:AbortSignal.timeout(35000)});
 const receipt=await response.json();if(!receipt.ok||receipt.id!==data.id||!Number.isSafeInteger(receipt.amount)||receipt.payment!==data.payment)throw new Error(receipt.message||'Réponse du service non confirmée.');
 drawResult(e,data,receipt.amount);
 }catch(error){msg.textContent='Demande non confirmée. '+(error.message||'Vérifiez votre connexion.')+' Vous pouvez réessayer depuis ce formulaire.'}
 finally{busy=false;btn.disabled=false;if(location.hash.slice(1)!==activeKey)route()}
}
let catalogReady=false, loadError='';
function showLoading(){
 if(!loadError){main.textContent='Chargement des concours…';return}
 main.innerHTML='<section class="panel"><h2>Concours indisponibles</h2><p>'+esc(loadError)+'</p><button id="retry">Réessayer</button></section>';
 document.querySelector('#retry').onclick=startSite;
}
async function startSite(){
 loadError='';route();
 if(!SETTINGS.endpoint)return;
 try{await refreshCatalog()}catch(err){loadError=err.message}
 if(location.hash!=='#administration')route();
}
window.addEventListener('hashchange',route);
startSite();
