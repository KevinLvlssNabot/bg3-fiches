// Liens suggérés pour les 12 classes. Ce fichier se charge après data.js et les fichiers class-*.js.
// conf : 'wiki' = écrit sur le wiki, 'deduction' = déduit de faits du wiki, 'averifier' = non confirmé.
(function () {
  const D = window.BG3, out = D.suggestions;
  const key = (s) => [s.a.join('|'), s.b.join('|')].sort().join(' ~ ');
  const seen = new Set(out.map(key));
  const add = (type, conf, a, b, text, source) => { const s = { type, conf, a, b, text, source }; if (!seen.has(key(s))) { seen.add(key(s)); out.push(s); } };
  const XA = 'https://bg3.wiki/wiki/Extra_Attack';

  // Toutes les sources d'Attaque supplémentaire (élément nommé « Extra Attack » sur le wiki).
  const extra = [];
  for (const c of D.classes) {
    if (c.levels.some((l) => l.features.some((f) => f[0] === 'Extra Attack'))) extra.push([c.id, null, 'Extra Attack']);
    for (const s of c.subclasses) if (s.levels.some((l) => l.features.some((f) => f[0] === 'Extra Attack'))) extra.push([c.id, s.id, 'Extra Attack']);
  }
  for (let i = 0; i < extra.length; i++) for (let j = i + 1; j < extra.length; j++) {
    if (extra[i][0] !== extra[j][0]) add('conflit', 'wiki', extra[i], extra[j], 'Les Attaques supplémentaires de deux classes ne se cumulent pas. Vous gardez une seule attaque supplémentaire.', XA);
  }
  for (const e of extra) {
    add('synergie', 'wiki', ['warlock', null, 'Deepened Pact'], e, 'Pacte de la lame : l\'attaque supplémentaire du pacte se cumule avec celle d\'une autre classe. Pas en mode Honneur.', XA);
    if (e[0] !== 'fighter') add('synergie', 'wiki', ['fighter', null, 'Action Surge'], e, 'L\'action supplémentaire du Guerrier déclenche aussi l\'Attaque supplémentaire, même en mode Honneur.', XA);
  }

  // Barbare
  add('conflit', 'wiki', ['barbarian', null, 'Rage'], ['paladin', null, 'Spellcasting'], 'Pendant la rage, vous ne pouvez ni lancer de sorts ni vous concentrer sur un sort. La rage arrête la concentration.', 'https://bg3.wiki/wiki/Rage');
  add('conflit', 'wiki', ['barbarian', null, 'Rage'], ['warlock', null, 'Pact Magic'], 'Pendant la rage, vous ne pouvez ni lancer de sorts ni vous concentrer sur un sort. La rage arrête la concentration.', 'https://bg3.wiki/wiki/Rage');
  add('synergie', 'deduction', ['barbarian', null, 'Reckless Attack'], ['rogue', null, 'Sneak Attack'], 'Le Barbare obtient l\'avantage aux jets d\'attaque. L\'Attaque sournoise demande un avantage, avec une arme Finesse ou à distance.', 'https://bg3.wiki/wiki/Barbarian');
  // Rôdeur
  add('synergie', 'deduction', ['ranger', 'gloom-stalker', 'Dread Ambusher'], ['rogue', 'assassin', 'Assassinate: Initiative'], 'Le Pisteur des ténèbres gagne +3 à l\'initiative et une attaque de plus au premier tour. L\'Assassin a l\'avantage contre les créatures qui n\'ont pas encore joué.', 'https://bg3.wiki/wiki/Gloom_Stalker');
  // Barde
  add('synergie', 'deduction', ['bard', null, 'Song of Rest'], ['warlock', null, 'Pact Magic'], 'Le chant du Barde donne l\'effet d\'un repos court. Les emplacements de pacte reviennent au repos court.', 'https://bg3.wiki/wiki/Song_of_Rest');
  add('synergie', 'deduction', ['bard', null, 'Song of Rest'], ['fighter', null, 'Action Surge'], 'Le chant du Barde donne l\'effet d\'un repos court. L\'action supplémentaire du Guerrier revient au repos court.', 'https://bg3.wiki/wiki/Song_of_Rest');
  add('conflit', 'averifier', ['bard', null, 'Jack of All Trades'], ['fighter', 'champion', 'Remarkable Athlete: Proficiency'], 'Les deux ajoutent la moitié du bonus de maîtrise aux tests sans maîtrise. Le wiki ne dit pas si les bonus se cumulent.', 'https://bg3.wiki/wiki/Jack_of_All_Trades');
  // Magicien
  add('synergie', 'deduction', ['fighter', 'eldritch-knight', 'Spellcasting'], ['wizard', null, 'Transcribing scrolls'], 'Le Magicien copie un parchemin s\'il a un emplacement du niveau du sort, même obtenu par multiclassage. Les deux utilisent l\'Intelligence.', 'https://bg3.wiki/wiki/Wizard');
  add('synergie', 'deduction', ['cleric', null, 'Spellcasting'], ['wizard', null, 'Transcribing scrolls'], 'Le Magicien copie un parchemin s\'il a un emplacement du niveau du sort, même obtenu par multiclassage. Le wiki cite Clerc 4 / Magicien 1.', 'https://bg3.wiki/wiki/Wizard');
  add('conflit', 'deduction', ['wizard', null, 'Spellcasting'], ['paladin', null, 'Spellcasting'], 'Le Magicien lance ses sorts avec l\'Intelligence. Le Paladin utilise le Charisme. Deux caractéristiques à monter.', 'https://bg3.wiki/wiki/Classes');
  // Ensorceleur
  add('conflit', 'wiki', ['sorcerer', null, 'Metamagic'], ['warlock', null, 'Pact Magic'], 'Sort jumeau ne peut pas doubler un sort à plusieurs cibles. Le wiki cite la Décharge occulte après le niveau 5.', 'https://bg3.wiki/wiki/Metamagic:_Twinned_Spell');
  add('synergie', 'deduction', ['sorcerer', null, 'Spellcasting'], ['warlock', null, 'Pact Magic'], 'Les deux classes lancent leurs sorts avec le Charisme : une seule caractéristique à monter.', 'https://bg3.wiki/wiki/Sorcerer');
  add('synergie', 'deduction', ['sorcerer', null, 'Spellcasting'], ['paladin', null, 'Divine Smite'], 'Les deux utilisent le Charisme. Les niveaux d\'Ensorceleur ajoutent des emplacements, et le Châtiment divin dépense un emplacement.', 'https://bg3.wiki/wiki/Divine_Smite');
  add('conflit', 'deduction', ['sorcerer', 'draconic-bloodline', 'Draconic Resilience'], ['warlock', 'the-hexblade', 'Hex Warrior'], 'La CA de base 13 fonctionne seulement sans armure. La maîtrise des armures intermédiaires ne s\'y ajoute pas.', 'https://bg3.wiki/wiki/Draconic_Bloodline');
  // Druide
  add('synergie', 'deduction', ['druid', 'circle-of-the-spores', 'Symbiotic Entity'], ['fighter', null, 'Extra Attack'], 'L\'Entité symbiotique ajoute 1d6 dégâts nécrotiques à chaque attaque d\'arme. Plus d\'attaques par tour donne plus de dégâts.', 'https://bg3.wiki/wiki/Symbiotic_Entity');
  add('conflit', 'deduction', ['druid', null, 'Wild Shape'], ['warlock', null, 'Pact Magic'], 'En Forme sauvage, le personnage ne peut pas lancer de sorts. Les emplacements de pacte ne servent pas sous forme de bête.', 'https://bg3.wiki/wiki/Wild_Shape');
  add('conflit', 'deduction', ['druid', null, 'Spellcasting'], ['paladin', null, 'Spellcasting'], 'Le Druide lance ses sorts avec la Sagesse. Le Paladin utilise le Charisme. Deux caractéristiques à monter.', 'https://bg3.wiki/wiki/Classes');
  // Moine
  add('synergie', 'wiki', ['rogue', 'thief', 'Fast Hands'], ['monk', null, 'Flurry of Blows'], 'L\'action bonus supplémentaire du Voleur permet d\'utiliser le Déluge de coups plusieurs fois par tour.', 'https://bg3.wiki/wiki/Flurry_of_Blows');
  add('conflit', 'deduction', ['monk', null, 'Unarmoured Defence'], ['warlock', 'the-hexblade', 'Hex Warrior'], 'La Défense sans armure ne fonctionne pas avec une armure ou un bouclier. Les maîtrises d\'armure de la Lame maudite deviennent inutiles.', 'https://bg3.wiki/wiki/Unarmoured_Defence_(Monk)');
  add('conflit', 'averifier', ['monk', null, 'Unarmoured Defence'], ['barbarian', null, 'Unarmoured Defence'], 'Les deux classes ont une Défense sans armure avec un calcul différent. Une seule formule de CA s\'applique à la fois.', 'https://bg3.wiki/wiki/Unarmoured_Defence_(Monk)');
  // Clerc
  add('synergie', 'deduction', ['cleric', null, 'Spellcasting'], ['paladin', null, 'Divine Smite'], 'Le Clerc est un lanceur complet : ses niveaux ajoutent des emplacements. Le Châtiment divin dépense un emplacement (maximum 5d8).', 'https://bg3.wiki/wiki/Spells');
  add('conflit', 'deduction', ['cleric', null, 'Spellcasting'], ['paladin', null, 'Spellcasting'], 'Le Clerc lance ses sorts avec la Sagesse. Le Paladin utilise le Charisme. Deux caractéristiques à monter.', 'https://bg3.wiki/wiki/Spells');
  add('conflit', 'deduction', ['cleric', 'war-domain', 'War Priest'], ['fighter', null, 'Extra Attack'], 'Le Domaine de la Guerre donne une attaque en action bonus. Les actions bonus ne déclenchent pas l\'Attaque supplémentaire.', XA);
  add('conflit', 'deduction', ['cleric', null, 'Spellcasting'], ['warlock', null, 'Pact Magic'], 'Les niveaux d\'Occultiste ne comptent pas pour les emplacements du Clerc. Sagesse d\'un côté, Charisme de l\'autre.', 'https://bg3.wiki/wiki/Spells');
})();
