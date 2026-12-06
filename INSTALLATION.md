# Réservations des concours — AAPPMA Gundershoffen

## Mise à jour d’une installation existante

Conservez l’URL /exec du service de réservation des concours figurant dans votre config.js actuel. Copiez le nouveau Code.gs dans ce même projet Apps Script puis choisissez Déployer → Gérer les déploiements → Modifier → Nouvelle version → Déployer. Reportez l’URL dans le nouveau config.js avant de publier les fichiers sur GitHub. Les onglets et colonnes existants sont compatibles.

## Fonctionnement

Les quatre concours utilisent l’inscription en ligne. Après confirmation de l’enregistrement par Google Sheets, le participant obtient les instructions du mode de paiement choisi. Le coupon chèque mentionne le montant, l’ordre, l’adresse postale et la référence. Pour un virement, le site affiche le RIB et le libellé à recopier. L’association rapproche ensuite le paiement avec la réservation. Sans service connecté, le site présente les concours et indique que les inscriptions ne sont pas encore activées.

## Activer le suivi centralisé

Utilisez un nouveau Google Sheets privé dédié aux concours, indépendant de la roulette et des calendriers existants.

1. Dans le nouveau classeur, ouvrez **Extensions → Apps Script**. Copiez le contenu complet de **organisation/Code.gs** dans l’éditeur et enregistrez.
2. Sélectionnez **installer** puis cliquez sur **Exécuter**. Acceptez les autorisations demandées par Google pour ce classeur. Deux onglets apparaissent, **Réservations** et **Concours**.
3. Dans **Concours**, indiquez le quota que vous souhaitez proposer sur le site, après déduction des inscriptions déjà prises au téléphone ou sur papier. Le quota se compte en pêcheurs pour avril et en équipes pour l’enduro et l’Open. Par exemple, s’il reste toujours une place à l’emmanchement et cinq au feeder au lancement, saisissez 1 et 5. À l’Open, 14 pêcheurs correspondent à 7 équipes. Une case de quota vide signifie « sans limite ». Cochez **Ouvert** pour chaque épreuve à ouvrir.
4. Dans Apps Script choisissez **Déployer → Nouveau déploiement → Application Web**. Exécuter en tant que propriétaire du script et autoriser l’accès à **Tout le monde** (accès anonyme). Copiez l’URL publiée terminant par **/exec**.
5. Dans **config.js**, collez cette URL entre les apostrophes de la propriété **endpoint**. Le site affichera le bouton **Enregistrer mon inscription**. Le classeur lui-même reste privé. Seuls les organisateurs auxquels vous donnez accès peuvent consulter les coordonnées et modifier les statuts.

## Publier sur GitHub Pages

Placez **index.html**, **style.css**, **config.js**, **catalogue.js**, **app.js**, **bulletin.js** et tout le dossier **assets** à la racine du dépôt. Le dossier organisation et le présent guide sont destinés à l’organisateur. Aucun fichier de participants ne doit être placé dans le dépôt.

Dans **Settings → Pages**, choisissez **Deploy from a branch**, votre branche de publication (par exemple main) et **/(root)**. Enregistrez. Ouvrez l’adresse de votre site affichée par GitHub et faites un essai depuis un téléphone.

## Vérifier et gérer les demandes

1. Faites une réservation d’essai sur une épreuve ouverte. Testez chaque mode avec des inscriptions fictives. Pour un chèque, vérifiez l’impression du coupon. Pour un virement, vérifiez le RIB et le libellé. Dans le classeur, retrouvez la même référence et le statut **À vérifier**.
2. La demande occupe une place dès son enregistrement. Après réception du chèque ou vérification du virement sur le compte, choisissez **Confirmée** dans la colonne Statut. **Annulée** libère la place. Annulez l’essai avant l’ouverture au public.
3. Utilisez les filtres de Google Sheets pour sélectionner une épreuve, vérifier les paiements et retrouver les repas commandés. Les coordonnées des deux pêcheurs sont inscrites dans la même ligne pour une équipe. Le total inclut les repas en supplément. L’acceptation du règlement et sa version sont conservées.
4. Pour fermer un concours, décochez **Ouvert**. Si vous augmentez ou diminuez son quota, indiquez le total attribué à ce site, demandes déjà reçues comprises. Le serveur vérifie la disponibilité lors de chaque envoi.
5. En cas de coupure pendant un envoi, le pêcheur peut réessayer depuis le même formulaire. La référence empêche un double enregistrement de cette demande. En cas de doute après fermeture de la page, vérifiez le classeur avant de ressaisir.

## Épreuves et règlements

Les quatre règlements se trouvent dans assets. Les fichiers d’origine pour avril et les versions PDF issues des formulaires Word pour l’enduro et l’Open conservent les programmes. Les liens du site ouvrent la partie règlement. Le seul document à envoyer par courrier est le coupon accompagné du chèque.

Le catalogue public et sa copie au début de Code.gs contiennent les événements et les tarifs. Pour une nouvelle saison, modifier les deux copies ensemble, joindre les règlements et changer leurs identifiants de version. Réexécuter installer pour ajouter les nouvelles lignes de paramétrage, puis mettre à jour le déploiement existant dans Apps Script avec une **nouvelle version**. Le simple enregistrement dans l’éditeur ne met pas à jour l’application publiée.

Documentation officielle
- https://docs.github.com/fr/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://developers.google.com/apps-script/guides/web

## Administration et listes des inscrits

Publiez également **gestion.js** à la racine du site. Pour mettre à jour une installation existante, conservez votre URL /exec dans config.js. Remplacez Code.gs dans votre projet, exécutez **installer()** pour ajouter la colonne **Complet** à l’onglet Concours, puis publiez une nouvelle version du déploiement existant.

Dans Apps Script, ouvrez **Paramètres du projet → Propriétés du script**. Ajoutez la propriété **ADMIN_CONCOURS** et donnez-lui pour valeur un mot de passe privé de 20 caractères minimum. Saisissez-le dans le bouton **Administration** du site. Gardez cette valeur hors de GitHub. La connexion dure jusqu’au rechargement de la page ou à la déconnexion.

Choisissez le concours dans le menu. **Marquer complet** bloque immédiatement les nouvelles inscriptions publiques. Retirer la mention rétablit les conditions normales d’ouverture et de quota. L’ajout manuel accepte un pêcheur ou une équipe complète, avec coordonnées facultatives, repas, paiement et statut. Il occupe une place ou une place d’équipe, y compris si le concours est fermé au public. Si le quota numérique est atteint, ajustez-le dans le classeur avant un ajout. Pour ressaisir d’anciens inscrits déjà déduits du quota en ligne, augmentez le quota d’autant avant leur saisie afin de conserver le bon nombre de places disponibles.

Chaque concours dispose d’un lien **Voir les inscrits**, accessible même complet. Les réservations en attente et confirmées figurent dans la liste avec le prénom et l’initiale du nom. Les deux coéquipiers occupent la même ligne. Une annulation dans le tableau retire l’entrée de la liste.
