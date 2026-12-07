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
// Exécuter installer() une seule fois depuis le classeur de gestion.
const REQUESTS='Réservations', LIMITS='Concours';
const HEAD=['Référence','Reçue le','Code concours','Concours','Statut','Pêcheur 1','Prénom 1','Adresse 1','CP 1','Ville 1','Mobile 1','E-mail 1','Pêcheur 2','Prénom 2','Adresse 2','CP 2','Ville 2','Mobile 2','E-mail 2','Paiement','Détail repas','Total €','Fait à','Date du bulletin','Règlement accepté','Version du règlement'];
const STATES=['À vérifier','Confirmée','Annulée'];
const DEFAULT_TABS={emmanchement:'Emmanchement',feeder:'Feeder',enduro:'Enduro',open:'Open en américaine'};
const DIRECTORY_HEADER=['Code concours','Nom','Quota des inscriptions','Ouvert','Complet','Configuration','Identifiant onglet','Import terminé'];
function installer(){
 const book=SpreadsheetApp.getActiveSpreadsheet(),lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
 PropertiesService.getScriptProperties().setProperty('BOOK',book.getId());
 const dir=book.getSheetByName(LIMITS)||book.insertSheet(LIMITS);
 dir.getRange(1,1,1,8).setValues([DIRECTORY_HEADER]);dir.setFrozenRows(1);
 const known=dir.getDataRange().getValues().slice(1).map(r=>r[0]);
 Object.entries(EVENTS).forEach(([id,e])=>{if(!known.includes(id))dir.appendRow([id,e.title,'',false,false])});
 dir.getRange(2,4,dir.getLastRow()-1,2).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
 const old=book.getSheetByName(REQUESTS);
 const legacy=old?old.getDataRange().getValues().slice(1):[];
 dir.getDataRange().getValues().slice(1).forEach((r,i)=>{
  const e=definition(r);if(!e)return;const sh=prepareTab(book,dir,i+2,r,e);
  if(r[7]!==true){
    const rows = lignesAMigrer(legacy, r[0], e.team, sh);
    if (rows.length > 0) {
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
    }
    SpreadsheetApp.flush();dir.getRange(i+2,8).setValue(true);
  }
  const view=DEFAULT_TABS[r[0]]&&book.getSheetByName(DEFAULT_TABS[r[0]]);
  if(view&&view.getRange('A2').getNote()==='Liste automatique du concours : '+r[0])view.hideSheet();
 });
 if(old)old.hideSheet();
 }finally{lock.releaseLock()}
}
function lignesAMigrer(anciennes, concours, format, feuille) {
  const presentes = feuille.getDataRange().getValues();
  const references = new Set();
  for (let i = 1; i < presentes.length; i++) {
    references.add(presentes[i][0]);
  }
  const colonnes = indices(format);
  const resultat = [];
  for (const dossier of anciennes) {
    if (dossier[2] !== concours || references.has(dossier[0])) continue;
    const ligne = [];
    for (const colonne of colonnes) {
      let valeur = dossier[colonne];
      if (typeof valeur === 'string' && valeur !== '') valeur = literal(valeur);
      ligne.push(valeur);
    }
    resultat.push(ligne);
  }
  return resultat;
}
function indices(team){
 const columns=[0,1,4,5,6,7,8,9,10,11];
 if(team===2)columns.push(12,13,14,15,16,17,18);
 return columns.concat([19,20,21,22,23,24,25]);
}
function fromSheet(row,team,id,title){
 const full=Array(26).fill('');indices(team).forEach((col,i)=>full[col]=row[i]);
 full[2]=id;full[3]=title;return full;
}
function sheetFor(book,r){if(r[6]===undefined||r[6]===null||r[6]==='')return null;return book.getSheets().find(s=>s.getSheetId()===Number(r[6]))}
function definition(r){return r[5]?JSON.parse(r[5]):EVENTS[r[0]]}
function layout(sh,team){
 const headers=indices(team).map(c=>HEAD[c]);sh.getRange(1,1,1,26).clearContent();
 sh.getRange(1,1,1,headers.length).setValues([headers]).setBackground('#164737').setFontColor('white').setFontWeight('bold');
 sh.setFrozenRows(1);sh.setTabColor('#287460');sh.setColumnWidth(1,180);
 sh.getRange('C2:C').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATES,true).setAllowInvalid(false).build());
 const formatColumn=(i,fmt)=>sh.getRange(2,indices(team).indexOf(i)+1,sh.getMaxRows()-1,1).setNumberFormat(fmt);
 [8,10].concat(team===2?[15,17]:[]).forEach(i=>formatColumn(i,'@'));
 formatColumn(21,'#,##0.00 "€"');formatColumn(1,'dd/MM/yyyy HH:mm');
}
function prepareTab(book,dir,line,r,e){
 let sh=r[6]!==''&&r[6]!=null?sheetFor(book,r):null;
 if(!sh){
  if(r[6]!==''&&r[6]!=null)throw Error('Onglet introuvable pour '+e.title);
  const title='Inscrits · '+String(DEFAULT_TABS[r[0]]||e.title).replace(/[\\/:?*\[\]]/g,' ').slice(0,66);
  let name=title, suffix=2;
  while(book.getSheetByName(name))name=title+' ('+(suffix++)+')';
  sh=book.insertSheet(name);layout(sh,e.team);dir.getRange(line,7).setValue(sh.getSheetId());
 }
 return sh;
}
function readRows(sh,id,e){
 return sh.getDataRange().getValues().slice(1).filter(row=>row[0]||row[3]||row[4]).map(row=>fromSheet(row,e.team,id,e.title));
}
function makeEvent(book,dir,rows,d){
 const v=d.details||{};
 if(!/^evt-[a-f0-9]{16}$/.test(d.event)||!okString(v.title,100)||!okString(v.place,160)||!validText(v.rulesText,8000)||!v.rulesText.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(v.day)||!Number.isFinite(Date.parse(v.day))||new Date(v.day).toISOString().slice(0,10)!==v.day||![1,2].includes(v.team)||!Number.isSafeInteger(v.base)||v.base<0||v.base>10000000||!Number.isInteger(v.quota)||v.quota<1||v.quota>10000||typeof v.hours!=='string'||v.hours.length>1500)return response({ok:false,message:'Vérifiez les informations du concours.'});
 let idx=rows.findIndex(r=>r[0]===d.event);
 if(idx<0){
 const e={title:v.title.trim(),place:v.place.trim(),date:v.day.split('-').reverse().join('/'),team:v.team,format:v.team===2?'En américaine':'Individuel',base:v.base,hours:v.hours,start:'',rules:'texte',rulesText:v.rulesText,version:d.event+'-1',meals:[]};
 dir.appendRow([d.event,literal(e.title),v.quota,false,false,JSON.stringify(e),'',true]);
 idx=dir.getLastRow()-1;
 }
 const r=dir.getRange(idx+1,1,1,8).getValues()[0];prepareTab(book,dir,idx+1,r,definition(r));
 dir.getRange(idx+1,4).setValue(true);SpreadsheetApp.flush();
 return response({ok:true,id:d.event});
}
function totalCents(ev,quantities){return ev.meals.reduce((sum,m,i)=>sum+m[1]*quantities[i],ev.base)}
function response(data){return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON)}
function okString(s,max){return typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[\x00-\x1f]/.test(s)}
function valid(d,e){
 if(!e||!e.version||!e.rules||d.accepted!==true||d.version!==e.version)return false;
 if(e.team===2&&(!Array.isArray(d.consents)||d.consents.length!==2||!d.consents.every(v=>v===true)))return false;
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
 const d=JSON.parse(event.postData.contents),manual=d.action==='manual',toggle=d.action==='full';
 if(d.action){
   if(!['manual','full','login','create','format','edit'].includes(d.action))return response({ok:false,message:'Action inconnue.'});
   const secret=PropertiesService.getScriptProperties().getProperty('ADMIN_CONCOURS');
   if(!secret||typeof d.key!=='string'||d.key!==secret)return response({ok:false,message:'Accès administrateur refusé.'});
   if(d.action==='login')return response({ok:true,admin:true});
 }
 lock=LockService.getScriptLock();locked=lock.tryLock(20000);
 if(!locked)return response({ok:false,message:'Service occupé. Réessayez.'});
 const book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('BOOK')),dir=book.getSheetByName(LIMITS);
 const directory=dir.getDataRange().getValues(),idx=directory.findIndex(r=>r[0]===d.event);
 if(d.action==='create')return makeEvent(book,dir,directory,d);
 if(idx<1)return response({ok:false,message:'Concours inconnu.'});
 const rule=directory[idx],e=definition(rule),sheet=sheetFor(book,rule);
 if(!sheet||rule[6]===''||rule[6]==null)return response({ok:false,message:'Lancez installer dans le classeur.'});
 if(d.action==='edit')return editEvent(dir,idx+1,rule,e,sheet,d);
 if(d.action==='format'){
  if(![1,2].includes(d.team)||sheet.getLastRow()>1)return response({ok:false,message:'Le format peut être modifié avant la première inscription.'});
  e.team=d.team;e.format=d.team===2?'En américaine':'Individuel';layout(sheet,e.team);
  dir.getRange(idx+1,6).setValue(JSON.stringify(e));SpreadsheetApp.flush();return response({ok:true});
 }
 if(toggle&&typeof d.full!=='boolean')return response({ok:false,message:'État invalide.'});
 if(manual&&!validManual(d,e))return response({ok:false,message:'Vérifiez les noms, les repas et le paiement.'});
 if(!manual&&!toggle&&!valid(d,e))return response({ok:false,message:'Données ou version du règlement invalides. Rechargez le formulaire.'});
 if(toggle){
   const limits=book.getSheetByName(LIMITS),index=limits.getDataRange().getValues().findIndex(r=>r[0]===d.event);
   if(index<1)return response({ok:false,message:'Concours absent du classeur.'});
   limits.getRange(index+1,5).setValue(d.full);SpreadsheetApp.flush();
   return response({ok:true});
 }
 const rows=readRows(sheet,d.event,e);
 const existing=rows.find(r=>r[0]===d.id);
 if(existing){if(existing[2]!==d.event||existing[4]==='Annulée'||existing[19]!==d.payment)return response({ok:false,message:'Référence déjà utilisée. Contactez le club.'});return response({ok:true,id:d.id,amount:Math.round(Number(existing[21])*100),payment:d.payment})}

 if(!rule||(!manual&&rule[3]!==true))return response({ok:false,message:'Les inscriptions en ligne sont fermées pour ce concours.'});
 if(!manual&&rule[4]===true)return response({ok:false,message:'Ce concours est complet.'});
 const count=rows.filter(r=>r[2]===d.event&&r[4]!=='Annulée').length;
 if(rule[2]!==''&&(!Number.isInteger(rule[2])||rule[2]<0||count>=rule[2]))return response({ok:false,message:'Le quota de places en ligne est atteint. Contactez l’association.'});
 const participants=d.people.flatMap(p=>FIELDS.map(([k])=>p[k]?literal(p[k]):''));
 while(participants.length<14)participants.push('');
 const meals=e.meals.map(([name,price],i)=>d.meals[i]?name+' × '+d.meals[i]:null).filter(Boolean).join(' / ');
 const record=[d.id,new Date(),d.event,literal(e.title),manual?d.status:STATES[0],...participants,d.payment,meals,totalCents(e,d.meals)/100,'',literal(d.date),manual?'Saisie manuelle – à vérifier':e.team===2?'Pêcheurs 1 et 2 : oui':'Oui',manual?'':e.version];
 sheet.appendRow(indices(e.team).map(i=>record[i]));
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
 const id=request&&request.parameter&&request.parameter.list;
 const catalog={},events={};
 for(const r of book.getSheetByName(LIMITS).getDataRange().getValues().slice(1)){
  if(id&&r[0]!==id)continue;
  const e=definition(r),sh=sheetFor(book,r);if(!e||r[6]===''||r[6]==null||!sh)continue;
  const active=readRows(sh,r[0],e).filter(x=>x[4]!=='Annulée');
  if(id)return response({ok:true,entries:active.map(x=>[publicName(x[6],x[5]),publicName(x[13],x[12])].filter(Boolean))});
  catalog[r[0]]=e;events[r[0]]={opened:r[3]===true,full:r[4]===true,quota:r[2]===''?null:r[2],free:r[2]===''?null:Math.max(0,Number(r[2])-active.length)};
 }
 if(id)return response({ok:false,message:'Concours inconnu.'});
 return response({ok:true,catalog,events});
 }catch(err){return response({ok:false,message:'Catalogue indisponible.'})}
}

