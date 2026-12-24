/* Imperial Knights, Warhammer 40,000 11th edition. Rules are summarised, not quoted.
   Sources: Imperial Knights Faction Pack 1.3 (December 2026), points v1.7, core rules v1.7, Mission Deck 2026-27.

   Phase codes used in every "p" list:
   pre = before the battle, rs = start of battle round
   m? = my turn, o? = opponent's turn, where ? is c command, m movement, s shooting, h charge, f fight, e end of turn */
const D = {};
D.checked = '24 December 2026';

D.disp = { th: 'Take and Hold', pf: 'Purge the Foe', di: 'Disruption', re: 'Reconnaissance', pa: 'Priority Assets' };
D.size = { inc: { n: 'Incursion', pts: 1000, dp: 2, enh: 2, lim: 2 }, sf: { n: 'Strike Force', pts: 2000, dp: 3, enh: 4, lim: 3 } };

/* ---------- Army rules ---------- */
D.deeds = [
  { id: 'tyrant', n: 'Lay low the tyrant', x: 'At the start of the battle pick one enemy Character model. Done at the end of any turn if it is destroyed.', p: ['me', 'oe'] },
  { id: 'realm', n: 'Reclaim the realm', x: 'Done at the end of your opponent’s turn if you control more objectives than they do.', p: ['oe'] },
  { id: 'tally', n: 'Reap a great tally', x: 'Done at the end of the battle round if more enemy units were destroyed this round than the round number.', p: ['oe', 'me'] }
];
D.quals = [
  { id: 'valour', n: 'Martial valour', x: 'Each time a Knight is picked to shoot or fight, re-roll one Hit roll and one Wound roll.', p: ['ms', 'mf', 'of'] },
  { id: 'eager', n: 'Eager for the challenge', x: '+2" Move, and +1 to Advance and Charge rolls.', p: ['mm', 'mh'] },
  { id: 'legacy', n: 'Legacy unsullied', x: '+2 Objective Control, and Leadership improved by 1.', p: ['mc', 'me', 'oe'] }
];
D.army = [
  { n: 'Code Chivalric', p: ['pre'], x: 'After reading mission objectives, set your Oath: one Deed and one Quality, each chosen or rolled. The Quality applies to all your Knights all battle. First time the Deed is done, your army becomes Honoured and you gain 1CP, or 2CP if you rolled for either part. This CP ignores the usual limit on extra CP per round.' },
  { n: 'Bondsman', p: ['mc'], x: 'In your Command phase, each model with a Bondsman ability can pick one friendly Armiger within 12" that is not already under a Bondsman ability. It lasts until your next Command phase.' },
  { n: 'Super-heavy Walker', p: ['mm'], x: 'On Normal, Advance and Fall Back moves: walk through enemy models except Titanic ones, and through terrain sections 4" high or less. Before moving you may take Mobile for that move, which lets you go straight through dense terrain. If you do, roll a D6 after: on a 1, take D3 mortal wounds. Armigers do not have this rule.' },
  { n: 'Strategic Commander', p: ['rs'], x: 'At the start of each battle round, gain 1CP if a model with this ability is your Warlord and is still alive. Every big Knight except the Destrier has it.' },
  { n: 'Freeblades (allying Knights)', p: ['pre'], x: 'An army where every model is Imperium can add one Titanic Imperial Knight or up to three Armigers. They cannot be the Warlord or take Enhancements.' }
];

/* ---------- Units ----------
   pts: [first price, copy number the higher price starts at, higher price]; w wounds; dmg = damaged at or below; dl = OC lost while damaged
   k: tit titanic, arm armiger, dom dominus, char, epic, ad mechanicus, inf */
