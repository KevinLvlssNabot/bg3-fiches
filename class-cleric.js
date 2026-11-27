// Données relevées sur bg3.wiki le 2026-11-27. Noms français : aidedd.org (termes D&D 5) ou traduction libre.
// Format d'un élément : [nom anglais (identifiant), description, type, nom français, { tags, options } (facultatif)].
// Format d'une option : [nom anglais, nom français, description, [étiquettes]]. Étiquettes : voir tags.js.
(function () {
  const L = (level, features) => ({ level, features });
  const FEAT = ['Feat', 'Choisir un don.', 'don', 'Don'];
  const DS = (spells, extra) => ['Domain Spells', spells, 'sorts', 'Sorts de domaine', Object.assign({ tags: ['sorts'] }, extra)];
  const SL = (n) => ['Spell level ' + n, 'Accès aux sorts de niveau ' + n + '.', 'sorts', 'Sorts de niveau ' + n, { tags: ['sorts'] }];
  const POTENT = ['Potent Spellcasting', 'Ajoute le modificateur de Sagesse aux dégâts des sorts mineurs de Clerc.', 'passif', 'Incantation puissante', { tags: ['degats'] }];
  const PROF = (text) => ['Proficiencies', text, 'passif', 'Maîtrises supplémentaires', { tags: ['maitrises'] }];
  const INTERVENTION = [
    ['Sunder the Heretical', 'Châtiment des hérétiques', '8d10 dégâts radiants à tous les ennemis dans 15 m. Sauvegarde de Sagesse : moitié.', ['zone']],
    ['Arm Thy Servant', 'Armement du serviteur', 'Crée et équipe la Masse du dévot : masse légendaire +3, 1d6 + 3 contondant et 1d8 radiant.', ['degats']],
    ['Opulent Revival', 'Résurrection opulente', 'Ressuscite les compagnons tombés à la moitié de leurs PV. Alliés dans 18 m restaurés comme après un repos long.', ['soin', 'allies']],
    ['Golden Generosity', 'Générosité dorée', 'Fait apparaître un coffre : provisions de camp, potions de soins supérieurs ou suprêmes, 6 à 7 élixirs.', []],
  ];
  const AGES = [['Strength', 'Force'], ['Dexterity', 'Dextérité'], ['Intelligence', 'Intelligence'], ['Wisdom', 'Sagesse'], ['Charisma', 'Charisme']]
    .map(([en, fr]) => ['Knowledge of the Ages: ' + en, 'Savoir ancestral : ' + fr, 'Maîtrise de toutes les compétences de ' + fr + ', jusqu\'au repos long.', ['competences']]);
  const EXPERTISE = [['Arcana', 'Arcanes'], ['History', 'Histoire'], ['Nature', 'Nature'], ['Religion', 'Religion']]
    .map(([en, fr]) => [en, fr, 'Expertise en ' + fr + ' : bonus de maîtrise doublé, même sans maîtrise préalable.', ['competences']]);
  const ACOLYTE = [['Animal Handling', 'Dressage'], ['Nature', 'Nature'], ['Survival', 'Survie']]
    .map(([en, fr]) => [en, fr, 'Maîtrise de la compétence ' + fr + '.', ['competences']]);
  const FURY = [['Cold', 'Froid', 'de froid'], ['Fire', 'Feu', 'de feu'], ['Lightning', 'Foudre', 'de foudre']]
    .map(([en, fr, type]) => ['Divine Strike: ' + en, 'Frappe divine : ' + fr, '+1d8 dégâts ' + type + ' sur une attaque d\'arme, une fois par tour.', ['degats']]);
  const WRATH = [
    ['Wrath of the Storm: Lightning', 'Fureur de l\'ouragan : foudre', '2d8 dégâts de foudre à l\'ennemi qui vous touche. Sauvegarde de Dextérité : moitié.', ['degats']],
    ['Wrath of the Storm: Thunder', 'Fureur de l\'ouragan : tonnerre', '2d8 dégâts de tonnerre à l\'ennemi qui vous touche. Sauvegarde de Dextérité : moitié.', ['degats']],
  ];
  const DEATH_CANTRIPS = [
    ['Bone Chill', 'Frisson d\'os', '1d8 nécrotique à 18 m (jet d\'attaque). La cible ne peut pas être soignée jusqu\'à votre prochain tour.', []],
    ['Bursting Sinew', 'Tendon éclaté', 'Fait exploser un cadavre frais : 1d10 perforant dans 3 m. Sauvegarde de Dextérité : aucun dégât.', ['zone']],
    ['Toll the Dead', 'Glas', '1d12 nécrotique (1d8 si la cible a tous ses PV). Sauvegarde de Sagesse : aucun dégât.', []],
  ];
  window.BG3.classes.push({
    id: 'cleric', name: 'Cleric', fr: 'Clerc', color: '#7d8a94', source: 'https://bg3.wiki/wiki/Cleric',
    primary: 'Sagesse', saves: ['Sagesse', 'Charisme'], subclassLevel: 1, caster: 'full',
    note: 'Sorts de domaine, options et types d\'action vérifiés sur le texte brut du wiki. Warding Flare et Wrath of the Storm : le wiki indique le coût d\'une réaction, sans charges. Les noms français viennent d\'aidedd.org (D&D 5) ou d\'une traduction libre, pas du jeu.',
    start: { armour: ['Armure légère', 'Armure intermédiaire', 'Boucliers'], weapons: ['Armes simples', 'Fléaux', 'Morgensterns'] },
    multi: { armour: ['Armure légère', 'Armure intermédiaire', 'Boucliers'], weapons: ['Fléaux', 'Morgensterns'], skills: '2 compétences (probablement un bug, selon le wiki)' },
    levels: [
      L(1, [['Spellcasting', 'Sagesse. 3 sorts mineurs. Sorts préparés = niveau de Clerc + modificateur de Sagesse (minimum 1).', 'sorts', 'Incantation', { tags: ['sorts'] }]]),
      L(2, [['Channel Divinity', '1 charge. Recharge au repos court ou long. Alimente Renvoi des morts-vivants et la capacité du domaine.', 'ressource', 'Conduit divin', { tags: ['reposcourt'] }],
            ['Turn Undead', '1 charge : fait fuir les morts-vivants dans 9 m pendant 3 tours. Sauvegarde de Sagesse. Prend fin si la cible subit des dégâts.', 'action', 'Renvoi des morts-vivants', { tags: ['controle'] }]]),
      L(3, [SL(2)]),
      L(4, [FEAT, ['Cantrips', '1 sort mineur supplémentaire (4 au total).', 'sorts', 'Sorts mineurs', { tags: ['sorts'] }]]),
      L(5, [['Destroy Undead', 'Un mort-vivant repoussé par Renvoi des morts-vivants subit aussi 4d6 dégâts radiants.', 'passif', 'Destruction des morts-vivants', { tags: ['degats'] }],
            SL(3)]),
      L(6, [['Channel Divinity', '1 charge supplémentaire (2 au total).', 'ressource', 'Conduit divin', { tags: ['reposcourt'] }]]),
      L(7, [SL(4)]),
      L(8, [FEAT]),
      L(9, [SL(5)]),
      L(10, [['Divine Intervention', 'Une seule fois par aventure. Choisir une intervention parmi 4.', 'action', 'Intervention divine', { options: INTERVENTION }],
             ['Cantrips', '1 sort mineur supplémentaire (5 au total).', 'sorts', 'Sorts mineurs', { tags: ['sorts'] }]]),
      L(11, [SL(6)]),
      L(12, [FEAT]),
    ],
    subclasses: [
      { id: 'life-domain', name: 'Life Domain', fr: 'Domaine de la Vie', source: 'https://bg3.wiki/wiki/Life_Domain', levels: [
        L(1, [PROF('Maîtrise des armures lourdes.'),
              ['Disciple of Life', 'Vos sorts de soin rendent 2 + niveau du sort PV supplémentaires.', 'passif', 'Disciple de la vie', { tags: ['soin'] }],
              DS('Bénédiction, Soins.')]),
        L(2, [['Preserve Life', '1 charge de Conduit divin : rend 3 x niveau du personnage PV aux alliés dans 9 m.', 'action', 'Préservation de la vie', { tags: ['soin', 'allies'] }]]),
        L(3, [DS('Aide, Restauration partielle.')]),
        L(5, [DS('Retour à la vie, Lueur d\'espoir.')]),
        L(6, [['Blessed Healer', 'Un sort de soin lancé sur une autre créature vous rend 2 + niveau du sort PV.', 'passif', 'Guérisseur béni', { tags: ['soin'] }]]),
        L(7, [DS('Gardien de la foi, Protection contre la mort.')]),
        L(8, [['Divine Strike: Radiant', 'Attaque d\'arme avec +1d8 dégâts radiants. Une fois par tour.', 'action', 'Frappe divine : radiant', { tags: ['degats'] }]]),
        L(9, [DS('Restauration supérieure, Soins de groupe.')]),
      ] },
      { id: 'light-domain', name: 'Light Domain', fr: 'Domaine de la Lumière', source: 'https://bg3.wiki/wiki/Light_Domain', levels: [
        L(1, [['Warding Flare', 'Impose un désavantage à un attaquant. Sans effet sur les créatures qui ne peuvent pas être aveuglées.', 'réaction', 'Illumination protectrice', { tags: ['resistance'] }],
              DS('Lumière (sort mineur), Mains brûlantes, Lueurs féeriques.')]),
        L(2, [['Radiance of the Dawn', '1 charge de Conduit divin : dissipe les ténèbres magiques. 2d10 + niveau dégâts radiants dans 9 m. Sauvegarde de Constitution : moitié.', 'action', 'Radiance de l\'aube', { tags: ['zone'] }]]),
        L(3, [DS('Sphère de feu, Rayon ardent.')]),
        L(5, [DS('Lumière du jour, Boule de feu.')]),
        L(6, [['Improved Warding Flare', 'Illumination protectrice peut aussi protéger un allié attaqué.', 'réaction', 'Illumination améliorée', { tags: ['resistance', 'allies'] }]]),
        L(7, [DS('Gardien de la foi, Mur de feu.')]),
        L(8, [POTENT]),
        L(9, [DS('Vague destructrice, Colonne de flamme.')]),
      ] },
      { id: 'trickery-domain', name: 'Trickery Domain', fr: 'Domaine de la Duperie', source: 'https://bg3.wiki/wiki/Trickery_Domain', levels: [
        L(1, [['Blessing of the Trickster', 'Donne à une autre créature un avantage aux tests de Discrétion.', 'action', 'Bénédiction de l\'escroc', { tags: ['furtivite', 'allies'] }],
              DS('Charme-personne, Déguisement.')]),
        L(2, [['Invoke Duplicity', '1 charge de Conduit divin : illusion pendant 10 tours (concentration). Avantage aux attaques pour vous et vos alliés à 3 m.', 'action', 'Invocation de réplique', { tags: ['avantage', 'allies'] }]]),
        L(3, [DS('Image miroir, Passage sans trace.')]),
        L(5, [DS('Malédiction, Peur.')]),
        L(6, [['Channel Divinity: Cloak of Shadows', '1 charge de Conduit divin : devient invisible si vous êtes dans une zone obscurcie.', 'action', 'Conduit divin : linceul d\'ombre', { tags: ['furtivite'] }]]),
        L(7, [DS('Porte dimensionnelle, Métamorphose.')]),
        L(8, [['Divine Strike: Poison', 'Attaque d\'arme (corps à corps ou distance) avec +1d8 dégâts de poison. Une fois par tour.', 'action', 'Frappe divine : poison', { tags: ['degats'] }]]),
        L(9, [DS('Domination de personne, Apparence trompeuse.')]),
      ] },
      { id: 'knowledge-domain', name: 'Knowledge Domain', fr: 'Domaine du Savoir', source: 'https://bg3.wiki/wiki/Knowledge_Domain', levels: [
        L(1, [['Blessings of Knowledge', 'Expertise dans 2 compétences au choix parmi 4.', 'choix', 'Bénédictions du savoir', { tags: ['competences'], options: EXPERTISE }],
              DS('Injonction, Sommeil.')]),
        L(2, [['Knowledge of the Ages', '1 charge de Conduit divin : maîtrise de toutes les compétences d\'une caractéristique choisie, jusqu\'au repos long. Les utilisations ne se cumulent pas.', 'action', 'Savoir ancestral', { tags: ['competences'], options: AGES }]]),
        L(3, [DS('Apaisement des émotions, Immobilisation de personne.')]),
        L(5, [DS('Lenteur, Communication avec les morts.')]),
        L(6, [['Read Thoughts', '1 charge de Conduit divin : lit les pensées de certaines créatures pendant un dialogue.', 'action', 'Lecture des pensées', { tags: ['competences'] }],
              ['Speak with Animals', '1 charge de Conduit divin : comprend les bêtes et communique avec elles.', 'action', 'Communication avec les animaux', { tags: ['competences'] }]]),
        L(7, [DS('Confusion, Sphère résiliente d\'Otiluke.')]),
        L(8, [POTENT]),
        L(9, [DS('Domination de personne, Télékinésie.')]),
      ] },
      { id: 'nature-domain', name: 'Nature Domain', fr: 'Domaine de la Nature', source: 'https://bg3.wiki/wiki/Nature_Domain', levels: [
        L(1, [PROF('Maîtrise des armures lourdes.'),
              ['Acolyte of Nature', '1 sort mineur de Druide. 1 maîtrise de compétence au choix parmi 3.', 'choix', 'Acolyte de la nature', { tags: ['sorts', 'competences'], options: ACOLYTE }],
              DS('Communication avec les animaux, Amitié avec les animaux.')]),
        L(2, [['Charm Animals and Plants', '1 charge de Conduit divin : charme les bêtes et les plantes proches.', 'action', 'Charme des animaux et des plantes', { tags: ['controle'] }]]),
        L(3, [DS('Peau d\'écorce, Croissance d\'épines.')]),
        L(5, [DS('Croissance végétale, Tempête de neige.')]),
        L(6, [['Dampen Elements', 'Vous ou un allié subissez des dégâts d\'acide, froid, feu, foudre ou tonnerre : dégâts réduits de moitié.', 'réaction', 'Atténuation des éléments', { tags: ['resistance', 'allies'] }]]),
        L(7, [DS('Domination de bête, Liane avide.')]),
        L(8, [['Divine Strike: Elemental Fury', 'Attaque d\'arme (corps à corps ou distance) avec +1d8 dégâts d\'un élément au choix. Une fois par tour.', 'action', 'Frappe divine : fureur élémentaire', { tags: ['degats'], options: FURY }]]),
        L(9, [DS('Fléau d\'insectes, Mur de pierre.')]),
      ] },
      { id: 'tempest-domain', name: 'Tempest Domain', fr: 'Domaine de la Tempête', source: 'https://bg3.wiki/wiki/Tempest_Domain', levels: [
        L(1, [PROF('Maîtrise des armures lourdes et des armes martiales.'),
              ['Wrath of the Storm', 'Riposte contre un ennemi qui vous touche : 2d8 dégâts, type au choix. Sauvegarde de Dextérité : moitié.', 'réaction', 'Fureur de l\'ouragan', { tags: ['degats'], options: WRATH }],
              DS('Vague tonnante, Nappe de brouillard.')]),
        L(2, [['Destructive Wrath', '1 charge de Conduit divin : vos dégâts de tonnerre ou de foudre sont au maximum.', 'réaction', 'Fureur destructrice', { tags: ['degats'] }]]),
        L(3, [DS('Bourrasque, Fracassement.')]),
        L(5, [DS('Appel de la foudre, Tempête de neige.')]),
        L(6, [['Thunderbolt Strike', 'Vos dégâts de tonnerre ou de foudre peuvent pousser de 3 m une créature de taille Grande ou moins.', 'passif', 'Frappe de l\'éclair', { tags: ['poussee'] }]]),
        L(7, [DS('Liberté de mouvement, Tempête de grêle.')]),
        L(8, [['Divine Strike: Thunder', 'Attaque d\'arme (corps à corps ou distance) avec +1d8 dégâts de tonnerre. Une fois par tour.', 'action', 'Frappe divine : tonnerre', { tags: ['degats'] }]]),
        L(9, [DS('Vague destructrice, Fléau d\'insectes.')]),
      ] },
      { id: 'war-domain', name: 'War Domain', fr: 'Domaine de la Guerre', source: 'https://bg3.wiki/wiki/War_Domain', levels: [
        L(1, [PROF('Maîtrise des armures lourdes et des armes martiales.'),
              ['War Priest Charges', '3 charges. Recharge au repos long.', 'ressource', 'Charges de prêtre de guerre'],
              ['War Priest', 'Après une attaque à mains nues ou avec une arme : 1 charge pour une attaque supplémentaire en action bonus.', 'bonus', 'Prêtre de guerre', { tags: ['attaques', 'actions'] }],
              DS('Faveur divine, Bouclier de la foi.')]),
        L(2, [['Guided Strike', '1 charge de Conduit divin : +10 à votre jet d\'attaque, après le jet.', 'réaction', 'Frappe guidée', { tags: ['avantage'] }]]),
        L(3, [DS('Arme magique, Arme spirituelle.')]),
        L(5, [['War Priest Charges', '1 charge supplémentaire (4 au total).', 'ressource', 'Charges de prêtre de guerre'],
              DS('Esprits gardiens, Aura du croisé.')]),
        L(6, [['War God\'s Blessing', '1 charge de Conduit divin : +10 au jet d\'attaque d\'un allié proche.', 'réaction', 'Bénédiction du dieu de la guerre', { tags: ['avantage', 'allies'] }]]),
        L(7, [DS('Liberté de mouvement, Peau de pierre.')]),
        L(8, [['War Priest Charges', '1 charge supplémentaire (5 au total).', 'ressource', 'Charges de prêtre de guerre'],
              ['Divine Strike: Weapon', 'Attaque avec +1d8 dégâts du type de l\'arme. Une fois par tour.', 'action', 'Frappe divine : arme', { tags: ['degats'] }]]),
        L(9, [DS('Colonne de flamme, Immobilisation de monstre.')]),
        L(11, [['War Priest Charges', '1 charge supplémentaire (6 au total).', 'ressource', 'Charges de prêtre de guerre']]),
      ] },
      { id: 'death-domain', name: 'Death Domain', fr: 'Domaine de la Mort', source: 'https://bg3.wiki/wiki/Death_Domain', levels: [
        L(1, [PROF('Maîtrise des armes martiales.'),
              ['Reaper', 'Vos sorts mineurs de nécromancie à cible unique peuvent viser 1 créature supplémentaire.', 'passif', 'Faucheur'],
              DS('Simulacre de vie, Rayon empoisonné. 1 sort mineur de nécromancie au choix parmi 3.', { options: DEATH_CANTRIPS })]),
        L(2, [['Touch of Death', '1 charge de Conduit divin sur une attaque de corps à corps réussie : 5 + 2 x niveau de Clerc dégâts nécrotiques.', 'réaction', 'Toucher de la mort', { tags: ['degats'] }]]),
        L(3, [DS('Cécité, Rayon affaiblissant.')]),
        L(5, [DS('Animation des morts, Toucher du vampire.')]),
        L(6, [['Inescapable Destruction', 'Vos dégâts ignorent la résistance aux dégâts nécrotiques.', 'passif', 'Destruction inéluctable', { tags: ['degats'] }]]),
        L(7, [DS('Flétrissement, Protection contre la mort.')]),
        L(8, [['Divine Strike: Necrotic', 'Attaque d\'arme (corps à corps ou distance) avec +1d8 dégâts nécrotiques. Une fois par tour.', 'action', 'Frappe divine : nécrotique', { tags: ['degats'] }]]),
        L(9, [DS('Brume mortelle, Contagion.')]),
      ] },
    ],
  });
})();
