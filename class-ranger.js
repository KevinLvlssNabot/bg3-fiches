// Données relevées sur bg3.wiki le 2026-11-27.
// Format d'un élément : [nom anglais (identifiant), description, type, nom français, { tags, options }].
// Le 5e élément est optionnel. Une option : [nom anglais, nom français, description, [étiquettes]].
(function () {
  const L = (level, features) => ({ level, features });
  const T = (...tags) => ({ tags });
  const FEAT = ['Feat', 'Choisir un don.', 'don', 'Don'];
  const ENEMIES = [
    ['Bounty Hunter', 'Chasseur de primes', 'Maîtrise d\'Investigation. Les cibles de Frappe piégeuse ont le désavantage à leur jet de sauvegarde.', ['competences', 'controle']],
    ['Keeper of the Veil', 'Gardien du voile', 'Maîtrise d\'Arcanes. Sort gratuit Protection contre le mal et le bien, 1 fois par repos long.', ['competences', 'sorts']],
    ['Mage Breaker', 'Briseur de mages', 'Maîtrise d\'Arcanes. Sort mineur Coup au but : avantage aux jets d\'attaque contre une créature.', ['competences', 'sorts', 'avantage']],
    ['Ranger Knight', 'Chevalier rôdeur', 'Maîtrise d\'Histoire et des armures lourdes.', ['competences', 'maitrises']],
    ['Sanctified Stalker', 'Traqueur sanctifié', 'Maîtrise de Religion. Sort mineur Flamme sacrée : 1d8 dégâts radiants.', ['competences', 'sorts']],
  ];
  const EXPLORER = [
    ['Beast Tamer', 'Dresseur de bêtes sauvages', 'Lance Appel de familier sans emplacement de sort, 1 fois par repos court.', ['invocation', 'sorts']],
    ['Urban Tracker', 'Pisteur urbain', 'Maîtrise d\'Escamotage.', ['competences']],
    ['Wasteland Wanderer: Cold', 'Vagabond des terres désolées : Froid', 'Résistance aux dégâts de froid : dégâts réduits de moitié.', ['resistance']],
    ['Wasteland Wanderer: Fire', 'Vagabond des terres désolées : Feu', 'Résistance aux dégâts de feu : dégâts réduits de moitié.', ['resistance']],
    ['Wasteland Wanderer: Poison', 'Vagabond des terres désolées : Poison', 'Résistance aux dégâts de poison : dégâts réduits de moitié.', ['resistance']],
  ];
  const STYLES = [
    ['Archery', 'Archerie', '+2 aux jets d\'attaque avec les armes à distance.', ['avantage', 'distance']],
    ['Defence', 'Défense', '+1 à la classe d\'armure quand vous portez une armure.', ['ca']],
    ['Duelling', 'Duel', 'Arme de mêlée à une main et aucune arme dans l\'autre : +2 dégâts. Bouclier autorisé.', ['degats']],
    ['Two-Weapon Fighting', 'Combat à deux armes', 'Ajoute le modificateur de caractéristique aux dégâts de l\'attaque de la main secondaire.', ['degats']],
  ];
  const PREY = [
    ['Colossus Slayer', 'Tueur de colosses', '1 fois par tour : +1d8 dégâts d\'arme si la cible est sous son maximum de PV.', ['degats']],
    ['Giant Killer', 'Tueur de géants', 'Réaction : attaque de mêlée quand une créature Grande ou plus, à 1,5 m, vous attaque.', ['attaques']],
    ['Horde Breaker', 'Briseur de hordes', 'Attaque 2 créatures proches l\'une de l\'autre, au corps à corps ou à distance.', ['attaques']],
  ];
  const TACTICS = [
    ['Escape the Horde', 'Échapper à la horde', 'Les attaques d\'opportunité contre vous ont le désavantage.', ['mobilite']],
    ['Steel Will', 'Moral d\'acier', 'Avantage aux jets de sauvegarde contre l\'état Effrayé.', ['etats', 'sauvegardes']],
    ['Multiattack Defence', 'Défense contre les attaques multiples', 'Un ennemi qui vous attaque subit -4 à ses jets d\'attaque suivants contre vous, jusqu\'à son prochain tour.', ['ca']],
  ];
  const COMPANIONS = [
    ['Bear Companion', 'Ours', '19 PV, CA 11. Encaisse les attaques lourdes et attire l\'attention des ennemis avec son rugissement.', []],
    ['Boar Companion', 'Sanglier', '11 PV, CA 11. Traverse le champ de bataille et renverse les ennemis avec sa charge.', ['controle']],
    ['Dire Raven Companion', 'Corbeau sinistre', '13 PV, CA 16. Vole et peut aveugler les ennemis. Maîtrise de Perception.', ['mobilite']],
    ['Wolf Companion', 'Loup', '11 PV, CA 13. Inflige de lourdes blessures et met À terre avec sa morsure. Maîtrise de Discrétion et Perception.', ['controle']],
    ['Wolf Spider Companion', 'Araignée-loup', '10 PV, CA 14. Tire des toiles à distance et empoisonne avec sa morsure. Vision dans le noir.', ['controle', 'distance']],
  ];
  const SWARMS = [
    ['Cloud of Jellyfish', 'Nuée de méduses', 'Au choix : 1d6 dégâts de foudre, cible Choquée (jet de Constitution) ou téléportation.', ['degats', 'teleport']],
    ['Flurry of Moths', 'Nuée de papillons de nuit', 'Au choix : 1d6 dégâts psychiques, cible Aveuglée 1 tour (jet de Constitution) ou téléportation.', ['degats', 'teleport']],
    ['Legion of Bees', 'Légion d\'abeilles', 'Au choix : 1d6 dégâts perforants, cible repoussée de 5 m (jet de Force) ou téléportation.', ['degats', 'poussee', 'teleport']],
  ];
  window.BG3.classes.push({
    id: 'ranger', name: 'Ranger', fr: 'Rôdeur', color: '#3d7050', source: 'https://bg3.wiki/wiki/Ranger',
    primary: 'Dextérité ou Force, puis Sagesse', saves: ['Force', 'Dextérité'], subclassLevel: 3, caster: 'half',
    note: 'Descriptions vérifiées sur le texte brut du wiki, dont Swarmkeeper et Beast Master. Plusieurs noms français ne sont pas confirmés, surtout pour Swarmkeeper.',
    start: { armour: ['Armure légère', 'Armure intermédiaire', 'Boucliers'], weapons: ['Armes simples', 'Armes martiales'] },
    multi: { armour: ['Armure légère', 'Armure intermédiaire', 'Boucliers'], weapons: ['Armes simples', 'Armes martiales'], skills: '1 compétence au choix' },
    levels: [
      L(1, [['Favoured Enemy', 'Choisir 1 ennemi juré.', 'choix', 'Ennemi juré', { options: ENEMIES }],
            ['Natural Explorer', 'Choisir 1 option d\'explorateur-né.', 'choix', 'Explorateur-né', { options: EXPLORER }]]),
      L(2, [['Fighting Style', 'Choisir 1 style de combat.', 'choix', 'Style de combat', { options: STYLES }],
            ['Spellcasting', 'Sagesse. 2 sorts connus au niveau 2, 7 au niveau 11. Les sorts sont toujours préparés.', 'sorts', 'Incantations', T('sorts')]]),
      L(3, []),
      L(4, [FEAT]),
      L(5, [['Extra Attack', 'Une attaque gratuite supplémentaire après une attaque à mains nues ou avec une arme.', 'passif', 'Attaque supplémentaire', T('attaques')]]),
      L(6, [['Favoured Enemy', 'Choisir 1 ennemi juré supplémentaire.', 'choix', 'Ennemi juré', { options: ENEMIES }],
            ['Natural Explorer', 'Choisir 1 option d\'explorateur-né supplémentaire.', 'choix', 'Explorateur-né', { options: EXPLORER }]]),
      L(7, []),
      L(8, [FEAT,
            ['Land\'s Stride: Difficult Terrain', 'Le terrain difficile ne vous ralentit plus.', 'passif', 'Traversée des terrains : terrain difficile', T('mobilite')]]),
      L(9, []),
      L(10, [['Favoured Enemy', 'Choisir 1 ennemi juré supplémentaire.', 'choix', 'Ennemi juré', { options: ENEMIES }],
             ['Natural Explorer', 'Choisir 1 option d\'explorateur-né supplémentaire.', 'choix', 'Explorateur-né', { options: EXPLORER }],
             ['Hide in Plain Sight', 'Hors combat. Tant que vous restez immobile : Invisible et +10 aux tests de Discrétion.', 'action', 'Camouflage naturel', T('furtivite')]]),
      L(11, []),
      L(12, [FEAT]),
    ],
    subclasses: [
      { id: 'hunter', name: 'Hunter', fr: 'Chasseur', source: 'https://bg3.wiki/wiki/Hunter', levels: [
        L(3, [['Hunter\'s Prey', 'Choisir 1 proie du chasseur.', 'choix', 'Proie du chasseur', { options: PREY }]]),
        L(7, [['Defensive Tactics', 'Choisir 1 tactique défensive.', 'choix', 'Tactiques défensives', { options: TACTICS }]]),
        L(11, [['Volley', 'Attaque d\'arme à distance contre toutes les créatures non alliées dans un rayon de 3 m.', 'action', 'Volée', T('zone', 'distance')],
               ['Whirlwind Attack', 'Attaque de mêlée contre tous les ennemis dans un rayon de 2 m. Un jet d\'attaque séparé par cible.', 'action', 'Attaque tourbillonnante', T('zone')]]),
      ] },
      { id: 'beast-master', name: 'Beast Master', fr: 'Maître des bêtes', source: 'https://bg3.wiki/wiki/Beast_Master', levels: [
        L(3, [['Ranger\'s Companion', 'Invoque 1 compagnon animal au choix, à 18 m. Recharge au repos court.', 'action', 'Compagnon du rôdeur', { tags: ['invocation', 'reposcourt'], options: COMPANIONS }]]),
        L(5, [['Companion\'s Bond', 'Le compagnon ajoute son bonus de maîtrise à sa CA et à ses dégâts. Plus de PV et nouvelles capacités.', 'passif', 'Lien du compagnon', T('invocation')]]),
        L(7, [['Exceptional Training', 'Le compagnon peut Foncer, Se désengager et Aider en action bonus.', 'passif', 'Entraînement exceptionnel', T('invocation', 'actions')]]),
        L(11, [['Bestial Fury', 'Tous les compagnons gagnent une attaque supplémentaire. Plus de PV et nouvelles capacités.', 'passif', 'Fureur bestiale', T('invocation', 'attaques')]]),
      ] },
      { id: 'gloom-stalker', name: 'Gloom Stalker', fr: 'Pisteur des ténèbres', source: 'https://bg3.wiki/wiki/Gloom_Stalker', levels: [
        L(3, [['Dread Ambusher', '+3 à l\'initiative. Au premier tour : vitesse +3 m et 1 attaque d\'arme supplémentaire avec +1d8 dégâts.', 'passif', 'Embuscade terrifiante', T('initiative', 'attaques', 'mobilite')],
              ['Dread Ambusher: Hide', 'Se cache avec un test de Discrétion.', 'bonus', 'Embuscade terrifiante : se cacher', T('furtivite')],
              ['Umbral Shroud', 'Devient Invisible si vous êtes dans l\'ombre. Recharge au repos court.', 'action', 'Nuage ombreux', T('furtivite', 'reposcourt')],
              ['Superior Darkvision', 'Voit dans le noir jusqu\'à 24 m.', 'passif', 'Vision dans le noir supérieure'],
              ['Disguise Self', 'Sort toujours préparé. Sort rituel.', 'sorts', 'Déguisement', T('sorts')]]),
        L(5, [['Misty Step', 'Sort toujours préparé.', 'sorts', 'Pas brumeux', T('sorts')]]),
        L(7, [['Iron Mind', 'Maîtrise des jets de sauvegarde de Sagesse et d\'Intelligence.', 'passif', 'Volonté de fer', T('sauvegardes')]]),
        L(9, [['Fear', 'Sort toujours préparé. Demande la concentration.', 'sorts', 'Terreur', T('sorts')]]),
        L(11, [['Stalker\'s Flurry', 'Après une attaque d\'arme ratée, une autre attaque d\'arme gratuite. Une fois par tour.', 'passif', 'Fureur du traqueur', T('attaques')]]),
      ] },
      { id: 'swarmkeeper', name: 'Swarmkeeper', fr: 'Gardien de l\'essaim', source: 'https://bg3.wiki/wiki/Swarmkeeper', levels: [
        L(3, [['Gathered Swarm', 'Choisir 1 essaim, changeable à chaque niveau. 1 fois par tour après une attaque réussie : dégâts, effet spécial ou téléportation.', 'choix', 'Essaim rassemblé', { tags: ['degats', 'teleport'], options: SWARMS }],
              ['Prey\'s Scent', 'L\'essaim inflige des dégâts supplémentaires aux créatures marquées par Marque du chasseur.', 'passif', 'Odeur de la proie', T('degats')],
              ['Mage Hand', 'Sort toujours préparé.', 'sorts', 'Main de mage', T('sorts')],
              ['Faerie Fire', 'Sort toujours préparé.', 'sorts', 'Lueurs féeriques', T('sorts')]]),
        L(5, [['Web', 'Sort toujours préparé.', 'sorts', 'Toile d\'araignée', T('sorts')]]),
        L(7, [['Writhing Currents', '3 charges. Recharge au repos long.', 'ressource', 'Courants grouillants'],
              ['Writhing Tide', '1 charge de Courants grouillants : vitesse de vol de 9 m, 10 tours. Ignore les effets des surfaces.', 'bonus', 'Marée grouillante', T('mobilite')]]),
        L(9, [['Writhing Currents', '1 charge supplémentaire (4 au total).', 'ressource', 'Courants grouillants'],
              ['Gaseous Form', 'Sort toujours préparé.', 'sorts', 'Forme gazeuse', T('sorts')]]),
        L(11, [['Mighty Swarm', 'Dégâts de l\'essaim : 1d8. Effet spécial renforcé : méduses désarment, papillons ralentissent, abeilles mettent À terre. Téléportation : +2 CA pendant 1 tour.', 'passif', 'Essaim puissant', T('degats', 'ca')]]),
      ] },
    ],
  });
})();
