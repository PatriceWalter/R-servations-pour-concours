'use strict';
let adminSecret='',selectedEvent='emmanchement';
const backLink='<a class="back" href="#">‹ Tous les concours</a>';

async function service(url,opts={}){
 if(!SETTINGS.endpoint)throw Error('Le service de réservation doit être connecté pour accéder à cette fonction.');
 const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(35000),...opts});
 if(!r.ok)throw Error('Service indisponible. Réessayez.');
 const data=await r.json();if(!data.ok)throw Error(data.message||'La demande a échoué.');return data;
}

function adminCall(action,data={},key=adminSecret){
 return service(SETTINGS.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...data,action,key})});
}

async function listPage(k){
 const e=EVENTS[k];
 main.innerHTML=backLink+'<section class="panel"><p class="eyebrow">'+esc(e.date)+'</p><h1>'+esc(e.title)+'</h1><h2>Liste des inscrits</h2><p id="publicList" role="status">Chargement…</p><a href="#'+k+'">Consulter le concours</a></section>';
 const box=document.querySelector('#publicList');
 try{
  const data=await service(SETTINGS.endpoint+'?list='+encodeURIComponent(k));
  if(!Array.isArray(data.entries))throw Error('La liste est indisponible. Vérifiez la version du service.');
  const n=data.entries.length;
  box.innerHTML='<strong>'+n+' '+(e.team===2?'équipe':'inscrit')+(n>1?'s':'')+'</strong>';
  const list=document.createElement('ol');for(const team of data.entries){const li=document.createElement('li');li.textContent=team.join(' et ');list.append(li)}box.append(list);
 }catch(err){box.textContent=err.message}
}

function adminPage(){
 if(!adminSecret){
  main.innerHTML=backLink+
   '<section class="panel" style="max-width:27rem;margin:clamp(1.5rem,7vh,5rem) auto">' +
   '<p class="eyebrow">AAPPMA Gundershoffen</p><h1 style="font-size:2rem">Espace administrateur</h1>' +
   '<form id="login"><label>Mot de passe<input name="key" type="password" autocomplete="current-password" required></label>' +
   '<button type="submit">Se connecter</button><p role="status" aria-live="polite"></p></form></section>';
  const form=main.querySelector('#login');
  const input=form.elements.key;
  input.focus();
  form.onsubmit=async ev=>{
   ev.preventDefault();
   const button=form.querySelector('button'),status=form.querySelector('[role=status]');
   if(button.disabled)return;
   if(!SETTINGS.endpoint){
    status.textContent='Connexion impossible pour le moment. Le site doit être relié au classeur des concours.';
    return;
   }
   button.disabled=true;status.textContent='Connexion en cours…';
   const key=input.value;
   try{
    const reply=await adminCall('login',{},key);
    if(reply.admin!==true)throw Error('Connexion refusée.');
    if(!form.isConnected)return;
    await refreshCatalog();
    if(!form.isConnected)return;
    adminSecret=key;adminPage();
   }catch(err){
    status.textContent=err.message;
    input.select();
   }finally{button.disabled=false}
  };
  return;
 }
 main.innerHTML=backLink+'<section class="panel"><h1>Administration</h1><div id="adminContent"></div></section>';
 const box=document.querySelector('#adminContent');
 box.innerHTML='<button class="secondary" id="logout">Se déconnecter</button><label>Concours<select id="choose">'+Object.entries(EVENTS).map(([id,e])=>'<option value="'+id+'">'+esc(e.title)+'</option>').join('')+'</select></label><div id="eventAdmin"></div>';
 eventEditor(box);
 const choose=box.querySelector('#choose');choose.value=selectedEvent;
 box.querySelector('#logout').onclick=()=>{adminSecret='';adminPage()};
 choose.onchange=()=>{selectedEvent=choose.value;renderAdminEvent()};renderAdminEvent();
}

