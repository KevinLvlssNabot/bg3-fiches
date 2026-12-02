// Pouvoirs illithids relevés sur bg3.wiki le 2026-12-02.
// [englishName, frenchName, description, [tagIds], tier, kind]
// tier : 'base' = disponible dès le premier parasite ; 'elite' = demande la transformation en demi-illithid (parasite astral).
// « Éveil » et « Instinct de survie » sont hors de l'arbre : ils viennent d'événements de l'histoire (classés 'base').
// Les pouvoirs de l'illithid complet (cérémorphose finale) ne sont pas repris ici.
window.BG3.illithid = [
  ['Shield of Thralls', 'Bouclier des esclaves', 'Vous ou un allié à 9 m gagnez 10 PV temporaires. Épuisés par des dégâts, ils éclatent et peuvent étourdir les ennemis proches. Repos court.', ['pvtemp', 'controle', 'allies'], 'base', 'action'],
  ['Luck of the Far Realms', 'Chance des Royaumes lointains', 'Quand votre jet d\'attaque touche un ennemi, changez-le en coup critique. Une fois par repos long.', ['critique'], 'base', 'réaction'],
  ['Charm', 'Charme', 'Charme l\'ennemi qui vous attaque : il ne peut plus vous attaquer jusqu\'à son prochain tour. Il a l\'avantage au jet de sauvegarde.', ['controle'], 'base', 'réaction'],
  ['Psionic Backlash', 'Contrecoup psionique', 'Quand un ennemi à 9 m lance un sort, il subit 1d4 dégâts psychiques par niveau du sort.', ['degats'], 'base', 'réaction'],
  ['Favourable Beginnings', 'Débuts favorables', 'Votre premier jet d\'attaque ou test de caractéristique contre chaque cible gagne un bonus égal à votre bonus de maîtrise.', ['avantage'], 'base', 'passif'],
  ['Concentrated Blast', 'Décharge concentrée', '3d6 dégâts psychiques à 9 m. Demande une concentration en cours, qui prend fin. Cible concentrée : vous récupérez les dégâts infligés. Une fois par tour.', ['degats', 'soin'], 'base', 'action'],
  ['Displace', 'Déplacement', 'Les créatures qui subissent des dégâts de chute à cause de vos actions subissent 1d8 dégâts psychiques en plus.', ['degats'], 'base', 'passif'],
  ['Ability Drain', 'Drain de caractéristique', 'Une fois par tour, votre attaque réduit de 1 la caractéristique de la cible utilisée pour le jet d\'attaque (minimum 1). Rétablie après le combat.', [], 'base', 'passif'],
  ['Cull the Weak', 'Élimination des faibles', 'Une créature que vous faites passer sous autant de PV que vos pouvoirs illithids évolués meurt. Les ennemis proches subissent 1 à 4 dégâts psychiques.', ['degats'], 'base', 'passif'],
  ['Perilous Stakes', 'Enjeux périlleux', 'Une créature à 9 m se soigne quand elle attaque, mais devient vulnérable à tous les dégâts. 3 tours. Repos long.', ['soin'], 'base', 'action'],
  ['Awakened', 'Éveil', 'Hors arbre : obtenu en résistant au zaith\'isk de la crèche Y\'llek. Tous vos pouvoirs illithids coûtent une action bonus au lieu d\'une action. Non désactivable.', ['actions'], 'base', 'passif'],
  ['Survival Instinct', 'Instinct de survie', 'Hors arbre : récompense de la quête d\'Omeluum. Pendant 3 tours, une créature à 18 m qui tombe à 0 PV récupère 3d4 PV. Repos court.', ['soin', 'allies'], 'base', 'action'],
  ['Illithid Persuasion', 'Persuasion illithid', 'Débloqué automatiquement. En dialogue, imposez votre autorité aux porteurs de la marque de l\'Absolue. Une fois par repos long.', ['competences'], 'base', 'passif'],
  ['Repulsor', 'Répulseur', 'Repousse tout et tous de 6 m et inflige 2d6 dégâts de force. Sauvegarde de Force : dégâts réduits de moitié. Repos court.', ['poussee', 'zone'], 'base', 'action'],
  ['Psionic Overload', 'Surcharge psionique', 'Pendant 10 tours, vos attaques infligent 1d4 dégâts psychiques en plus, mais vous subissez 1d4 dégâts psychiques à chaque tour. Repos court.', ['degats'], 'base', 'action'],
  ['Stage Fright', 'Trac', 'Zone de 6 m à 18 m. Désavantage aux attaques des cibles, qui subissent 2d6 dégâts psychiques à chaque attaque ratée. 3 tours. Repos court.', ['controle', 'degats'], 'base', 'action'],
  ['Transfuse Health', 'Transfusion de santé', 'Sacrifiez la moitié de vos PV restants pour soigner une cible à 9 m du même montant.', ['soin', 'allies'], 'base', 'action'],
  ['Force Tunnel', 'Tunnel de force', 'Chargez sur 9 m et repoussez de 4 m les objets et créatures sur votre chemin. Pas d\'attaque d\'opportunité. Repos court.', ['poussee', 'mobilite'], 'base', 'action'],

  ['Absorb Intellect', 'Absorption d\'intellect', 'Cible à 9 m : son Intelligence baisse de 1 par tour et vous récupérez 1d8 PV par tour, pendant 5 tours. Repos court.', ['soin'], 'elite', 'action'],
  ['Mind Blast', 'Décharge mentale', 'Cône de 14 m : 4d8 + modificateur d\'incantation dégâts psychiques et étourdissement possible (sauvegarde d\'Intelligence). Repos long.', ['zone', 'controle'], 'elite', 'action'],
  ['Psionic Dominance', 'Domination psionique', 'Annule un sort qu\'un ennemi à 18 m lance sur vous, de niveau inférieur ou égal à votre bonus de maîtrise. Repos long.', ['sorts'], 'elite', 'réaction'],
  ['Illithid Expertise', 'Expertise illithid', 'Expertise en Persuasion, Tromperie et Intimidation. Donne aussi la maîtrise de ces compétences si vous ne l\'avez pas.', ['competences'], 'elite', 'passif'],
  ['Displacer Beast Shape', 'Forme de bête éclipsante', 'Vous devenez une bête éclipsante de 85 PV. Vous gardez Intelligence, Sagesse et Charisme. À 0 PV, vous reprenez votre forme. Repos long.', [], 'elite', 'action'],
  ['Fracture Psyche', 'Fracture de la psyché', 'Cible à 9 m : CA et jets de sauvegarde réduits de 1 pendant 5 tours. Si elle meurt, relancez une version renforcée (−2). Repos court.', [], 'elite', 'action'],
  ['Freecast', 'Incantation libre', 'Votre prochaine action ou votre prochain sort ne coûte ni emplacement de sort, ni charge, ni ressource. Désactivable. Une fois par repos long.', ['sorts'], 'elite', 'passif'],
  ['Mind Sanctuary', 'Sanctuaire mental', 'Zone de 3 m, à 9 m : ceux qui s\'y trouvent échangent librement actions et actions bonus. Mode Honneur : donne seulement Hâte. Repos long.', ['actions', 'allies'], 'elite', 'action'],
  ['Black Hole', 'Trou noir', 'Zone de 9 m : attire les ennemis proches et peut les ralentir. 5 tours. Cinq autres trous noirs peuvent suivre le premier. Repos court.', ['controle', 'poussee'], 'elite', 'action'],
  ['Fly', 'Vol', 'Obtenu automatiquement à la transformation en demi-illithid. Volez jusqu\'à 18 m. Coûte du déplacement, mais ni action ni action bonus.', ['mobilite'], 'elite', 'action'],
];
