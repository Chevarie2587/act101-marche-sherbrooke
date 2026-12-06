# Banque à trouvailles - Sherbrooke

Site vitrine et réservation de démonstration - HTML, CSS, JavaScript, Three.js et Vite.

## Démarrer sur Windows / VS Code
1. Installer Node.js 22 LTS (22.12 ou plus récent).
2. Extraire complètement le ZIP.
3. Dans VS Code : Fichier > Ouvrir un dossier > sélectionner le dossier contenant package.json.
4. Terminal > Nouveau terminal :

```sh
npm install
npm run dev
```

Ouvrir l’adresse locale affichée. Garder le terminal ouvert; Ctrl+C pour arrêter.
Ne pas double-cliquer sur index.html. Une connexion Internet est nécessaire pour
installer les dépendances; aucune police distante ni CDN ne sont utilisés ensuite.
Si PowerShell bloque npm.ps1, utiliser Command Prompt ou npm.cmd à la place de npm.

## Typographie
Figtree est fournie localement dans `public/fonts`, en version variable WOFF2.
Source : https://www.erikdkennedy.com/projects/figtree.html.
Sa licence SIL Open Font License est incluse dans `public/fonts/OFL-Figtree.txt`.

## Contenus à remplacer
Adresse du bâtiment : 93, rue Wellington Nord, Sherbrooke.
Téléphone fictif : 819 555-0100. Courriel demandé : contact@banqueatrouvailles.ca.
Les kiosques permanents portent des noms d’entreprises sherbrookoises réelles,
avec des présences fictives pour le projet. Aucun partenariat ni aucune réservation
réelle avec ces entreprises ne sont annoncés. Horaires et événements à confirmer.
Tous les kiosques de la mezzanine sont à 100 $ par jour, hors taxes, contre un tarif dès 200 $ au rez-de-chaussée.
Le paramètre `#/reservation?niveau=1` ouvre la réservation sur la mezzanine.
Les informations de stationnement renvoient à la SDC : https://www.notrecentro.com/venir-au-centre-ville/.
Sources des noms : https://www.notrecentro.com/carte/,
https://appalaches.leslibraires.ca/nos-librairies et
https://www.lesmels.quebec/qui-sont-les-mels/.
L’image est une illustration d’ambiance fournie; vérifier les droits avant diffusion publique.

## Construire et remettre
```sh
npm run build
npm run preview
```
`dist/` est le site construit, à servir par HTTP ou héberger comme site statique.
Les routes avec # évitent de configurer une réécriture serveur.

## Vue consommateurs et fiches publiques

- `#/` : choix entre découvrir et vendre.
- `#/marche` : permanents, exposants à la date de visite et filtres par catégorie.
- Le choix `3D / Liste` conserve les filtres et la date de visite. En 3D, cliquer sur un kiosque affiche la fiche à droite; en Liste, cliquer sur une entreprise ouvre sa fiche avec le plan. Le plan revient à la liste si WebGL est indisponible.
- Dans la vue consommateurs, les bulles montrent les noms des entreprises et masquent les kiosques sans exposant. La sélection cadre le kiosque de face selon son orientation, avec un zoom rapproché. Le bouton de recentrage rétablit la vue d'ensemble.
- Le mobilier est schématique et varie par catégorie : livres, café, boulangerie, fleurs et plantes, vêtements, soins, artisanat et services. Les kiosques ponctuels reprennent la catégorie de la fiche enregistrée lors de la réservation.
- `#/exposer` : présentation du lieu et accès à la réservation.
- Cliquer sur une entreprise ouvre le plan 3D avec son kiosque sélectionné et sa fiche à droite. Les kiosques permanents sont consultables dans cette vue et restent non réservables dans le parcours exposant.
- Les exposants du jour proviennent des réservations locales actives à la date choisie. Les anciennes réservations sans fiche restent lisibles et affichent les informations disponibles.
- Une réservation conserve une fiche `profil` : description, produits, catégorie, site, Instagram, Facebook, logo et photo. Le nom personnel, le courriel et le téléphone ne sont pas affichés aux visiteurs.
- Les images JPG, PNG et WebP sont limitées à 4 Mo à l'import puis redimensionnées et compressées dans le navigateur. Les visuels et fiches restent dans le stockage local du prototype, sans serveur partagé.