async function renderAdminEvent(){
 const k=selectedEvent,e=EVENTS[k],area=document.querySelector('#eventAdmin');
 const frame=document.createElement('section');area.replaceChildren(frame);frame.textContent='Chargement…';
 try{
 const data=await service(SETTINGS.endpoint);
 const state=data.events?.[k];if(!state||typeof state.full!=='boolean')throw Error('Mettez à jour Code.gs puis exécutez installer().');
 capacity=data.events;
 frame.innerHTML='<p><strong id="eventAvailability">'+esc(availability(k))+'</strong></p><button class="secondary" id="toggle">'+(state.full?'Retirer la mention « Complet »':'Marquer complet')+'</button> <a href="#liste/'+k+'">Voir la liste publique</a><p role="status" id="toggleMsg"></p><form id="manual"><h2>Ajouter une inscription</h2>'+Array.from({length:e.team},(_,i)=>'<fieldset><legend>Pêcheur '+(i+1)+'</legend><div class="grid"><label>Nom<input name="nom'+i+'" required maxlength="160"></label><label>Prénom<input name="prenom'+i+'" required maxlength="160"></label><label>Mobile (facultatif)<input type="tel" name="tel'+i+'" maxlength="25"></label><label>E-mail (facultatif)<input type="email" name="mail'+i+'" maxlength="160"></label></div></fieldset>').join('')+
 '<fieldset><legend>Repas en supplément</legend>'+e.meals.map(([name,price],i)=>'<label class="meal"><span>'+esc(name)+' · '+euros(price)+'</span><input type="number" min="0" max="99" step="1" value="0" name="meal'+i+'" required></label>').join('')+'</fieldset><div class="grid"><label>Paiement<select name="payment"><option>À préciser</option><option>Chèque</option><option>Virement</option></select></label><label>Statut<select name="status"><option>À vérifier</option><option>Confirmée</option></select></label></div><p>Total <strong id="manualTotal"></strong></p><button>Ajouter à la liste</button><p role="status" id="manualMsg"></p></form>';
 editSettings(frame,k,e,state);
 const toggle=frame.querySelector('#toggle');
 toggle.onclick=async()=>{toggle.disabled=true;try{await adminCall('full',{event:k,full:!state.full});state.full=!state.full;capacity[k]=state;toggle.textContent=state.full?'Retirer la mention « Complet »':'Marquer complet';frame.querySelector('#eventAvailability').textContent=availability(k);frame.querySelector('#toggleMsg').textContent='Modification enregistrée.'}catch(err){frame.querySelector('#toggleMsg').textContent=err.message}finally{toggle.disabled=false}};
 const f=frame.querySelector('#manual');const quantities=()=>e.meals.map((_,i)=>Number(f.elements['meal'+i].value));
 function update(){frame.querySelector('#manualTotal').textContent=euros(totalCents(e,quantities()))}f.oninput=update;update();
 let attempt=null;
 f.onsubmit=async ev=>{ev.preventDefault();const b=f.querySelector('button');if(b.disabled)return;
 const people=Array.from({length:e.team},(_,i)=>Object.fromEntries(['nom','prenom','tel','mail'].map(key=>[key,f.elements[key+i].value.trim()])));
 const d={event:k,people,meals:quantities(),payment:f.elements.payment.value,status:f.elements.status.value,date:today()};const signature=JSON.stringify(d);
 if(!attempt||attempt.signature!==signature)attempt={signature,id:'A27-'+crypto.randomUUID().replaceAll('-','').slice(-16).toUpperCase()};
 b.disabled=true;const msg=frame.querySelector('#manualMsg');msg.textContent='Enregistrement…';
 try{const r=await adminCall('manual',{...d,id:attempt.id});if(r.id!==attempt.id)throw Error('Enregistrement non confirmé.');msg.textContent='Inscription ajoutée : '+people.map(p=>p.prenom+' '+p.nom).join(' et ')+'. Référence '+r.id+'.';f.reset();update();attempt=null;
 const latest=await service(SETTINGS.endpoint).catch(()=>null);if(latest?.events&&frame.isConnected){capacity=latest.events;Object.assign(state,capacity[k]);frame.querySelector('#eventAvailability').textContent=availability(k)}
 }catch(err){msg.textContent=err.message}finally{b.disabled=false}};
 }catch(err){frame.textContent=err.message}
}

