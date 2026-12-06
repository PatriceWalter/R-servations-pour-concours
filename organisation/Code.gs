// Coller ici l’URL /exec du NOUVEAU déploiement dédié aux concours.
const SETTINGS = {
  endpoint: '',
  openRules: 'assets/reglement-open.pdf#page=1', // Exemple : 'assets/reglement-open.pdf'
  openVersion: 'open-2027-v2' // Exemple : 'open-2027-v2'
};
// Prix en centimes. Une réservation correspond à une personne ou une équipe.
const MEAL = [['Repas supplémentaire',1500]];
const APRIL = {date:'Dimanche 4 avril 2027',short:'04 AVR',year:2027,base:4000,team:1,meals:MEAL,
  hours:'Deux manches de 8 h à 12 h et de 14 h à 18 h. Repas, café et dessert inclus. Inscription non remboursable.',
  signDate:'2027-04-04'};
const EVENTS = {
  emmanchement:{...APRIL,title:'Pêche à l’emmanchement',place:'Carpodrome de la Breitmatt',format:'Individuel',start:'Accueil à 5 h 45 · Tirage à 6 h 15 au plus tard',rules:'assets/emmanchement.pdf#page=1',version:'coup-2027-v1'},
  feeder:{...APRIL,title:'Concours feeder',place:'Grand étang de la Breitmatt',format:'Individuel',start:'Accueil à 6 h 15 · Tirage à 6 h 45 au plus tard',rules:'assets/feeder.pdf#page=1',version:'feeder-2027-v1'},
  enduro:{title:'Enduro carpe 72 h',place:'Étang de la Hardt',format:'Équipe de 2',team:2,short:'29 AVR',date:'Du 29 avril au 2 mai 2027',signDate:'2027-05-02',base:16000,
    start:'Jeudi à 8 h · Accueil à la maisonnette des contrôleurs',hours:'Du jeudi à 11 h au dimanche à 11 h. Petit déjeuner déposé au poste chaque matin à partir de 8 h. Barbecue et boissons disponibles durant l’enduro.',
    rules:'assets/enduro.pdf#page=1',version:'enduro-2027-v1',
    meals:[['Jeudi soir · Gyros et frites',1300],['Jeudi soir · Dessert',200],['Vendredi midi · Assiette alsacienne',1000],['Vendredi midi · Dessert',200],['Vendredi soir · Hamburger maison et frites',1300],['Vendredi soir · Dessert',200],['Samedi midi · Sanglier à la broche, crudités et flageolets',1600],['Samedi midi · Dessert',200],['Samedi soir · Tarte flambée',800],['Samedi soir · Tarte flambée gratinée',850],['Samedi soir · Dessert',200],['Dimanche midi · Knacks et boisson offerte',350]]},
  open:{title:'Festi’Pêche Open en américaine',place:'Grand étang et carpodrome de la Breitmatt',format:'Équipe de 2',team:2,short:'25 SEPT',date:'Les 25 et 26 septembre 2027',signDate:'2027-09-26',base:16000,start:'Samedi · Accueil à 5 h 45 et tirage à 6 h 15 au plus tard',hours:'Emmanchement et/ou feeder. Chaque équipe change d’étang le dimanche. Pêche de 8 h à 12 h et de 14 h à 18 h. Repas du samedi midi et du dimanche midi, café et dessert inclus. Inscription non remboursable. Samedi soir, tartes flambées ouvertes à tous, sur place ou à emporter. Une inscription couvre les deux pêcheurs.',meals:[['Samedi midi · Repas supplémentaire',1500],['Dimanche midi · Repas supplémentaire',1500]],rules:SETTINGS.openRules,version:SETTINGS.openVersion}
};
const FIELDS=[['nom','Nom'],['prenom','Prénom'],['adresse','Adresse'],['cp','Code postal'],['ville','Ville'],['tel','Téléphone mobile'],['mail','Adresse e-mail']];
function totalCents(ev,quantities){return ev.meals.reduce((sum,m,i)=>sum+m[1]*quantities[i],ev.base)}
// Exécuter installer() une seule fois depuis le classeur de gestion.
const REQUESTS='Réservations', LIMITS='Concours';
const HEAD=['Référence','Reçue le','Code concours','Concours','Statut','Pêcheur 1','Prénom 1','Adresse 1','CP 1','Ville 1','Mobile 1','E-mail 1','Pêcheur 2','Prénom 2','Adresse 2','CP 2','Ville 2','Mobile 2','E-mail 2','Paiement','Détail repas','Total €','Fait à','Date du bulletin','Règlement accepté','Version du règlement'];
const STATES=['À vérifier','Confirmée','Annulée'];
function installer(){
 const book=SpreadsheetApp.getActiveSpreadsheet();
 PropertiesService.getScriptProperties().setProperty('BOOK',book.getId());
 const requests=book.getSheetByName(REQUESTS)||book.insertSheet(REQUESTS);
 if(!requests.getLastRow())requests.appendRow(HEAD);
 if(requests.getRange(1,1,1,HEAD.length).getValues()[0].join('|')!==HEAD.join('|'))throw Error('En-têtes incompatibles. Utilisez un classeur neuf.');
 requests.setFrozenRows(1);
 requests.getRange('E2:E').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATES,true).setAllowInvalid(false).build());
 const limits=book.getSheetByName(LIMITS)||book.insertSheet(LIMITS);
 if(!limits.getLastRow())limits.appendRow(['Code concours','Nom','Quota des demandes sur ce site','Ouvert']);
 const known=limits.getDataRange().getValues().map(r=>r[0]);
 Object.entries(EVENTS).forEach(([id,e])=>{if(!known.includes(id))limits.appendRow([id,e.title,'',false])});
 limits.getRange(2,4,limits.getLastRow()-1,1).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
 [requests,limits].forEach(s=>{s.setFrozenRows(1);s.getRange(1,1,1,s.getLastColumn()).setBackground('#164737').setFontColor('white').setFontWeight('bold')});
 limits.getRange(1,5).setValue('Complet');
 limits.getRange(2,5,limits.getLastRow()-1,1).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
 limits.autoResizeColumns(1,5);
}
function response(data){return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON)}
function okString(s,max){return typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[\x00-\x1f]/.test(s)}
function valid(d,e){
 if(!e||!e.version||!e.rules||d.accepted!==true||d.version!==e.version)return false;
 if(d.event==='open'&&(!Array.isArray(d.consents)||d.consents.length!==2||!d.consents.every(v=>v===true)))return false;
 if(!okString(d.id,36)||!/^A27-[A-F0-9]{16}$/.test(d.id))return false;
 if(!Array.isArray(d.people)||d.people.length!==e.team||!Array.isArray(d.meals)||d.meals.length!==e.meals.length)return false;
 if(!d.meals.every(q=>Number.isInteger(q)&&q>=0&&q<=99)||!['Chèque','Virement'].includes(d.payment)||!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||Number.isNaN(Date.parse(d.date))||new Date(d.date).toISOString().slice(0,10)!==d.date)return false;
 return d.people.every(p=>p&&FIELDS.every(([k])=>okString(p[k],160))&&/^\S+@\S+\.\S+$/.test(p.mail)&&/^[+0-9 ().-]{6,25}$/.test(p.tel));
}
// Préserver les coordonnées comme texte dans Sheets, y compris les zéros initiaux.
function literal(s){return "'"+String(s).trim()}
function doPost(event){
 let locked=false,lock;
 try{
 if(!event.postData||event.postData.contents.length>20000)return response({ok:false,message:'Demande trop volumineuse.'});
 const d=JSON.parse(event.postData.contents),e=Object.prototype.hasOwnProperty.call(EVENTS,d.event)?EVENTS[d.event]:null;
 const manual=d.action==='manual', toggle=d.action==='full';
 if(manual||toggle||d.action==='login'){
   const secret=PropertiesService.getScriptProperties().getProperty('ADMIN_CONCOURS');
   if(!secret||secret.length<20||typeof d.key!=='string'||d.key!==secret)return response({ok:false,message:'Accès administrateur refusé.'});
   if(d.action==='login')return response({ok:true,admin:true});
   if(!e)return response({ok:false,message:'Concours inconnu.'});
 }
 if(toggle&&typeof d.full!=='boolean')return response({ok:false,message:'État invalide.'});
 if(manual&&!validManual(d,e))return response({ok:false,message:'Vérifiez les noms, les repas et le paiement.'});
 if(!manual&&!toggle&&!valid(d,e))return response({ok:false,message:'Données ou version du règlement invalides. Rechargez le formulaire.'});
 lock=LockService.getScriptLock();locked=lock.tryLock(20000);
 if(!locked)return response({ok:false,message:'Service occupé. Réessayez.'});
 const book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('BOOK')),sheet=book.getSheetByName(REQUESTS);
 if(toggle){
   const limits=book.getSheetByName(LIMITS),index=limits.getDataRange().getValues().findIndex(r=>r[0]===d.event);
   if(index<1)return response({ok:false,message:'Concours absent du classeur.'});
   limits.getRange(index+1,5).setValue(d.full);SpreadsheetApp.flush();
   return response({ok:true});
 }
 const rows=sheet.getDataRange().getValues().slice(1);
 const existing=rows.find(r=>r[0]===d.id);
 if(existing){if(existing[2]!==d.event||existing[4]==='Annulée'||existing[19]!==d.payment)return response({ok:false,message:'Référence déjà utilisée. Contactez le club.'});return response({ok:true,id:d.id,amount:Math.round(Number(existing[21])*100),payment:d.payment})}
 const rule=book.getSheetByName(LIMITS).getDataRange().getValues().slice(1).find(r=>r[0]===d.event);
 if(!rule||(!manual&&rule[3]!==true))return response({ok:false,message:'Les inscriptions en ligne sont fermées pour ce concours.'});
 if(!manual&&rule[4]===true)return response({ok:false,message:'Ce concours est complet.'});
 const count=rows.filter(r=>r[2]===d.event&&r[4]!=='Annulée').length;
 if(rule[2]!==''&&(!Number.isInteger(rule[2])||rule[2]<0||count>=rule[2]))return response({ok:false,message:'Le quota de places en ligne est atteint. Contactez l’association.'});
 const participants=d.people.flatMap(p=>FIELDS.map(([k])=>p[k]?literal(p[k]):''));
 while(participants.length<14)participants.push('');
 const meals=e.meals.map(([name,price],i)=>d.meals[i]?name+' × '+d.meals[i]:null).filter(Boolean).join(' / ');
 sheet.appendRow([d.id,new Date(),d.event,e.title,manual?d.status:STATES[0],...participants,d.payment,meals,totalCents(e,d.meals)/100,'',literal(d.date),manual?'Saisie manuelle – à vérifier':d.event==='open'?'Pêcheurs 1 et 2 : oui':'Oui',manual?'':e.version]);
 SpreadsheetApp.flush();return response({ok:true,id:d.id,amount:totalCents(e,d.meals),payment:d.payment});
 }catch(err){return response({ok:false,message:'Enregistrement non confirmé. Contactez le club si le problème persiste.'})}
 finally{if(locked)lock.releaseLock()}
}
// Seuls les nombres de places et l’ouverture sont publics.
function validManual(d,e){
 return /^A27-[A-F0-9]{16}$/.test(d.id)&&['À vérifier','Confirmée'].includes(d.status)
  &&['Chèque','Virement','À préciser'].includes(d.payment)&&/^\d{4}-\d{2}-\d{2}$/.test(d.date)
  &&Array.isArray(d.meals)&&d.meals.length===e.meals.length&&d.meals.every(q=>Number.isInteger(q)&&q>=0&&q<=99)
  &&Array.isArray(d.people)&&d.people.length===e.team&&d.people.every(p=>p&&okString(p.nom,160)&&okString(p.prenom,160)&&FIELDS.every(([k])=>p[k]===undefined||p[k]===''||okString(p[k],160)));
}
function publicName(first,last){
 const clean=v=>String(v||'').replace(/^'/,'').trim();
 return [clean(first),Array.from(clean(last))[0]?Array.from(clean(last))[0]+'.':''].filter(Boolean).join(' ');
}
function doGet(request){
 try{
 const book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('BOOK'));
 const rows=book.getSheetByName(REQUESTS).getDataRange().getDisplayValues().slice(1);
 const id=request&&request.parameter&&request.parameter.list;
 if(id){
   if(!Object.prototype.hasOwnProperty.call(EVENTS,id))return response({ok:false,message:'Concours inconnu.'});
   const entries=rows.filter(r=>r[2]===id&&r[4]!=='Annulée').map(r=>[publicName(r[6],r[5]),publicName(r[13],r[12])].map(v=>v.trim()).filter(Boolean));
   return response({ok:true,entries});
 }
 const result={};
 book.getSheetByName(LIMITS).getDataRange().getValues().slice(1).forEach(([id,,quota,opened,full])=>{
 if(!Object.prototype.hasOwnProperty.call(EVENTS,id))return;
 const used=rows.filter(r=>r[2]===id&&r[4]!=='Annulée').length;
 const free=quota===''?null:Math.max(0,Number(quota)-used);
 result[id]={full:full===true,opened:opened===true&&Boolean(EVENTS[id].version),free};
 });
 return response({ok:true,events:result});
 }catch(err){return response({ok:false})}
}