const wp = s => s.trim().split('\n').map(l => { const a = l.trim().split('|'); return { n: a[0], r: a[1], a: a[2], bs: a[3], s: a[4], ap: a[5], d: a[6], k: a[7] || '' }; });
const W = {
  iron: 'Ironstorm missile pod|48"|D6+1|3+|5|0|1|Blast, Indirect Fire', melta: 'Meltagun|12"|1|3+|9|-4|D6|Melta 2',
  stub: 'Questoris heavy stubber|36"|3|3+|4|-1|1|Rapid Fire 3', rfbc: 'Rapid-fire battle cannon|72"|D6+3|3+|10|-1|3|Blast, Rapid Fire D6+3',
  storm: 'Stormspear rocket pod|48"|3|3+|8|-2|D6', ica: 'Twin Icarus autocannon|48"|3|3+|7|-1|2|Anti-Fly 2+, Twin-linked',
  therm: 'Thermal cannon|24"|2D3|3+|12|-4|D6|Blast, Melta 6', gat: 'Avenger gatling cannon|36"|18|3+|6|-2|2', flam: 'Heavy flamer|12"|D6|–|5|-1|1|Ignores Cover, Torrent',
  saw: 'Reaper chainsword, strike|Melee|5|3+|14|-4|6\nReaper chainsword, sweep|Melee|15|3+|9|-3|2',
  fist: 'Thunderstrike gauntlet, strike|Melee|5|3+|20|-3|8\nThunderstrike gauntlet, sweep|Melee|10|3+|10|-2|3',
  feet: 'Titanic feet|Melee|4|4+|8|-1|2', claw: 'Hekaton siege claw, strike|Melee|4|3+|20|-3|8\nHekaton siege claw, sweep|Melee|8|3+|10|-2|3',
  rad: 'Twin rad cleanser|12"|D6|–|2|0|1|Anti-Infantry 2+, Ignores Cover, Torrent, Twin-linked',
  shield: 'Shieldbreaker missile launcher|72"|1|3+|12|-6|D6+1|Anti-Titanic 4+, Devastating Wounds', twm: 'Twin meltagun|12"|1|3+|9|-4|D6|Melta 2, Twin-linked', siege: 'Twin siegebreaker cannon|36"|D6|3+|6|0|1|Blast, Twin-linked'
};
const J = (...a) => wp(a.join('\n'));
const CAR = 'Carapace: one of ironstorm missile pod, stormspear rocket pod or twin Icarus autocannon.';
const Q = { m: 10, t: 11, sv: '3+', inv: '5+ vs ranged', w: 26, ld: '6+', oc: 10, dmg: 9, dl: 5, dd: 'D6', sc: 1 };
const C = { m: 12, t: 11, sv: '3+', inv: '5+ vs ranged', w: 28, ld: '6+', oc: 10, dmg: 10, dl: 5, dd: 'D6+2', sc: 1 };
const A = { m: 12, t: 9, sv: '3+', inv: '5+ vs ranged', w: 14, ld: '7+', oc: 6, dmg: 5, dl: 3, dd: 'D3' };
const T = ['tit', 'char', 'ik'];
D.units = {
  canis: { ...Q, n: 'Canis Rex', pts: [415], k: [...T, 'epic'], g: 'Questoris', ab: [
    { n: 'Tactical Leader', p: ['mc', 'mm', 'ms', 'mh', 'mf', 'om', 'os', 'oh', 'of'], q: 1, x: 'Once per battle round, a core stratagem used on Canis Rex costs 1CP less.' },
    { n: 'Chainbreaker', p: ['mc', 'oc'], q: 1, x: 'Once per battle, at the start of any phase, one friendly Imperium unit within 12" stops being battle-shocked.' }],
    wp: wp('Las-impulsor, high intensity|24"|D6|2+|14|-3|4|Blast, Sustained Hits 1\nLas-impulsor, low intensity|36"|2D6|2+|7|-1|2|Blast, Sustained Hits 1\nQuestoris multi-laser|36"|4|2+|6|0|1|Sustained Hits 1\nFreedom’s Hand, strike|Melee|5|2+|20|-3|9|Sustained Hits 1\nFreedom’s Hand, sweep|Melee|10|2+|10|-2|3|Sustained Hits 1'), note: 'Epic Hero: cannot take Enhancements. The pilot, Sir Hekhtur, has a separate datasheet that this app does not cover.' },
  castellan: { ...Q, n: 'Knight Castellan', pts: [435, 2, 460], k: [...T, 'dom'], g: 'Dominus', m: 8, t: 12, w: 28, dmg: 10, dd: 'D6+2', ab: [
    { n: 'Ion Aegis (Aura)', p: ['os', 'mf', 'of'], x: 'Friendly Armigers within 6" have Feel No Pain 6+.' },
    { n: 'Titan Hunter', p: ['ms'], x: 'Re-roll Damage rolls for ranged attacks allocated to a Monster or Vehicle.' }],
    wp: J('Plasma decimator, standard|36"|D6+3|3+|9|-3|2|Blast', 'Plasma decimator, supercharge|36"|D6+3|3+|10|-4|3|Blast, Hazardous', W.shield, W.twm, W.siege, 'Volcano lance|72"|D3|3+|18|-5|D6+8|Blast', W.feet), note: 'Can swap 2 shieldbreakers and 1 siegebreaker for 1 shieldbreaker and 2 siegebreakers.' },
  crusader: { ...Q, n: 'Knight Crusader', pts: [395, 2, 415], k: T, g: 'Questoris', opt: { n: 'Rapid-fire battle cannon', pts: 15 }, bond: 'Ranged attacks have +1 to Hit.', bp: ['ms'], ab: [
    { n: 'Punishing Salvoes', p: ['mm', 'ms'], x: 'If it remains stationary, its ranged weapons have Sustained Hits 1 this turn.' }],
    wp: J(W.gat, W.flam, W.iron, W.melta, W.stub, W.rfbc, W.storm, W.therm, W.ica, W.feet), note: CAR + ' Thermal cannon can become a battle cannon plus heavy stubber (15 points).' },
  defender: { ...Q, n: 'Knight Defender', pts: [385, 2, 405], k: T, g: 'Questoris', inv: '4+ vs ranged', bond: 'Attacks allocated to it have -1 Damage.', bp: ['os', 'mf', 'of'], ab: [
    { n: 'Selfless Protector', p: ['os'], x: 'A friendly Knight not fully visible to every attacking model because of the Defender has cover and a 4+ invulnerable save against that ranged attack.' }],
    wp: J('Conversion beam obliterator|36"|3|3+|12|-2|4|Conversion, Sustained Hits D3', 'Plasma executor, standard|36"|D6+3|3+|9|-2|2|Blast', 'Plasma executor, supercharge|36"|D6+3|3+|10|-3|3|Blast, Hazardous', 'Phosphor blaster|24"|1|3+|5|0|1|Ignores Cover, Rapid Fire 1', 'Twin incendine combustor|12"|D6|–|6|-1|1|Ignores Cover, Torrent, Twin-linked', W.feet) },
  destrier: { ...Q, n: 'Knight Destrier', pts: [265, 3, 280], k: [...T, 'des'], g: 'Bellatus', m: 12, t: 10, w: 18, oc: 8, dmg: 6, dl: 4, sc: 0, ab: [
    { n: 'Ram Jets', p: ['mm'], x: 'When picked to make a Normal or Advance move, add D3" to its Move this phase.' },
    { n: 'Thundercharge', p: ['mf', 'of'], x: 'With both spear and chainsword, its melee weapons have +2 Attacks.' },
    { n: 'Saturation Fire', p: ['ms'], x: 'Ranged attacks ignore cover against units within range of an objective.' }],
    wp: J('Chastiser gatling cannon|24"|12|3+|6|-1|2|Assault', 'Frag bombard|24"|D6+3|3+|7|-1|2|Assault, Blast, Rapid Fire D6+3', 'Questoris heavy stubber|36"|6|3+|4|-1|1|Assault, Rapid Fire 3', 'Bellatus chainsword, strike|Melee|5|3+|12|-3|D3+3', 'Bellatus chainsword, sweep|Melee|10|3+|8|-2|2', 'Thundershock spear, strike|Melee|4|3+|12|-3|D3+3|Lance', 'Thundershock spear, sweep|Melee|8|3+|6|-3|2|Lance', W.feet), note: 'Gatling cannon and frag bombard can each become a chainsword or a spear, at most one of each. No Bondsman ability and no Strategic Commander.' },
  errant: { ...Q, n: 'Knight Errant', pts: [355, 3, 370], k: T, g: 'Questoris', bond: 'Re-roll its Advance rolls, and its ranged weapons have Assault.', bp: ['mm', 'ms'], ab: [
    { n: 'Aggressive Assault', p: ['ms'], x: '+1 to Hit for ranged attacks against the closest eligible target.' }],
    wp: J(W.iron, W.melta, W.stub, W.storm, W.therm, W.ica, W.saw, W.fist), note: CAR },
  gallant: { ...Q, n: 'Knight Gallant', pts: [355, 3, 370], k: T, g: 'Questoris', m: 12, bond: 'Re-roll its Charge rolls, and re-roll Hit rolls for its melee attacks.', bp: ['mh', 'mf', 'of'], ab: [
    { n: 'Martial Pride', p: ['mf', 'of'], x: 'Consolidates an extra 3" if it can end engaged with an enemy unit.' }],
    wp: J(W.iron, W.melta, W.stub, W.storm, W.ica, 'Reaper chainsword, strike|Melee|6|2+|14|-4|6|Devastating Wounds', 'Reaper chainsword, sweep|Melee|18|2+|9|-3|2|Lethal Hits', 'Thunderstrike gauntlet, strike|Melee|6|2+|20|-3|8|Devastating Wounds', 'Thunderstrike gauntlet, sweep|Melee|12|2+|10|-2|3|Lethal Hits'), note: CAR },
  paladin: { ...Q, n: 'Knight Paladin', pts: [375, 3, 390], k: T, g: 'Questoris', bond: 'All its weapons have Lethal Hits, and its melee weapons have Lance.', bp: ['ms', 'mf', 'of'], ab: [
    { n: 'Seasoned Noble', p: ['ms'], x: 'Ranged attacks against the closest eligible target have 1 better AP.' }],
    wp: J(W.iron, W.melta, W.stub, W.rfbc, W.storm, W.ica, W.saw, W.fist), note: CAR },
  preceptor: { ...Q, n: 'Knight Preceptor', pts: [365, 3, 380], k: T, g: 'Questoris', bond: 'Re-roll Wound rolls for its attacks against the Preceptor’s quarry.', bp: ['ms', 'mf', 'of'], ab: [
    { n: 'Exemplar of the Code', p: ['pre', 'ms', 'mf', 'of'], x: 'Pick an enemy unit as quarry at the start of the battle. Re-roll Wound rolls against it. When it dies, pick a new one.' }],
    wp: J(W.iron, 'Las-impulsor, high intensity|24"|D6|3+|14|-3|4|Blast', 'Las-impulsor, low intensity|36"|2D6|3+|7|-1|2|Blast', W.melta, 'Questoris multi-laser|36"|4|3+|6|0|1', W.stub, W.storm, W.ica, W.saw, W.fist), note: CAR },
  valiant: { ...Q, n: 'Knight Valiant', pts: [400, 3, 415], k: [...T, 'dom'], g: 'Dominus', m: 8, t: 12, w: 28, dmg: 10, dd: 'D6+2', ab: [
    { n: 'Ion Aegis (Aura)', p: ['os', 'mf', 'of'], x: 'Friendly Armigers within 6" have Feel No Pain 6+.' },
    { n: 'Thundershock', p: ['ms'], x: 'When you pick a harpoon target, roll a D6 for it and for each other enemy unit within 6" of it. On a 4+ that unit takes D3 mortal wounds after this model’s attacks on the target are resolved.' }],
    wp: J('Conflagration cannon|18"|D6+6|–|10|-2|2|Torrent', W.shield, 'Thundercoil harpoon|12"|D3|3+|24|-6|10|Blast, Devastating Wounds', W.twm, W.siege, W.feet), note: 'Can swap 2 shieldbreakers and 1 siegebreaker for 1 shieldbreaker and 2 siegebreakers.' },
  warden: { ...Q, n: 'Knight Warden', pts: [365, 3, 380], k: T, g: 'Questoris', bond: 'All its weapons have Sustained Hits 1, and its ranged weapons ignore cover.', bp: ['ms', 'mf', 'of'], ab: [
    { n: 'Thin Their Ranks', p: ['ms'], x: 'Ranged attacks have Devastating Wounds against units that are not Monsters or Vehicles.' }],
    wp: J(W.gat, W.flam, W.iron, W.melta, W.stub, W.storm, W.ica, W.saw, W.fist), note: CAR },
  asterius: { ...Q, n: 'Acastus Knight Asterius', pts: [785, 2, 860], k: [...T, 'noenh'], g: 'Acastus', m: 8, t: 13, sv: '2+', w: 30, dmg: 10, dd: '2D6', ab: [
    { n: 'Sunderer of Fortresses', p: ['ms', 'mf', 'of'], x: '+1 Strength and Damage against Vehicles, or +2 of each against Fortifications.' }],
    wp: J('Asterius volkite culverin|24"|6|3+|6|0|2|Devastating Wounds', 'Karacnos mortar battery|48"|D6+3|3+|6|-1|1|Anti-Infantry 2+, Blast, Ignores Cover, Indirect Fire', 'Twin conversion beam cannon|48"|3|3+|16|-2|6|Conversion, Sustained Hits D3, Twin-linked', 'Titanic feet|Melee|6|4+|10|-1|2'), note: 'Cannot take Enhancements.' },
  porphyrion: { ...Q, n: 'Acastus Knight Porphyrion', pts: [725, 2, 800], k: [...T, 'noenh'], g: 'Acastus', m: 8, t: 13, sv: '2+', w: 30, dmg: 10, dd: '2D6', ab: [
    { n: 'Bastion of Firepower', p: ['mm', 'ms'], x: 'If it remains stationary, its ranged weapons have Lethal Hits this turn.' }],
    wp: J('Acastus autocannon|48"|2|3+|9|-1|3', 'Acastus ironstorm missile pod|48"|D6+6|3+|5|0|1|Blast, Heavy, Indirect Fire', 'Helios defence missiles|48"|3|3+|10|-2|D6|Anti-Fly 2+, Heavy', 'Lascannon|48"|1|3+|12|-3|D6+1', 'Twin magna lascannon|72"|D6|3+|18|-4|D6+6|Blast, Twin-linked', 'Titanic feet|Melee|6|4+|10|-1|2'), note: 'Cannot take Enhancements.' },
  acheron: { ...C, n: 'Cerastus Knight Acheron', pts: [380, 2, 395], k: T, g: 'Cerastus', bond: 'At the start of the Fight phase, each enemy engaged with it takes a battle-shock test at -1.', bp: ['mf', 'of'], ab: [
    { n: 'Searing Flames', p: ['ms'], x: 'After shooting, one enemy unit hit by the flame cannon cannot have cover for the rest of the phase. Shoot this Knight first.' }],
    wp: J('Acheron flame cannon|18"|D6+6|–|10|-2|2|Torrent', 'Twin heavy bolter|36"|3|3+|5|-1|2|Sustained Hits 1, Twin-linked', 'Reaper chainfist, strike|Melee|5|3+|14|-4|6', 'Reaper chainfist, sweep|Melee|15|3+|9|-3|2') },
  atrapos: { ...C, n: 'Cerastus Knight Atrapos', pts: [420, 2, 440], k: T, g: 'Cerastus', inv: '5+', bond: 'Re-roll Hit and Wound rolls for its attacks against Titanic or Towering models.', bp: ['ms', 'mf', 'of'], ab: [
    { n: 'Macro-extinction Protocols', p: ['ms', 'mf', 'of'], x: '+1 to Hit against Monsters and Vehicles. If the target is Titanic or Towering, +1 to Wound as well.' }],
    wp: J('Atrapos lascutter, low|36"|2D6|3+|7|-1|2|Sustained Hits 1', 'Atrapos lascutter, high|24"|D6|3+|14|-3|4|Sustained Hits 1', 'Graviton singularity cannon, contained|24"|D3|3+|16|-4|D6+1|Blast', 'Graviton singularity cannon, singularity|24"|D3|3+|16|-4|D6+1|Blast, Devastating Wounds, Hazardous', 'Atrapos lascutter, low|Melee|12|3+|7|-1|2|Sustained Hits 1', 'Atrapos lascutter, high|Melee|6|3+|14|-3|4|Sustained Hits 1') },
  castigator: { ...C, n: 'Cerastus Knight Castigator', pts: [380, 2, 395], k: T, g: 'Cerastus', bond: 'Its ranged weapons have Sustained Hits 1 and 1 better AP.', bp: ['ms'], ab: [
    { n: 'Storm of Bolts', p: ['ms'], x: 'After shooting, one unit hit (not a Monster or Vehicle) is suppressed until your next turn: -1 to Hit on its attacks.' }],
    wp: J('Castigator bolt cannon|36"|18|3+|6|-2|2|Twin-linked, Ignores Cover', 'Tempest warblade, strike|Melee|5|3+|14|-4|6', 'Tempest warblade, sweep|Melee|15|3+|9|-3|2') },
  lancer: { ...C, n: 'Cerastus Knight Lancer', pts: [415, 2, 435], k: T, g: 'Cerastus', m: 14, inv: '4+', bond: 'It can charge in a turn it Advanced.', bp: ['mm', 'mh'], ab: [
    { n: 'Shock Charge', p: ['mh'], x: 'Crushing Impact costs 0CP on this model, even if you already used that stratagem on another unit this phase.' }],
    wp: J('Cerastus shock lance|12"|6|3+|6|0|2|Assault, Sustained Hits 2', 'Cerastus shock lance, strike|Melee|5|2+|20|-3|8|Lance', 'Cerastus shock lance, sweep|Melee|10|2+|10|-2|3') },
  magaera: { ...Q, n: 'Questoris Knight Magaera', pts: [385, 2, 400], k: T, g: 'Questoris', inv: '5+', bond: 'Its ranged attacks against the closest eligible target have +1 Strength and 1 better AP.', bp: ['ms'], ab: [
    { n: 'Repair Auto-simulacra', p: ['mc'], x: 'At the end of your Command phase, it heals up to D3 wounds.' }],
    wp: J('Lightning cannon|48"|12|3+|9|0|2|Sustained Hits 2', 'Phased plasma-fusil|24"|2|3+|8|-3|2|Rapid Fire 2', W.rad, W.claw, W.saw), note: 'Chainsword can become a siege claw and twin rad cleanser.' },
  styrix: { ...Q, n: 'Questoris Knight Styrix', pts: [375, 2, 390], k: T, g: 'Questoris', inv: '5+', bond: 'After it shoots or fights, one enemy unit it hit takes a battle-shock test at -1.', bp: ['ms', 'mf', 'of'], ab: [
    { n: 'Grav-pinned', p: ['ms'], x: 'After shooting, an Infantry unit hit by the graviton crusher has -2" Move and -2 to Charge rolls until the end of your opponent’s next turn.' }],
    wp: J('Graviton crusher|18"|3|3+|6|-1|2|Anti-Vehicle 2+, Blast', W.rad, 'Volkite chierovile|30"|12|3+|12|0|3|Devastating Wounds', W.claw, W.saw), note: 'Chainsword can become a siege claw and twin rad cleanser.' },
  helverin: { ...A, n: 'Armiger Helverin', pts: [140], k: ['arm', 'ik'], g: 'Armiger', ab: [
    { n: 'Suppression Protocols', p: ['ms'], x: 'After shooting, one unit hit by an autocannon (not a Monster or Vehicle) is suppressed until your next turn: -1 to Hit on its attacks.' }],
    wp: J('Armiger autocannon|48"|4|3+|9|-1|3', W.melta, W.stub, 'Armoured feet|Melee|4|3+|6|0|1'), note: 'Has 2 autocannons.' },
  warglaive: { ...A, n: 'Armiger Warglaive', pts: [140], k: ['arm', 'ik'], g: 'Armiger', ab: [
    { n: 'Impetuous Glory', p: ['mh', 'mf'], x: 'After a Charge move, the chain-cleaver has +1 Attack on strike and +2 on sweep this turn.' }],
    wp: J(W.melta, W.stub, 'Thermal spear|18"|2|3+|12|-4|D6|Melta 4', 'Reaper chain-cleaver, strike|Melee|4|3+|10|-3|3', 'Reaper chain-cleaver, sweep|Melee|8|3+|8|-2|1') },
  moirax: { ...A, n: 'Armiger Moirax', pts: [150, 3, 160], k: ['arm', 'ik'], g: 'Armiger', ab: [
    { n: 'Protection Protocols', p: ['oh'], x: 'Heroic Intervention costs 1CP less on this unit, and can be used on it no matter how often you use it this phase.' }],
    wp: J('Conversion beam cannon|24"|1|3+|10|-2|3|Conversion, Sustained Hits D3', 'Graviton pulsar|24"|D6|3+|7|-1|2|Anti-Vehicle 2+, Blast', 'Lightning lock|36"|6|3+|8|0|1|Sustained Hits 2', 'Rad cleanser|12"|D6|–|2|0|1|Anti-Infantry 2+, Ignores Cover, Torrent', 'Volkite veuglaire|36"|4|3+|8|0|2|Devastating Wounds', 'Armoured feet|Melee|4|3+|6|0|1', 'Siege claw|Melee|4|3+|12|-3|D6+2'), note: 'Takes two arm weapons. A siege claw comes with a rad cleanser.' },
  techdom: { n: 'Tech-Priest Dominus', pts: [60], k: ['ad', 'tech', 'char', 'inf'], g: 'Forgepact allies', m: 6, t: 4, sv: '2+', inv: '5+', w: 4, ld: '7+', oc: 1, ab: [
    { n: 'Lord of the Machine Cult', p: ['os', 'mf', 'of'], x: 'The unit it leads has Feel No Pain 5+.' },
    { n: 'Data-spike', p: ['mf', 'of'], x: 'At the start of the Fight phase, pick an enemy Vehicle engaged with its unit. On a 4+ it takes D6 mortal wounds and its melee weapons are 1 worse to hit this phase.' }], wp: [] },
  manip: { n: 'Tech-Priest Manipulus', pts: [60], k: ['ad', 'tech', 'char', 'inf'], g: 'Forgepact allies', m: 6, t: 4, sv: '2+', inv: '5+', w: 4, ld: '7+', oc: 1, ab: [
    { n: 'Galvanic Field', p: ['ms', 'mf', 'of'], x: 'Weapons in the unit it leads have Lethal Hits.' },
    { n: 'Defend the Divine Work', p: ['os', 'mf', 'of'], x: 'Once per battle, at the start of any phase, its unit has a 4+ invulnerable save for the phase.' }], wp: [] },
  marshal: { n: 'Skitarii Marshal', pts: [30], k: ['ad', 'char', 'inf'], g: 'Forgepact allies', m: 6, t: 3, sv: '4+', inv: '5+', w: 3, ld: '6+', oc: 1, ab: [
    { n: 'Control Edict', p: ['ms', 'mf', 'of'], x: 'The unit it leads re-rolls Hit rolls.' },
    { n: 'Servo-skull Uplink', p: ['mc'], x: 'Once per battle, at the start of any phase, a Skitarii unit within 6" stops being battle-shocked.' }], wp: [] },
  rangers: { n: 'Skitarii Rangers', pts: [85], k: ['ad', 'inf', 'bl'], g: 'Forgepact allies', m: 6, t: 3, sv: '4+', inv: '5+', w: 1, ld: '7+', oc: 2, models: 10, ab: [
    { n: 'Scouts 6"', p: ['pre'], x: 'Can make a scout move before the battle.' },
    { n: 'Objective Scouted', p: ['mc'], x: 'At the end of your Command phase, an objective you control with this unit in range is secured: it stays yours until out-controlled.' }], wp: [] },
  vanguard: { n: 'Skitarii Vanguard', pts: [80], k: ['ad', 'inf', 'bl'], g: 'Forgepact allies', m: 6, t: 3, sv: '4+', inv: '5+', w: 1, ld: '7+', oc: 2, models: 10, ab: [
    { n: 'Rad-saturation (Aura)', p: ['me', 'oe'], x: 'Enemy units within 3" (not Vehicles) have -1 Objective Control.' }], wp: [] }
};

