// Données relevées sur bg3.wiki le 2026-11-27.
// Format d'un élément : [nom anglais (identifiant), description, type, nom français, { tags, options }].
// Le 5e élément est optionnel. Une option : [nom anglais, nom français, description, [étiquettes]].
(function () {
  const L = (level, features) => ({ level, features });
  const T = (...tags) => ({ tags });
  const FEAT = ['Feat', 'Choisir un don.', 'don', 'Don'];
  const STYLES = [
    ['Duelling', 'Duel', 'Arme de mêlée à une main et aucune arme dans l\'autre : +2 dégâts. Bouclier autorisé.', ['degats']],
    ['Two-Weapon Fighting', 'Combat à deux armes', 'Ajoute le modificateur de caractéristique aux dégâts de l\'attaque de la main secondaire.', ['degats']],
  ];
  const FLOURISHES = [
    ['Defensive Flourish', 'Moulinet défensif', 'Attaque d\'arme, +1d6 dégâts. Classe d\'armure +4 si l\'attaque touche. Corps à corps ou distance.', ['ca', 'degats']],
    ['Slashing Flourish', 'Moulinet tranchant', 'Attaque jusqu\'à 2 ennemis, +1d6 dégâts. Un jet d\'attaque par cible. Corps à corps ou distance.', ['attaques', 'degats']],
    ['Mobile Flourish', 'Moulinet mobile', 'Attaque d\'arme, +1d6 dégâts, repousse la cible de 6 m. Vous pouvez ensuite vous téléporter près d\'elle.', ['poussee', 'teleport', 'degats']],
  ];
  window.BG3.classes.push({
    id: 'bard', name: 'Bard', fr: 'Barde', color: '#b0487a', source: 'https://bg3.wiki/wiki/Bard',
    primary: 'Charisme', saves: ['Dextérité', 'Charisme'], subclassLevel: 3, caster: 'full',
    note: 'Maîtrises de sous-classe, type d\'action des Moulinets et charges d\'Inspiration bardique vérifiés sur le texte brut du wiki. Plusieurs noms français ne sont pas confirmés par une source.',
    start: { armour: ['Armure légère'], weapons: ['Armes simples', 'Arbalètes de poing', 'Épées longues', 'Rapières', 'Épées courtes'] },
    multi: { armour: ['Armure légère'], weapons: [], skills: '1 compétence au choix et 1 instrument de musique' },
    levels: [
      L(1, [['Spellcasting', 'Charisme. 2 sorts mineurs, 4 sorts connus. Les sorts de Barde sont toujours préparés.', 'sorts', 'Incantation', T('sorts')],
            ['Bardic Inspiration', 'Un allié à 18 m ajoute 1d6 à un jet d\'attaque, de caractéristique ou de sauvegarde. 3 charges, repos long.', 'bonus', 'Inspiration bardique', T('allies')]]),
      L(2, [['Song of Rest', 'Vous et vos alliés récupérez comme après un repos court. Recharge au repos long.', 'action', 'Chant reposant', T('soin', 'reposcourt')],
            ['Jack of All Trades', 'Ajoute la moitié du bonus de maîtrise aux tests de caractéristique sans maîtrise. Pas à l\'initiative.', 'passif', 'Touche-à-tout', T('competences')]]),
      L(3, [['Expertise', 'Expertise dans 2 compétences maîtrisées.', 'passif', 'Expertise', T('competences')],
            ['Spell level 2', 'Débloque les sorts de niveau 2.', 'sorts', 'Sorts de niveau 2', T('sorts')]]),
      L(4, [FEAT]),
      L(5, [['Improved Bardic Inspiration', 'Le dé d\'Inspiration bardique passe au d8.', 'passif', 'Inspiration bardique améliorée', T('allies')],
            ['Font of Inspiration', 'Toutes les charges d\'Inspiration bardique reviennent au repos court ou long.', 'passif', 'Source d\'inspiration', T('reposcourt')],
            ['Bardic Inspiration', '1 charge supplémentaire (4 au total).', 'ressource', 'Inspiration bardique', T('allies')],
            ['Spell level 3', 'Débloque les sorts de niveau 3.', 'sorts', 'Sorts de niveau 3', T('sorts')]]),
      L(6, [['Countercharm', 'Vous et les alliés à 9 m avez l\'avantage aux jets de sauvegarde contre Charmé et Effrayé. 3 tours.', 'action', 'Contre-charme', T('etats', 'allies')]]),
      L(7, [['Spell level 4', 'Débloque les sorts de niveau 4.', 'sorts', 'Sorts de niveau 4', T('sorts')]]),
      L(8, [FEAT,
            ['Bardic Inspiration', '1 charge supplémentaire (5 au total).', 'ressource', 'Inspiration bardique', T('allies')]]),
      L(9, [['Spell level 5', 'Débloque les sorts de niveau 5.', 'sorts', 'Sorts de niveau 5', T('sorts')]]),
      L(10, [['Expertise', 'Expertise dans 2 compétences supplémentaires.', 'passif', 'Expertise', T('competences')],
             ['Improved Bardic Inspiration', 'Le dé d\'Inspiration bardique passe au d10.', 'passif', 'Inspiration bardique améliorée', T('allies')],
             ['Magical Secrets', 'Apprend 2 sorts d\'autres classes dans la liste des Secrets magiques, jusqu\'au niveau 5.', 'sorts', 'Secrets magiques', T('sorts')]]),
      L(11, [['Spell level 6', 'Débloque les sorts de niveau 6.', 'sorts', 'Sorts de niveau 6', T('sorts')]]),
      L(12, [FEAT]),
    ],
    subclasses: [
      { id: 'college-of-lore', name: 'College of Lore', fr: 'Collège du savoir', source: 'https://bg3.wiki/wiki/College_of_Lore', levels: [
        L(3, [['Skill Proficiencies', 'Maîtrise de 3 compétences au choix.', 'choix', 'Maîtrises supplémentaires', T('competences')],
              ['Cutting Words', '1 charge d\'Inspiration bardique : -1d6 à un jet d\'attaque ou de caractéristique de la cible. d8 au niveau 5, d10 au niveau 10.', 'réaction', 'Mots cinglants', T('allies')]]),
        L(6, [['Magical Secrets', 'Apprend 2 sorts d\'autres classes dans la liste des Secrets magiques, jusqu\'au niveau 3.', 'sorts', 'Secrets magiques', T('sorts')]]),
      ] },
      { id: 'college-of-valour', name: 'College of Valour', fr: 'Collège de la vaillance', source: 'https://bg3.wiki/wiki/College_of_Valour', levels: [
        L(3, [['Proficiencies', 'Maîtrise des armures intermédiaires, des boucliers et des armes martiales.', 'passif', 'Maîtrises supplémentaires', T('maitrises')],
              ['Combat Inspiration', '1 charge d\'Inspiration bardique : un allié à 18 m ajoute 1d6 à un jet d\'attaque, de caractéristique, de sauvegarde, aux dégâts d\'arme ou à la CA.', 'bonus', 'Inspiration martiale', T('allies', 'degats', 'ca')]]),
        L(6, [['Extra Attack', 'Une attaque gratuite supplémentaire après une attaque à mains nues ou avec une arme.', 'passif', 'Attaque supplémentaire', T('attaques')]]),
      ] },
      { id: 'college-of-swords', name: 'College of Swords', fr: 'Collège des épées', source: 'https://bg3.wiki/wiki/College_of_Swords', levels: [
        L(3, [['Medium Armour Proficiency', 'Maîtrise des armures intermédiaires.', 'passif', 'Maîtrise des armures intermédiaires', T('maitrises')],
              ['Scimitars Proficiency', 'Maîtrise des cimeterres.', 'passif', 'Maîtrise des cimeterres', T('maitrises')],
              ['Fighting Style', 'Choisir 1 style de combat.', 'choix', 'Style de combat', { options: STYLES }],
              ['Blade Flourish', 'Action : attaque spéciale au choix. 1 charge d\'Inspiration bardique, dépensée seulement si l\'attaque touche. Dé bonus : d8 au niveau 5, d10 au niveau 10.', 'action', 'Moulinet', { tags: ['degats'], options: FLOURISHES }]]),
        L(6, [['Extra Attack', 'Une attaque gratuite supplémentaire après une attaque à mains nues ou avec une arme.', 'passif', 'Attaque supplémentaire', T('attaques')]]),
      ] },
      { id: 'college-of-glamour', name: 'College of Glamour', fr: 'Collège de la séduction', source: 'https://bg3.wiki/wiki/College_of_Glamour', levels: [
        L(3, [['Mantle of Inspiration', '1 charge d\'Inspiration bardique : 2 alliés à 9 m gagnent 5 PV temporaires. Qui les touche au corps à corps est charmé.', 'bonus', 'Apparence inspirante', T('pvtemp', 'allies', 'controle')]]),
        L(6, [['Mantle of Majesty: Command', 'Ordonne à une créature de fuir, approcher, s\'arrêter, se coucher ou lâcher son arme. Une cible charmée rate son jet. Repos long.', 'bonus', 'Apparence majestueuse : Injonction', T('controle')],
              ['Mantle of Inspiration', 'Passe à 3 alliés et 8 PV temporaires.', 'passif', 'Apparence inspirante', T('pvtemp', 'allies')]]),
        L(10, [['Mantle of Inspiration', 'Passe à 4 alliés et 11 PV temporaires.', 'passif', 'Apparence inspirante', T('pvtemp', 'allies')]]),
      ] },
    ],
  });
})();
