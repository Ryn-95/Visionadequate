import type { Product } from "./products";

export type RentalGroup = {
  key: Product["category"];
  slug: string;
  label: string;
  inlineLabel: string;
  title: string;
  summary: string;
  advice: [string, string][];
  selection: string[];
  example: string;
  next: Product["category"][];
};

export const groups: RentalGroup[] = [
  {
    key: "cameras", slug: "cameras-appareils-photo", label: "Caméras et appareils photo",
    inlineLabel: "caméras et appareils photo",
    title: "Location de caméra et d’appareil photo",
    summary: "Comparez les boîtiers Sony plein format, les caméras de poche DJI et les modèles Insta360 pour filmer en mouvement.",
    advice: [
      ["Photo et vidéo le même jour", "Pour alterner portraits et séquences filmées, le Sony A7 IV associe un capteur de 33 Mpx à la vidéo 4K. Sur un mariage, un zoom 24–70 mm permet de passer du groupe aux mariés sans changer d’optique."],
      ["FX3 ou A7S III pour un tournage ?", "Pour une équipe qui travaille surtout en vidéo, partez sur la FX3. Si vous préférez cadrer au viseur et filmer en faible lumière, regardez aussi l’A7S III. Les deux boîtiers acceptent les optiques Sony E."],
      ["Filmer en marchant", "L’Osmo Pocket 3 se tient à une main. Pour choisir le cadre après la prise, l’Insta360 X3 enregistre une vue à 360°. Prévoyez le temps de recadrage au montage."],
    ],
    selection: ["sony-a7iv", "sony-24-70-gm-ii", "dji-mic-2"], example: "Interview en plan fixe avec deux intervenants",
    next: ["objectifs", "stabilisation", "audio"],
  },
  {
    key: "objectifs", slug: "objectifs-photo", label: "Objectifs photo et vidéo",
    inlineLabel: "objectifs",
    title: "Location d’objectifs photo et vidéo",
    summary: "Choisissez votre objectif selon la monture de votre boîtier, le recul disponible et la distance au sujet. Comparez les tarifs Sony, Sigma, Canon et Panasonic.",
    advice: [
      ["Vérifiez la monture", "Les zooms Canon RF, Panasonic Lumix S et Sony E ne se montent pas directement sur les mêmes boîtiers. Le Sigma 24–70 du parc est en Sony E. Pour le Sigma 70–200, faites vérifier la monture de l’exemplaire. En cas de doute, précisez le modèle exact de votre appareil."],
      ["Un intérieur avec peu de recul", "Le 16–35 mm permet de varier la largeur du cadre sans se déplacer. Pour un point de vue encore plus large ou une scène nocturne, comparez-le au 14 mm f/1,8. Pensez à garder les visages loin des bords."],
      ["Une cérémonie à distance", "Pour les groupes et les portraits rapprochés, privilégiez le 24–70 mm. Si vous devez rester au fond de la salle pendant les échanges, le 70–200 mm permet de cadrer un visage sans traverser l’allée."],
    ],
    selection: ["sigma-24-70-dg-dn-ii-art", "sony-16-35-gm"], example: "Grand-angle et zoom standard pour une cérémonie avec votre boîtier Sony E",
    next: ["cameras", "accessoires", "stabilisation"],
  },
  {
    key: "eclairage", slug: "eclairage-photo-video", label: "Éclairage et flashs",
    inlineLabel: "éclairages",
    title: "Location d’éclairage photo et vidéo",
    summary: "Flash de reportage, lumière continue, tube LED ou boîte à lumière. Distinguez la source lumineuse de ses accessoires avant de composer votre éclairage.",
    advice: [
      ["Portrait au flash", "Le Godox V1 Pro S est une option mobile pour un appareil Sony. Pour un portrait posé avec un flash séparé du boîtier, pensez à vérifier le déclencheur et le support avec l’agence."],
      ["Interview filmée", "Une source continue comme le Litemons LA300R permet de voir les ombres sur le visage avant d’enregistrer. Un PavoTube peut éclairer le fond indépendamment du sujet."],
      ["Diffuser la lumière", "Les softbox et le déclencheur ne produisent pas de lumière. Si vous possédez déjà une source, indiquez sa référence pour vérifier la fixation et les accessoires nécessaires."],
    ],
    selection: ["godox-litemons-l300r", "nanlite-pavotube-ii-30c"], example: "Lumière principale et fond de décor pour une interview",
    next: ["cameras", "audio", "accessoires"],
  },
  {
    key: "stabilisation", slug: "stabilisateur-camera", label: "Stabilisateurs DJI",
    inlineLabel: "stabilisateurs",
    title: "Location de stabilisateur caméra DJI",
    summary: "RS 3 Mini ou RS 3 pour votre hybride Sony, Canon ou Panasonic ? Commencez par additionner le poids du boîtier, de l’objectif et des accessoires fixés dessus.",
    advice: [
      ["RS 3 Mini pour un ensemble léger", "Sa charge utile annoncée atteint 2 kg. Pour suivre un sujet à pied, vérifiez aussi la longueur du zoom et le dégagement de l’écran quand la caméra pivote."],
      ["RS 3 pour un boîtier équipé", "Avec une charge utile annoncée de 3 kg, le RS 3 laisse plus de marge pour une optique lourde. Une cage ou un micro déporte le centre de gravité, même sous la limite de poids."],
      ["Avant le premier plan", "Montez la batterie, la carte et les accessoires que vous utiliserez réellement. Équilibrez les trois axes avant de démarrer et vérifiez à nouveau l’équilibre en changeant d’optique."],
    ],
    selection: ["dji-rs3", "sony-a7iv", "sony-16-35-gm"], example: "Suivi au grand-angle avec un boîtier hybride",
    next: ["cameras", "objectifs", "audio"],
  },
  {
    key: "audio", slug: "micro-cravate", label: "Micros et prise de son",
    inlineLabel: "micros",
    title: "Location de micro cravate et DJI Mic 2",
    summary: "Pour un entretien assis ou deux personnes en mouvement, comparez un micro cravate filaire et un système sans fil à deux émetteurs.",
    advice: [
      ["Une personne face caméra", "Un micro filaire convient si le sujet reste près de l’appareil. Vérifiez le type de prise jack et la longueur nécessaire avant de choisir le câble."],
      ["Deux voix ou un sujet mobile", "Le DJI Mic 2 proposé ici comprend deux émetteurs et un récepteur. Placez un émetteur sur chaque intervenant et faites un essai à la distance prévue pendant le tournage."],
      ["Éviter une prise inutilisable", "Demandez aux intervenants de tourner la tête et de bouger les bras pendant le test. Réécoutez quelques secondes au casque pour repérer les frottements des vêtements."],
    ],
    selection: ["dji-mic-2", "sony-a7siii"], example: "Prise de son à deux voix avec boîtier vidéo, hors objectif",
    next: ["cameras", "eclairage", "objectifs"],
  },
  {
    key: "drones", slug: "drone-dji", label: "Drones DJI",
    inlineLabel: "drones DJI",
    title: "Location de drone DJI Mini",
    summary: "Comparez le DJI Mini 4 Pro et le Mini 5 Pro avec DJI RC 2 pour vos repérages et prises de vues aériennes en extérieur.",
    advice: [
      ["Comparer les deux modèles", "Pour du ralenti en 4K à 60 images par seconde, regardez le Mini 4 Pro. Si votre choix dépend de la radiocommande, la référence Mini 5 Pro du catalogue précise le modèle DJI RC 2."],
      ["Préparer les plans", "Notez les cadrages indispensables, le nombre de prises et les temps de déplacement. Avant le départ, confirmez les batteries, le chargeur et les cartes prévus pour votre durée de tournage."],
      ["Location ou prestation ?", "La location porte sur le matériel seul. Pour confier les images à notre équipe, précisez la date et le lieu dans une demande de prestation. Vérifiez la faisabilité du vol sur le lieu prévu avant de réserver."],
    ],
    selection: ["dji-mini-4-pro", "osmo-pocket-3"], example: "Vues aériennes et images au sol en déplacement",
    next: ["cameras", "accessoires", "stabilisation"],
  },
  {
    key: "accessoires", slug: "accessoires-photo-video", label: "Accessoires de tournage",
    inlineLabel: "accessoires",
    title: "Location d’accessoires photo et vidéo",
    summary: "Filtre ND, trépied, cage et carte mémoire. Retrouvez les accessoires utiles pour compléter votre appareil photo ou votre caméra avant un tournage.",
    advice: [
      ["Exposition en extérieur", "Un filtre ND réduit la lumière qui arrive au capteur et permet de garder une grande ouverture. Vérifiez le diamètre inscrit sur la face avant de votre objectif et la bague nécessaire."],
      ["Maintien et fixation", "Pour la cage SmallRig, communiquez le modèle du boîtier. Si vous utilisez un trépied compact, comptez aussi le poids de l’objectif et des accessoires montés."],
      ["Stockage vidéo", "Pour choisir le nombre de cartes, partez du débit de votre réglage vidéo et de la durée de prise de vue. Vérifiez le format accepté par le boîtier et prévoyez une copie avant la restitution."],
    ],
    selection: ["cage-sony-a7iv", "carte-sd-angelbird-128"], example: "Fixations et stockage pour votre A7 IV",
    next: ["cameras", "objectifs", "audio"],
  },
];

export const groupPath = (group: RentalGroup) => `/location/${group.slug}`;
export const groupFor = (key: Product["category"]) => groups.find(group => group.key === key);
