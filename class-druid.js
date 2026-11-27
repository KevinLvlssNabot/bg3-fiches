// Données relevées sur bg3.wiki le 2026-11-27.
// Format d'un élément : [nom anglais (identifiant), description, type, nom français, { tags, options } (facultatif)].
// Format d'une option : [nom anglais, nom français, description, [étiquettes]]. Étiquettes : voir tags.js.
(function () {
  const L = (level, features) => ({ level, features });
  const FEAT = ['Feat', 'Choisir un don.', 'don', 'Don'];
  const CIRCLE = 'Toujours préparés, hors limite de sorts préparés.';
  const SORTS = { tags: ['sorts'] };
  const SL = (n) => ['Spell level ' + n, 'Débloque les sorts de niveau ' + n + '.', 'sorts', 'Sorts de niveau ' + n, SORTS];
  const NRC = (n) => ['Natural Recovery Charges', n + ' charges.', 'ressource', 'Charges de Ressourcement', SORTS];
  const WILD_FORMS = [
    ['Wild Shape: Badger', 'Blaireau', 'Blaireau géant, 13 PV de base, CA 10. Peut s\'enfouir dans le sol.', []],
    ['Wild Shape: Cat', 'Chat', '2 PV, CA 12. Évite l\'attention, miaule pour distraire les ennemis. Très petit : passe par les passages étroits.', []],
    ['Wild Shape: Spider', 'Araignée', 'Araignée géante, 20 PV de base, CA 14. Peut entoiler les ennemis. Insensible aux toiles.', ['controle']],
    ['Wild Shape: Wolf', 'Loup', 'Loup sanguinaire, 18 PV de base, CA 14. Son hurlement galvanise les alliés, sa morsure distrait les ennemis.', ['allies']],
  ];
  const MYRMIDONS = [
    ['Wild Shape: Air Myrmidon', 'Myrmidon d\'air', '90 PV, CA 18. Invisibilité, Fléau électrifié (peut étourdir), Vortex déchaîné. +1d8 foudre à chaque attaque.', ['degats', 'furtivite', 'controle']],
    ['Wild Shape: Earth Myrmidon', 'Myrmidon de terre', '103 PV, CA 18. Actions : Boue en métal (Muck to Metal), Fronde de boue (Sludgy Sling), Enfouissement.', []],
    ['Wild Shape: Fire Myrmidon', 'Myrmidon de feu', '90 PV, CA 18. Frappe ardente (peut enflammer), Immolation, Balayage de cendres. +1d6 feu à chaque attaque.', ['degats']],
    ['Wild Shape: Water Myrmidon', 'Myrmidon d\'eau', '90 PV, CA 18. Frappe hivernale (peut glacer), Vapeurs curatives (en combat), Glaçon explosif. +1d6 froid à chaque attaque.', ['degats', 'soin']],
  ];
  const STARRY = [
    ['Starry Form: Archer', 'Archer', 'Action bonus : Flèche lumineuse, 1d8 + modificateur d\'incantation en dégâts radiants.', ['degats']],
    ['Starry Form: Chalice', 'Calice', 'Après un sort de soin avec emplacement : soin supplémentaire de 1d8 + modificateur de Sagesse.', ['soin']],
    ['Starry Form: Dragon', 'Dragon', 'Jets de concentration : 9 ou moins compte comme 10. Action bonus : Souffle éblouissant, 2d6 + modificateur radiants.', ['degats']],
  ];
  const OMENS = [
    ['Cosmic Omen of Weal', 'Présage de bonheur', 'Augmente de 1d6 un jet d\'attaque ou de sauvegarde. Peut aussi augmenter les tests de caractéristique des alliés.', ['avantage', 'allies']],
    ['Cosmic Omen of Woe', 'Présage de malheur', 'Diminue de 1d6 un jet d\'attaque ou de sauvegarde.', []],
  ];
  const LAND = (rows) => rows.map(([en, fr, spells, tags]) => [en, fr, spells + '.', tags]);
  const LAND_2 = LAND([
    ['Arctic', 'Arctique', 'Immobilisation de personne, Croissance d\'épines', ['controle', 'zone']],
    ['Coast', 'Littoral', 'Image miroir, Foulée brumeuse', ['teleport']],
    ['Desert', 'Désert', 'Flou, Silence', []],
    ['Forest', 'Forêt', 'Peau d\'écorce, Immobilisation de personne', ['ca', 'controle']],
    ['Grassland', 'Prairie', 'Invisibilité, Passage sans trace', ['furtivite']],
    ['Mountain', 'Montagne', 'Image miroir, Croissance d\'épines', ['zone']],
    ['Swamp', 'Marais', 'Flèche acide de Melf, Ténèbres', []],
    ['Underdark', 'Outreterre', 'Toile d\'araignée, Foulée brumeuse', ['controle', 'teleport']],
  ]);
  const LAND_3 = LAND([
    ['Arctic', 'Arctique', 'Tempête de neige, Hâte', ['actions']],
    ['Coast', 'Littoral', 'Tempête de neige, Appel de la foudre', ['zone']],
    ['Desert', 'Désert', 'Protection contre une énergie, Motif hypnotique', ['resistance', 'controle']],
    ['Forest', 'Forêt', 'Appel de la foudre, Croissance végétale', ['zone']],
    ['Grassland', 'Prairie', 'Lumière du jour, Hâte', ['actions']],
    ['Mountain', 'Montagne', 'Éclair, Vol', ['zone', 'mobilite']],
    ['Swamp', 'Marais', 'Nuage puant, Toucher du vampire', []],
    ['Underdark', 'Outreterre', 'Forme gazeuse, Nuage puant', []],
  ]);
  const LAND_4 = LAND([
    ['Arctic', 'Arctique', 'Invocation d\'élémentaires mineurs, Tempête de grêle', ['invocation', 'zone']],
    ['Coast', 'Littoral', 'Liberté de mouvement, Confusion', ['mobilite', 'controle']],
    ['Desert', 'Désert', 'Flétrissement, Mur de feu', ['zone']],
    ['Forest', 'Forêt', 'Invocation d\'élémentaires mineurs, Liane avide', ['invocation']],
    ['Grassland', 'Prairie', 'Liberté de mouvement, Métamorphose', ['mobilite']],
    ['Mountain', 'Montagne', 'Peau de pierre, Domination de bête', ['resistance', 'controle']],
    ['Swamp', 'Marais', 'Flétrissement, Liane avide', []],
    ['Underdark', 'Outreterre', 'Invisibilité supérieure, Domination de bête', ['furtivite', 'controle']],
  ]);
  const LAND_5 = LAND([
    ['Arctic', 'Arctique', 'Cône de froid, Contagion', ['zone']],
    ['Coast', 'Littoral', 'Invocation d\'élémentaire, Restauration supérieure', ['invocation']],
    ['Desert', 'Désert', 'Mur de pierre, Fléau d\'insectes', ['zone']],
    ['Forest', 'Forêt', 'Soins de groupe, Contagion', ['soin']],
    ['Grassland', 'Prairie', 'Restauration supérieure, Fléau d\'insectes', ['zone']],
    ['Mountain', 'Montagne', 'Mur de pierre, Invocation d\'élémentaire', ['invocation']],
    ['Swamp', 'Marais', 'Fléau d\'insectes, Brume mortelle', ['zone']],
    ['Underdark', 'Outreterre', 'Contagion, Brume mortelle', ['zone']],
  ]);
  const LAND_SPELLS = (n, options, first) => ['Circle Spells', 'Choisir un terrain parmi 8' + (first ? '' : ' (peut changer)') + '. Donne 2 sorts de niveau ' + n + '. ' + CIRCLE, 'choix', 'Sorts de cercle', { tags: ['sorts'], options }];
  window.BG3.classes.push({
    id: 'druid', name: 'Druid', fr: 'Druide', color: '#5d7a3a', source: 'https://bg3.wiki/wiki/Druid',
    primary: 'Sagesse', saves: ['Intelligence', 'Sagesse'], subclassLevel: 2, caster: 'full',
    note: 'Formes sauvages par niveau, terrains et multiclassage (aucune maîtrise d\'arme) vérifiés sur le texte brut du wiki. Les noms français ne sont pas confirmés par le jeu.',
    start: { armour: ['Armure légère', 'Armure intermédiaire', 'Boucliers'], weapons: ['Gourdins', 'Dagues', 'Javelines', 'Masses d\'armes', 'Bâtons', 'Cimeterres', 'Serpes', 'Lances'] },
    multi: { armour: ['Armure légère', 'Armure intermédiaire', 'Boucliers'], weapons: [], skills: null },
    levels: [
      L(1, [['Spellcasting', 'Sagesse. 2 sorts mineurs. Sorts préparés = niveau de Druide + modificateur de Sagesse (minimum 1).', 'sorts', 'Incantation', SORTS]]),
      L(2, [['Wild Shape', 'Prend la forme d\'une bête, avec ses PV et sa CA. Pas de parole ni de sorts sous cette forme. À 0 PV, retour à la forme normale.', 'action', 'Forme sauvage', { tags: ['pvtemp', 'reposcourt'], options: WILD_FORMS }],
            ['Wild Shape Charges', '2 charges. Recharge au repos court ou long.', 'ressource', 'Charges de Forme sauvage', { tags: ['reposcourt'] }]]),
      L(3, [SL(2)]),
      L(4, [FEAT,
            ['Wild Shape Improvement', 'Les attaques en Forme sauvage gagnent des dégâts supplémentaires (1d4 ou 1d6 selon la forme).', 'passif', 'Amélioration de Forme sauvage', { tags: ['degats'] }],
            ['Wild Shape: Deep Rothé', 'Nouvelle Forme sauvage : Rothé des profondeurs, 23 PV de base, CA 10. Lance Lumières dansantes et charge ses ennemis.', 'action', 'Forme sauvage : Rothé des profondeurs'],
            ['Cantrips', '1 sort mineur supplémentaire (3 au total).', 'sorts', 'Sorts mineurs', SORTS]]),
      L(5, [['Wild Strike', 'Un jet d\'attaque supplémentaire après une attaque à mains nues en Forme sauvage animale.', 'passif', 'Frappe sauvage', { tags: ['attaques'] }],
            SL(3)]),
      L(6, [['Wild Shape: Panther', 'Forme de panthère, 45 PV de base, CA 14. Elle peut rôder en étant invisible.', 'action', 'Forme sauvage : Panthère', { tags: ['furtivite'] }],
            ['Wild Shape: Owlbear', 'Forme d\'ours-hibou, 65 PV de base, CA 15. Il peut fendre le sol et devenir enragé (3 charges de rage).', 'action', 'Forme sauvage : Ours-hibou']]),
      L(7, [SL(4)]),
      L(8, [FEAT,
            ['Wild Shape Improvement', 'Le dé de dégâts supplémentaires de Forme sauvage augmente d\'une taille (exemple : 1d4 devient 1d6).', 'passif', 'Amélioration de Forme sauvage', { tags: ['degats'] }]]),
      L(9, [SL(5)]),
      L(10, [['Improved Wild Strike', '2 jets d\'attaque supplémentaires après une attaque à mains nues en Forme sauvage animale.', 'passif', 'Frappe sauvage améliorée', { tags: ['attaques'] }],
             ['Wild Shape: Dilophosaurus', 'Forme de dilophosaure, 74 PV de base, CA 14. Son crachat corrosif dissout la classe d\'armure de la cible.', 'action', 'Forme sauvage : Dilophosaure'],
             ['Cantrips', '1 sort mineur supplémentaire (4 au total).', 'sorts', 'Sorts mineurs', SORTS]]),
      L(11, [SL(6)]),
      L(12, [FEAT,
             ['Wild Shape Improvement', 'Le dé de dégâts supplémentaires de Forme sauvage augmente encore d\'une taille.', 'passif', 'Amélioration de Forme sauvage', { tags: ['degats'] }]]),
    ],
    subclasses: [
      { id: 'circle-of-the-land', name: 'Circle of the Land', fr: 'Cercle de la terre', source: 'https://bg3.wiki/wiki/Circle_of_the_Land', levels: [
        L(2, [['Natural Recovery', 'Hors combat, restaure des emplacements de sorts dépensés (niveau 5 max). Coût : 1 charge par niveau d\'emplacement. 1 charge au niveau 2. Recharge au repos long.', 'action', 'Ressourcement', SORTS],
              ['Bonus Cantrip', 'Choisir 1 sort mineur de Druide supplémentaire.', 'choix', 'Sort mineur supplémentaire', SORTS]]),
        L(3, [NRC(2), LAND_SPELLS(2, LAND_2, true)]),
        L(5, [NRC(3), LAND_SPELLS(3, LAND_3)]),
        L(6, [['Land\'s Stride: Difficult Terrain', 'Le terrain difficile ne vous ralentit plus.', 'passif', 'Traversée des terrains : terrain difficile', { tags: ['mobilite'] }],
              ['Land\'s Stride: Advantage', 'Avantage aux jets de sauvegarde contre les plantes magiques qui gênent le déplacement.', 'passif', 'Traversée des terrains : avantage', { tags: ['sauvegardes'] }],
              ['Land\'s Stride: Plants', 'Les surfaces de plantes à épines ne vous blessent plus.', 'passif', 'Traversée des terrains : plantes']]),
        L(7, [NRC(4), LAND_SPELLS(4, LAND_4)]),
        L(9, [NRC(5), LAND_SPELLS(5, LAND_5)]),
        L(10, [['Nature\'s Ward', 'Les élémentaires et les fées ne peuvent pas vous charmer ni vous effrayer. Immunité aux maladies et au poison.', 'passif', 'Protection de la nature', { tags: ['etats'] }]]),
        L(11, [NRC(6)]),
      ] },
      { id: 'circle-of-the-moon', name: 'Circle of the Moon', fr: 'Cercle de la lune', source: 'https://bg3.wiki/wiki/Circle_of_the_Moon', levels: [
        L(2, [['Combat Wild Shape', 'La Forme sauvage devient une action bonus.', 'bonus', 'Forme sauvage de combat', { tags: ['actions'] }],
              ['Lunar Mend', 'En Forme sauvage, dépense un emplacement de sort : regagne 1d8 PV par niveau d\'emplacement.', 'bonus', 'Régénérescence lunaire', { tags: ['soin'] }],
              ['Wild Shape: Bear', 'Forme d\'ours polaire, 30 PV (augmente tous les 2 niveaux de Druide). Il peut provoquer les ennemis.', 'bonus', 'Forme sauvage : Ours']]),
        L(4, [['Wild Shape: Dire Raven', 'Forme de corbeau sinistre, 13 PV. Il évite l\'attention et peut aveugler les ennemis.', 'bonus', 'Forme sauvage : Corbeau sinistre']]),
        L(6, [['Primal Strike', 'En forme de bête, vos attaques sont magiques contre la résistance et l\'immunité aux dégâts non magiques.', 'passif', 'Frappe primordiale']]),
        L(8, [['Wild Shape: Sabre-Toothed Tiger', 'Forme de tigre à dents de sabre. Il déchire les armures (CA de la cible -2) et régénère ses PV.', 'bonus', 'Forme sauvage : Tigre à dents de sabre', { tags: ['soin'] }]]),
        L(10, [['Wild Shape: Myrmidons', 'Choisir une forme de myrmidon parmi 4. Coûte 2 charges de Forme sauvage. Les PV augmentent tous les 2 niveaux de Druide.', 'bonus', 'Forme sauvage : Myrmidons', { options: MYRMIDONS }]]),
      ] },
      { id: 'circle-of-the-spores', name: 'Circle of the Spores', fr: 'Cercle des spores', source: 'https://bg3.wiki/wiki/Circle_of_the_Spores', levels: [
        L(2, [['Bonus Cantrip: Bone Chill', 'Gagne le sort mineur Froid glacial.', 'sorts', 'Sort mineur supplémentaire : Froid glacial', SORTS],
              ['Halo of Spores', 'Spores sur une cible à 6 m : 1d4 dégâts nécrotiques. Jet de sauvegarde de Constitution.', 'réaction', 'Halo de spores', { tags: ['degats'] }],
              ['Symbiotic Entity', '1 charge de Forme sauvage : 4 PV temporaires par niveau de Druide, +1d6 nécrotique aux attaques, Halo de spores doublé.', 'action', 'Entité symbiotique', { tags: ['pvtemp', 'degats'] }]]),
        L(3, [['Circle Spells', 'Cécité, Détection des pensées. ' + CIRCLE, 'sorts', 'Sorts de cercle', SORTS]]),
        L(5, [['Circle Spells', 'Animation des morts, Forme gazeuse. ' + CIRCLE, 'sorts', 'Sorts de cercle', SORTS]]),
        L(6, [['Halo of Spores damage', 'Halo de spores passe à 1d6 dégâts nécrotiques.', 'passif', 'Dégâts de Halo de spores', { tags: ['degats'] }],
              ['Fungal Infestation', 'Relève un zombie fongique d\'un cadavre de bête ou d\'humanoïde. 4 charges, repos long.', 'réaction', 'Infestation fongique', { tags: ['invocation'] }]]),
        L(7, [['Circle Spells', 'Flétrissement, Confusion. ' + CIRCLE, 'sorts', 'Sorts de cercle', SORTS]]),
        L(9, [['Circle Spells', 'Brume mortelle, Contagion. ' + CIRCLE, 'sorts', 'Sorts de cercle', SORTS]]),
        L(10, [['Halo of Spores damage', 'Halo de spores passe à 1d8 dégâts nécrotiques.', 'passif', 'Dégâts de Halo de spores', { tags: ['degats'] }],
               ['Spreading Spores', 'Zone de spores : 2d8 dégâts nécrotiques par tour, sauf vous et vos alliés. Utilisable en Entité symbiotique.', 'bonus', 'Propagation de spores', { tags: ['zone'] }]]),
      ] },
      { id: 'circle-of-the-stars', name: 'Circle of the Stars', fr: 'Cercle céleste', source: 'https://bg3.wiki/wiki/Circle_of_the_Stars', levels: [
        L(2, [['Bonus Cantrip: Guidance', 'Gagne le sort mineur Assistance.', 'sorts', 'Sort mineur supplémentaire : Assistance', SORTS],
              ['Starry Form', '1 charge de Forme sauvage, action bonus : prend une forme céleste au lieu d\'une bête. Choisir une constellation parmi 3.', 'bonus', 'Forme céleste', { options: STARRY }],
              ['Starry Form: Archer', 'Action bonus : Flèche lumineuse, 1d8 + modificateur d\'incantation en dégâts radiants.', 'bonus', 'Forme céleste : Archer', { tags: ['degats'] }],
              ['Starry Form: Chalice', 'Après un sort de soin avec emplacement : soin supplémentaire de 1d8 + modificateur de Sagesse.', 'passif', 'Forme céleste : Calice', { tags: ['soin'] }],
              ['Starry Form: Dragon', 'Jets de concentration : 9 ou moins compte comme 10. Action bonus : Souffle éblouissant, 2d6 + modificateur radiants.', 'bonus', 'Forme céleste : Dragon', { tags: ['degats'] }],
              ['Star Maps', '2 Cartes célestes : lance Rayon traçant sans emplacement de sort. Recharge au repos long.', 'ressource', 'Cartes célestes', SORTS],
              ['Circle Spells', 'Rayon traçant. Toujours préparé.', 'sorts', 'Sorts de cercle', SORTS]]),
        L(5, [['Star Maps', '1 Carte céleste supplémentaire (3 au total).', 'ressource', 'Cartes célestes', SORTS],
              ['Dazzling Breath', 'Souffle éblouissant passe à 3d6 + modificateur d\'incantation.', 'passif', 'Souffle éblouissant', { tags: ['degats'] }]]),
        L(6, [['Cosmic Omen', 'À chaque repos long, un présage tiré au hasard (1 chance sur 2) modifie de 1d6 un jet d\'attaque ou de sauvegarde.', 'réaction', 'Présage cosmique', { tags: ['avantage', 'sauvegardes'], options: OMENS }],
              ['Cosmic Omens', '3 charges. Recharge au repos long.', 'ressource', 'Présages cosmiques']]),
        L(9, [['Star Maps', '1 Carte céleste supplémentaire (4 au total).', 'ressource', 'Cartes célestes', SORTS],
              ['Cosmic Omens', '1 charge supplémentaire (4 au total).', 'ressource', 'Présages cosmiques']]),
        L(10, [['Twinkling Constellations', 'Une fois par tour, change de Forme céleste gratuitement. Les formes sont améliorées.', 'passif', 'Constellations scintillantes'],
               ['Starry Form: Archer', 'Flèche lumineuse passe à 2d8 + modificateur d\'incantation.', 'passif', 'Forme céleste : Archer', { tags: ['degats'] }],
               ['Starry Form: Chalice', 'Le soin du Calice passe à 2d8 + modificateur de Sagesse.', 'passif', 'Forme céleste : Calice', { tags: ['soin'] }],
               ['Starry Form: Dragon', 'Souffle éblouissant passe à 4d6 + modificateur. Vous pouvez planer et voler à 6 m.', 'passif', 'Forme céleste : Dragon', { tags: ['degats', 'mobilite'] }]]),
      ] },
    ],
  });
})();
