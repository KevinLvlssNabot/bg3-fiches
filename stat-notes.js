// Relevé sur bg3.wiki le 2026-12-19. Notes d'information : la page ne calcule pas ces bonus.
// Sources : « List of features and items that affect ability scores », « List of features and items that affect saving throws »,
// « Permanent bonuses », « Abilities » et la page de chaque élément. Noms d'objets en anglais : nom français non relevé.
window.BG3.statNotes = {
  // Bonus permanents de caractéristique obtenus par une quête ou une interaction.
  permanent: [
    ['Auntie Ethel\'s Hair : objet cédé par Auntie Ethel si vous l\'épargnez (acte 1)', '+1 à une caractéristique au choix, peut dépasser 20'],
    ['Potion of Everlasting Vigour : donnée par Araj Oblodra si Astarion la mord (acte 2)', '+2 Force, peut dépasser 20, conservé après un changement de classe'],
    ['Mirror of Loss, souvenir au choix (acte 3) : prière à Shar réussie (Religion DD 25) puis souvenir sacrifié', '+2 à une caractéristique au choix, maximum 24'],
    ['Mirror of Loss, Patriar\'s Memory (acte 3) : tirage caché après un souvenir sacrifié', '+1 Charisme, maximum 24. L\'infobulle du jeu annonce +2 par erreur'],
  ],
  // Objets et élixirs qui fixent une caractéristique. Sans effet si la valeur est déjà plus haute.
  setItems: [
    ['Elixir of Cloud Giant Strength', 'fixe la Force à 27 jusqu\'au repos long, remplace tout autre élixir'],
    ['Elixir of Hill Giant Strength', 'fixe la Force à 21 jusqu\'au repos long, remplace tout autre élixir'],
    ['Gauntlets of Hill Giant Strength', 'fixe la Force à 23, +1 aux jets de sauvegarde de Force'],
    ['Amulet of Greater Health', 'fixe la Constitution à 23, avantage aux jets de sauvegarde de Constitution'],
    ['Club of Hill Giant Strength', 'fixe la Force à 19'],
    ['Handmaiden\'s Mace', 'fixe la Force à 18'],
    ['Gloves of Dexterity', 'fixe la Dextérité à 18'],
    ['Warped Headband of Intellect', 'fixe l\'Intelligence à 17'],
  ],
  // Capacités de classe et de sous-classe (niveaux 1 à 12) qui ajoutent aux jets de sauvegarde ou donnent une maîtrise.
  saves: [
    ['Paladin 6 : Aura de protection', 'vous et les alliés à 3 m ajoutez votre modificateur de Charisme à tous les jets de sauvegarde'],
    ['Rôdeur, Pisteur des ténèbres 7 : Volonté de fer', 'maîtrise des jets de sauvegarde de Sagesse et d\'Intelligence'],
    ['Magicien, École de transmutation 6 : Pierre du transmutateur (Constitution)', 'le porteur de la pierre a la maîtrise des jets de sauvegarde de Constitution'],
    ['Barde 1 : Inspiration bardique', 'l\'allié ciblé peut ajouter 1d6 à son prochain jet de sauvegarde (1d8 au niveau 5, 1d10 au niveau 10)'],
    ['Barde, Collège de la vaillance 3 : Inspiration martiale', 'l\'allié ciblé peut ajouter 1d6 à son prochain jet de sauvegarde (1d8 au niveau 5, 1d10 au niveau 10)'],
    ['Barbare, Magie sauvage 3 : Conscience magique', 'toutes les créatures à 3 m, ennemis compris, ajoutent 1d4 à leurs jets de sauvegarde pendant 1 tour'],
    ['Ensorceleur, Magie sauvage 6 : Chance forcée', 'réaction, 2 points de sorcellerie : +1d4 ou -1d4 au jet de sauvegarde d\'une cible à 18 m'],
    ['Druide, Cercle céleste 6 : Présage cosmique', 'présage de bonheur : augmente un jet de sauvegarde ; présage de malheur : le diminue'],
  ],
};
