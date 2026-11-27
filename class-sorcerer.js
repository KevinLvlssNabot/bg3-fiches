// Données relevées sur bg3.wiki le 2026-11-27.
// Format d'un élément : [nom anglais (identifiant), description, type, nom français, { tags, options } (facultatif)].
// Format d'une option : [nom anglais, nom français, description, [étiquettes]]. Étiquettes : voir tags.js.
(function () {
  const L = (level, features) => ({ level, features });
  const FEAT = ['Feat', 'Choisir un don.', 'don', 'Don'];
  const SORTS = { tags: ['sorts'] };
  const SP = (n) => ['Sorcery Points', n + ' points de sorcellerie au total.', 'ressource', 'Points de sorcellerie', SORTS];
  const SL = (n) => ['Spell level ' + n, 'Sorts de niveau ' + n + ' disponibles.', 'sorts', 'Sorts de niveau ' + n, SORTS];
  const META_BASE = [
    ['Metamagic: Careful Spell', 'Sort prévenant', '1 point. Les alliés réussissent automatiquement leurs jets de sauvegarde contre le sort.', ['allies']],
    ['Metamagic: Distant Spell', 'Sort distant', '1 point. Portée du sort +50 %. Les sorts de corps à corps passent à 9 m.', ['distance']],
    ['Metamagic: Extended Spell', 'Sort étendu', '1 point. Double la durée des états, invocations et surfaces créés par le sort.', []],
    ['Metamagic: Twinned Spell', 'Sort jumeau', '1 point par niveau d\'emplacement (1 pour un sort mineur). Un sort à cible unique vise 1 créature de plus.', []],
  ];
  const META_ALL = META_BASE.concat([
    ['Metamagic: Heightened Spell', 'Sort intensifié', '3 points. Les cibles ont un désavantage à leur premier jet de sauvegarde contre le sort.', []],
    ['Metamagic: Quickened Spell', 'Sort accéléré', '3 points. Un sort qui coûte une action coûte une action bonus à la place.', ['actions']],
    ['Metamagic: Subtle Spell', 'Sort subtil', '1 point. Vous pouvez lancer des sorts en étant réduit au silence.', []],
  ]);
  const ANCESTRY = [
    ['Black', 'noir', 'acide', 'Graisse'], ['Blue', 'bleu', 'foudre', 'Trait ensorcelé'], ['Brass', 'd\'airain', 'feu', 'Sommeil'],
    ['Bronze', 'de bronze', 'foudre', 'Nappe de brouillard'], ['Copper', 'de cuivre', 'acide', 'Fou rire de Tasha'], ['Gold', 'd\'or', 'feu', 'Déguisement'],
    ['Green', 'vert', 'poison', 'Rayon empoisonné'], ['Red', 'rouge', 'feu', 'Mains brûlantes'], ['Silver', 'd\'argent', 'froid', 'Feuille morte'],
    ['White', 'blanc', 'froid', 'Armure d\'Agathys'],
  ].map(([en, fr, type, spell]) => ['Draconic Ancestry: ' + en, 'Dragon ' + fr, 'Type de dégâts : ' + type + '. Sort gagné : ' + spell + '.', ['sorts']]);
  const STORM_SPELLS = [
    ['Thunderwave', 'Vague tonnante', 'Niveau 1. 2d8 tonnerre dans un cube de 5 m, repousse les créatures. Sauvegarde de Constitution : moitié, sans poussée.', ['zone', 'poussee']],
    ['Create or Destroy Water', 'Création ou destruction d\'eau', 'Niveau 1. Fait tomber la pluie ou détruit une surface d\'eau. Portée 9 m, rayon 4 m.', []],
    ['Gust of Wind', 'Bourrasque', 'Niveau 2. Ligne de 12 m : dissipe les nuages, repousse de 5 m et déséquilibre. Sauvegarde de Force.', ['poussee']],
    ['Sleet Storm', 'Tempête de grésil', 'Niveau 3, concentration. Rayon 9 m : éteint le feu, crée de la glace, menace la concentration des lanceurs.', ['controle']],
    ['Call Lightning', 'Appel de la foudre', 'Niveau 3, concentration. 3d10 foudre dans 2 m, relançable 10 tours sans emplacement. Sauvegarde de Dextérité : moitié.', ['zone']],
  ];
  const BEND_LUCK = [
    ['Bend Luck: Ability Check Bonus', 'Chance forcée : bonus', '+1d4 aux tests de caractéristique de la cible. En réaction : +1d4 à un jet d\'attaque ou de sauvegarde.', ['allies']],
    ['Bend Luck: Ability Check Penalty', 'Chance forcée : malus', '-1d4 aux tests de caractéristique de la cible. En réaction : -1d4 à un jet d\'attaque ou de sauvegarde.', []],
  ];
  window.BG3.classes.push({
    id: 'sorcerer', name: 'Sorcerer', fr: 'Ensorceleur', color: '#c2452d', source: 'https://bg3.wiki/wiki/Sorcerer',
    primary: 'Charisme', saves: ['Constitution', 'Charisme'], subclassLevel: 1, caster: 'full',
    note: 'Options, types d\'action et capacités de Sorcellerie des tempêtes vérifiés sur le texte brut du wiki. Plusieurs noms français ne sont pas confirmés par une source.',
    start: { armour: [], weapons: ['Dagues', 'Bâtons', 'Arbalètes légères'] },
    multi: { armour: [], weapons: [], skills: null },
    levels: [
      L(1, [['Spellcasting', 'Charisme. 4 sorts mineurs, 2 sorts connus.', 'sorts', 'Incantation', SORTS]]),
      L(2, [['Sorcery Points', '2 points de sorcellerie. +1 à chaque niveau. Recharge au repos long.', 'ressource', 'Points de sorcellerie', SORTS],
            ['Create Spell Slot', 'Dépense des points pour créer un emplacement : 2 (niv. 1), 3 (niv. 2), 5 (niv. 3), 6 (niv. 4), 7 (niv. 5).', 'bonus', 'Création d\'emplacements de sorts', SORTS],
            ['Create Sorcery Points', 'Dépense un emplacement de sort : gagne autant de points que le niveau de l\'emplacement.', 'bonus', 'Création de points de sorcellerie', SORTS],
            ['Metamagic', 'Choisir 2 options parmi 4. Chaque option activée ajoute son coût en points de sorcellerie au sort.', 'choix', 'Métamagie', { options: META_BASE }]]),
      L(3, [SP(3),
            ['Metamagic', 'Choisir 1 option de plus. 3 nouvelles options s\'ajoutent aux 4 premières.', 'choix', 'Métamagie', { options: META_ALL }],
            SL(2)]),
      L(4, [SP(4), FEAT]),
      L(5, [SP(5), SL(3)]),
      L(6, [SP(6)]),
      L(7, [SP(7), SL(4)]),
      L(8, [SP(8), FEAT]),
      L(9, [SP(9), SL(5)]),
      L(10, [SP(10), ['Metamagic', 'Choisir 1 option de plus parmi les 7 options.', 'choix', 'Métamagie', { options: META_ALL }]]),
      L(11, [SP(11), SL(6)]),
      L(12, [SP(12), FEAT]),
    ],
    subclasses: [
      { id: 'draconic-bloodline', name: 'Draconic Bloodline', fr: 'Lignée draconique', source: 'https://bg3.wiki/wiki/Draconic_Bloodline', levels: [
        L(1, [['Draconic Resilience', 'Sans armure, la CA de base est 13. +1 PV maximum par niveau d\'Ensorceleur. Pas de cumul avec Armure de mage.', 'passif', 'Résistance draconique', { tags: ['ca'] }],
              ['Draconic Ancestry', 'Choisir un dragon parmi 10 : il fixe un type de dégâts et donne 1 sort de niveau 1.', 'choix', 'Ancêtre draconique', { options: ANCESTRY }]]),
        L(6, [['Elemental Affinity: Damage', 'Ajoute le modificateur de Charisme aux dégâts des sorts du type de votre dragon.', 'passif', 'Affinité élémentaire : dégâts', { tags: ['degats'] }],
              ['Elemental Affinity: Resistance', 'Après un sort du type de votre dragon : 1 point de sorcellerie pour gagner la résistance à ce type.', 'réaction', 'Affinité élémentaire : résistance', { tags: ['resistance'] }]]),
        L(11, [['Fly', 'Vole vers une position, jusqu\'à 18 m. Coûte la moitié du déplacement normal.', 'action', 'Vol', { tags: ['mobilite'] }]]),
      ] },
      { id: 'wild-magic', name: 'Wild Magic', fr: 'Magie sauvage', source: 'https://bg3.wiki/wiki/Wild_Magic_(sorcerer_subclass)', levels: [
        L(1, [['Wild Magic', 'Un sort de niveau 1 ou plus peut déclencher un effet magique aléatoire. 5 % de chance (20 sur 1d20).', 'passif', 'Magie sauvage'],
              ['Tides of Chaos', 'Avantage au prochain jet d\'attaque, de caractéristique ou de sauvegarde. 1 charge, repos court. Ensuite, 50 % de chance de pic de magie sauvage.', 'ressource', 'Marée du chaos', { tags: ['avantage', 'reposcourt'] }]]),
        L(6, [['Bend Luck', '2 points de sorcellerie : ajoute ou retire 1d4 au jet d\'une créature à 18 m.', 'réaction', 'Chance forcée', { options: BEND_LUCK }]]),
        L(11, [['Controlled Chaos', 'Un ennemi qui lance un sort peut subir un pic de magie sauvage.', 'réaction', 'Chaos contrôlé']]),
      ] },
      { id: 'storm-sorcery', name: 'Storm Sorcery', fr: 'Sorcellerie des tempêtes', source: 'https://bg3.wiki/wiki/Storm_Sorcery', levels: [
        L(1, [['Tempestuous Magic', 'Après un sort de niveau 1 ou plus, vole jusqu\'à 9 m. Pas d\'attaque d\'opportunité.', 'bonus', 'Sorcellerie tempétueuse', { tags: ['mobilite'] }]]),
        L(6, [['Heart of the Storm: Lightning', 'Après un sort de foudre de niveau 1 ou plus : les ennemis à 6 m subissent niveau d\'Ensorceleur / 2 (arrondi à l\'inférieur) dégâts de foudre.', 'réaction', 'Cœur de la tempête : foudre', { tags: ['zone', 'degats'] }],
              ['Heart of the Storm: Thunder', 'Après un sort de tonnerre de niveau 1 ou plus : les ennemis à 6 m subissent niveau d\'Ensorceleur / 2 (arrondi à l\'inférieur) dégâts de tonnerre.', 'réaction', 'Cœur de la tempête : tonnerre', { tags: ['zone', 'degats'] }],
              ['Heart of the Storm: Resistance', 'Résistance aux dégâts de foudre et de tonnerre.', 'passif', 'Cœur de la tempête : résistance', { tags: ['resistance'] }],
              ['Storm Spells', 'Gagne 5 sorts supplémentaires.', 'sorts', 'Sorts de tempête', { tags: ['sorts'], options: STORM_SPELLS }]]),
        L(11, [['Storm\'s Fury', 'Touché au corps à corps : dégâts de foudre = niveau d\'Ensorceleur. Jet de Force raté : l\'attaquant est poussé de 6 m.', 'réaction', 'Fureur de la tempête', { tags: ['degats', 'poussee'] }]]),
      ] },
      { id: 'shadow-magic', name: 'Shadow Magic', fr: 'Magie des ombres', source: 'https://bg3.wiki/wiki/Shadow_Magic', levels: [
        L(1, [['Eyes of the Dark', 'Voit dans le noir jusqu\'à 24 m.', 'passif', 'Regard des ténèbres'],
              ['Strength of the Grave', 'À 0 PV, revient à 1 PV. Une fois par repos long.', 'passif', 'Force de la tombe']]),
        L(3, [['Darkness', 'Sort Ténèbres connu. Il coûte un emplacement de niveau 2.', 'sorts', 'Ténèbres', SORTS],
              ['Eyes of the Dark: Darkness', '2 points de sorcellerie : crée une zone de ténèbres qui aveugle les créatures à l\'intérieur.', 'action', 'Regard des ténèbres : Ténèbres']]),
        L(6, [['Hound of Ill Omen', '3 points de sorcellerie : invoque une créature de ténèbres. Sa morsure peut poser un Présage. Recharge au repos court.', 'bonus', 'Molosse de mauvais augure', { tags: ['invocation'] }]]),
        L(11, [['Shadow Walk', 'Se téléporte dans les ombres. Le prochain sort du tour reçoit Sort distant sans coût.', 'bonus', 'Traversée des ombres', { tags: ['teleport'] }]]),
      ] },
    ],
  });
})();