/* ---------- Detachments ----------
   Stratagem fields: p when, f who can be targeted (keyword), max targets, need extra conditions, t target text, x effect */
const st = (id, n, cp, p, f, t, x, o = {}) => ({ id, n, cp, p: p.split(' '), f, t, x, ...o });
D.det = {
  val: { n: 'Valourstrike Lance', dp: 2, fd: ['pf'], r: [{ n: 'Bold Gallantry', p: ['mm', 'ms'], x: 'When one of your Knight units Advances, every Knight’s ranged weapons have Assault until the end of the turn. Advance early, so the whole army benefits.' }],
    e: [
      { id: 'ion', n: 'Bearer of the Evanescent Ion', pts: 15, p: ['mm'], x: 'End of your Movement phase: another Knight within 12" and visible has Stealth until your next Movement phase.' },
      { id: 'chalice', n: 'Bearer of the Iron Chalice', pts: 20, p: ['mm'], x: 'End of your Movement phase: another Knight within 12" and visible heals up to D3 wounds, or up to 3 if you are Honoured.' },
      { id: 'helm', n: 'Bearer of the Judicant’s Helm', pts: 25, p: ['ms'], x: 'Start of your Shooting phase: another Knight within 12" and visible ignores cover with ranged weapons this phase.' },
      { id: 'sigil', n: 'Bearer of the Lancer’s Sigil', pts: 25, p: ['mh'], x: 'Start of your Charge phase: another Knight within 12" and visible can re-roll Charge rolls this phase.' }],
    s: [
      st('v1', 'Run Them Through!', 1, 'mf of', 'ik', 'A Knight unit not yet picked to fight.', 'Its melee weapons have Lance this phase (+1 to Wound if it charged this turn).'),
      st('v2', 'Thunderstomp', 1, 'mf of', 'ik', 'A Knight not yet picked to fight.', 'Armoured feet have 8 Attacks, titanic feet have 12 Attacks, and both have 1 better AP this phase.'),
      st('v3', 'Full Tilt', 2, 'mm', 'ik', 'A Knight unit not yet picked to move.', '+2" Move and +2 to its Advance rolls this phase.'),
      st('v4', 'Vow of Retribution', 1, 'ms', 'ik', 'A Knight unit not yet picked to shoot.', 'Its ranged weapons have Lethal Hits this phase.'),
      st('v5', 'Tactical Foil', 1, 'om', 'ik', 'A Knight within 8" of an enemy unit that just ended a Normal, Advance or Fall Back move.', 'It can make a Normal move of up to D6".'),
      st('v6', 'Rotate Ion Shields', 1, 'os', 'ik', 'A Knight unit just picked as a target of an enemy unit’s shooting.', '4+ invulnerable save this phase.')] },
  gate: { n: 'Gate Warden Lance', dp: 2, fd: ['th'], r: [
      { n: 'Dauntless Defenders: set foundations', p: ['pre'], x: 'At the start of the first battle round, pick two objectives as foundations and put a 40mm marker in each. A Knight whose base crosses the line between them is on your defensive line.' },
      { n: 'Against the Horde', p: ['ms', 'mf', 'of'], x: 'Knights on your defensive line can ignore Hit roll modifiers against visible enemies, and their weapons have Sustained Hits 1.' }],
    e: [
      { id: 'acq', n: 'Acquisitor-at-Arms', pts: 15, p: ['me', 'oe'], x: 'While the bearer is on your defensive line and no enemy unit is, add its OC to each model affected by its Bondsman ability.' },
      { id: 'halo', n: 'Augury Halo', pts: 20, p: ['ms'], x: 'While on your defensive line, the bearer’s ranged attacks ignore cover.' },
      { id: 'purge', n: 'Purgation’s Hand', pts: 20, p: ['mf', 'of'], x: 'While on your defensive line, re-roll Hit rolls of 1 and Wound rolls of 1 in melee.' },
      { id: 'tread', n: 'Vengeful Tread', pts: 15, p: ['mh'], x: 'Once per turn, Crushing Impact costs 0CP on the bearer.' }],
    s: [
      st('g1', 'Drive Them Out!', 1, 'ms mf of', 'ik', 'A Knight unit not yet picked to shoot or fight this phase.', 'Against enemies on your defensive line, unmodified Hit rolls of 5+ are Critical Hits this phase.'),
      st('g2', 'Lancebreaker', 1, 'mf of', 'ik', 'A Knight unit on your defensive line that an enemy unit just picked as a target in melee.', '-1 to Wound for attacks with Strength higher than its Toughness this phase.'),
      st('g3', 'Steadfast Superiority', 1, 'mf of', 'ik', 'An engaged Knight unit on your defensive line, not yet picked to fight.', 'Re-roll its Hit rolls this phase.'),
      st('g4', 'Marshal the Defence', 1, 'mm', 'ik', 'Up to two Knight units not yet picked to move.', '+3" Move this phase.', { max: 2 }),
      st('g5', 'Titanic Bombardment', 1, 'ms', 'tit', 'A Titanic Knight on your defensive line that remained stationary and has not shot.', 'Its ranged weapons have Sustained Hits 2 this phase.'),
      st('g6', 'Fortress of Intimidation', 1, 'oh', 'tit', 'Start of the phase: a Titanic Knight on your defensive line.', 'Each enemy unit that picks it as a charge target takes a battle-shock test at -1.')] },
  comp: { n: 'Questoris Companions', dp: 2, fd: ['th'], r: [
      { n: 'Heroes of Legend', p: ['mc'], x: 'At the start of your turn, if your Oath is fulfilled, take another with a Deed and Quality you have not used. Qualities from fulfilled Oaths keep working. Each extra Deed gives 1CP.' },
      { n: 'Valour’s Reward', p: ['mc'], x: 'This detachment’s Enhancements are expended when used. Fulfilling an Oath refreshes them all.' }],
    e: [
      { id: 'cond', n: 'Crushing Condemnation', pts: 10, p: ['mf', 'of'], q: 1, x: 'After the bearer fights and destroys a unit, expend this: pick a visible enemy within 12" that is not engaged with your army and roll six D6. Each 4+ is 1 mortal wound.' },
      { id: 'herald', n: 'Herald of Triumph', pts: 15, p: ['mh'], q: 1, x: 'When the bearer ends a Charge move, expend this: each enemy engaged with it takes a battle-shock test at -1.' },
      { id: 'pennant', n: 'Pennant of Silvered Fury', pts: 15, p: ['mf', 'of'], q: 1, x: 'When the bearer is picked to fight, expend this: its melee weapons have Sustained Hits 2 this phase.' },
      { id: 'wyrm', n: 'Wyrmslayer Divination', pts: 10, p: ['ms'], q: 1, x: 'When the bearer is picked to shoot, expend this: re-roll Hit rolls against units that can Fly this phase.' }],
    s: [
      st('c1', 'Courageous Stand', 1, 'os mf of', 'tit', 'A Titanic Knight unit an enemy unit just picked as a target.', 'Feel No Pain 6+ this phase.'),
      st('c2', 'Titanic Duel', 1, 'ms mf of', 'tit', 'A Titanic Knight not yet picked to shoot or fight this phase.', '+1 to Hit and +1 to Wound against Monster, Titanic and Walker units this phase.'),
      st('c3', 'Moment of Glory', 1, 'mf of', 'tit', 'A Titanic Knight unit about to Consolidate.', 'Consolidates an extra 3" if it can end engaged with an enemy unit.'),
      st('c4', 'Hero’s Tread', 1, 'mc', 'tit', 'End of the phase: a Titanic Knight within range of an objective you control.', 'Your Level of Control there is 5 (unless higher) until your opponent’s is greater than yours at the end of a phase.'),
      st('c5', 'Unstoppable Warrior', 2, 'mm', 'tit', 'A Titanic Knight unit that just Fell Back.', 'It can still shoot and charge this turn.'),
      st('c6', 'Driven by the Past', 1, 'mh', 'tit', 'A Titanic Knight unit.', 'It can charge this turn even though it Advanced.')] },
  spear: { n: 'Spearhead-at-Arms', dp: 2, fd: ['re'], u: 'Armigers', r: [
      { n: 'Knightly Teachings', p: ['mc'], x: 'The first time each Bondsman ability is used in a turn, it can pick up to three Armigers instead of one. Range is 12", or 15" while you are Honoured.' },
      { n: 'Armigers are Battleline', p: ['pre'], x: 'Your Armigers gain Battleline, so the limit on copies of each Armiger doubles.' }],
    e: [
      { id: 'fable', n: 'Fables of Nightmare', pts: 10, p: ['mf', 'of'], x: 'While two or more Armigers are under the bearer’s Bondsman ability, their melee weapons have Precision.' },
      { id: 'tuition', n: 'Martial Tuition', pts: 15, p: ['of'], x: 'While two or more Armigers are under the bearer’s Bondsman ability, once per turn Counteroffensive costs 0CP on one of them.' },
      { id: 'pride', n: 'Mentor’s Pride', pts: 20, p: ['ms', 'mf', 'of'], x: 'While two or more Armigers are under the bearer’s Bondsman ability, they re-roll Hit rolls of 1.' },
      { id: 'tales', n: 'Tales of Heroism', pts: 10, p: ['mf', 'of'], x: 'While two or more Armigers are under the bearer’s Bondsman ability, their melee attacks can ignore Hit and Wound roll modifiers.' }],
    s: [
      st('s1', 'Virtue of Courage', 1, 'mf of', 'bond', 'Start of the phase: one Armiger, or a Titanic Knight and the Armigers under its Bondsman ability.', 'Pick one enemy unit. Those Armigers have +1 to Hit against it this phase.'),
      st('s2', 'Exemplar’s Wisdom', 1, 'ms', 'bondT', 'A Titanic Knight that just shot, and the Armigers under its Bondsman ability.', 'Pick one enemy unit it hit. Those Armigers have 1 better AP against it this phase.'),
      st('s3', 'Mantle of the Mentor', 1, 'ms', 'bond', 'Start of the phase: one Armiger, or a Titanic Knight and the Armigers under its Bondsman ability.', 'Those Armigers can shoot even though they Fell Back.'),
      st('s4', 'Thin Their Ranks', 1, 'ms', 'bond', 'Start of the phase: one Armiger, or a Titanic Knight and the Armigers under its Bondsman ability.', 'Those Armigers’ ranged weapons have Rapid Fire 1 this phase.'),
      st('s5', 'Let Duty Be Your Shield', 1, 'os', 'arm', 'An Armiger unit an enemy unit just picked as a target.', 'Attacks against it have 1 worse AP this phase.'),
      st('s6', 'Squires of the Hunt', 1, 'of', 'bond', 'End of the phase: one Armiger, or a Titanic Knight and the Armigers under its Bondsman ability.', 'Each of those Armigers within 9" of a battlefield edge and unengaged goes into Strategic Reserves.')] },
  free: { n: 'Freeblade Company', dp: 3, fd: ['pa', 'pf'], r: [
      { n: 'Knights of Legend: heal', p: ['mc'], x: 'At the start of your Command phase, each Knight heals 1 wound.', heal: 1 },
      { n: 'Knights of Legend: Feel No Pain', p: ['os', 'mf', 'of'], x: 'All your Knights have Feel No Pain 6+.' }],
    e: [
      { id: 'justice', n: 'Bringer of Justice', pts: 30, p: ['mf', 'of'], x: 'The bearer’s melee weapons have +2 Attacks and +1 to Hit.' },
      { id: 'eye', n: 'Hunter’s Eye', pts: 25, p: ['ms'], x: 'The bearer’s ranged weapons ignore cover.' },
      { id: 'guard', n: 'Mysterious Guardian', pts: 35, p: ['oe'], q: 1, x: 'Once per battle, at the end of your opponent’s turn, if unengaged, go into Strategic Reserves with Deep Strike. It must arrive in your next Movement phase, even in your first turn.' },
      { id: 'sanct', n: 'Sanctuary', pts: 20, p: ['mf', 'of'], x: 'The bearer has a 5+ invulnerable save, so it works in melee too.' }],
    s: [
      st('f1', 'Noble Sacrifice', 1, 'any', 'deadik', 'A Knight unit that was just destroyed.', 'Its Deadly Demise goes off on a 4+ instead of a 6. Add 1 to the roll if it is an Armiger.'),
      st('f2', 'Strength from Exile', 1, 'ms mf of', 'ik', 'A Knight unit not yet picked to shoot or fight this phase.', 'If no friendly unit is within 9", re-roll Hit rolls of 1 and Wound rolls of 1 this phase.'),
      st('f3', 'Full Tilt', 1, 'mm', 'ik', 'A Knight unit.', 'If it Advances, do not roll. It adds 6" to its Move instead, or 9" for an Armiger or Destrier.'),
      st('f4', 'Point-blank Barrage', 1, 'ms', 'ik', 'A Knight unit not yet picked to shoot.', 'Its Blast weapons can shoot units it is engaged with, if no other friendly unit is, and it ignores the Hit penalty for being engaged. Each unmodified Hit roll of 1 with a Blast weapon against an engaged unit costs it 1 mortal wound.'),
      st('f5', 'Survivor of Strife', 1, 'os', 'ik', 'A Knight unit an enemy unit just picked as a target.', '-1 to Wound for attacks with Strength higher than its Toughness this phase.'),
      st('f6', 'Flanking Manoeuvres', 1, 'of', 'arm', 'End of the phase: an unengaged Armiger within 9" of a battlefield edge.', 'Put it into Strategic Reserves.')] },
  foe: { n: 'Dominus Foebreakers', dp: 1, fd: ['pa'], r: [{ n: 'Rain of Devastation', p: ['ms', 'mf', 'of'], x: 'Your Dominus Knights (Castellan, Valiant) have +1 to Hit against units in a terrain area.' }],
    e: [
      { id: 'auto', n: 'Archeotech Autoloaders', pts: 25, only: 'dom', p: ['ms'], x: 'Dominus only. Re-roll the dice that set a weapon’s number of Attacks.' },
      { id: 'plate', n: 'Blessed Plate', pts: 30, only: 'dom', p: ['os', 'mf', 'of'], x: 'Dominus only. +1 Toughness.' }],
    s: [
      st('d1', 'Ground-shaking Strides', 1, 'mm', 'dom', 'A Dominus Knight picked to move.', '+2" Move.'),
      st('d2', 'Foebreaker Firestorm', 1, 'ms', 'dom', 'An engaged Dominus Knight picked to shoot.', 'Its Blast ranged attacks lose Blast and gain +1 Attack, so they can target units it is engaged with.'),
      st('d3', 'Fire Shocked', 1, 'ms', 'dom', 'A Dominus Knight that has just shot.', 'One enemy unit it hit takes a battle-shock test at -1.')] },
  forge: { n: 'Questor Forgepact', dp: 1, fd: ['di'], r: [
      { n: 'Mechanicus Allies', p: ['pre'], x: 'You can take up to 500 points of Tech-Priest Dominus, Tech-Priest Manipulus, Skitarii Marshal, Rangers and Vanguard. They cannot use Doctrina Imperatives.' },
      { n: 'Sacristan Pledge', p: ['mc'], x: 'Each Tech-Priest can heal D3 wounds on one Knight within 3". Each Knight can be picked once per phase.' },
      { n: 'Assisted Targeting (Aura)', p: ['ms'], x: 'Mechanicus units within 6" of a Knight have +1 BS and Heavy on ranged attacks.' }],
    e: [
      { id: 'opus', n: 'Knight of the Opus Machina', pts: 15, p: ['mf', 'of'], x: 'Mechanicus units within 6" of the bearer have +1 WS and 1 better AP in melee.' },
      { id: 'magos', n: 'Magos Questoris', pts: 20, only: 'tech', p: ['mc'], x: 'Tech-Priest only. Its Sacristan Pledge heals 2 more wounds.' }],
    s: [
      st('q1', 'Omnissiah’s Grace', 1, 'any', 'ik', 'A Knight unit that suffers a mortal wound.', 'Feel No Pain 5+ against mortal wounds.'),
      st('q2', 'Vengeance of the Machine Cult', 1, 'any', 'ad', 'A Mechanicus unit, when an enemy unit destroys one of your Titanic Knights.', 'That enemy is marked for the battle. Mechanicus attacks against it re-roll Wound rolls.'),
      st('q3', 'In the Shadow of Giants', 1, 'mm', 'ad', 'A Mechanicus unit picked to Advance or Fall Back.', 'It can still start an action this turn.')] },
  out: { n: 'Throne-bonded Outriders', dp: 1, fd: ['re'], u: 'Armigers', r: [{ n: 'Driven from Their Lairs', p: ['mc', 'ms'], x: 'Armigers under a Bondsman ability ignore cover with ranged attacks.' }],
    e: [
      { id: 'over', n: 'Ancestral Overbleed', pts: 10, only: 'arm', up: 1, p: ['om', 'oh'], x: 'Armiger only. Fire Overwatch and Heroic Intervention cost 1CP less on this unit.' },
      { id: 'gyro', n: 'Gyro-optimised Actuators', pts: 15, only: 'arm', up: 1, p: ['mm'], x: 'Armiger only. This unit has Mobile, so it walks through dense terrain.' }],
    s: [
      st('o1', 'Neural Lash', 1, 'mc oc', 'tit', 'A Titanic Knight.', 'One battle-shocked Armiger within 12" of it stops being battle-shocked.'),
      st('o2', 'Helm Conditioning', 1, 'mc', 'ik', 'A Knight using its Bondsman ability.', 'It can pick an Armiger up to 18" away.'),
      st('o3', 'Honoured to Serve', 1, 'ms', 'arm', 'An Armiger that has just shot.', 'It can still start an action.')] }
};