function eventEditor(box){
 const panel=document.createElement('details');panel.className='panel';
 panel.innerHTML='<summary>Ajouter un événement</summary><form><div class="grid"><label>Nom du concours<input name="title" maxlength="100" required></label><label>Lieu<input name="place" maxlength="160" required></label><label>Date de début<input name="day" type="date" required></label><label>Format<select name="team"><option value="1">Individuel · 1 pêcheur</option><option value="2">En américaine · 2 pêcheurs</option></select></label><label>Tarif par inscription (€)<input type="number" name="price" min="0" max="100000" step="0.01" required></label><label>Places (personnes ou équipes)<input name="quota" type="number" min="1" max="10000" required></label><label class="wide">Programme et horaires<textarea name="hours" maxlength="1500"></textarea></label><label class="wide">Règlement à lire et accepter<textarea name="rulesText" maxlength="8000" required></textarea></label></div><button>Créer et ouvrir les réservations</button><p role="status"></p></form>';
 box.prepend(panel);const f=panel.querySelector('form');let attempt;
 f.onsubmit=async ev=>{
  ev.preventDefault();const button=f.querySelector('button');if(button.disabled)return;button.disabled=true;
  const details=Object.fromEntries(new FormData(f));details.base=Math.round(Number(details.price)*100);delete details.price;details.team=Number(details.team);details.quota=Number(details.quota);
  const fingerprint=JSON.stringify(details);
  if(!attempt||attempt.fingerprint!==fingerprint)attempt={fingerprint,id:'evt-'+crypto.randomUUID().replaceAll('-','').slice(-16)};
  const msg=f.querySelector('[role=status]');msg.textContent='Création du concours et de son onglet…';
  try{
   const r=await adminCall('create',{event:attempt.id,details});if(r.id!==attempt.id)throw Error('Création non confirmée.');
   await refreshCatalog();selectedEvent=r.id;adminPage();
   const note=document.createElement('p');note.textContent='Événement créé. ';const link=document.createElement('a');link.textContent='Ouvrir la page de réservation';link.href='#'+r.id;note.append(link);document.querySelector('#adminContent').prepend(note);
  }catch(err){msg.textContent=err.message}finally{button.disabled=false}
 };
}

async function refreshCatalog(){
 const data=await service(SETTINGS.endpoint);
 if(!data.catalog)throw Error('La nouvelle version du service doit être déployée.');
 Object.assign(EVENTS,data.catalog);capacity=data.events;catalogReady=true;return data;
}

function editSettings(frame,k,e,state){
 const form=document.createElement('form');form.className='panel';
 form.innerHTML=`<h2>Modifier le concours</h2><div class="grid">
 <label>Nom du concours<input name="title" maxlength="100" required></label>
 <label>Lieu<input name="place" maxlength="160" required></label>
 <label>Date ou période affichée<input name="date" maxlength="100" required></label>
 <label>Format<select name="team"><option value="1">Individuel</option><option value="2">En américaine</option></select></label>
 <label>Tarif par inscription (€)<input name="price" type="number" step="0.01" min="0" max="100000" required></label>
 <label>Places disponibles au total (vide pour illimité)<input name="quota" type="number" min="0" max="10000"></label>
 <label class="wide">Accueil et tirage<input name="start" maxlength="250"></label>
 <label class="wide">Programme et horaires<textarea name="hours" maxlength="1500"></textarea></label>
 <label class="wide">Texte du règlement<textarea name="rulesText" maxlength="8000"></textarea></label>
 </div><label class="check"><input type="checkbox" name="opened"> Ouvrir les inscriptions en ligne</label>
 <button>Enregistrer les modifications</button><p role="status"></p>`;
 frame.prepend(form);
 const fields=form.elements;
 for(const name of ['title','place','date','start','hours','rulesText'])fields[name].value=e[name]||'';
 fields.rulesText.required=e.rules==='texte';
 if(e.rules!=='texte')fields.rulesText.placeholder='Laissez vide pour utiliser le PDF du concours.';
 fields.team.value=String(e.team);fields.price.value=e.base/100;fields.quota.value=state.quota??'';fields.opened.checked=state.opened;
 form.onsubmit=async ev=>{
  ev.preventDefault();const button=form.querySelector('button'),msg=form.querySelector('[role=status]');
  if(button.disabled)return;button.disabled=true;
  const details=Object.fromEntries(new FormData(form));
  details.team=Number(fields.team.value);details.base=Math.round(Number(fields.price.value)*100);
  details.quota=fields.quota.value===''?'':Number(fields.quota.value);details.opened=fields.opened.checked;
  try{
   await adminCall('edit',{event:k,version:e.version,details});
   await refreshCatalog();
   if(form.isConnected){await renderAdminEvent();const note=document.createElement('p');note.setAttribute('role','status');note.textContent='Modifications enregistrées.';if(selectedEvent===k){document.querySelector('#eventAdmin')?.prepend(note);const option=document.querySelector('#choose')?.selectedOptions[0];if(option)option.textContent=EVENTS[k].title}}
  }catch(err){msg.textContent=err.message}finally{button.disabled=false}
 };
}