function onOpen(){
 SpreadsheetApp.getUi().createMenu('Concours').addItem('Définir le mot de passe Admin','choisirMotDePasse').addItem('Télécharger config.js pour le site','telechargerConfiguration').addToUi();
}
function choisirMotDePasse(){
 const ui=SpreadsheetApp.getUi();
 const result=ui.prompt('Accès Admin du site','Saisissez le mot de passe privé à utiliser pour les concours.',ui.ButtonSet.OK_CANCEL);
 if(result.getSelectedButton()!==ui.Button.OK)return;
 const value=result.getResponseText().trim();
 if(!value){ui.alert('Saisissez un mot de passe.');return}
 PropertiesService.getScriptProperties().setProperty('ADMIN_CONCOURS',value);
 ui.alert('Mot de passe enregistré.');
}

function validText(value,max){
 return typeof value==='string' && value.length<=max && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value);
}
function editEvent(directory,line,row,previous,sheet,request){
 const v=request.details||{};
 if(previous.version!==request.version)return response({ok:false,message:'Ce concours a changé. Rechargez la page.'});
 if(!okString(v.title,100)||!okString(v.place,160)||!okString(v.date,100)||
    !validText(v.start,250)||!validText(v.hours,1500)||!validText(v.rulesText,8000)||
    (previous.rules==='texte'&&!v.rulesText.trim())||![1,2].includes(v.team)||
    !Number.isSafeInteger(v.base)||v.base<0||v.base>10000000||
    (v.quota!==''&&(!Number.isInteger(v.quota)||v.quota<0||v.quota>10000))||typeof v.opened!=='boolean'){
  return response({ok:false,message:'Vérifiez les champs du concours.'});
 }
 if(v.team!==previous.team&&sheet.getLastRow()>1){
  return response({ok:false,message:'Ce concours a déjà des inscriptions. Gardez son format pour enregistrer les autres modifications.'});
 }
 const next={...previous,title:v.title.trim(),place:v.place.trim(),date:v.date.trim(),start:v.start.trim(),
  hours:v.hours.trim(),base:v.base,team:v.team,format:v.team===previous.team?previous.format:(v.team===2?'En américaine':'Individuel'),
  rulesText:v.rulesText.trim(),version:Utilities.getUuid()};
 if(v.team!==previous.team)layout(sheet,v.team);
 directory.getRange(line,2,1,5).setValues([[literal(next.title),v.quota,v.opened,row[4]===true,JSON.stringify(next)]]);
 SpreadsheetApp.flush();return response({ok:true});
}
function telechargerConfiguration(){
 const ui=SpreadsheetApp.getUi();
 const url=ScriptApp.getService().getUrl();
 if(!url||!/^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?macros\/s\/[\w-]+\/exec$/.test(url)){
  ui.alert('Déployez d’abord ce projet de concours comme application Web, puis rouvrez ce menu.');return;
 }
 const settings={endpoint:url,openRules:SETTINGS.openRules,openVersion:SETTINGS.openVersion};
 const file='const SETTINGS = '+JSON.stringify(settings,null,2)+';';
 const html='<p>Publiez ce fichier à la racine du site GitHub, à la place du fichier config.js.</p><p><a download="config.js" href="data:text/javascript;charset=utf-8,'+encodeURIComponent(file).replace(/"/g,'%22')+'">Télécharger config.js</a></p>';
 ui.showModalDialog(HtmlService.createHtmlOutput(html).setWidth(380).setHeight(145),'Connexion au classeur des concours');
}