D.core = [
  st('k1', 'Command Re-roll', 1, 'any', 'any', 'A unit or model you just rolled for.', 'Re-roll one Advance, Charge, Damage, Hazard, Hit, Save or Wound roll, or a roll for number of Attacks. One dice only, except Charge rolls, which are re-rolled in full.'),
  st('k2', 'Insane Bravery', 1, 'mc', 'any', 'A unit about to take a battle-shock test, and not already battle-shocked.', 'It passes automatically. Once per battle.', { once: 1 }),
  st('k3', 'Crushing Impact', 1, 'mh', 'ik', 'A Monster or Vehicle unit that just ended a charge move.', 'Pick an engaged enemy and roll D6s equal to your model’s Toughness. Each 5+ deals it 1 mortal wound (up to 6). Each 1 deals you 1.'),
  st('k4', 'Rapid Ingress', 1, 'om', 'res', 'End of the phase: a unit in Strategic Reserves.', 'It arrives now. Not in the first battle round.', { r2: 1 }),
  st('k5', 'Fire Overwatch', 1, 'om', 'over', 'End of the phase: an unengaged unit that is not Titanic.', 'It shoots one visible enemy within 24". Only unmodified 6s hit, with no Hit re-rolls, and these are not Critical Hits.'),
  st('k6', 'Heroic Intervention', 1, 'oh', 'any', 'End of the phase: an unengaged unit within 12" of an enemy.', 'It charges, but only units that charged this phase. For +1CP it can instead charge any unit within 6", with the Charge roll capped at 6.', { plus: 'Into the Fray' }),
  st('k7', 'Epic Challenge', 1, 'mf of', 'char', 'A Character unit just picked to fight.', 'One Character model’s melee weapons have Precision this phase.'),
  st('k8', 'Counteroffensive', 2, 'of', 'any', 'A unit that can fight, just after an enemy unit has fought.', 'It gains Fights First and must be the next unit you pick to fight.')
];
D.core.forEach(s => s.core = 1);

