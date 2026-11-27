// Données relevées sur bg3.wiki le 2026-11-27.
// Format d'un élément : [nom anglais, description, type, nom français, { tags, options }].
// Le 5e élément est optionnel. Une option : [nom anglais, nom français, description, [étiquettes]].
(function () {
  const L = (level, features) => ({ level, features });
  const T = (...tags) => ({ tags });
  const FEAT = ['Feat', 'Choisir un don.', 'don', 'Don'];
  const HEARTS = [
    ['Bear Heart', 'Cœur d\'ours', 'En rage : résistance à tous les dégâts sauf psychiques. Action : soin de 1d8 + Constitution, 1 fois par rage.', ['resistance', 'soin']],
    ['Eagle Heart', 'Cœur d\'aigle', 'En rage : Foncer en action bonus, désavantage aux attaques d\'opportunité contre vous. Frappe en piqué : dégâts d\'arme, À terre.', ['mobilite', 'controle']],
    ['Elk Heart', 'Cœur d\'élan', 'En rage : vitesse +4,5 m. Charge en ligne de 9 m : 1d4 + Force, peut mettre À terre.', ['mobilite', 'controle']],
    ['Tiger Heart', 'Cœur de tigre', 'En rage : saut +4,5 m. Attaque jusqu\'à 3 ennemis : moitié des dégâts d\'arme et Saignement.', ['mobilite', 'zone']],
    ['Wolf Heart', 'Cœur de loup', 'En rage : alliés avantagés en mêlée contre les ennemis à 2 m de vous. Hurlement : alliés +3 m de déplacement.', ['allies', 'avantage']],
  ];
  const ASPECTS = [
    ['Aspect of the Beast: Bear', 'Ours', 'Capacité de charge doublée. Avantage aux tests de Force.', ['competences']],
    ['Aspect of the Beast: Chimpanzee', 'Chimpanzé', 'Résistance aux dégâts de chute. Lancer des provisions de camp aveugle la cible.', ['resistance']],
    ['Aspect of the Beast: Crocodile', 'Crocodile', 'Vitesse +3 m sur les surfaces d\'eau. Surfaces glissantes : avantage aux jets de sauvegarde contre À terre.', ['mobilite', 'etats']],
    ['Aspect of the Beast: Eagle', 'Aigle', 'Vision dans le noir à 12 m. Avantage aux tests de Perception.', ['competences']],
    ['Aspect of the Beast: Elk', 'Élan', 'Vous et les alliés à 18 m : +1,5 m de vitesse de déplacement, en permanence.', ['mobilite', 'allies']],
    ['Aspect of the Beast: Honey Badger', 'Ratel', 'Empoisonné, Effrayé ou Charmé au début du tour : 50 % de chance d\'entrer en rage sans dépenser de charge.', []],
    ['Aspect of the Beast: Stallion', 'Étalon', 'Foncer donne des PV temporaires égaux à 2 fois le niveau de Barbare.', ['pvtemp']],
    ['Aspect of the Beast: Tiger', 'Tigre', 'Ajoute encore le modificateur de Force aux jets d\'attaque contre les cibles en Saignement ou Empoisonnées. Maîtrise de Survie.', ['avantage', 'competences']],
    ['Aspect of the Beast: Wolf', 'Loup', 'Vous et les alliés à 18 m ajoutez votre modificateur de Dextérité aux tests de Discrétion.', ['furtivite', 'allies']],
    ['Aspect of the Beast: Wolverine', 'Glouton', 'Attaquer une cible en Saignement ou Empoisonnée lui inflige l\'état Mutilé.', []],
  ];
  const WILD_MAGIC = [
    ['Wild Magic: Bolt of Light', 'Trait de lumière', 'Chaque tour, action bonus : 1d6 radiant à 10 m. Aveugle 1 tour si jet de Constitution raté (DD 12).', ['degats', 'distance']],
    ['Wild Magic: Dark Tendrils', 'Vrilles sombres', 'Créatures à 9 m : 1d12 nécrotique si jet de Constitution raté (DD 12). Vous gagnez 1d12 PV temporaires.', ['zone', 'pvtemp']],
    ['Wild Magic: Intangible Spirit', 'Esprit intangible', 'Chaque tour, action bonus : invoque un flumph à 10 m. Explose en fin de tour : 1d6 force dans 4,5 m.', ['zone', 'invocation']],
    ['Wild Magic: Magic Retribution', 'Représailles magiques', 'Les ennemis qui vous touchent subissent 1d6 dégâts de force.', ['degats']],
    ['Wild Magic: Protective Lights', 'Lumières protectrices', 'Vous et les alliés à 3 m : +1 à la classe d\'armure.', ['ca', 'allies']],
    ['Wild Magic: Teleport', 'Téléportation', 'Chaque tour, action bonus : téléportation vers un espace libre visible à 18 m.', ['teleport']],
    ['Wild Magic: Vine Growth', 'Pousse de lianes', 'Fleurs et lianes dans un rayon de 4,5 m : terrain difficile pour tous sauf vous.', []],
    ['Wild Magic: Weapon Infusion', 'Infusion d\'arme', 'Arme : +1d6 dégâts de force, propriétés Légère et Lancer. Lancée, elle revient en main.', ['degats']],
  ];
  const BOLSTERING = [
    ['Bolstering Magic: Boon', 'Magie stimulante : bienfait', '+1d4 aux jets d\'attaque et aux tests de caractéristique, 10 tours.', ['allies', 'avantage']],
    ['Bolstering Magic: Level 1 Spell Slot', 'Magie stimulante : emplacement de niveau 1', 'Rend 1 emplacement de sort de niveau 1.', ['allies', 'sorts']],
    ['Bolstering Magic: Level 2 Spell Slot', 'Magie stimulante : emplacement de niveau 2', 'Rend 1 emplacement de sort de niveau 2.', ['allies', 'sorts']],
  ];
  const CLEAVER = [
    ['Elemental Cleaver (acid)', 'Acide', '+1d6 dégâts d\'acide.', ['degats']],
    ['Elemental Cleaver (cold)', 'Froid', '+1d6 dégâts de froid.', ['degats']],
    ['Elemental Cleaver (fire)', 'Feu', '+1d6 dégâts de feu.', ['degats']],
    ['Elemental Cleaver (lightning)', 'Foudre', '+1d6 dégâts de foudre.', ['degats']],
    ['Elemental Cleaver (thunder)', 'Tonnerre', '+1d6 dégâts de tonnerre.', ['degats']],
  ];
  window.BG3.classes.push({
    id: 'barbarian', name: 'Barbarian', fr: 'Barbare', color: '#8a3324', source: 'https://bg3.wiki/wiki/Barbarian',
    primary: 'Force', saves: ['Force', 'Constitution'], subclassLevel: 3, caster: null,
    note: 'Chiffres, types d\'action et effets de Magie sauvage vérifiés sur le texte brut du wiki. Plusieurs noms français ne sont pas confirmés par une source, dont les effets de Magie sauvage.',
    start: { armour: ['Armure légère', 'Armure intermédiaire', 'Boucliers'], weapons: ['Armes simples', 'Armes martiales'] },
    multi: { armour: ['Boucliers'], weapons: ['Armes simples', 'Armes martiales'], skills: null },
    levels: [
      L(1, [['Rage', '1 charge, 10 tours : +2 dégâts en mêlée et au lancer, résistance aux dégâts physiques, avantage en Force. Aucun sort.', 'bonus', 'Rage', T('degats', 'resistance')],
            ['Rage Charges', '2 charges de rage. Recharge au repos long.', 'ressource', 'Charges de rage'],
            ['Unarmoured Defence', 'Sans armure, ajoute le modificateur de Constitution à la classe d\'armure.', 'passif', 'Défense sans armure', T('ca')]]),
      L(2, [['Reckless Attack', 'Avantage aux jets d\'attaque jusqu\'au prochain tour. Les ennemis ont aussi l\'avantage contre vous.', 'action', 'Témérité', T('avantage')],
            ['Danger Sense', 'Avantage aux jets de sauvegarde de Dextérité, sauf si aveuglé ou neutralisé.', 'passif', 'Sens du danger', T('sauvegardes')]]),
      L(3, [['Rage Charges', '1 charge de rage supplémentaire (3 au total).', 'ressource', 'Charges de rage']]),
      L(4, [FEAT]),
      L(5, [['Extra Attack', 'Une attaque gratuite supplémentaire après une attaque à mains nues ou avec une arme.', 'passif', 'Attaque supplémentaire', T('attaques')],
            ['Fast Movement', 'Vitesse +3 m sans armure lourde.', 'passif', 'Déplacement rapide', T('mobilite')]]),
      L(6, [['Rage Charges', '1 charge de rage supplémentaire (4 au total).', 'ressource', 'Charges de rage']]),
      L(7, [['Feral Instinct', '+3 à l\'initiative. Vous ne pouvez pas être surpris.', 'passif', 'Instinct sauvage', T('initiative')]]),
      L(8, [FEAT]),
      L(9, [['Brutal Critical', 'Sur un coup critique, lance 1 dé de dégâts supplémentaire en plus du dé critique normal.', 'passif', 'Critique brutal', T('critique')],
            ['Rage Damage', 'Le bonus de dégâts de Rage passe de +2 à +3.', 'passif', 'Dégâts de rage', T('degats')]]),
      L(10, []),
      L(11, [['Relentless Rage', 'À 0 PV pendant la rage, revient à 1 PV. Une fois par repos court.', 'passif', 'Rage implacable', T('reposcourt')]]),
      L(12, [FEAT, ['Rage Charges', '1 charge de rage supplémentaire (5 au total).', 'ressource', 'Charges de rage']]),
    ],
    subclasses: [
      { id: 'berserker', name: 'Berserker', fr: 'Berserker', source: 'https://bg3.wiki/wiki/Berserker', levels: [
        L(3, [['Frenzy', 'Remplace Rage : mêmes bonus, 10 tours. Donne Attaque frénétique, Projection enragée et une attaque d\'arme improvisée en action bonus.', 'bonus', 'Frénésie', T('degats', 'resistance', 'attaques')],
              ['Frenzied Strike', 'Une attaque de mêlée avec l\'arme équipée, une fois par tour. Chaque usage : -1 aux jets d\'attaque (Tension frénétique).', 'bonus', 'Attaque frénétique', T('attaques')],
              ['Enraged Throw', 'Lance un objet ou une créature jusqu\'à 18 m. La cible tombe À terre, sans jet de sauvegarde.', 'bonus', 'Projection enragée', T('controle')]]),
        L(6, [['Mindless Rage', 'En frénésie, vous ne pouvez pas être Charmé ni Effrayé. Apaisement des émotions n\'arrête plus la rage.', 'passif', 'Rage aveugle', T('etats')]]),
        L(10, [['Intimidating Presence', 'Effraie un ennemi à 9 m pendant 2 tours. Jet de sauvegarde de Sagesse. Peut être prolongé.', 'action', 'Présence intimidante', T('controle')]]),
      ] },
      { id: 'wildheart', name: 'Wildheart', fr: 'Cœur sauvage', source: 'https://bg3.wiki/wiki/Wildheart', levels: [
        L(3, [['Bestial Heart', 'Choisir 1 cœur bestial. Chacun donne une rage spéciale. Changeable à chaque niveau.', 'choix', 'Cœur bestial', { options: HEARTS }],
              ['Speak with Animals', 'Comprend les bêtes et leur parle. Recharge au repos long.', 'action', 'Communication avec les animaux', T('sorts')]]),
        L(6, [['Animal Aspect', 'Choisir 1 aspect de la bête.', 'choix', 'Aspect de la bête', { options: ASPECTS }]]),
        L(8, [['Land\'s Stride: Difficult Terrain', 'Le terrain difficile ne vous ralentit plus.', 'passif', 'Traversée des terrains : terrain difficile', T('mobilite')]]),
        L(10, [['Animal Aspect', 'Choisir 1 aspect supplémentaire.', 'choix', 'Aspect de la bête', { options: ASPECTS }]]),
      ] },
      { id: 'wild-magic', name: 'Wild Magic', fr: 'Magie sauvage', source: 'https://bg3.wiki/wiki/Wild_Magic_(barbarian_subclass)', levels: [
        L(3, [['Rage: Wild Magic', 'Remplace Rage : 1 charge, entre en rage et déclenche 1 effet de magie sauvage aléatoire. L\'effet dure jusqu\'à la fin de la rage.', 'bonus', 'Rage : Magie sauvage', { tags: ['degats', 'resistance'], options: WILD_MAGIC }],
              ['Magic Awareness', 'Toutes les créatures à 3 m gagnent +1d4 aux jets de sauvegarde, 1 tour. Recharge au repos court.', 'bonus', 'Conscience magique', T('sauvegardes', 'allies', 'reposcourt')]]),
        L(6, [['Bolstering Magic', 'Vous ou un allié au contact recevez 1 effet au choix. Chaque effet : 1 fois par repos long.', 'action', 'Magie stimulante', { tags: ['allies'], options: BOLSTERING }]]),
        L(9, [['Bolstering Magic: Level 3 Spell Slot', 'Vous ou un allié récupérez 1 emplacement de sort de niveau 3. Repos long.', 'action', 'Magie stimulante : emplacement de niveau 3', T('allies', 'sorts')]]),
        L(10, [['Unstable Backlash', 'En rage, après des dégâts subis ou un jet de sauvegarde raté : un nouvel effet de magie sauvage remplace l\'effet actuel.', 'réaction', 'Contrecoup instable', { options: WILD_MAGIC }]]),
      ] },
      { id: 'giant', name: 'Giant', fr: 'Géant', source: 'https://bg3.wiki/wiki/Giant_(barbarian_subclass)', levels: [
        L(3, [['Giant\'s Rage', 'Remplace Rage : 1 charge, entre en rage et grandit. Les lancers doublent le bonus de dégâts de rage.', 'bonus', 'Rage de géant', T('degats', 'resistance')],
              ['Vaprak\'s Greed', 'Capacité de charge augmentée d\'un quart.', 'passif', 'Avidité de Vaprak'],
              ['Thaumaturgy', 'Sort mineur : avantage aux tests d\'Intimidation et de Représentation.', 'action', 'Thaumaturgie', T('sorts', 'competences')]]),
        L(5, [['Boot of the Giants', 'Coup de pied qui repousse une cible au contact. Test d\'Athlétisme opposé. Dégâts contondants à mains nues. Poids maximal doublé par rapport à Pousser.', 'bonus', 'Botte des géants', T('poussee')]]),
        L(6, [['Elemental Cleaver', 'En rage, sans coût d\'action : l\'arme inflige +1d6 dégâts du type choisi et gagne la propriété Lancer. Lancée, elle revient en main.', 'passif', 'Couperet élémentaire', { tags: ['degats'], options: CLEAVER }]]),
        L(10, [['Mighty Impel', 'En rage : lance une créature ou un objet de taille Moyenne ou plus petite jusqu\'à 9 m.', 'bonus', 'Projection puissante', T('poussee')]]),
      ] },
    ],
  });
})();
