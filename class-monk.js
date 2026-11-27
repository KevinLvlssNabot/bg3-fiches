// Données relevées sur bg3.wiki le 2026-11-27.
// Format d'un élément : [nom anglais (identifiant), description, type, nom français, { tags, options }].
// Le 5e élément est optionnel. Une option : [nom anglais, nom français, description, [étiquettes]].
(function () {
  const L = (level, features) => ({ level, features });
  const T = (...tags) => ({ tags });
  const FEAT = ['Feat', 'Choisir un don.', 'don', 'Don'];
  const KI = (n) => ['Ki Points', n + ' points de ki. Recharge au repos court.', 'ressource', 'Points de ki', T('reposcourt')];
  // Disciplines élémentaires : niveau 3 sauf mention « Niveau 6 » ou « Niveau 11 ».
  const DISC = [
    ['Blade of Rime', 'Lame de givre', '2 ki. Éclat de glace à 18 m : 1d10 perforant, puis 2d6 froid dans 2 m. Surface de glace.', ['zone', 'distance']],
    ['Chill of the Mountain', 'Froid de la montagne', '1 ki. Attaque à distance : 1d10 froid, vitesse de la cible -3 m. 2d10 au niveau 9.', ['distance']],
    ['Fangs of the Fire Snake', 'Crochets du serpent de feu', '1 ki. Attaque à mains nues à 6 m, +1d10 feu. Attaques de mêlée suivantes : +1d4 feu.', ['degats']],
    ['Fist of Four Thunders', 'Poing des quatre tonnerres', '2 ki. Onde de 5 m : 2d8 tonnerre et repousse les créatures (jet de sauvegarde). 3d8 au niveau 9.', ['zone', 'poussee']],
    ['Fist of Unbroken Air', 'Poing de l\'air', '2 ki. À 9 m : 3d10 contondant, repousse de 6 m et renverse (jet de Force). 4d10 au niveau 9.', ['poussee', 'controle', 'distance']],
    ['Rush of the Gale Spirits', 'Ruée des esprits du vent', '2 ki. Vent en ligne de 12 m : dissipe les nuages, repousse de 5 m et déséquilibre (jet de Force).', ['poussee', 'controle']],
    ['Shaping of the Ice', 'Façonnage de la glace', '1 ki. Crée un cube de glace escaladable à 18 m, 10 tours.', []],
    ['Sphere of Elemental Balance', 'Sphère d\'équilibre élémentaire', '2 ki. Attaque à distance : 3d8 tonnerre, ou 2d8 acide, froid, feu, foudre ou poison avec une surface.', ['distance']],
    ['Sweeping Cinder Strike', 'Frappe de cendres', '2 ki. Cône de 5 m : 3d6 feu, moitié si jet de Dextérité réussi. 4d6 au niveau 9.', ['zone']],
    ['Touch of the Storm', 'Toucher de la tempête', '1 ki. Attaque de mêlée : 1d10 foudre, la cible perd ses réactions. Avantage contre armure métallique. 2d10 au niveau 9.', ['avantage']],
    ['Water Whip', 'Fouet de l\'onde', '2 ki. À 9 m : 3d10 contondant, attire ou renverse la cible (jet de Dextérité). 4d10 au niveau 9.', ['controle', 'poussee', 'distance']],
    ['Clench of the North Wind', 'Étreinte du vent du nord', 'Niveau 6. 3 ki. Immobilise un humanoïde (jet de Sagesse), concentration. Attaques à 3 m : coups critiques.', ['controle', 'critique']],
    ['Embrace of the Inferno', 'Étreinte du brasier', 'Niveau 6. 3 ki. 3 rayons de feu à distance, 2d6 feu chacun. 4 rayons au niveau 9.', ['distance']],
    ['Gong of the Summit', 'Gong du sommet', 'Niveau 6. 3 ki. Portée 18 m, rayon 3 m : 3d8 tonnerre (jet de Constitution). 4d8 au niveau 9.', ['zone', 'distance']],
    ['Flames of the Phoenix', 'Flammes du phénix', 'Niveau 11. 4 ki. Explosion de rayon 4 m : 8d6 feu, moitié si jet de Dextérité réussi.', ['zone', 'distance']],
    ['Mist Stance', 'Posture de brume', 'Niveau 11. 4 ki. Forme de nuage de gaz, concentration : vol, très difficile à blesser, aucune attaque possible.', ['resistance', 'mobilite']],
    ['Ride the Wind', 'Destrier des vents', 'Niveau 11. 4 ki. Donne la capacité de voler. Concentration.', ['mobilite']],
  ];
  const FLURRY = [
    ['Flurry of Blows: Topple', 'Déluge de coups : Renversement', 'La cible peut tomber À terre (jet de sauvegarde de Dextérité).', ['controle']],
    ['Flurry of Blows: Stagger', 'Déluge de coups : Chancellement', 'La cible est Chancelante : elle ne peut pas utiliser de réaction.', []],
    ['Flurry of Blows: Push', 'Déluge de coups : Poussée', 'La cible peut être poussée à 5 m (jet de sauvegarde de Force).', ['poussee']],
  ];
  const MANIFESTATIONS = [
    ['Manifestation of Body', 'Manifestation du corps', '+1d4 + modificateur de Sagesse dégâts nécrotiques.', ['degats']],
    ['Manifestation of Mind', 'Manifestation de l\'esprit', '+1d4 + modificateur de Sagesse dégâts psychiques.', ['degats']],
    ['Manifestation of Soul', 'Manifestation de l\'âme', '+1d4 + modificateur de Sagesse dégâts radiants.', ['degats']],
  ];
  const RESONATION = [
    ['Ki Resonation: Punch', 'Résonance du ki : Coup de poing', 'Action : coup de poing. Le ki de la cible entre en Résonance avec le vôtre, 10 tours.', []],
    ['Ki Resonation: Punch (Bonus Action)', 'Résonance du ki : Coup de poing (action bonus)', 'Le même coup de poing, en action bonus.', []],
    ['Ki Resonation: Blast', 'Résonance du ki : Explosion', '1 point de ki : explosion sur une cible en Résonance, 3d6 force dans 5 m. Une fois par tour.', ['zone']],
  ];

  window.BG3.classes.push({
    id: 'monk', name: 'Monk', fr: 'Moine', color: '#3f8a8a', source: 'https://bg3.wiki/wiki/Monk',
    primary: 'Dextérité, Sagesse et Constitution', saves: ['Force', 'Dextérité'], subclassLevel: 3, caster: null,
    note: 'Descriptions relevées dans le texte du wiki. Les noms français viennent de millenium.org et aidedd.org quand ils existent ; les autres sont des traductions libres à vérifier dans le jeu.',
    start: { armour: [], weapons: ['Armes simples', 'Épées courtes'] },
    multi: { armour: [], weapons: ['Armes simples', 'Épées courtes'], skills: null },
    levels: [
      L(1, [['Ki Points', '2 points de ki pour les capacités de Moine. Recharge au repos court.', 'ressource', 'Points de ki', T('reposcourt')],
            ['Unarmoured Defence', 'Sans armure ni bouclier : ajoute le modificateur de Sagesse à la classe d\'armure. Ne se cumule pas avec Armure de mage.', 'passif', 'Défense sans armure', T('ca')],
            ['Martial Arts: Dextrous Attacks', 'Armes de Moine et attaques à mains nues : utilise la Dextérité à la place de la Force si elle est plus haute.', 'passif', 'Arts martiaux : Attaques agiles'],
            ['Martial Arts: Deft Strikes', 'Armes de Moine et attaques à mains nues : 1d4 dégâts contondants, sauf si les dégâts normaux sont plus hauts.', 'passif', 'Arts martiaux : Frappes habiles', T('degats')],
            ['Martial Arts: Bonus Unarmed Strike', 'Après une attaque à mains nues ou avec une arme de Moine de corps à corps : une attaque à mains nues en action bonus.', 'bonus', 'Arts martiaux : Attaque à mains nues bonus', T('attaques')],
            ['Flurry of Blows', '1 point de ki : deux coups de poing rapides.', 'bonus', 'Déluge de coups', T('attaques', 'actions')]]),
      L(2, [KI(3),
            ['Unarmoured Movement', 'Vitesse de déplacement +3 m, sans armure ni bouclier.', 'passif', 'Déplacement sans armure', T('mobilite')],
            ['Patient Defence', '1 point de ki : désavantage aux jets d\'attaque contre vous, avantage à vos jets de sauvegarde de Dextérité.', 'bonus', 'Défense patiente', T('sauvegardes')],
            ['Step of the Wind: Dash', '1 point de ki : double la vitesse de déplacement. Le saut ne coûte plus d\'action bonus.', 'bonus', 'Déplacement aérien : Foncer', T('mobilite', 'actions')],
            ['Step of the Wind: Disengage', '1 point de ki : déplacement sans attaque d\'opportunité. Le saut ne coûte plus d\'action bonus.', 'bonus', 'Déplacement aérien : Se désengager', T('mobilite', 'actions')]]),
      L(3, [KI(4),
            ['Martial Arts: Deft Strikes', 'Le dé d\'arts martiaux passe de 1d4 à 1d6.', 'passif', 'Arts martiaux : Frappes habiles', T('degats')],
            ['Deflect Missiles', 'Réduit les dégâts d\'une attaque d\'arme à distance de 1d10 + modificateur de Dextérité + niveau de Moine.', 'réaction', 'Parade de projectiles', T('resistance')],
            ['Deflect Missiles: Redirect', '1 point de ki : attrape le projectile et le renvoie sur l\'attaquant.', 'réaction', 'Parade de projectiles : Renvoi', T('distance')]]),
      L(4, [KI(5), FEAT,
            ['Slow Fall', 'Pendant une chute, donne la résistance aux dégâts de chute.', 'réaction', 'Chute ralentie', T('resistance')]]),
      L(5, [KI(6),
            ['Extra Attack', 'Une attaque gratuite supplémentaire après une attaque à mains nues ou avec une arme.', 'passif', 'Attaque supplémentaire', T('attaques')],
            ['Stunning Strike (Melee)', '1 point de ki : dégâts d\'arme normaux. La cible peut être Étourdie (jet de sauvegarde de Constitution).', 'action', 'Frappe étourdissante (corps à corps)', T('controle')],
            ['Stunning Strike (Unarmed)', '1 point de ki : dégâts à mains nues normaux. La cible peut être Étourdie (jet de sauvegarde de Constitution).', 'action', 'Frappe étourdissante (à mains nues)', T('controle')]]),
      L(6, [KI(7),
            ['Ki-Empowered Strikes', 'Les attaques à mains nues sont magiques : elles ignorent la résistance et l\'immunité aux dégâts non magiques.', 'passif', 'Frappes de ki'],
            ['Improved Unarmoured Movement', 'Le bonus de vitesse passe de +3 m à +4,5 m, sans armure ni bouclier.', 'passif', 'Déplacement sans armure amélioré', T('mobilite')]]),
      L(7, [KI(8),
            ['Evasion', 'Jet de sauvegarde de Dextérité : aucun dégât si réussi, moitié si raté.', 'passif', 'Esquive totale', T('resistance')],
            ['Stillness of Mind', 'Si vous êtes Charmé ou Effrayé, l\'état est retiré automatiquement.', 'passif', 'Sérénité', T('etats')]]),
      L(8, [KI(9), FEAT]),
      L(9, [KI(10),
            ['Martial Arts: Deft Strikes', 'Le dé d\'arts martiaux passe de 1d6 à 1d8.', 'passif', 'Arts martiaux : Frappes habiles', T('degats')],
            ['Advanced Unarmoured Movement', 'Le terrain difficile ne ralentit plus. Saut +6 m, sans armure ni bouclier.', 'passif', 'Déplacement sans armure avancé', T('mobilite')]]),
      L(10, [KI(11),
             ['Purity of Body', 'Immunité aux dégâts de poison, à l\'état Empoisonné et aux maladies.', 'passif', 'Pureté physique', T('etats', 'resistance')],
             ['Improved Unarmoured Movement', 'Le bonus de vitesse passe de +4,5 m à +6 m, sans armure ni bouclier.', 'passif', 'Déplacement sans armure amélioré', T('mobilite')]]),
      L(11, [KI(12)]),
      L(12, [KI(13), FEAT]),
    ],
    subclasses: [
      { id: 'way-of-the-open-hand', name: 'Way of the Open Hand', fr: 'Voie de la paume', source: 'https://bg3.wiki/wiki/Way_of_the_Open_Hand', levels: [
        L(3, [['Flurry of Blows', 'Variantes améliorées de Déluge de coups. 1 point de ki : deux coups de poing, plus l\'effet de la variante utilisée.', 'bonus', 'Déluge de coups', { tags: ['attaques', 'actions'], options: FLURRY }]]),
        L(6, [['Manifestation', 'Attaques à mains nues : dégâts supplémentaires. 3 passifs activables, un seul actif à la fois.', 'passif', 'Manifestation', { tags: ['degats'], options: MANIFESTATIONS }],
              ['Wholeness of Body', 'Soigne 3 × niveau de Moine et rend la moitié des points de ki. 3 tours : une action bonus supplémentaire. Repos long.', 'action', 'Plénitude physique', T('soin', 'actions')]]),
        L(9, [['Ki Resonation', 'Un coup de poing met le ki de la cible en Résonance, puis une explosion le fait détoner.', 'action', 'Résonance du ki', { tags: ['zone'], options: RESONATION }]]),
        L(11, [['Tranquillity', 'Après un repos long, vous avez l\'état Sanctuaire jusqu\'à votre première attaque.', 'passif', 'Tranquillité']]),
      ] },
      { id: 'way-of-shadow', name: 'Way of Shadow', fr: 'Voie de l\'ombre', source: 'https://bg3.wiki/wiki/Way_of_Shadow', levels: [
        L(3, [['Minor Illusion', 'Sort mineur gratuit : Illusion mineure.', 'sorts', 'Illusion mineure', T('sorts')],
              ['Shadow Arts: Hide', 'Se cache avec un test de Discrétion.', 'bonus', 'Artiste des ombres : Se cacher', T('furtivite')],
              ['Shadow Arts: Pass Without Trace', '2 points de ki : +10 aux tests de Discrétion pour vous et les alliés proches. Concentration.', 'action', 'Artiste des ombres : Passage sans traces', T('furtivite', 'allies', 'sorts')],
              ['Shadow Arts: Darkness', '2 points de ki : nuage de ténèbres magiques qui aveugle les créatures à l\'intérieur. Concentration.', 'action', 'Artiste des ombres : Ténèbres', T('sorts')],
              ['Shadow Arts: Darkvision', '2 points de ki : une créature voit dans le noir jusqu\'à 12 m, jusqu\'au repos long.', 'action', 'Artiste des ombres : Vision dans le noir', T('sorts')],
              ['Shadow Arts: Silence', '2 points de ki : sphère de silence. Créatures réduites au silence et immunisées aux dégâts de tonnerre. Concentration.', 'action', 'Artiste des ombres : Silence', T('sorts')]]),
        L(5, [['Cloak of Shadows', 'Devient Invisible si vous êtes dans une zone obscurcie.', 'action', 'Linceul d\'ombre', T('furtivite')]]),
        L(6, [['Shadow Step', 'Se téléporte d\'une ombre à une autre. Avantage au prochain jet d\'attaque de corps à corps.', 'bonus', 'Foulée d\'ombre', T('teleport', 'avantage')]]),
        L(11, [['Shadow Strike', '3 points de ki : se téléporte sur un ennemi (9 m) et frappe avec l\'arme, +3d8 dégâts psychiques. Il faut être invisible ou caché.', 'action', 'Frappe de l\'ombre', T('teleport', 'degats')],
               ['Shadow Strike: Unarmed', '3 points de ki : la même frappe, à mains nues.', 'action', 'Frappe de l\'ombre : Attaque à mains nues', T('teleport', 'degats')]]),
      ] },
      { id: 'way-of-the-four-elements', name: 'Way of the Four Elements', fr: 'Voie des quatre éléments', source: 'https://bg3.wiki/wiki/Way_of_the_Four_Elements', levels: [
        L(3, [['Disciple of the Elements', 'Sorts élémentaires payés en ki. DD = 8 + maîtrise + Sagesse. Choisir 3 disciplines de niveau 3.', 'choix', 'Disciple des éléments', { tags: ['sorts'], options: DISC }],
              ['Harmony of Fire and Water', 'Hors combat : rend la moitié des points de ki. Une fois par repos long.', 'action', 'Harmonie du feu et de l\'eau']]),
        L(6, [['Elemental Disciplines', 'Choisir 1 discipline supplémentaire. 3 nouvelles disciplines de niveau 6.', 'choix', 'Disciplines élémentaires', { tags: ['sorts'], options: DISC }]]),
        L(9, [['Elemental Disciplines', 'Choisir 1 discipline supplémentaire.', 'choix', 'Disciplines élémentaires', { tags: ['sorts'], options: DISC }],
              ['Improved Elemental Casting', 'Plusieurs disciplines offensives : +1 dé de dégâts. Étreinte du vent du nord : +1 cible. Étreinte du brasier : +1 rayon.', 'passif', 'Incantation élémentaire améliorée', T('degats')]]),
        L(11, [['Elemental Disciplines', 'Choisir 1 discipline supplémentaire. 3 nouvelles disciplines de niveau 11.', 'choix', 'Disciplines élémentaires', { tags: ['sorts'], options: DISC }]]),
      ] },
      { id: 'way-of-the-drunken-master', name: 'Way of the Drunken Master', fr: 'Art martial de l\'ivrogne', source: 'https://bg3.wiki/wiki/Way_of_the_Drunken_Master', levels: [
        L(3, [['Cheeky Tipple', 'Immunité aux effets négatifs de l\'état Ivre. Une fois par jour, boire de l\'alcool rend la moitié des points de ki.', 'passif', 'Petit verre en douce'],
              ['Drunken Performance', 'Maîtrise de la compétence Représentation.', 'passif', 'Représentation ivre', T('competences')],
              ['Drunken Technique', 'Remplace Déluge de coups. 1 point de ki : deux coups de poing, +3 m de déplacement et effet de Se désengager.', 'bonus', 'Technique de l\'ivrogne', T('attaques', 'mobilite', 'actions')]]),
        L(4, [['Intoxicating Strike', '1 point de ki : coup de poing. La cible peut devenir Ivre (jet de sauvegarde de Constitution).', 'action', 'Coup enivrant'],
              ['Intoxicating Strike (Bonus Action)', '1 point de ki : le même coup de poing, en action bonus.', 'bonus', 'Coup enivrant (action bonus)'],
              ['Life of the Party', 'Quand Coup enivrant touche : bonus à la classe d\'armure et aux jets d\'attaque contre les cibles Ivres, pendant 1 tour.', 'passif', 'Boute-en-train', T('ca', 'avantage')]]),
        L(6, [['Leap to Your Feet', 'À terre, se relever coûte seulement 1,5 m de déplacement.', 'passif', 'Redressement rapide', T('mobilite')],
              ['Redirect Attack', '1 point de ki : quand une attaque de corps à corps vous rate, une attaque à mains nues contre l\'attaquant.', 'réaction', 'Détournement d\'attaque', T('attaques')]]),
        L(9, [['Sobering Realisation', '1 point de ki : frappe une cible Ivre, +2d8 + Sagesse dégâts psychiques. La cible n\'est plus Ivre.', 'action', 'Dégrisement rapide', T('degats')]]),
        L(11, [['Drunkard\'s Luck', '2 points de ki : annule le désavantage d\'un test de caractéristique, jet d\'attaque ou jet de sauvegarde.', 'réaction', 'Chance de l\'ivrogne']]),
      ] },
    ],
  });
})();
