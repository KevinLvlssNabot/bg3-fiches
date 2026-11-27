// Données relevées sur bg3.wiki le 2026-11-27. Le nom anglais (wiki) sert d'identifiant ; le nom français est affiché.
// Format d'un élément de classe : [nom anglais (id), description, type, nom français, extra]. Une description null = non relevée sur le wiki.
// extra est optionnel : { tags: [ids de tags.js], options: [[nom anglais (id), nom français, description, [ids de tags.js]], ...] }.
// Format d'un trait de race : [nom anglais (id), description, nom français, étiquettes]. Les étiquettes (ids de tags.js) sont optionnelles.
(function () {
  const L = (level, features) => ({ level, features });
  const FEAT = ['Feat', 'Choisir un don.', 'don', 'Don'];

  // Listes d'options partagées. Une option : [nom anglais (id), nom français, description, étiquettes].
  // Sources : bg3.wiki (Fighting style, Manoeuvres, Arcane Shots, Eldritch Invocation, Pact Boon, Deepened Pact, Mystic Arcanum, Swashbuckler et la page de chaque option).
  const STYLE_OPTS = [
    ['Archery', 'Archerie', '+2 aux jets d\'attaque avec les armes à distance.', ['avantage', 'distance']],
    ['Defence', 'Défense', '+1 à la CA quand vous portez une armure.', ['ca']],
    ['Duelling', 'Duel', '+2 dégâts avec une arme de mêlée à une main, sans arme dans l\'autre main.', ['degats']],
    ['Great Weapon Fighting', 'Combat à deux mains', 'Arme de mêlée à deux mains : un dé de dégâts de 1 ou 2 est relancé une fois.', ['degats']],
    ['Protection', 'Protection', 'Avec un bouclier : désavantage à l\'ennemi qui attaque un allié à 1,5 m de vous. Réaction.', ['allies']],
    ['Two-Weapon Fighting', 'Combat à deux armes', 'Ajoute le modificateur de caractéristique aux dégâts de l\'attaque de la main secondaire.', ['degats']],
  ];
  const STYLE_OPTS_PAL = STYLE_OPTS.filter((o) => ['Defence', 'Duelling', 'Great Weapon Fighting', 'Protection'].includes(o[0]));
  // Sauf Riposte et Balayage, une manœuvre avec jet d'attaque ne dépense le dé de supériorité que si l'attaque touche. DD = 8 + maîtrise + FOR ou DEX.
  const MANO_OPTS = [
    ['Commander\'s Strike', 'Frappe du commandant', 'Dépense une attaque et une action bonus : un allié attaque avec sa réaction.', ['allies', 'attaques']],
    ['Disarming Attack', 'Attaque désarmante', '+1d8 dégâts. La cible peut lâcher ses armes (sauvegarde de Force).', ['degats', 'desarmement']],
    ['Distracting Strike', 'Frappe de diversion', 'Distrait la cible : les alliés ont l\'avantage à leur prochain jet d\'attaque contre elle.', ['avantage', 'allies']],
    ['Evasive Footwork', 'Jeu de jambes défensif', 'Désavantage aux attaques de corps à corps contre vous pendant 1 round.', []],
    ['Feinting Attack', 'Feinte', 'Action et action bonus : attaque avec avantage et +1d8 dégâts.', ['avantage', 'degats']],
    ['Goading Attack', 'Provocation', '+1d8 dégâts. La cible a un désavantage pour attaquer une autre créature que vous (sauvegarde de Sagesse).', ['degats', 'allies']],
    ['Manoeuvring Attack', 'Attaque manœuvrante', '+1d8 dégâts. Un allié gagne la moitié de sa vitesse, sans attaque d\'opportunité.', ['degats', 'allies', 'mobilite']],
    ['Menacing Attack', 'Attaque menaçante', '+1d8 dégâts. La cible peut être effrayée (sauvegarde de Sagesse).', ['degats', 'controle']],
    ['Precision Attack', 'Attaque précise', 'Ajoute le résultat d\'un dé de supériorité à un jet d\'attaque.', ['avantage']],
    ['Pushing Attack', 'Attaque repoussante', '+1d8 dégâts. La cible peut être repoussée de 4,5 m (sauvegarde de Force).', ['degats', 'poussee']],
    ['Rally', 'Ralliement', 'Donne 8 PV temporaires à un allié.', ['pvtemp', 'allies']],
    ['Riposte', 'Riposte', 'Quand un ennemi vous rate au corps à corps : attaque en retour avec +1d8 dégâts.', ['attaques', 'degats']],
    ['Sweeping Attack', 'Balayage', 'Attaque plusieurs ennemis en arc. Les dégâts sont le résultat du dé de supériorité.', ['zone']],
    ['Trip Attack', 'Croc-en-jambe', '+1d8 dégâts. La cible, de taille Grande au maximum, peut tomber À terre (sauvegarde de Force).', ['degats', 'controle']],
  ];
  const SHOT_OPTS = [
    ['Arcane Shot: Banishing Arrow', 'Flèche bannissante', 'Dégâts d\'arme. Peut bannir la cible dans la Féerie.', ['controle', 'distance']],
    ['Arcane Shot: Beguiling Arrow', 'Flèche envoûtante', '+2d6 dégâts psychiques. La cible peut être charmée (jet de sauvegarde).', ['degats', 'controle', 'distance']],
    ['Arcane Shot: Bursting Arrow', 'Flèche explosive', 'Explose à l\'impact : +2d6 dégâts de force aux cibles à 5 m. Flèche rendue si l\'attaque rate.', ['zone', 'degats', 'distance']],
    ['Arcane Shot: Enfeebling Arrow', 'Flèche affaiblissante', '+2d6 dégâts nécrotiques. La cible peut être affaiblie (jet de sauvegarde).', ['degats', 'distance']],
    ['Arcane Shot: Grasping Arrow', 'Flèche agrippante', '+2d6 dégâts de poison. Vitesse de la cible −3 m. Elle subit 2d6 dégâts tranchants quand elle bouge.', ['degats', 'distance']],
    ['Arcane Shot: Piercing Arrow', 'Flèche perforante', 'Touche toutes les cibles sur une ligne, sans jet d\'attaque. +1d6 dégâts. Moitié des dégâts si sauvegarde réussie.', ['zone', 'distance']],
    ['Arcane Shot: Seeking Arrow', 'Flèche chercheuse', 'Touche toujours sa cible. +1d6 dégâts de force. Peut appliquer Lueurs féeriques.', ['avantage', 'degats', 'distance']],
    ['Arcane Shot: Shadow Arrow', 'Flèche d\'ombre', '+2d6 dégâts psychiques. La cible peut être aveuglée (jet de sauvegarde).', ['degats', 'distance']],
  ];
  const CANTRIP_OPTS = [
    ['Guidance', 'Assistance', 'La cible gagne +1d4 aux tests de caractéristique. Concentration.', ['competences', 'allies']],
    ['Light', 'Lumière', 'Un objet émet une aura de lumière.', []],
    ['True Strike', 'Coup au but', 'Avantage à votre prochain jet d\'attaque. Concentration.', ['avantage']],
  ];
  // Les trois coups vicieux sont appris ensemble. Chacun donne l'avantage à la prochaine attaque.
  const TRICK_OPTS = [
    ['Dirty Trick: Flick o\' the Wrist', 'Lancer habile', 'Arme Finesse : dégâts d\'arme. Peut désarmer la cible (sauvegarde de Dextérité).', ['desarmement', 'avantage']],
    ['Dirty Trick: Sand Toss', 'Poignée de sable', '1d6 dégâts. Peut aveugler la cible pendant 2 tours (sauvegarde de Constitution).', ['avantage']],
    ['Dirty Trick: Vicious Mockery', 'Moquerie cruelle', '1d4 dégâts (2d4 psychiques au niveau 5, 3d4 au niveau 10). Désavantage au prochain jet d\'attaque de la cible.', ['avantage']],
  ];
  const BOON_OPTS = [
    ['Pact of the Blade', 'Pacte de la Lame', 'Invoque ou lie une arme de pacte magique. Elle utilise la caractéristique d\'incantation au lieu de Force ou Dextérité.', []],
    ['Pact of the Chain', 'Pacte de la Chaîne', 'Un familier à votre service : animal, diablotin ou quasit.', ['invocation']],
    ['Pact of the Tome', 'Pacte du Grimoire', 'Le Livre des ombres donne 3 sorts : Assistance, Moquerie cruelle et Fouet épineux.', ['sorts']],
  ];
  const DEEP_OPTS = [
    ['Pact of the Blade', 'Pacte de la Lame', 'Attaque supplémentaire avec l\'arme de pacte.', ['attaques']],
    ['Pact of the Chain', 'Pacte de la Chaîne', 'Les familiers d\'Appel de familier gagnent une attaque supplémentaire.', ['invocation', 'attaques']],
    ['Pact of the Tome', 'Pacte du Grimoire', 'Animation des morts, Hâte et Appel de la foudre, une fois par repos long.', ['sorts']],
  ];
  // « Niveau N » = niveau d'Occultiste requis. Sans mention : niveau 2.
  const INVOC_OPTS = [
    ['Agonising Blast', 'Décharge déchirante', 'Décharge occulte : ajoute le modificateur de Charisme aux dégâts.', ['degats']],
    ['Armour of Shadows', 'Armure des ombres', 'Armure de mage sur vous à volonté, sans emplacement. Augmente la CA sans armure.', ['ca', 'sorts']],
    ['Beast Speech', 'Langage animal', 'Communication avec les animaux sur vous à volonté, sans emplacement.', ['sorts', 'competences']],
    ['Beguiling Influence', 'Présence captivante', 'Maîtrise des compétences Tromperie et Persuasion.', ['competences']],
    ['Devil\'s Sight', 'Vision du diable', 'Voit normalement dans les ténèbres, magiques ou non, jusqu\'à 24 m.', []],
    ['Fiendish Vigour', 'Vigueur fiélonne', 'Simulacre de vie (niveau 1) sur vous à volonté, sans emplacement : 7 PV temporaires.', ['pvtemp', 'sorts']],
    ['Mask of Many Faces', 'Mille visages', 'Déguisement sur vous à volonté, sans emplacement.', ['sorts']],
    ['One with Shadows', 'Maître des ombres', 'Dans une lumière faible ou les ténèbres : une action pour devenir invisible.', ['furtivite']],
    ['Repelling Blast', 'Décharge répulsive', 'Décharge occulte peut repousser la créature touchée jusqu\'à 4,5 m.', ['poussee']],
    ['Thief of Five Fates', 'Voleur des cinq destinées', 'Fléau avec un emplacement d\'Occultiste, une fois par repos long.', ['sorts']],
    ['Mire the Mind', 'Lenteur de l\'esprit', 'Niveau 5. Lenteur avec un emplacement d\'Occultiste.', ['sorts']],
    ['Sign of Ill Omen', 'Sombre présage', 'Niveau 5. Malédiction avec un emplacement d\'Occultiste.', ['sorts']],
    ['Book of Ancient Secrets', 'Livre des secrets anciens', 'Niveau 7. Rayon empoisonné, Orbe chromatique et Silence, une fois par repos long, sans emplacement.', ['sorts']],
    ['Dreadful Word', 'Mot d\'effroi', 'Niveau 7. Confusion avec un emplacement d\'Occultiste.', ['sorts']],
    ['Sculptor of Flesh', 'Sculpteur de chair', 'Niveau 7. Métamorphose avec un emplacement d\'Occultiste.', ['sorts']],
    ['Minions of Chaos', 'Sbires du chaos', 'Niveau 9. Invocation d\'élémentaire avec un emplacement d\'Occultiste.', ['sorts', 'invocation']],
    ['Otherworldly Leap', 'Saut d\'Outremonde', 'Niveau 9. Saut amélioré à volonté, sans emplacement.', ['mobilite', 'sorts']],
    ['Whispers of the Grave', 'Murmures de la tombe', 'Niveau 9. Communication avec les morts à volonté, sans emplacement.', ['sorts', 'competences']],
    ['Lifedrinker', 'Buveuse de vie', 'Niveau 12. Les attaques de corps à corps infligent + modificateur de Charisme en dégâts nécrotiques.', ['degats']],
  ];
  const ARCANUM_OPTS = [
    ['Arcane Gate', 'Portail arcanique', 'Crée 2 portails liés. Toute créature passe de l\'un à l\'autre en action gratuite. 10 tours, concentration.', ['teleport']],
    ['Circle of Death', 'Cercle de mort', '8d6 dégâts nécrotiques à la créature ciblée et à toutes les créatures autour.', ['zone']],
    ['Create Undead', 'Création de mort-vivant', 'Relève un cadavre Petit ou Moyen en momie alliée, jusqu\'au repos long.', ['invocation']],
    ['Eyebite', 'Mauvais œil', 'Inflige effroi, maladie ou sommeil à une cible. Relançable sans emplacement pendant la concentration.', ['controle']],
    ['Flesh to Stone', 'Pétrification', 'Entrave la cible (sauvegarde de Constitution). Elle est pétrifiée si elle ne réussit pas sa sauvegarde en 3 tours.', ['controle']],
  ];

  const classes = [
    {
      id: 'fighter', name: 'Fighter', fr: 'Guerrier', color: '#b4542d', source: 'https://bg3.wiki/wiki/Fighter',
      primary: 'Force ou Dextérité', saves: ['Force', 'Constitution'], subclassLevel: 3, caster: null,
      start: { armour: ['Armure légère', 'Armure intermédiaire', 'Armure lourde', 'Boucliers'], weapons: ['Armes simples', 'Armes martiales'] },
      multi: { armour: ['Armure légère', 'Armure intermédiaire', 'Boucliers'], weapons: ['Armes simples', 'Armes martiales'], skills: null },
      levels: [
        L(1, [['Second Wind', 'Regagne 1d10 + niveau de Guerrier PV. Recharge au repos court.', 'bonus', 'Second souffle', { tags: ['soin', 'reposcourt'] }],
              ['Fighting Style', 'Choisir 1 style de combat.', 'choix', 'Style de combat', { options: STYLE_OPTS }]]),
        L(2, [['Action Surge', 'Gagne une action supplémentaire ce tour. Recharge au repos court.', 'ressource', 'Fougue', { tags: ['actions', 'reposcourt'] }]]),
        L(3, []),
        L(4, [FEAT]),
        L(5, [['Extra Attack', 'Une attaque gratuite supplémentaire après une attaque à mains nues ou avec une arme.', 'passif', 'Attaque supplémentaire', { tags: ['attaques'] }]]),
        L(6, [FEAT]),
        L(7, []),
        L(8, [FEAT]),
        L(9, [['Indomitable', 'Après un jet de sauvegarde raté, relance le jet et garde le nouveau résultat.', 'réaction', 'Indomptable', { tags: ['sauvegardes'] }]]),
        L(10, []),
        L(11, [['Improved Extra Attack', 'Deux attaques supplémentaires après une attaque avec l\'arme de main principale.', 'passif', 'Attaque supplémentaire améliorée', { tags: ['attaques'] }]]),
        L(12, [FEAT]),
      ],
      subclasses: [
        { id: 'battle-master', name: 'Battle Master', fr: 'Maître de guerre', source: 'https://bg3.wiki/wiki/Battle_Master', levels: [
          L(3, [['Superiority Dice', '4 dés de supériorité en d8. Recharge au repos court ou long.', 'ressource', 'Dés de supériorité', { tags: ['reposcourt'] }],
                ['Manoeuvres', 'Choisir 3 manœuvres. Chacune dépense 1 dé de supériorité.', 'choix', 'Manœuvres', { options: MANO_OPTS }]]),
          L(7, [['Superiority Dice', '1 dé de supériorité supplémentaire (5 au total).', 'ressource', 'Dés de supériorité', { tags: ['reposcourt'] }],
                ['Manoeuvres', 'Choisir 2 manœuvres supplémentaires.', 'choix', 'Manœuvres', { options: MANO_OPTS }]]),
          L(10, [['Improved Combat Superiority', 'Les dés de supériorité passent du d8 au d10.', 'passif', 'Supériorité au combat améliorée'],
                 ['Manoeuvres', 'Choisir 2 manœuvres supplémentaires.', 'choix', 'Manœuvres', { options: MANO_OPTS }]]),
        ] },
        { id: 'champion', name: 'Champion', fr: 'Champion', source: 'https://bg3.wiki/wiki/Champion', levels: [
          L(3, [['Improved Critical Hit', 'Le jet nécessaire pour un coup critique baisse de 1. Cumulable.', 'passif', 'Critique amélioré', { tags: ['critique'] }]]),
          L(7, [['Remarkable Athlete: Jump', 'Distance de saut augmentée de 3 m.', 'passif', 'Athlète remarquable : saut', { tags: ['mobilite'] }],
                ['Remarkable Athlete: Proficiency', 'Ajoute la moitié du bonus de maîtrise aux tests de FOR, DEX et CON sans maîtrise.', 'passif', 'Athlète remarquable : maîtrise', { tags: ['competences'] }]]),
          L(10, [['Fighting Style', 'Choisir 1 style de combat supplémentaire.', 'choix', 'Style de combat', { options: STYLE_OPTS }]]),
        ] },
        { id: 'eldritch-knight', name: 'Eldritch Knight', fr: 'Chevalier occulte', caster: 'third', source: 'https://bg3.wiki/wiki/Eldritch_Knight', levels: [
          L(3, [['Weapon Bond', 'L\'arme de main principale ne peut pas être désarmée. Elle revient quand elle est lancée.', 'action', 'Lien d\'arme'],
                ['Spellcasting', 'Intelligence. 2 emplacements de niveau 1, 2 sorts mineurs, 3 sorts de niveau 1.', 'sorts', 'Incantations', { tags: ['sorts'] }]]),
          L(4, [['Spellcasting', '3 emplacements de niveau 1. 1 sort supplémentaire (abjuration ou évocation).', 'sorts', 'Incantations', { tags: ['sorts'] }]]),
          L(7, [['Spellcasting', '4 emplacements de niveau 1 et 2 de niveau 2. 2 sorts d\'abjuration ou d\'évocation.', 'sorts', 'Incantations', { tags: ['sorts'] }],
                ['War Magic', 'Après un sort mineur, une attaque d\'arme en action bonus.', 'bonus', 'Magie de guerre', { tags: ['attaques'] }]]),
          L(8, [['Known Spells', '1 sort de n\'importe quelle école, jusqu\'au niveau 2.', 'sorts', 'Sorts connus', { tags: ['sorts'] }]]),
          L(10, [['Eldritch Strike', 'Après une attaque d\'arme réussie, la cible a un désavantage à son prochain jet de sauvegarde contre vos sorts.', 'passif', 'Frappe occulte'],
                 ['Spellcasting', '3 emplacements de niveau 2. 1 sort mineur et 1 sort supplémentaires.', 'sorts', 'Incantations', { tags: ['sorts'] }]]),
          L(11, [['Known Spells', '1 sort d\'abjuration ou d\'évocation.', 'sorts', 'Sorts connus', { tags: ['sorts'] }]]),
        ] },
        { id: 'arcane-archer', name: 'Arcane Archer', fr: 'Archerie arcanique', source: 'https://bg3.wiki/wiki/Arcane_Archer', levels: [
          L(3, [['Arcane Archer Lore', 'Maîtrise des compétences Arcanes et Nature.', 'passif', 'Savoir de l\'archer arcanique', { tags: ['competences'] }],
                ['Gain a Cantrip', 'Choisir 1 sort mineur parmi 3.', 'choix', 'Sort mineur supplémentaire', { tags: ['sorts'], options: CANTRIP_OPTS }],
                ['Arcane Arrows', '4 flèches arcaniques. Recharge au repos court ou long.', 'ressource', 'Flèches arcaniques', { tags: ['reposcourt'] }],
                ['Arcane Shots', 'Choisir 3 tirs. Chacun dépense 1 flèche arcanique. DD = 8 + maîtrise + INT.', 'choix', 'Tirs arcaniques', { tags: ['distance'], options: SHOT_OPTS }]]),
          L(7, [['Curving Shot', 'Attaque la cible suivante la plus proche avec la même attaque.', 'bonus', 'Tir courbé', { tags: ['attaques', 'distance'] }],
                ['Magic Arrow', 'Toutes les attaques à distance sont magiques.', 'passif', 'Flèche magique', { tags: ['distance'] }],
                ['Arcane Arrows', '3 flèches arcaniques supplémentaires (7 au total).', 'ressource', 'Flèches arcaniques', { tags: ['reposcourt'] }],
                ['Arcane Shots', '1 tir supplémentaire (4 au total).', 'choix', 'Tirs arcaniques', { tags: ['distance'], options: SHOT_OPTS }]]),
          L(10, [['Arcane Arrows', '3 flèches arcaniques supplémentaires (10 au total).', 'ressource', 'Flèches arcaniques', { tags: ['reposcourt'] }],
                 ['Arcane Shots', '1 tir supplémentaire (5 au total).', 'choix', 'Tirs arcaniques', { tags: ['distance'], options: SHOT_OPTS }]]),
        ] },
      ],
    },
    {
      id: 'rogue', name: 'Rogue', fr: 'Roublard', color: '#4a5a6a', source: 'https://bg3.wiki/wiki/Rogue',
      primary: 'Dextérité', saves: ['Dextérité', 'Intelligence'], subclassLevel: 3, caster: null,
      start: { armour: ['Armure légère'], weapons: ['Armes simples', 'Arbalètes de poing', 'Épées longues', 'Rapières', 'Épées courtes'] },
      multi: { armour: ['Armure légère'], weapons: [], skills: '1 compétence au choix' },
      levels: [
        L(1, [['Expertise', 'Expertise dans 2 compétences maîtrisées.', 'passif', 'Expertise', { tags: ['competences'] }],
              ['Sneak Attack', '+1d6 dégâts, une fois par tour. Arme Finesse ou à distance. Il faut un avantage, ou un allié à 1,5 m de la cible.', 'action', 'Attaque sournoise', { tags: ['degats'] }]]),
        L(2, [['Cunning Action: Dash', 'Double la vitesse de déplacement pour ce tour.', 'bonus', 'Ruse : Foncer', { tags: ['mobilite', 'actions'] }],
              ['Cunning Action: Disengage', 'Les déplacements ne provoquent pas d\'attaque d\'opportunité.', 'bonus', 'Ruse : Se désengager', { tags: ['mobilite'] }],
              ['Cunning Action: Hide', 'Se cache avec un test de Discrétion.', 'bonus', 'Ruse : Se cacher', { tags: ['furtivite'] }]]),
        L(3, [['Sneak Attack damage', 'L\'Attaque sournoise passe à 2d6.', 'passif', 'Dégâts d\'Attaque sournoise', { tags: ['degats'] }]]),
        L(4, [FEAT]),
        L(5, [['Sneak Attack damage', 'L\'Attaque sournoise passe à 3d6.', 'passif', 'Dégâts d\'Attaque sournoise', { tags: ['degats'] }],
              ['Uncanny Dodge', 'Quand une attaque vous touche, vous subissez la moitié des dégâts.', 'réaction', 'Esquive instinctive', { tags: ['resistance'] }]]),
        L(6, [['Expertise', 'Expertise dans 2 compétences supplémentaires.', 'passif', 'Expertise', { tags: ['competences'] }]]),
        L(7, [['Sneak Attack damage', 'L\'Attaque sournoise passe à 4d6.', 'passif', 'Dégâts d\'Attaque sournoise', { tags: ['degats'] }],
              ['Evasion', 'Jet de sauvegarde de Dextérité : aucun dégât si réussi, moitié si raté.', 'passif', 'Dérobade', { tags: ['resistance', 'sauvegardes'] }]]),
        L(8, [FEAT]),
        L(9, [['Sneak Attack damage', 'L\'Attaque sournoise passe à 5d6.', 'passif', 'Dégâts d\'Attaque sournoise', { tags: ['degats'] }]]),
        L(10, [FEAT]),
        L(11, [['Sneak Attack damage', 'L\'Attaque sournoise passe à 6d6.', 'passif', 'Dégâts d\'Attaque sournoise', { tags: ['degats'] }],
               ['Reliable Talent', 'Test de compétence maîtrisée : le résultat minimal du dé est 10.', 'passif', 'Savoir-faire', { tags: ['competences'] }]]),
        L(12, [FEAT]),
      ],
      subclasses: [
        { id: 'thief', name: 'Thief', fr: 'Voleur', source: 'https://bg3.wiki/wiki/Thief', levels: [
          L(3, [['Fast Hands', 'Une action bonus supplémentaire à chaque tour.', 'passif', 'Mains lestes', { tags: ['actions'] }],
                ['Second-Story Work: Falling', 'Résistance aux dégâts de chute.', 'passif', 'Monte-en-l\'air : chute', { tags: ['resistance'] }]]),
          L(9, [['Supreme Sneak', 'Devient invisible. Recharge au repos court.', 'action', 'Furtivité suprême', { tags: ['furtivite', 'reposcourt'] }]]),
        ] },
        { id: 'assassin', name: 'Assassin', fr: 'Assassin', source: 'https://bg3.wiki/wiki/Assassin', levels: [
          L(3, [['Assassin\'s Alacrity', 'Au début du combat, restaure l\'action et l\'action bonus.', 'passif', 'Empressement d\'assassin', { tags: ['actions'] }],
                ['Assassinate: Ambush', 'Toute attaque réussie contre une créature surprise est un coup critique.', 'passif', 'Assassinat : embuscade', { tags: ['critique'] }],
                ['Assassinate: Initiative', 'Avantage aux attaques contre les créatures qui n\'ont pas encore joué.', 'passif', 'Assassinat : initiative', { tags: ['avantage'] }]]),
          L(9, [['Infiltration Expertise', 'Change d\'apparence pour prendre une nouvelle identité.', 'action', 'Expert en infiltration', { tags: ['competences'] }]]),
        ] },
        { id: 'arcane-trickster', name: 'Arcane Trickster', fr: 'Escroc arcanique', caster: 'third', source: 'https://bg3.wiki/wiki/Arcane_Trickster', levels: [
          L(3, [['Mage Hand Legerdemain', 'Main de mage devient invisible et permanente. Sort mineur gratuit.', 'passif', 'Escamotage de la main de mage'],
                ['Spellcasting', 'Intelligence. 2 emplacements de niveau 1, 2 sorts mineurs, 3 sorts (2 Enchantement ou Illusion).', 'sorts', 'Incantations', { tags: ['sorts'] }]]),
          L(4, [['Spellcasting', '1 emplacement de niveau 1 supplémentaire. 1 sort Enchantement ou Illusion.', 'sorts', 'Incantations', { tags: ['sorts'] }]]),
          L(7, [['Spellcasting', '4 emplacements de niveau 1 et 2 de niveau 2. 1 sort Enchantement ou Illusion.', 'sorts', 'Incantations', { tags: ['sorts'] }]]),
          L(8, [['Known Spells', '1 sort de Magicien de n\'importe quelle école, jusqu\'au niveau 2.', 'sorts', 'Sorts connus', { tags: ['sorts'] }]]),
          L(9, [['Magical Ambush', 'Quand vous êtes caché, vos cibles ont un désavantage aux jets de sauvegarde contre vos sorts.', 'passif', 'Embuscade magique']]),
          L(10, [['Spellcasting', '1 sort mineur supplémentaire et 1 sort Enchantement ou Illusion.', 'sorts', 'Incantations', { tags: ['sorts'] }]]),
          L(11, [['Known Spells', '1 sort Enchantement ou Illusion.', 'sorts', 'Sorts connus', { tags: ['sorts'] }]]),
        ] },
        { id: 'swashbuckler', name: 'Swashbuckler', fr: 'Fine lame', source: 'https://bg3.wiki/wiki/Swashbuckler', levels: [
          L(3, [['Fancy Footwork', 'Après une attaque de corps à corps, la cible ne peut pas faire d\'attaque d\'opportunité contre vous.', 'passif', 'Joli jeu de jambes', { tags: ['mobilite'] }],
                ['Rakish Audacity', '+2 à l\'initiative. Attaque sournoise sans avantage à 1,5 m de la cible.', 'passif', 'Audace immorale', { tags: ['initiative', 'degats'] }],
                ['Rakish Sneak Attack', 'Remplace l\'Attaque sournoise normale, au corps à corps et à distance.', 'action', 'Attaque sournoise immorale', { tags: ['degats'] }]]),
          L(4, [['Dirty Tricks', 'Apprend les 3 coups vicieux. Chacun donne l\'avantage à votre prochaine attaque.', 'choix', 'Coup vicieux', { tags: ['avantage'], options: TRICK_OPTS }]]),
          L(9, [['Panache', 'Test de Persuasion contre un humanoïde : désavantage ou charme pour la cible.', 'action', 'Panache', { tags: ['controle', 'competences'] }]]),
        ] },
      ],
    },
    {
      id: 'paladin', name: 'Paladin', fr: 'Paladin', color: '#a8862a', source: 'https://bg3.wiki/wiki/Paladin',
      primary: 'Force ou Dextérité, puis Charisme', saves: ['Sagesse', 'Charisme'], subclassLevel: 1, caster: 'half',
      start: { armour: ['Armure légère', 'Armure intermédiaire', 'Armure lourde', 'Boucliers'], weapons: ['Armes simples', 'Armes martiales'] },
      multi: { armour: ['Armure légère', 'Armure intermédiaire', 'Boucliers'], weapons: ['Armes simples', 'Armes martiales'], skills: null },
      levels: [
        L(1, [['Divine Sense', 'Avantage aux attaques contre célestes, fiélons et morts-vivants. Recharge au repos court.', 'bonus', 'Sens divin', { tags: ['avantage', 'reposcourt'] }],
              ['Lay on Hands', 'Soigne une créature, ou guérit maladies et poisons. 3 charges, repos long.', 'action', 'Imposition des mains', { tags: ['soin'] }],
              ['Channel Oath', '1 charge. Recharge au repos court. Alimente les capacités de serment.', 'ressource', 'Canalisation de serment', { tags: ['reposcourt'] }]]),
        L(2, [['Divine Smite', 'Dépense un emplacement de sort : +2d8 dégâts radiants au corps à corps, +1d8 par niveau d\'emplacement (max 5d8). +1d8 contre fiélons et morts-vivants.', 'action', 'Châtiment divin', { tags: ['degats'] }],
              ['Fighting Style', 'Choisir 1 style de combat.', 'choix', 'Style de combat', { options: STYLE_OPTS_PAL }],
              ['Spellcasting', 'Charisme. 2 emplacements de niveau 1. Sorts préparés = 2 + modificateur de Charisme.', 'sorts', 'Incantations', { tags: ['sorts'] }]]),
        L(3, [['Divine Health', 'Immunité aux maladies.', 'passif', 'Santé divine', { tags: ['etats'] }]]),
        L(4, [FEAT]),
        L(5, [['Extra Attack', 'Une attaque gratuite supplémentaire après une attaque à mains nues ou avec une arme.', 'passif', 'Attaque supplémentaire', { tags: ['attaques'] }]]),
        L(6, [['Aura of Protection', 'Vous et les alliés à 3 m ajoutez votre modificateur de Charisme aux jets de sauvegarde.', 'passif', 'Aura de protection', { tags: ['sauvegardes', 'allies'] }]]),
        L(7, []),
        L(8, [FEAT]),
        L(9, []),
        L(10, [['Aura of Courage', 'Vous et les alliés à 3 m ne pouvez pas être effrayés.', 'passif', 'Aura de courage', { tags: ['etats', 'allies'] }]]),
        L(11, [['Improved Divine Smite', 'Les attaques au corps à corps infligent +1d8 dégâts radiants. Cumulable avec les autres sources.', 'passif', 'Châtiment divin amélioré', { tags: ['degats'] }]]),
        L(12, [FEAT]),
      ],
      subclasses: [
        { id: 'oath-of-devotion', name: 'Oath of Devotion', fr: 'Serment de dévotion', source: 'https://bg3.wiki/wiki/Oath_of_Devotion', levels: [
          L(1, [['Holy Rebuke', '1 charge : aura qui inflige 1d4 dégâts radiants à qui frappe la cible au corps à corps.', 'action', 'Réprimande sacrée', { tags: ['degats', 'allies'] }]]),
          L(3, [['Sacred Weapon', '1 charge : l\'arme touche plus souvent et émet de la lumière.', 'action', 'Arme sacrée', { tags: ['avantage'] }],
                ['Turn the Unholy', '1 charge : fait fuir les morts-vivants et fiélons proches.', 'action', 'Renvoi des impies', { tags: ['controle'] }],
                ['Oath Spells', 'Protection contre le mal et le bien, Sanctuaire.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
          L(5, [['Oath Spells', 'Restauration partielle, Silence.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
          L(7, [['Aura of Devotion', 'Vous et les alliés proches ne pouvez pas être charmés.', 'passif', 'Aura de dévotion', { tags: ['etats', 'allies'] }]]),
          L(9, [['Oath Spells', 'Délivrance des malédictions, Lueur d\'espoir.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
        ] },
        { id: 'oath-of-the-ancients', name: 'Oath of the Ancients', fr: 'Serment des Anciens', source: 'https://bg3.wiki/wiki/Oath_of_the_Ancients', levels: [
          L(1, [['Healing Radiance', '1 charge : soigne vous et les alliés proches, puis encore au tour suivant.', 'bonus', 'Rayonnement curatif', { tags: ['soin', 'allies'] }]]),
          L(3, [['Nature\'s Wrath', '1 charge : entrave un ennemi. Avantage contre lui.', 'action', 'Colère de la nature', { tags: ['controle', 'avantage'] }],
                ['Turn the Faithless', '1 charge : fait fuir les fées et fiélons proches.', 'action', 'Renvoi des infidèles', { tags: ['controle'] }],
                ['Oath Spells', 'Communication avec les animaux, Frappe piégeante.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
          L(5, [['Oath Spells', 'Pas brumeux, Rayon de lune.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
          L(7, [['Aura of Warding', 'Vous et les alliés proches subissez la moitié des dégâts des sorts.', 'passif', 'Aura de résistance', { tags: ['resistance', 'allies'] }]]),
          L(9, [['Oath Spells', 'Protection contre une énergie, Croissance végétale.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
        ] },
        { id: 'oath-of-the-crown', name: 'Oath of the Crown', fr: 'Serment de la Couronne', source: 'https://bg3.wiki/wiki/Oath_of_the_Crown', levels: [
          L(1, [['Righteous Clarity', '1 charge : vous ou un allié ajoutez le bonus de maîtrise aux jets d\'attaque.', 'bonus', 'Clarté vertueuse', { tags: ['avantage', 'allies'] }]]),
          L(3, [['Champion Challenge', '1 charge : les ennemis proches doivent vous attaquer.', 'bonus', 'Défi du champion', { tags: ['allies'] }],
                ['Turn the Tide', '1 charge : soigne toutes les créatures non ennemies proches.', 'bonus', 'Renverser le cours du combat', { tags: ['soin', 'allies'] }],
                ['Oath Spells', 'Injonction, Duel forcé.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
          L(5, [['Oath Spells', 'Lien de protection, Arme spirituelle.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
          L(7, [['Divine Allegiance', 'Quand un allié proche subit des dégâts, vous le soignez de 2 x niveau de Paladin. Vous subissez autant de dégâts.', 'réaction', 'Allégeance divine', { tags: ['soin', 'allies'] }]]),
          L(9, [['Oath Spells', 'Esprits gardiens, Aura du croisé.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
        ] },
        { id: 'oath-of-vengeance', name: 'Oath of Vengeance', fr: 'Serment de vengeance', source: 'https://bg3.wiki/wiki/Oath_of_Vengeance', levels: [
          L(1, [['Inquisitor\'s Might', '1 charge : les armes infligent + modificateur de CHA en dégâts radiants.', 'bonus', 'Puissance de l\'inquisiteur', { tags: ['degats'] }]]),
          L(3, [['Abjure Enemy', '1 charge : effraie un ennemi. Il ne peut pas bouger.', 'action', 'Conspuer l\'ennemi', { tags: ['controle'] }],
                ['Vow of Enmity', '1 charge : avantage aux jets d\'attaque contre un ennemi.', 'bonus', 'Vœu d\'inimitié', { tags: ['avantage'] }],
                ['Oath Spells', 'Fléau, Marque du chasseur.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
          L(5, [['Oath Spells', 'Pas brumeux, Immobilisation de personne.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
          L(7, [['Relentless Avenger', 'Après une attaque d\'opportunité réussie, vitesse +4,5 m au tour suivant.', 'passif', 'Vengeur implacable', { tags: ['mobilite'] }]]),
          L(9, [['Oath Spells', 'Hâte, Protection contre une énergie.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
        ] },
        { id: 'oathbreaker', name: 'Oathbreaker', fr: 'Parjure', note: 'Accessible seulement après la rupture d\'un serment.', source: 'https://bg3.wiki/wiki/Oathbreaker', levels: [
          L(1, [['Spiteful Suffering', '1 charge : 1d4 + CHA dégâts nécrotiques par tour. Avantage aux attaques contre la cible.', 'action', 'Souffrance malveillante', { tags: ['degats', 'avantage'] }]]),
          L(3, [['Control Undead', '1 charge : prend le contrôle d\'un mort-vivant.', 'action', 'Contrôle des morts-vivants', { tags: ['invocation', 'controle'] }],
                ['Dreadful Aspect', '1 charge : effraie les ennemis proches.', 'action', 'Aspect terrifiant', { tags: ['controle'] }],
                ['Oath Spells', 'Représailles infernales, Blessure.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
          L(5, [['Oath Spells', 'Couronne de démence, Ténèbres.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
          L(7, [['Aura of Hate', 'Vous et les fiélons et morts-vivants proches ajoutez le modificateur de CHA aux dégâts de mêlée.', 'passif', 'Aura de haine', { tags: ['degats', 'allies'] }]]),
          L(9, [['Oath Spells', 'Malédiction, Animation des morts.', 'sorts', 'Sorts de serment', { tags: ['sorts'] }]]),
        ] },
      ],
    },
    {
      id: 'warlock', name: 'Warlock', fr: 'Occultiste', color: '#6b4a8a', source: 'https://bg3.wiki/wiki/Warlock',
      primary: 'Charisme', saves: ['Sagesse', 'Charisme'], subclassLevel: 1, caster: 'pact',
      pact: ['1 × niv. 1', '2 × niv. 1', '2 × niv. 2', '2 × niv. 2', '2 × niv. 3', '2 × niv. 3', '2 × niv. 4', '2 × niv. 4', '2 × niv. 5', '2 × niv. 5', '3 × niv. 5', '3 × niv. 5'],
      start: { armour: ['Armure légère'], weapons: ['Armes simples'] },
      multi: { armour: ['Armure légère'], weapons: ['Armes simples'], skills: null },
      levels: [
        L(1, [['Pact Magic', 'Charisme. 1 emplacement de pacte, 2 sorts mineurs, 2 sorts. Les emplacements reviennent au repos court.', 'sorts', 'Magie de pacte', { tags: ['sorts', 'reposcourt'] }]]),
        L(2, [['Eldritch Invocations', '2 invocations connues.', 'choix', 'Invocations occultes', { options: INVOC_OPTS }],
              ['Spellcasting', '2e emplacement de pacte. 3 sorts connus.', 'sorts', 'Incantations', { tags: ['sorts'] }]]),
        L(3, [['Pact Boon', 'Choisir 1 pacte parmi 3.', 'choix', 'Faveur de pacte', { options: BOON_OPTS }]]),
        L(4, [FEAT]),
        L(5, [['Deepened Pact', 'Bonus selon la Faveur de pacte choisie au niveau 3.', 'passif', 'Pacte approfondi', { options: DEEP_OPTS }],
              ['Eldritch Invocations', '3 invocations connues.', 'choix', 'Invocations occultes', { options: INVOC_OPTS }]]),
        L(6, []),
        L(7, [['Eldritch Invocations', '4 invocations connues.', 'choix', 'Invocations occultes', { options: INVOC_OPTS }]]),
        L(8, [FEAT]),
        L(9, [['Eldritch Invocations', '5 invocations connues.', 'choix', 'Invocations occultes', { options: INVOC_OPTS }]]),
        L(10, []),
        L(11, [['Mystic Arcanum', 'Choisir 1 sort de niveau 6. Une fois par repos long, sans emplacement.', 'sorts', 'Arcanum mystique', { tags: ['sorts'], options: ARCANUM_OPTS }]]),
        L(12, [FEAT, ['Eldritch Invocations', '6 invocations connues.', 'choix', 'Invocations occultes', { options: INVOC_OPTS }]]),
      ],
      subclasses: [
        { id: 'the-fiend', name: 'The Fiend', fr: 'Le Fiélon', source: 'https://bg3.wiki/wiki/The_Fiend', levels: [
          L(1, [['Dark One\'s Blessing', 'Quand vous tuez un ennemi : PV temporaires = CHA + niveau d\'Occultiste.', 'passif', 'Bénédiction du ténébreux', { tags: ['pvtemp'] }],
                ['Expanded Spell List', 'Mains brûlantes, Injonction.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(3, [['Expanded Spell List', 'Cécité, Rayon ardent.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(5, [['Expanded Spell List', 'Boule de feu, Nuage puant.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(6, [['Dark One\'s Own Luck', 'Ajoute 1d10 à un test de caractéristique.', 'passif', 'Chance du ténébreux', { tags: ['competences'] }]]),
          L(7, [['Expanded Spell List', 'Mur de feu, Bouclier de feu.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(9, [['Expanded Spell List', 'Cône de froid, Colonne de flamme.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(10, [['Fiendish Resilience', 'Résistance à un type de dégâts au choix. Changeable à chaque repos court.', 'passif', 'Résistance fiélonne', { tags: ['resistance'] }]]),
        ] },
        { id: 'the-great-old-one', name: 'The Great Old One', fr: 'Le Grand Ancien', source: 'https://bg3.wiki/wiki/The_Great_Old_One', levels: [
          L(1, [['Mortal Reminder', 'Sur un coup critique, la cible et les ennemis proches peuvent être effrayés.', 'passif', 'Rappel mortel', { tags: ['controle', 'critique'] }],
                ['Expanded Spell List', 'Murmures dissonants, Fou rire de Tasha.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(3, [['Expanded Spell List', 'Détection des pensées, Force fantasmagorique.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(5, [['Expanded Spell List', 'Malédiction, Lenteur.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(6, [['Entropic Ward', 'Désavantage à une attaque contre vous. Si elle rate, avantage à votre prochaine attaque.', 'réaction', 'Protection entropique', { tags: ['avantage'] }]]),
          L(7, [['Expanded Spell List', 'Domination de bête, Tentacules noirs d\'Evard.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(9, [['Expanded Spell List', 'Domination d\'humanoïde, Télékinésie.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(10, [['Thought Shield', 'Résistance aux dégâts psychiques. L\'attaquant subit les mêmes dégâts.', 'passif', 'Bouclier mental', { tags: ['resistance'] }]]),
        ] },
        { id: 'the-archfey', name: 'The Archfey', fr: 'L\'Archifée', source: 'https://bg3.wiki/wiki/The_Archfey', levels: [
          L(1, [['Fey Presence', 'Charme ou effraie les ennemis proches. Recharge au repos court.', 'action', 'Présence féerique', { tags: ['controle', 'reposcourt'] }],
                ['Expanded Spell List', 'Lueurs féeriques, Sommeil.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(3, [['Expanded Spell List', 'Apaisement des émotions, Force fantasmagorique.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(5, [['Expanded Spell List', 'Clignotement, Croissance végétale.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(6, [['Misty Escape', 'Quand vous subissez des dégâts : devient invisible, puis Pas brumeux au tour suivant.', 'réaction', 'Échappatoire brumeuse', { tags: ['furtivite', 'teleport'] }]]),
          L(7, [['Expanded Spell List', 'Domination de bête, Invisibilité supérieure.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(9, [['Expanded Spell List', 'Domination d\'humanoïde, Apparence trompeuse.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(10, [['Beguiling Defences', 'Ne peut pas être charmé.', 'passif', 'Défenses séduisantes', { tags: ['etats'] }]]),
        ] },
        { id: 'the-hexblade', name: 'The Hexblade', fr: 'La Lame maudite', source: 'https://bg3.wiki/wiki/The_Hexblade', levels: [
          L(1, [['Hex Warrior', 'Maîtrise des armures intermédiaires, des boucliers et des armes martiales.', 'passif', 'Guerrier des maléfices', { tags: ['maitrises'] }],
                ['Bind Hexed Weapon', 'Lie l\'arme de main principale. Elle utilise le Charisme à la place de la Force ou de la Dextérité.', 'action', 'Lier l\'arme maudite'],
                ['Hexblade\'s Curse', 'Maudit une cible : dégâts + bonus de maîtrise, critique réduit de 1. Recharge au repos court.', 'bonus', 'Malédiction de la Lame maudite', { tags: ['degats', 'critique', 'reposcourt'] }],
                ['Expanded Spell List', 'Bouclier, Châtiment courroucé.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(3, [['Expanded Spell List', 'Flou, Châtiment révélateur.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(5, [['Expanded Spell List', 'Clignotement, Arme élémentaire.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(6, [['Accursed Spectre', 'Relève un spectre quand la cible maudite meurt.', 'réaction', 'Spectre maudit', { tags: ['invocation'] }]]),
          L(7, [['Expanded Spell List', 'Assassin imaginaire, Châtiment débilitant.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(9, [['Expanded Spell List', 'Châtiment du bannissement, Cône de froid.', 'sorts', 'Liste de sorts étendue', { tags: ['sorts'] }]]),
          L(10, [['Armour of Hexes', 'Si une créature maudite vous attaque : 50 % de chance d\'annuler l\'attaque.', 'réaction', 'Armure de maléfices']]),
        ] },
      ],
    },
  ];

  const R = (id, name, fr, speed, features, subraces) => ({ id, name, fr, speed, features, subraces: subraces || [], source: 'https://bg3.wiki/wiki/' + name.replace(/ /g, '_') });
  const S = (id, name, fr, features) => ({ id, name, fr, features });
  const DV = ['Darkvision', 'Voit dans le noir jusqu\'à 12 m.', 'Vision dans le noir'];
  const SDV = ['Superior Darkvision', 'Voit dans le noir jusqu\'à 24 m.', 'Vision dans le noir supérieure'];
  const FEY = ['Fey Ancestry', 'Avantage contre le charme. La magie ne peut pas endormir le personnage.', 'Ascendance féerique', ['etats']];
  const MILITIA = ['Civil Militia', 'Maîtrise des lances, piques, hallebardes et glaives, des armures légères et des boucliers.', 'Milicien humain', ['maitrises']];
  const BREATH_FR = { 'Acid Breath': 'Souffle d\'acide', 'Lightning Breath': 'Souffle de foudre', 'Fire Breath (Line)': 'Souffle de feu (ligne)', 'Fire Breath (Cone)': 'Souffle de feu (cône)', 'Poison Breath': 'Souffle de poison', 'Frost Breath': 'Souffle de givre' };
  const dragon = (id, name, fr, breath, type) => S(id, name, fr, [[breath, 'Souffle : 2d6 dégâts de ' + type + '.', BREATH_FR[breath], ['zone']], ['Draconic Ancestry', 'Résistance aux dégâts de ' + type + '.', 'Ascendance draconique', ['resistance']]]);

  const races = [
    R('human', 'Human', 'Humain', '9 m', [MILITIA, ['Human Versatility', '1 compétence supplémentaire. Capacité de charge +25 %.', 'Polyvalence humaine', ['competences']]]),
    R('elf', 'Elf', 'Elfe', '9 m', [['Keen Senses', 'Maîtrise de Perception.', 'Sens aiguisés', ['competences']], ['Elven Weapon Training', 'Maîtrise des épées longues, épées courtes, arcs longs et arcs courts.', 'Entraînement aux armes elfiques', ['maitrises']], DV, FEY], [
      S('high-elf', 'High Elf', 'Haut-elfe', [['Cantrip', '1 sort mineur de Magicien, lancé avec l\'Intelligence.', 'Sort mineur', ['sorts']]]),
      S('wood-elf', 'Wood Elf', 'Elfe des bois', [['Stealth Proficiency', 'Maîtrise de Discrétion.', 'Maîtrise de la Discrétion', ['furtivite', 'competences']], ['Fleet of Foot', 'Vitesse 10,5 m.', 'Pied léger', ['mobilite']]]),
    ]),
    R('drow', 'Drow', 'Drow', '9 m', [['Drow Weapon Training', 'Maîtrise des rapières, épées courtes et arbalètes de poing.', 'Entraînement aux armes drows', ['maitrises']], ['Keen Senses', 'Maîtrise de Perception.', 'Sens aiguisés', ['competences']], SDV, FEY,
      ['Drow Magic', 'Lumières dansantes (niv. 1), Lueurs féeriques (niv. 3), Ténèbres (niv. 5).', 'Magie drow', ['sorts']]], [
      S('lolth-sworn-drow', 'Lolth-Sworn Drow', 'Drow de Lolth', []), S('seldarine-drow', 'Seldarine Drow', 'Drow de la Seldarine', []),
    ]),
    R('half-elf', 'Half-Elf', 'Demi-elfe', '9 m', [MILITIA, DV, FEY], [
      S('high-half-elf', 'High Half-Elf', 'Demi-haut-elfe', [['Cantrip', '1 sort mineur de Magicien, lancé avec l\'Intelligence.', 'Sort mineur', ['sorts']]]),
      S('wood-half-elf', 'Wood Half-Elf', 'Demi-elfe des bois', [['Stealth Proficiency', 'Maîtrise de Discrétion.', 'Maîtrise de la Discrétion', ['furtivite', 'competences']], ['Fleet of Foot', 'Vitesse 10,5 m.', 'Pied léger', ['mobilite']]]),
      S('drow-half-elf', 'Drow Half-Elf', 'Demi-drow', [['Drow Magic', 'Lumières dansantes (niv. 1), Lueurs féeriques (niv. 3), Ténèbres (niv. 5). Charisme.', 'Magie drow', ['sorts']]]),
    ]),
    R('half-orc', 'Half-Orc', 'Demi-orque', '9 m', [['Menacing', 'Maîtrise d\'Intimidation.', 'Menaçant', ['competences']], DV,
      ['Relentless Endurance', 'À 0 PV, revient à 1 PV. Une fois par repos long.', 'Acharnement'], ['Savage Attacks', 'Un coup critique au corps à corps inflige 1 dé de dégâts d\'arme supplémentaire.', 'Sauvagerie', ['critique', 'degats']]]),
    R('halfling', 'Halfling', 'Halfelin', '7,5 m', [['Halfling Luck', 'Relance un 1 naturel sur un jet d\'attaque, de caractéristique ou de sauvegarde.', 'Chanceux', ['avantage']], ['Brave', 'Avantage contre l\'état Effrayé.', 'Vaillant', ['etats']]], [
      S('lightfoot-halfling', 'Lightfoot Halfling', 'Halfelin pied-léger', [['Naturally Stealthy', 'Avantage aux tests de Discrétion.', 'Discrétion naturelle', ['furtivite']]]),
      S('strongheart-halfling', 'Strongheart Halfling', 'Halfelin cœur vaillant', [['Strongheart Resilience', 'Avantage contre le poison. Résistance aux dégâts de poison.', 'Résistance des robustes', ['resistance', 'etats']]]),
    ]),
    R('dwarf', 'Dwarf', 'Nain', '7,5 m', [['Dwarven Combat Training', 'Maîtrise des haches d\'armes, hachettes, marteaux légers et marteaux de guerre.', 'Entraînement aux armes naines', ['maitrises']], DV,
      ['Dwarven Resilience', 'Avantage contre le poison. Résistance aux dégâts de poison.', 'Résistance naine', ['resistance', 'etats']]], [
      S('gold-dwarf', 'Gold Dwarf', 'Nain d\'or', [['Dwarven Toughness', '+1 PV maximum par niveau.', 'Robustesse naine']]),
      S('shield-dwarf', 'Shield Dwarf', 'Nain d\'écu', [['Dwarven Armour Training', 'Maîtrise des armures légères et intermédiaires.', 'Formation au port des armures naines', ['maitrises']]]),
      S('duergar', 'Duergar', 'Duergar', [SDV, ['Duergar Resilience', 'Avantage contre les illusions, le charme et la paralysie.', 'Résistance duergar', ['etats']], ['Duergar Magic', 'Agrandissement (niv. 3), Invisibilité (niv. 5).', 'Magie duergar', ['sorts']]]),
    ]),
    R('gnome', 'Gnome', 'Gnome', '7,5 m', [['Gnome Cunning', 'Avantage aux jets de sauvegarde d\'Intelligence, de Sagesse et de Charisme.', 'Ruse gnome', ['sauvegardes']]], [
      S('rock-gnome', 'Rock Gnome', 'Gnome des roches', [DV, ['Artificer\'s Lore', 'Double bonus de maîtrise aux tests d\'Histoire.', 'Savoir d\'artificier', ['competences']]]),
      S('forest-gnome', 'Forest Gnome', 'Gnome des forêts', [DV, ['Speak with Animals', 'Communique avec les bêtes.', 'Communication avec les animaux', ['sorts', 'competences']]]),
      S('deep-gnome', 'Deep Gnome', 'Gnome des profondeurs', [SDV, ['Stone Camouflage', 'Avantage aux tests de Discrétion.', 'Camouflage dans la rocaille', ['furtivite']]]),
    ]),
    R('tiefling', 'Tiefling', 'Tieffelin', '9 m', [DV, ['Hellish Resistance', 'Résistance aux dégâts de feu.', 'Résistance infernale', ['resistance']]], [
      S('asmodeus-tiefling', 'Asmodeus Tiefling', 'Tieffelin de la lignée d\'Asmodée', [['Infernal Legacy', 'Production de flamme (niv. 1), Représailles infernales (niv. 3), Ténèbres (niv. 5). Charisme.', 'Ascendance infernale', ['sorts']]]),
      S('mephistopheles-tiefling', 'Mephistopheles Tiefling', 'Tieffelin de la lignée de Méphistophélès', [['Legacy of Cania', 'Main de mage (niv. 1), Mains brûlantes (niv. 3), Lame enflammée (niv. 5). Charisme.', 'Héritage de Cania', ['sorts']]]),
      S('zariel-tiefling', 'Zariel Tiefling', 'Tieffelin de la lignée de Zariel', [['Legacy of Avernus', 'Thaumaturgie (niv. 1), Châtiment calcinant (niv. 3), Châtiment révélateur (niv. 5). Charisme.', 'Héritage de l\'Averne', ['sorts']]]),
    ]),
    R('githyanki', 'Githyanki', 'Githyanki', '9 m', [['Astral Knowledge', 'Maîtrise de toutes les compétences d\'une caractéristique choisie. Repos long.', 'Savoir astral', ['competences']],
      ['Githyanki Psionics', 'Main de mage (niv. 1), Bond psionique (niv. 3), Pas brumeux (niv. 5).', 'Pouvoir psionique du githyanki', ['teleport', 'sorts']],
      ['Martial Prodigy', 'Maîtrise des armures légères et intermédiaires, des épées courtes, longues et à deux mains.', 'Prodige martial', ['maitrises']]]),
    R('dragonborn', 'Dragonborn', 'Drakéide', '9 m', [], [
      dragon('black-dragonborn', 'Black Dragonborn', 'Drakéide noir', 'Acid Breath', 'acide'), dragon('blue-dragonborn', 'Blue Dragonborn', 'Drakéide bleu', 'Lightning Breath', 'foudre'),
      dragon('brass-dragonborn', 'Brass Dragonborn', 'Drakéide d\'airain', 'Fire Breath (Line)', 'feu'), dragon('bronze-dragonborn', 'Bronze Dragonborn', 'Drakéide de bronze', 'Lightning Breath', 'foudre'),
      dragon('copper-dragonborn', 'Copper Dragonborn', 'Drakéide de cuivre', 'Acid Breath', 'acide'), dragon('gold-dragonborn', 'Gold Dragonborn', 'Drakéide d\'or', 'Fire Breath (Cone)', 'feu'),
      dragon('green-dragonborn', 'Green Dragonborn', 'Drakéide vert', 'Poison Breath', 'poison'), dragon('red-dragonborn', 'Red Dragonborn', 'Drakéide rouge', 'Fire Breath (Cone)', 'feu'),
      dragon('silver-dragonborn', 'Silver Dragonborn', 'Drakéide d\'argent', 'Frost Breath', 'froid'), dragon('white-dragonborn', 'White Dragonborn', 'Drakéide blanc', 'Frost Breath', 'froid'),
    ]),
  ];

  // Emplacements de sorts par niveau de lanceur effectif (bg3.wiki/wiki/Spells).
  const slotTable = [[2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1]];

  // Liens suggérés. conf : 'wiki' = écrit sur le wiki, 'deduction' = déduit de faits du wiki, 'averifier' = non confirmé par les pages lues, 'sources' = confirmé par plusieurs sources hors wiki.
  // Un bout de lien : [classe, sous-classe ou null, nom de l'élément].
  const suggestions = [
    { type: 'conflit', conf: 'wiki', a: ['fighter', null, 'Extra Attack'], b: ['paladin', null, 'Extra Attack'],
      text: 'Les Attaques supplémentaires de deux classes ne se cumulent pas. Vous gardez une seule attaque supplémentaire.', source: 'https://bg3.wiki/wiki/Extra_Attack' },
    { type: 'synergie', conf: 'wiki', a: ['warlock', null, 'Deepened Pact'], b: ['fighter', null, 'Extra Attack'],
      text: 'Pacte de la Lame : l\'Attaque supplémentaire du pacte se cumule avec celle d\'une autre classe. Pas en mode Honneur.', source: 'https://bg3.wiki/wiki/Extra_Attack' },
    { type: 'synergie', conf: 'wiki', a: ['warlock', null, 'Deepened Pact'], b: ['paladin', null, 'Extra Attack'],
      text: 'Pacte de la Lame : l\'Attaque supplémentaire du pacte se cumule avec celle d\'une autre classe. Pas en mode Honneur.', source: 'https://bg3.wiki/wiki/Extra_Attack' },
    { type: 'synergie', conf: 'wiki', a: ['fighter', null, 'Action Surge'], b: ['paladin', null, 'Extra Attack'],
      text: 'L\'action gagnée par Fougue déclenche aussi l\'Attaque supplémentaire, même en mode Honneur.', source: 'https://bg3.wiki/wiki/Extra_Attack' },
    { type: 'synergie', conf: 'deduction', a: ['fighter', null, 'Action Surge'], b: ['warlock', null, 'Pact Magic'],
      text: 'Fougue et les emplacements de pacte reviennent au repos court. Les deux ressources suivent le même rythme.', source: 'https://bg3.wiki/wiki/Action_Surge' },
    { type: 'synergie', conf: 'sources', a: ['paladin', null, 'Divine Smite'], b: ['warlock', null, 'Pact Magic'],
      text: 'Le Châtiment divin peut dépenser un emplacement de pacte. Ces emplacements reviennent au repos court. Un bug connu de 2023 cache parfois ce choix.', source: 'https://hacktheminotaur.com/baldurs-gate-3/best-bg3-lockadin-build-multiclass-guide/' },
    { type: 'synergie', conf: 'deduction', a: ['warlock', 'the-hexblade', 'Bind Hexed Weapon'], b: ['paladin', null, 'Spellcasting'],
      text: 'L\'arme liée attaque avec le Charisme. Le Paladin utilise aussi le Charisme pour ses sorts : une seule caractéristique à monter.', source: 'https://bg3.wiki/wiki/The_Hexblade' },
    { type: 'synergie', conf: 'wiki', a: ['fighter', 'champion', 'Improved Critical Hit'], b: ['warlock', 'the-hexblade', 'Hexblade\'s Curse'],
      text: 'Les deux réduisent de 1 le jet nécessaire pour un coup critique. Le wiki indique que la réduction est cumulable.', source: 'https://bg3.wiki/wiki/Champion' },
    { type: 'synergie', conf: 'deduction', a: ['rogue', 'assassin', 'Assassinate: Ambush'], b: ['paladin', null, 'Divine Smite'],
      text: 'Un coup critique garanti sur une cible surprise. La variante critique de Châtiment divin inflige +4d8.', source: 'https://bg3.wiki/wiki/Divine_Smite' },
    { type: 'conflit', conf: 'deduction', a: ['rogue', null, 'Sneak Attack'], b: ['paladin', null, 'Fighting Style'],
      text: 'L\'Attaque sournoise demande une arme Finesse ou à distance. Le style Combat à deux mains ne s\'accorde pas avec ces armes.', source: 'https://bg3.wiki/wiki/Sneak_Attack_(Melee)' },
    { type: 'conflit', conf: 'deduction', a: ['fighter', 'eldritch-knight', 'Spellcasting'], b: ['paladin', null, 'Spellcasting'],
      text: 'Le Chevalier occulte lance ses sorts avec l\'Intelligence. Le Paladin utilise le Charisme. Deux caractéristiques à monter.', source: 'https://bg3.wiki/wiki/Classes' },
    { type: 'conflit', conf: 'deduction', a: ['rogue', 'arcane-trickster', 'Spellcasting'], b: ['warlock', null, 'Pact Magic'],
      text: 'L\'Escroc arcanique lance ses sorts avec l\'Intelligence. L\'Occultiste utilise le Charisme. Deux caractéristiques à monter.', source: 'https://bg3.wiki/wiki/Classes' },
  ];

  const rules = [
    'Le niveau maximal est 12 pour le total des classes.',
    'Les dons viennent du niveau de classe, pas du niveau du personnage.',
    'Une deuxième classe ne donne jamais de maîtrise de jet de sauvegarde.',
    'Une deuxième classe donne seulement une partie des maîtrises. Exemple : Guerrier ne donne pas l\'armure lourde.',
    'Le multiclassage est impossible en difficulté Explorateur.',
    'Chaque sort utilise la caractéristique de la classe qui l\'a donné.',
  ];

  window.BG3 = { classes, races, slotTable, suggestions, rules };
})();