/* ---------- Core rules a Knights player needs, by phase ---------- */
D.steps = [
  { n: 'Declare formations', p: ['pre'], x: 'Up to half your points limit can start in Strategic Reserves. Note them secretly, then reveal.' },
  { n: 'Deploying Titanic units', p: ['pre'], x: 'After you set up a Titanic unit, skip your next turn to set up a unit.' },
  { n: 'Battle-shock tests', p: ['mc'], x: 'Test each unit that is battle-shocked, or at or below half wounds. Roll 2D6 and meet Leadership. While shocked: no OC, no stratagems, no actions.' },
  { n: 'Reserves arriving', p: ['mm'], x: 'From round 2: set up wholly within 6" of a battlefield edge and more than 8" from enemies. Not in the enemy deployment zone before round 3. Units that never arrive by the end of round 3 are destroyed, unless they were repositioned during the battle.', need: 'res' },
  { n: 'Plunging Fire', p: ['ms'], x: 'Titanic Knights are Towering: +1 BS against visible units on ground level within 12". Armigers do not have this.', need: 'tit' },
  { n: 'Shooting while engaged', p: ['ms'], x: 'Knights can shoot while engaged, if they did not Advance, at -1 to Hit. Blast weapons cannot target units they are engaged with.' },
  { n: 'Actions', p: ['ms'], x: 'Titanic Knights can start an action while engaged and still shoot, but cannot charge. Armigers cannot do an action while engaged, and cannot shoot after starting one.' },
  { n: 'Hazardous', p: ['ms'], x: 'After shooting supercharged weapons, roll a D6 per Hazardous weapon. On a 1 or 2 your Knight takes 3 mortal wounds.', need: 'haz' },
  { n: 'Declaring charges', p: ['mh'], x: 'Within 12", unengaged, and did not Advance or Fall Back. Roll 2D6 first, then pick targets within that distance. You must end engaged with every target.' },
  { n: 'Fight order', p: ['mf', 'of'], x: 'Both sides pile in 3", then Fights First units fight, starting with the player whose turn it is, then the rest. Everyone Consolidates at the end.' },
  { n: 'Deadly Demise', p: ['mf', 'os', 'of'], x: 'When a Knight dies, roll a D6. On a 6, each unit within 6" takes mortal wounds, including yours.' }
];
D.ref = [
  { n: 'Command points', x: 'Both players gain 1CP in every Command phase, so 2CP each per battle round.' },
  { n: 'Stratagem limits', x: 'You cannot use the same stratagem twice in a phase, or target the same unit with two stratagems in a phase, unless a rule says so.' },
  { n: 'Engagement', x: 'Within 2" horizontally and 5" vertically.' },
  { n: 'Benefit of cover', x: 'The attack’s BS is 1 worse. Knights only get cover when terrain in between means they are not fully visible. Standing in terrain is not enough.' },
  { n: 'Hidden', x: 'Infantry, Beasts and Swarms in a terrain area with light or dense terrain can only be seen within 15", if they did not shoot this turn or last turn. 12" if also gone to ground.' },
  { n: 'Obscuring', x: 'You cannot see through a terrain area with light or dense terrain, unless one of the two models is inside it.' },
  { n: 'Dense terrain and movement', x: 'Vehicles pass only sections 2" high or less, or must climb over and cannot stop on top. Super-heavy Walkers pass 4" sections. Mobile units walk straight through.' },
  { n: 'Moving through models', x: 'Vehicles can move through enemy models that are not Monsters or Vehicles on Normal and Advance moves. Super-heavy Walkers pass through everything except Titanic models.' },
  { n: 'Fall Back', x: 'Move out of engagement, then no shooting, charging or actions. A battle-shocked unit must use Desperate Escape: a hazard roll, where a 1 or 2 costs a Vehicle 3 mortal wounds.' },
  { n: 'Objectives', x: 'An objective is usually the whole terrain area. A model is in range while within it. Highest total OC controls it, checked at the end of each phase and turn.' },
  { n: 'Damaged', x: 'Big Knights have -1 to Hit and lose 5 OC at 9 or 10 wounds or fewer, depending on the model. Destriers lose 4 OC at 6. Armigers lose 3 OC at 5.' },
  { n: 'Roll limits', x: 'Hit and Wound rolls can never be changed by more than +1 or -1 in total. Charge rolls cap at 12.' },
  { n: 'Mortal wounds and Feel No Pain', x: 'Roll Feel No Pain for each wound lost, mortal wounds included.' },
  { n: 'Building an army', x: 'Incursion: 1,000 points, 2 Detachment Points, 2 Enhancements, 2 of each datasheet. Strike Force: 2,000 points, 3 Detachment Points, 4 Enhancements, 3 of each datasheet. An Incursion army can take a 3-point detachment as its only one.' }
];
D.kw = [
  ['Anti-X N+', 'An unmodified Wound roll of N+ against that keyword is a Critical Wound.'], ['Assault', 'Can shoot after Advancing.'],
  ['Blast', '+1 Attack for every 5 models in the target, or +X for Blast X. Cannot target a unit the shooter is engaged with.'], ['Conversion', 'Better at long range. Check the datasheet in the app for the exact effect.'],
  ['Devastating Wounds', 'A Critical Wound deals mortal wounds equal to the weapon’s Damage, to one model at most.'], ['Hazardous', 'After attacking, roll a D6 per weapon. On a 1 or 2, a Knight takes 3 mortal wounds.'],
  ['Heavy', '+1 to Hit if the unit is unengaged, did not arrive this turn and moved no more than 3".'], ['Ignores Cover', 'The target cannot have cover, unless it has Stealth.'],
  ['Indirect Fire', 'Can hit targets out of sight, with cover for the target and no Hit re-rolls. Only 6s hit, or 4+ if you stayed still and a friendly unit can see the target.'],
  ['Lance', '+1 to Wound if the unit charged this turn.'], ['Lethal Hits', 'Critical Hits can wound automatically.'], ['Melta X', '+X Damage within half range.'],
  ['Precision', 'You can put attacks on a visible Character first.'], ['Rapid Fire X', '+X Attacks within half range.'], ['Stealth', 'Always has cover against ranged attacks.'],
  ['Sustained Hits X', 'Critical Hits score X extra hits.'], ['Torrent', 'Hits automatically.'], ['Twin-linked', 'Re-roll Wound rolls.']
];