Les descriptions sont résumées, les produits sont des exemples de leurs offres et les emplacements dans la banque sont fictifs. Informations vérifiées le 5 décembre 2026. Les logos sont affichés lorsqu'ils sont disponibles, sans en inventer pour les autres entreprises.

| Entreprise | Source officielle |
| --- | --- |
| Librairie Appalaches | https://appalaches.leslibraires.ca/ |
| Brûleries Faro | https://bruleriesfaro.com/ |
| Les Vraies Richesses | https://vraiesrichesses.com/ |
| Blôma fleuriste | https://www.blomafleuriste.com/ |
| Atelier Voyageur | https://ateliervoyageur.com/ et https://www.notrecentro.com/decouvrir/atelier-voyageur/ |
| Boutique Joséphine | https://www.josephinemaison.com/ |
| Belle et Rebelle Sherbrooke | https://www.belleetrebellesherbrooke.ca/fr |
| Librairie Les Deux Soeurs | https://www.librairielesdeuxsoeurs.com/ |
| Cordonnerie Tremblay | https://www.cordonnerietremblay.com/blank-1 |
| Atelier Moonday | https://www.moonday.ca/pages/ateliermoonday |
| Les Mels | https://www.lesmels.quebec/ |

Les URL exactes des visuels sont conservées dans `public/entreprises/sources.json`. Les photos et marques appartiennent à leurs titulaires respectifs.
Pour remettre le code : inclure src, public, index.html, package.json, README.md,
.gitignore et le package-lock.json créé par npm install. Exclure node_modules.
Avec un verrou présent, npm ci permet une réinstallation reproductible.
Le ZIP initial ne contient pas de verrou, car npm n’a pas été exécuté ici.

Documentation : https://threejs.org/ et https://vite.dev/

L’image `public/wellington-3d.png` de la page de bienvenue est un rendu transparent du modèle existant de la rue Wellington. L’option `firstRowOnly` de `createExterior` retire la rangée opposée et les voitures pour dégager la banque au centre. Le plan interactif conserve le quartier complet.

Le lien « Choisir un kiosque à deux » ouvre la réservation avec le partage précoché. L’option est aussi disponible dans le récapitulatif après le choix d’un kiosque. Une réservation partagée conserve le tarif total du kiosque et un seul contact, avec une fiche publique pour chaque entreprise. Le nom et la fiche de la deuxième entreprise sont requis uniquement si le partage est activé. Les deux fiches apparaissent côté consommateurs et partagent le même emplacement; la réservation bloque le kiosque entier aux dates choisies. Le prix et les équipements ne sont pas doublés, et aucun paiement séparé n’est effectué. Les anciennes réservations individuelles restent compatibles.

La sélection d’un kiosque réservable reprend le cadrage de face du mode consommateurs, avec un rapprochement animé adapté à son orientation. Le bouton de réinitialisation revient au niveau choisi dans le filtre. Les animations respectent la préférence de réduction des mouvements.

La programmation dans `src/programming.js` propose six activités du 12 décembre 2026 au 23 janvier 2027 pour la vue consommateurs. Ces dates sont fictives, sans engagement des entreprises illustrées. Les activités à venir sont classées par date de début. Une activité de plusieurs jours reste visible jusqu'à sa dernière journée; les activités terminées sont masquées. La vue producteurs utilise le même carrousel pour présenter quatre idées d'activités à proposer, sans dates : ateliers, dégustations, lancements et rencontres. Le bouton « Proposer une activité » mène à Contact. Les images sont des illustrations d'ambiance ou des photos de produits issues des sources ci-dessus.
