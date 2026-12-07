# AAPPMA Gundershoffen — gestion des concours

## Mise en service

1. Dans le Google Sheets de vos concours, ouvrez Extensions → Apps Script. Remplacez Code.gs par le fichier organisation/Code.gs fourni. Enregistrez, sélectionnez installer et exécutez cette fonction. Elle crée un véritable onglet « Inscrits · … » par concours.
2. Rechargez le classeur puis choisissez Concours → Définir le mot de passe Admin. Si ADMIN_CONCOURS est déjà configuré, le mot de passe existant fonctionne. Ce mot de passe reste chez Google. Le bouton ⚙ en haut à droite ouvre la connexion.
3. Déployez le script comme application Web (exécution en tant que propriétaire, accès Tout le monde). En cas de mise à jour, sélectionnez Gérer les déploiements → Modifier → Nouvelle version. Gardez le config.js déjà connecté sur GitHub. Si la connexion est vide, ouvrez le menu Concours → Télécharger config.js pour le site dans le classeur. Publiez le fichier téléchargé à la racine du dépôt.
4. Sur GitHub, publiez index.html, les fichiers .js, style.css et le dossier assets entier à la racine du site Pages. Après installation, ouvrez un concours dans le classeur en cochant Ouvert dans la feuille Concours, si nécessaire.

## Au quotidien

Chaque inscription est écrite dans l’onglet de son épreuve. Ajustez le statut directement dans cet onglet : À vérifier, Confirmée ou Annulée. Une annulation libère une place. La feuille Concours sert aux paramètres. Le quota se compte en inscriptions, donc en personnes pour l’individuel et en équipes pour l’américaine. Une case de quota vide laisse la capacité sans limite.

Dans ⚙, choisissez Ajouter un événement. Indiquez nom, lieu, date, horaires, règlement, format, tarif et capacité. La création ouvre les inscriptions et génère la page du concours, son lien de liste publique et son onglet modifiable dans Sheets. Chaque nouvelle épreuve propose le chèque et le virement. Le règlement saisi est affiché avant l’acceptation. Le tarif s’applique à une inscription complète.

Pour changer le format d’une épreuve avant la première inscription, choisissez le concours dans Admin puis Enregistrer les modifications. La feuille et le formulaire adoptent le nouveau nombre de pêcheurs. Une fois des inscrits présents, utilisez un nouvel événement pour changer de format sans perdre de coéquipiers. Vérifiez que le règlement de l’épreuve correspond au format choisi.

La saisie manuelle et la mention Complet sont également dans Admin. La liste publique affiche uniquement le prénom et l’initiale du nom des participants actifs, regroupés par équipe.

## Passage de l’ancienne version

Faites la mise à jour à un moment sans inscription en cours. Les dossiers déjà présents dans l’ancienne feuille Réservations sont copiés une fois, par référence, dans les onglets correspondants. La feuille commune et les anciennes vues automatiques générées par le script sont masquées et conservées comme archives. Les dossiers suivants sont écrits directement dans les nouveaux onglets. Les corrections de statut s’y font directement. Gardez les en-têtes et leur ordre. Les nouveaux onglets sont identifiés par leur identifiant interne et peuvent être renommés.
