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