/* ---------- Primary missions ----------
   Each line: when | what | VP | first round | last round
   when: T end of my turn, C end of my Command phase (or end of my turn in round 5), O end of any turn, E end of battle, X end of my turn only in the rounds given */
const mi = (n, me, op, l, act) => ({ n, me, op, act, l: l.trim().split('\n').map(s => { const a = s.trim().split('|'); return { w: a[0], x: a[1], v: +a[2], a: +(a[3] || (a[0] === 'C' ? 2 : 1)), b: +(a[4] || 5), each: /^Each/.test(a[1]) }; }) });
const ANY = 'C|Control one or more objectives, not counting your home|4';
D.prim = [
  mi('Battlefield Dominance', 'th', 'th', 'T|Control more objectives than your opponent|2|1|2\nC|Each objective you control|3\nC|Each of those that is not your home, if you control your home|2'),
  mi('Immovable Object', 'th', 'pf', 'T|Control a central objective|3\nX2|Each objective you control, not counting your home|5|2|4\nT|Each objective you control, not counting your home|5|5|5'),
  mi('Determined Acquisition', 'th', 'di', 'T|Control an objective you did not control at the start of the turn, not counting your home|2\nC|Each objective you control, not counting your home|3\nC|Each of those in your opponent’s territory|3'),
  mi('Purge and Secure', 'th', 're', 'T|An enemy unit was destroyed by a unit of yours in range of an objective, or started the turn in range of one and was destroyed|3\nC|Each objective you control, not counting your home|4\nT|Control an objective you did not control at the start of the turn, not counting your home|3|2'),
  mi('Inescapable Dominion', 'th', 'pa', 'T|Control three or more objectives|4\nC|Control two or more objectives|5\nC|Control more objectives than your opponent|4\nE|Control your opponent’s home objective|5'),
  mi('Unstoppable Force', 'pf', 'th', 'T|Destroyed one or more enemy units this turn|3\nC|Each objective you control, not counting your home|4\nT|Control an objective you did not control at the start of the turn, not counting your home|3|2\nE|Control a central objective|5'),
  mi('Meatgrinder', 'pf', 'pf', 'T|Destroyed one or more enemy units this turn|3\n' + ANY + '\nT|Destroyed more enemy units this turn than you lost in the previous turn|5|2\nT|Control your opponent’s home objective|5|2'),
  mi('Punishment', 'pf', 'di', 'O|A condemned enemy unit left the battlefield this turn|5\n' + ANY + '\nC|Control more objectives than your opponent|5\nE|Control your opponent’s home objective|8', 'Start of your turn: condemn one to three enemy units that are in range of objectives or destroyed one of your units last turn. If there are none, condemn any one.'),
  mi('Consecrate', 'pf', 're', 'T|One or two objectives are consecrated|3\nT|Three or more are consecrated (instead of the 3)|6\n' + ANY + '\nC|Control more objectives than your opponent|4\nE|Your opponent’s home objective is consecrated|5', 'A unit of yours that destroys a unit can, at the end of your turn, consecrate one objective it is in range of, not counting your home. Mark it.'),
  mi('Destroyer’s Wrath', 'pf', 'pa', 'T|Destroyed one or more enemy units this turn|3\n' + ANY + '\nC|Control more objectives than your opponent|6\nT|Destroyed more enemy units this turn than you lost in the previous turn|4|2'),
  mi('Death Trap', 'di', 'th', 'T|Each terrain area trapped this turn|2\nT|Each of those that is an objective|3\nT|An enemy unit that started the turn in a trapped terrain area was destroyed|3\n' + ANY, 'Booby Trap action, your Shooting phase: a unit in range of an objective (not your home) or in a terrain area outside your deployment zone. Completes at once. Mark it as trapped.'),
  mi('Delaying Action', 'di', 'pf', 'T|Each enemy unit destroyed this turn|2\nC|Control one or more objectives, not counting home objectives|4\nT|Control a central objective and an expansion objective|3|2'),
  mi('Outmanoeuvre', 'di', 'di', 'T|Control your opponent’s home objective|10\nT|Each objective you control, not counting your home|4|1|1\nX2|Each objective you control, not counting your home|5|2|3\nT|Each objective you control, not counting your home|6|4|5'),
  mi('Smoke and Mirrors', 'di', 're', 'T|Each decoyed objective|2\nT|Each of those in your opponent’s territory|2\n' + ANY + '\nE|Four or more objectives are decoyed|10', 'Decoy action, your Shooting phase: a unit in range of an objective, not your home. Completes at the end of your turn if it controls that objective. Mark it.'),
  mi('Locate and Deny', 'di', 'pa', 'T|An enemy unit that started the turn in range of an objective was destroyed|4\nT|Only one of your markers is left, your unit is in its terrain area and no enemy is|4\n' + ANY + '\nE|Only one of your markers is left, your unit is in its terrain area and no enemy is|5', 'Start of battle: put your markers in five terrain areas outside your deployment zone. Sensor Sweep action, your Shooting phase, once per turn: a unit in range of a central objective. If it controls that objective at the end of your turn, remove one marker.'),
  mi('Reconnaissance Sweep', 're', 'th', 'T|Three units wholly within three different table quarters, more than 6" from the centre|3\nT|Four units in four quarters (instead of the 3)|6\nT|Each enemy unit destroyed this turn|1\nC|Control one or more objectives, not counting your home|3'),
  mi('Triangulation', 're', 'pf', ANY + '\nT|One objective is triangulated|3|2\nT|Two are triangulated (instead)|6|2\nT|Three or more are triangulated (instead)|10|2\nE|Control four or more objectives|10', 'Triangulate action, your Shooting phase from round 2, once per turn: a unit in range of an objective, not your home. Completes at the end of your turn if it controls that objective. Mark it.'),
  mi('Surveil the Foe', 're', 'di', 'T|You surveilled an enemy unit this turn that is not in range of an objective with a marker|4\n' + ANY + '\nC|Control more objectives than your opponent|4\nT|None of your opponent’s markers are on the battlefield|5|2', 'Surveil action, your Shooting phase: pick a visible enemy unit within 18". Completes at once. When your unit ends a move in range of an objective, remove your opponent’s markers there.'),
  mi('Gather Intel', 're', 're', 'T|Control a central objective|6|1|1\n' + ANY + '\nT|Each unit that completed Extract Intelligence this turn|7|2\nE|Three or more of your markers are on the battlefield|5\nE|One of your markers is at your opponent’s home objective|5', 'Extract Intelligence action, your Shooting phase from round 2: a unit in range of an objective without your marker, not your home. Completes at the end of your turn if it controls that objective. Mark it.'),
  mi('Search and Scour', 're', 'pa', 'T|Control a central objective|3\nT|An enemy unit that started the turn in a terrain area was destroyed|2\nC|Each objective you control, not counting your home|4\nE|No enemy units are wholly within your territory|5'),
  mi('Secure Asset', 'pa', 'th', 'T|A unit of yours secured the asset this turn|4\nT|An enemy unit that started the turn in range of a central objective was destroyed|2\n' + ANY + '\nC|Control three or more objectives|4', 'Secure Asset action, your Shooting phase, once per turn: a unit in range of an objective, not your home. Completes at the end of your turn if it controls that objective.'),
  mi('Vital Link', 'pa', 'pf', 'T|Control a central objective|2\nT|Each of your markers on a central objective you control|1\n' + ANY + '\nC|One of those is a central objective|4\nE|Control your opponent’s home objective|10', 'Maintain Control action, your Shooting phase, once per turn: a unit in range of a central objective. If it controls that objective at the end of your turn, add one of your markers there.'),
  mi('Extract Relic', 'pa', 'di', 'T|A unit of yours performed a sensor sweep this turn|4\nT|An enemy unit that started the turn in range of an objective was destroyed|3\nT|Only one opposing marker is left, your unit is in its terrain area and no enemy is|4\n' + ANY + '\nE|Only one opposing marker is left, your unit is in its terrain area and no enemy is|5', 'Sensor Sweep action, your Shooting phase, once per turn: a unit in range of a central objective. If it controls that objective at the end of your turn, remove one marker. You cannot start it if only one marker is left.'),
  mi('Vanguard Operation', 'pa', 're', 'T|A unit of yours performed a vanguard operation this turn|4\nT|Destroyed one or more enemy units this turn|2\n' + ANY + '\nE|Control your opponent’s home objective|10', 'Vanguard Operation action, your Shooting phase, once per turn: a unit in a terrain area in your opponent’s territory. Completes at the end of your turn if no enemy units are in that terrain area.'),
  mi('Sabotage', 'pa', 'pa', 'T|Each unit that committed sabotage this turn|3\nT|Each of those in range of an objective in your opponent’s territory|2\n' + ANY, 'Sabotage action, your Shooting phase: a unit in range of an objective, not your home, one unit per objective. Completes at the end of your turn if it controls that objective.')
];

