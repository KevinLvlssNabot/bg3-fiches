// Données relevées sur bg3.wiki le 2026-11-27.
// Format d'un élément : [nom anglais, description, type, nom français, { tags, options } (facultatif)]. Noms français : termes D&D 5 d'aidedd.org quand ils existent, sinon traduction.
// Format d'une option : [nom anglais, nom français, description, [étiquettes]]. Étiquettes : voir tags.js.
(function () {
  const L = (level, features) => ({ level, features });
  const FEAT = ['Feat', 'Choisir un don.', 'don', 'Don'];
  const SAVANT = (school) => 'Coût divisé par deux pour apprendre les sorts ' + school + ' par parchemin : 25 po par niveau de sort.';
  const SORTS = { tags: ['sorts'] };
  const SL = (n) => ['Spell level ' + n, 'Sorts de niveau ' + n + ' disponibles.', 'sorts', 'Sorts de niveau ' + n, SORTS];
  const STONE_RES = [['Acid', 'acide', 'd\'acide'], ['Cold', 'froid', 'de froid'], ['Fire', 'feu', 'de feu'], ['Lightning', 'foudre', 'de foudre'], ['Thunder', 'tonnerre', 'de tonnerre']]
    .map(([en, fr, type]) => ['Transmuter\'s Stone: ' + en + ' Resistance', 'Pierre du transmutateur : résistance (' + fr + ')', 'Le porteur gagne la résistance aux dégâts ' + type + '.', ['resistance']]);
  const STONES = [
    ['Transmuter\'s Stone: Constitution', 'Pierre du transmutateur : Constitution', 'Le porteur gagne la maîtrise des jets de sauvegarde de Constitution.', ['sauvegardes']],
    ['Transmuter\'s Stone: Darkvision', 'Pierre du transmutateur : vision dans le noir', 'Le porteur voit dans le noir jusqu\'à 18 m.', []],
    ['Transmuter\'s Stone: Speed', 'Pierre du transmutateur : vitesse', 'La vitesse de déplacement du porteur augmente de 3 m.', ['mobilite']],
  ].concat(STONE_RES);
  window.BG3.classes.push({
    id: 'wizard', name: 'Wizard', fr: 'Magicien', color: '#3f5fa8', source: 'https://bg3.wiki/wiki/Wizard',
    primary: 'Intelligence', saves: ['Intelligence', 'Sagesse'], subclassLevel: 2, caster: 'full',
    note: 'Vérifié sur le texte brut du wiki : Chant de lame coûte 1 charge (aucun coût d\'action indiqué), Métamorphe coûte 1 action sans recharge indiquée, Charme instinctif coûte 1 réaction sans recharge. Noms français de Chant de lame non confirmés.',
    start: { armour: [], weapons: ['Dagues', 'Bâtons', 'Arbalètes légères'] },
    multi: { armour: [], weapons: [], skills: null },
    levels: [
      L(1, [['Spellcasting', 'Intelligence. 3 sorts mineurs, 6 sorts appris, puis 2 par niveau. Sorts préparés = niveau de Magicien + modificateur d\'Intelligence. Apprend aussi par parchemin.', 'sorts', 'Incantation', SORTS],
            ['Transcribing scrolls', 'Copie un parchemin de sort de Magicien : 50 po par niveau de sort. Il faut un emplacement de ce niveau, même obtenu par multiclassage.', 'passif', 'Transcription de parchemins', SORTS],
            ['Arcane Recovery', 'Hors combat, restaure des emplacements de sort (niveau 5 max). Charges = niveau de Magicien / 2, arrondi au supérieur. Repos long.', 'action', 'Restauration arcanique', SORTS]]),
      L(2, []),
      L(3, [SL(2)]),
      L(4, [FEAT, ['Cantrips', '1 sort mineur supplémentaire (4 au total).', 'sorts', 'Sorts mineurs', SORTS]]),
      L(5, [SL(3)]),
      L(6, []),
      L(7, [SL(4)]),
      L(8, [FEAT]),
      L(9, [SL(5)]),
      L(10, [['Cantrips', '1 sort mineur supplémentaire (5 au total).', 'sorts', 'Sorts mineurs', SORTS]]),
      L(11, [SL(6)]),
      L(12, [FEAT]),
    ],
    subclasses: [
      { id: 'abjuration-school', name: 'Abjuration School', fr: 'École d\'abjuration', source: 'https://bg3.wiki/wiki/Abjuration_School', levels: [
        L(2, [['Abjuration Savant', SAVANT('d\'abjuration'), 'passif', 'Abjurateur érudit'],
              ['Arcane Ward', 'Chaque sort d\'abjuration ajoute son niveau à la protection (max 2 x niveau de Magicien). Elle bloque autant de dégâts, puis perd 1.', 'passif', 'Protection arcanique', { tags: ['resistance'] }]]),
        L(6, [['Projected Ward', 'Quand un allié proche subit des dégâts, Protection arcanique les réduit de son intensité, puis perd 1 charge.', 'réaction', 'Protection projetée', { tags: ['resistance', 'allies'] }]]),
        L(10, [['Improved Abjuration', 'À chaque repos court, l\'intensité de Protection arcanique augmente de votre niveau de Magicien.', 'passif', 'Abjuration améliorée', { tags: ['resistance', 'reposcourt'] }]]),
      ] },
      { id: 'bladesinging', name: 'Bladesinging', fr: 'Chant de lame', source: 'https://bg3.wiki/wiki/Bladesinging', levels: [
        L(2, [['Bladesong Power', '2 charges pour lancer Chant de lame. Recharge au repos long.', 'ressource', 'Puissance du chant de lame'],
              ['Bladesong', '1 charge, 10 tours : +2 CA, vitesse +3 m, avantage en Acrobaties, +2 aux sauvegardes de Constitution. Impossible en armure intermédiaire ou lourde, ou avec un bouclier.', 'ressource', 'Chant de lame', { tags: ['ca', 'mobilite', 'sauvegardes'] }],
              ['Training in War and Song', 'Maîtrise des armures légères, de Représentation, des dagues, épées longues, rapières, cimeterres, épées courtes et serpes.', 'passif', 'Formation à la guerre et au chant', { tags: ['maitrises', 'competences'] }]]),
        L(5, [['Bladesong Power', '1 charge supplémentaire (3 au total).', 'ressource', 'Puissance du chant de lame'],
              ['Bladesong', 'Le bonus à la CA et aux sauvegardes de Constitution passe à +3.', 'passif', 'Chant de lame', { tags: ['ca', 'sauvegardes'] }]]),
        L(6, [['Extra Attack', 'Une attaque gratuite supplémentaire après une attaque à mains nues ou avec une arme.', 'passif', 'Attaque supplémentaire', { tags: ['attaques'] }]]),
        L(9, [['Bladesong Power', '1 charge supplémentaire (4 au total).', 'ressource', 'Puissance du chant de lame'],
              ['Bladesong', 'Le bonus à la CA et aux sauvegardes de Constitution passe à +4.', 'passif', 'Chant de lame', { tags: ['ca', 'sauvegardes'] }]]),
        L(10, [['Song of Defence', 'Pendant Chant de lame, dépense un emplacement de sort : dégâts subis réduits de 5 par niveau d\'emplacement.', 'réaction', 'Chant de défense', { tags: ['resistance'] }]]),
      ] },
      { id: 'conjuration-school', name: 'Conjuration School', fr: 'École d\'invocation', source: 'https://bg3.wiki/wiki/Conjuration_School', levels: [
        L(2, [['Conjuration Savant', SAVANT('d\'invocation'), 'passif', 'Invocateur érudit'],
              ['Minor Conjuration: Create Water', 'Fait tomber la pluie : éteint les flammes et crée une surface d\'eau. Recharge au repos court.', 'action', 'Invocation mineure : Création d\'eau']]),
        L(6, [['Benign Transposition: Teleport', 'Se téléporte vers un espace libre à 9 m, ou échange sa place avec un allié. Recharge au repos long ou en lançant un sort d\'invocation.', 'action', 'Permutation : Téléportation', { tags: ['teleport'] }]]),
        L(10, [['Focused Conjuration', 'Les dégâts subis ne brisent pas la concentration sur un sort d\'invocation.', 'passif', 'Invocation consciencieuse']]),
      ] },
      { id: 'divination-school', name: 'Divination School', fr: 'École de divination', source: 'https://bg3.wiki/wiki/Divination_School', levels: [
        L(2, [['Divination Savant', SAVANT('de divination'), 'passif', 'Devin érudit'],
              ['Portent', '2 dés aléatoires après chaque repos long. Remplace le dé d\'un jet d\'attaque ou de sauvegarde à 18 m.', 'réaction', 'Présage', { tags: ['avantage'] }]]),
        L(6, [['Expert Divination', '1 dé de Présage supplémentaire. Au repos court, des prophéties à accomplir rendent les dés dépensés.', 'passif', 'Divination experte', { tags: ['avantage', 'reposcourt'] }]]),
        L(10, [['Third Eye: Darkvision', 'Voit dans le noir jusqu\'à 24 m. Recharge au repos long.', 'action', 'Troisième œil : Vision dans le noir'],
               ['Third Eye: See Invisibility', 'Voit les créatures invisibles et peut les révéler aux autres. Recharge au repos long.', 'action', 'Troisième œil : Détection de l\'invisibilité']]),
      ] },
      { id: 'enchantment-school', name: 'Enchantment School', fr: 'École d\'enchantement', source: 'https://bg3.wiki/wiki/Enchantment_School', levels: [
        L(2, [['Enchantment Savant', SAVANT('d\'enchantement'), 'passif', 'Enchanteur érudit'],
              ['Hypnotic Gaze', 'Charme et neutralise une créature : elle ne peut ni agir ni vous attaquer. Prolongeable à chaque tour. Repos long.', 'action', 'Regard hypnotique', { tags: ['controle'] }]]),
        L(6, [['Instinctive Charm', 'Charme un ennemi qui vous attaque : il vise une autre cible si possible. Sauvegarde de Sagesse ; en cas de réussite, la cible est immunisée jusqu\'au repos long.', 'réaction', 'Charme instinctif', { tags: ['controle'] }]]),
        L(10, [['Split Enchantment', 'Les sorts d\'enchantement à 1 cible peuvent viser 2 créatures.', 'passif', 'Partage d\'enchantement']]),
      ] },
      { id: 'evocation-school', name: 'Evocation School', fr: 'École d\'évocation', source: 'https://bg3.wiki/wiki/Evocation_School', levels: [
        L(2, [['Evocation Savant', SAVANT('d\'évocation'), 'passif', 'Évocateur érudit'],
              ['Sculpt Spells', 'Les alliés réussissent leurs jets de sauvegarde contre vos sorts d\'évocation et ne subissent aucun dégât.', 'passif', 'Façonneur de sorts', { tags: ['allies'] }]]),
        L(6, [['Potent Cantrip', 'Une créature qui réussit sa sauvegarde contre un sort mineur subit la moitié des dégâts, sans effet supplémentaire.', 'passif', 'Sort mineur puissant', { tags: ['degats'] }]]),
        L(10, [['Empowered Evocation', 'Ajoute le modificateur d\'Intelligence aux jets de dégâts des sorts d\'évocation.', 'passif', 'Évocation améliorée', { tags: ['degats'] }]]),
      ] },
      { id: 'illusion-school', name: 'Illusion School', fr: 'École d\'illusion', source: 'https://bg3.wiki/wiki/Illusion_School', levels: [
        L(2, [['Illusion Savant', SAVANT('d\'illusion'), 'passif', 'Illusionniste érudit'],
              ['Improved Minor Illusion', 'Lance Illusion mineure en action bonus.', 'bonus', 'Illusion mineure améliorée']]),
        L(6, [['See Invisibility', 'Voit les créatures invisibles et peut les révéler aux autres. Recharge au repos court.', 'action', 'Détection de l\'invisibilité']]),
        L(10, [['Illusory Self', 'Un double illusoire s\'interpose : l\'attaque de l\'ennemi rate. Recharge au repos court.', 'réaction', 'Double illusoire']]),
      ] },
      { id: 'necromancy-school', name: 'Necromancy School', fr: 'École de nécromancie', source: 'https://bg3.wiki/wiki/Necromancy_School', levels: [
        L(2, [['Necromancy Savant', SAVANT('de nécromancie'), 'passif', 'Nécromancien érudit'],
              ['Grim Harvest', 'Une fois par tour, tuer avec un sort rend 2 x niveau d\'emplacement en PV (3 x pour la nécromancie). Sauf morts-vivants et artificiels.', 'passif', 'Sinistre moisson', { tags: ['soin'] }]]),
        L(6, [['Undead Thralls: Animate Dead', 'Apprend le sort Animation des morts, s\'il n\'est pas déjà connu.', 'sorts', 'Serviteurs morts-vivants : Animation des morts', { tags: ['sorts', 'invocation'] }],
              ['Undead Thralls: Additional Undead', 'Animation des morts relève un cadavre supplémentaire.', 'passif', 'Serviteurs morts-vivants : Mort-vivant supplémentaire', { tags: ['invocation'] }],
              ['Undead Thralls: Better Summons', 'Les créatures d\'Animation des morts gagnent des PV égaux au niveau de Magicien et ajoutent le bonus de maîtrise aux dégâts.', 'passif', 'Serviteurs morts-vivants : Meilleures invocations', { tags: ['invocation'] }]]),
        L(10, [['Inured to Undeath', 'Résistance aux dégâts nécrotiques. Les PV maximum ne peuvent pas être réduits.', 'passif', 'Insensibilité à la non-vie', { tags: ['resistance'] }]]),
      ] },
      { id: 'transmutation-school', name: 'Transmutation School', fr: 'École de transmutation', source: 'https://bg3.wiki/wiki/Transmutation_School', levels: [
        L(2, [['Transmutation Savant', SAVANT('de transmutation'), 'passif', 'Transmutateur érudit'],
              ['Experimental Alchemy', 'Test de Médecine DD 15 réussi : 2 solutions alchimiques au lieu d\'une en combinant des extraits.', 'passif', 'Alchimie expérimentale']]),
        L(6, [['Transmuter\'s Stone', 'Crée 1 pierre : son porteur gagne un bénéfice au choix parmi 8. Une seule pierre à la fois. Nouvelle pierre après un sort de transmutation de niveau 1 ou plus, ou un repos long.', 'choix', 'Pierre du transmutateur', { tags: ['allies'], options: STONES }]]),
        L(10, [['Shapechanger', 'Se transforme en geai bleu capable de voler. 5 tours, concentration.', 'action', 'Métamorphe', { tags: ['mobilite'] }]]),
      ] },
    ],
  });
})();
