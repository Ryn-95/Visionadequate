# Location et prestations sur Vision Adéquate

## Sources et édition

L’application utilise l’App Router de Next.js 16.5.3 et npm. Utiliser Node 24 et le verrou du dépôt. Lire la documentation embarquée dans node_modules/next/dist/docs avant de changer une API.

- Le parc de 38 références vient de `src/data/products.ts`. Un seul enregistrement par identifiant stable. Le nom, les variantes de recherche, le tarif **par jour frais inclus**, la part de frais, le statut, les images, la monture et le contenu établi alimentent les pages et le devis. Les notices documentent les caractéristiques. Elles ne prouvent aucun contenu de valise.
- Dans `src/lib/rental.ts`, les états explicites priment sur la disponibilité générique. Un statut temporaire exige available=false. La fiche reste ouverte aux demandes pour une autre date. Une version incertaine reçoit check et ne sert pas au calcul des minima. Un statut favorable signifie que les dates restent à confirmer. Aucune synchronisation de stock.
- Les exemples sont calculés dans rental.ts et `src/lib/pricing.ts`. Deux dates incluses, journée civile en UTC pour le calcul, un jour sans dates, erreur si date isolée ou fin antérieure. Le tarif et les frais sont multipliés par les quantités et la durée. Ne jamais rajouter les frais au total. Valider fiscalité, dépôt, assurances, livraison et conditions de week-end sur devis. Voir les documents publics dans `public/documents` et leurs redirections dans next.config.mjs.
- `src/context/CartContext.tsx` récupère les identifiants et quantités des anciens paniers et réapplique les données du catalogue. Les dates et filtres restent dans l’onglet. Sans stockage, conserver le même onglet et éviter de recharger. Les messages et le PDF sont préparés sur le terminal.
- `src/lib/seo.ts` regroupe l’identité et les données structurées. La location utilise Product, Offer, la valeur GoodRelations LeaseOut et un UnitPriceSpecification pour un DAY. Aucun stock déduit ni promesse de résultat enrichi. La grille de prestations et sa FAQ restent indépendantes du matériel.

### Ajouter une référence

1. Vérifier l’exemplaire, sa monture, son état, les tarifs et les photos autorisées. Renseigner une entrée de products avec id égal au slug, une catégorie existante, la sous-famille et les chemins publics exacts, casse incluse. Réserver included aux pièces confirmées. Ne jamais renommer une URL pour une correction de libellé.
2. Ajouter un conseil et des alternatives dans `src/data/productAdvice.ts`. Vérifier les montures, le recul, les consommables et les limites. Vérifier aussi les sélections de famille dans `src/data/rentals.ts` et les scénarios de rental.ts. Les variantes incertaines restent hors recommandations automatiques.
3. Vérifier la fiche dans la liste, la famille, le sitemap et le devis, y compris prix, image principale, miniatures, URL sociale, estimation multi-jours et PDF. Une disparition définitive exige de revoir les paniers, les références croisées et les anciennes URL. Redirection uniquement vers un véritable équivalent.

### Ajouter une famille

Vérifier une intention différente, plusieurs références adaptées et une aide au choix propre. Sinon enrichir le sélecteur ou la section existante. Ajouter la clé au type de catégorie, au libellé SEO et aux filtres puis créer son groupe et sa sélection dans rentals.ts. Renseigner inlineLabel pour la phrase de l’agence. Contrôler les cartes et liens dans RentalLinks, la route dynamique, son HTML initial et le sitemap. Les sept familles actuelles couvrent boîtiers et caméras, objectifs, son, lumière, stabilisation, drones et accessoires. Aucun découpage par commune ou combinaison de filtres.

## Exploration

Le sitemap contient 51 URL sur https://www.visionadequate.fr avec l’accueil, le catalogue, les sept familles, les 38 fiches, le préparateur, les tarifs, le portfolio et le mariage. Les exemples de budget et les conditions sont accessibles en HTML initial. Les fragments #interview, #nuit, #mouvement, #selection, #choix et #retrait ciblent des sections. Pas de date de modification artificielle.

L’accueil présente un accès principal au catalogue. Dans « L’Agence », les sept liens de catégories sont visibles dans le paragraphe dès le HTML initial. Sous la sélection technique, « Exemple de budget matériel » ouvre le détail du matériel et des prix. « Interview à deux » mène directement au comparateur. Dans le catalogue, les mêmes guides sont accessibles par « Guides ». Les volets HTML fonctionnent au clavier et sans JavaScript. La navigation vers /#retrait ouvre les conditions, y compris depuis une autre page. Les tests check et browser couvrent les destinations et l’ouverture de ces volets.

Le devis personnel reste accessible et explorable avec noindex, follow, hors sitemap. Les PDF sont des documents annexes. Recherche, marque, monture, prix, tri, vue, dates et panier n’engendrent pas de liens à paramètres. Les paramètres externes tels que les UTM n’altèrent pas le contenu canonique. Les combinaisons sans résultat proposent une réinitialisation. Une route produit inconnue doit rendre 404. La protection de préversion relève de Vercel. Ne jamais soumettre ce domaine ou propager son en-tête noindex à la production.

## Recette reproductible

Dans un premier terminal à la racine du dépôt, lancer les commandes suivantes.

```sh
npm ci
npm run inventory
npm run lint
npm run build
npx tsc --noEmit
npm start -- --hostname 127.0.0.1 --port 3197
```

Dans un second terminal, installer Chromium pour Playwright si besoin ou définir CHROMIUM vers son exécutable. BASE_URL permet de changer le port local. EVIDENCE est un dossier privé facultatif hors dépôt pour les PDF fictifs et captures.

```sh
npx playwright install chromium
npm run check
npm run pilot
npm run browser
```

Le prébuild valide les références et les images. La commande check contrôle aussi les erreurs provoquées sur des copies des données, les montants dérivés, le HTML, le graphe, les ancres et les PDF. Pilot vérifie les trois parcours Sony. Browser ajoute les formats d’écran, les cas limites et les événements. Aucun message à envoyer. Examiner les PDF générés, les montures et les fiches à vérifier avant livraison.

La mesure de test dans `src/lib/events.ts` fonctionne seulement sur localhost ou 127.0.0.1 avec le marqueur de session va:test égal à 1. Elle émet va:measure en mémoire et ne transmet rien. Une vue par référence et un début de devis par session. Un clic de contact ou un PDF ne confirme ni réception ni réservation. Ne connecter un outil ou un traitement de données qu’après accord.

## Références techniques

- [Liens explorables](https://developers.google.com/search/docs/crawling-indexing/links-crawlable?hl=fr) et [filtres](https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation?hl=fr)
- [BusinessFunction](https://schema.org/BusinessFunction), [Unité tarifaire](https://schema.org/UnitPriceSpecification) et [règles Google pour les produits](https://developers.google.com/search/docs/appearance/structured-data/product?hl=fr)
- [Plan de site](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap?hl=fr) et [fonctionnalités IA](https://developers.google.com/search/docs/appearance/ai-features?hl=fr)