/* ---------- Secondary missions: v tactical VP choices, fx fixed VP choices, w when (m my turn, o opponent's turn, a any turn) ---------- */
const se = (id, n, w, x, v, o = {}) => ({ id, n, w, x, v, ...o });
D.sec = [
  se('assn', 'Assassination', 'a', 'Tactical: an enemy Character model died this turn, or all are dead: 5. Fixed: 3 per Character model destroyed, or 4 if it has 4 or more wounds.', [5], { fx: [3, 4] }),
  se('bring', 'Bring It Down', 'a', 'Each enemy model with 10 or more wounds destroyed this turn: 5 tactical, 4 fixed. Up to 5.', [5], { fx: [4, 5], drawn: 'You can redraw if no enemy model has 10 or more wounds.' }),
  se('blow', 'A Grievous Blow', 'a', 'Each enemy unit with a starting strength of 13 or more destroyed this turn: 5 tactical, 4 fixed. Up to 5.', [5], { fx: [4, 5], drawn: 'You can redraw if there are no such enemy units.' }),
  se('engage', 'Engage on All Fronts', 'm', 'Unshocked units wholly within table quarters, more than 6" from the centre. Three quarters: 3 tactical, 2 fixed. Four quarters: 5 tactical, 4 fixed.', [3, 5], { fx: [2, 4] }),
  se('noprison', 'No Prisoners', 'a', '2 per enemy unit destroyed this turn, up to 5.', [2, 4, 5]),
  se('over', 'Overwhelming Force', 'a', '3 per enemy unit destroyed that started the turn in range of an objective, up to 5.', [3, 5]),
  se('plunder', 'Plunder', 'm', 'Action, your Shooting phase, once per turn: a unit in a terrain area that is not in your territory. Completes at once: 5.', [5], { drawn: 'You can redraw if Cleanse is active.', act: 1 }),
  se('might', 'Display of Might', 'b', 'More of your unshocked units than enemy units wholly in No Man’s Land. End of your turn: 2. End of your opponent’s turn: 5.', [2, 5]),
  se('outfl', 'Outflank', 'm', 'An unshocked unit within 6" of a battlefield edge and outside your territory: 3. Two units at opposite edges, at least one outside your territory: 5.', [3, 5]),
  se('beacon', 'Beacon', 'o', 'Your beacon unit is on the battlefield outside your deployment zone: 3, or outside your territory: 5.', [3, 5], { drawn: 'Pick your beacon unit now.' }),
  se('cleanse', 'Cleanse', 'm', 'Action, your Shooting phase: a unit in range of an objective, not your home. Completes at the end of your turn if it controls it. One objective: 2. Two or more: 5.', [2, 5], { drawn: 'You can redraw if Plunder is active.', act: 1 }),
  se('defend', 'Defend Stronghold', 'o', 'From round 2, you control your home objective: 3. Also no enemy units in your deployment zone: 5.', [3, 5], { drawn: 'In round 1, redraw and shuffle this back.' }),
  se('nml', 'Secure No Man’s Land', 'm', 'You control two or more objectives in No Man’s Land: 5.', [5]),
  se('forward', 'Forward Position', 'm', 'You control your opponent’s home objective, or every expansion objective: 5.', [5], { drawn: 'In round 1 you can redraw and shuffle this back.' }),
  se('centre', 'Centre Ground', 'm', 'An unshocked unit within 3" of the centre and no enemy within 3": 3. No enemy within 6": 5.', [3, 5]),
  se('tempt', 'A Tempting Target', 'm', 'You control the chosen objective: 5.', [5], { drawn: 'Your opponent picks an objective in No Man’s Land now.' }),
  se('behind', 'Behind Enemy Lines', 'm', '3 per unshocked unit wholly in your opponent’s deployment zone, up to 5.', [3, 5], { drawn: 'In round 1 you can redraw and shuffle this back.' }),
  se('burden', 'Burden of Trust', 'o', '2 per objective guarded by your army, up to 5.', [2, 4, 5], { drawn: 'Now and at the start of each of your turns: pick a unit to guard each objective.' })
];
D.src = [
  ['Official points and detachment costs, v1.7', 'https://40k-rules.warhammer-community.com/en/imperial-knights'],
  ['Official core rules, v1.7', 'https://40k-rules.warhammer-community.com/en/core-rules'],
  ['Imperial Knights Faction Pack 1.3, on Wahapedia', 'https://wahapedia.ru/wh40k11ed/factions/imperial-knights/'],
  ['Mission Deck 2026-27, on Wahapedia', 'https://wahapedia.ru/wh40k11ed/the-rules/mission-deck-2026-27/']
];
