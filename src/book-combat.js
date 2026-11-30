import { desiertoArmPenalty, desiertoArmUnavailable, isDesiertoSpiderPassage } from './desierto-wound.js';
import { hasMagnakaiCircle, hasMagnakaiMastery, weaponMasteryReady } from './character-setup.js';
import { castilloCombatSkill, castilloEncounters, meleeWeapons } from './castillo-rules.js';
import { calderoEncounters } from './caldero-rules.js';
import { junglaEncounters } from './jungla-rules.js';
import { aletherFruitCount, armorEnduranceBonus, baylonSword, changeAletherFruit, isBroninHammer, isHelshezag, isWeapon } from './magnakai-inventory.js';
import { archeryContest } from './archery-contest.js';

const encounters = {
  17: { names: ['Kraan'], victories: ['53', '274', '316'], skillPenalty: 1, penaltyLabel: 'Desequilibrio', afterRoll: true },
  29: { names: ['Vordak'], victories: ['270'], psychicPenalty: 2, psychicPenaltyStart: 0 },
  34: { names: ['Vordak'], victories: ['328'], psychicPenalty: 2, psychicPenaltyStart: 0 },
  43: { names: ['Oso negro'], victories: ['195'], escape: '106', escapeAfter: 3 },
  55: { names: ['Giak'], victories: ['325'], skillBonus: 4 },
  63: { names: ['Loco'], victories: ['269'] },
  72: { names: ['Giak + lobo fatídico'], victories: ['265'] },
  112: { names: ['Giak 1', 'Giak 2'], victories: ['33', '248'] },
  133: { names: ['Serpiente alada'], victories: ['266'], psychicImmune: true },
  136: { names: ['Giak 1', 'Giak 2'], victories: ['313'], skillBonus: 1 },
  138: { names: ['Giak 1', 'Giak 2'], victories: ['291'] },
  169: { names: ['Bichos de la cripta'], victories: ['137'], escape: '23', escapeAfter: 1 },
  170: { names: ['Alacrán zapador'], victories: ['319'], dark: true, psychicImmune: true },
  180: { names: ['Jefe', 'Soldado 1', 'Soldado 2'], victories: ['62'], escape: '22' },
  191: { names: ['Guardaespaldas'], victories: ['24'], escape: '234' },
  208: { names: ['Giaks'], victories: ['148', '320'] },
  220: { names: ['Guardaespaldas'], victories: ['24'], escape: '234' },
  227: { names: ['Víbora de los pantanos'], victories: ['348'], damageDestination: '271' },
  229: { names: ['Kraan'], victories: ['267', '125'], skillPenalty: 1 },
  231: { names: ['Salteador'], victories: ['94'], escape: '7', escapeAfter: 2, limitDestination: '203', roundLimit: 4 },
  246: { names: ['Drakkar'], victories: ['197'] },
  253: { names: ['Lobo fatídico 1', 'Lobo fatídico 2', 'Lobo fatídico 3', 'Lobo fatídico 4'], victories: ['278'] },
  255: { names: ['Gourgaz'], victories: ['82'], psychicImmune: true },
  260: { names: ['Giak 1', 'Giak 2'], victories: ['156'], unarmed: true, skillPenalty: 4 },
  283: { names: ['Vordak'], victories: ['123'], surpriseBonus: 2, psychicPenalty: 2 },
  336: { names: ['Giak 1', 'Giak 2'], victories: ['117'] },
  339: { names: ['Salteador'], victories: ['94'], escape: '7', limitDestination: '203', roundLimit: 4 },
  340: { names: ['Giak + lobo fatídico'], victories: ['193'] },
  342: { names: ['Vordak'], victories: ['123'], psychicImmune: true, psychicPenalty: 2, psychicPenaltyStart: 0 }
};
const fuegoEncounters = {
  5: { names: ['Helghast herido'], victories: ['166'], psychicImmune: true, undead: true },
  7: { names: ['Dorier y Ganon'], victories: ['33'], psychicImmune: true, surpriseBonus: 2 },
  17: { names: ['Helghast'], victories: ['166'], psychicImmune: true, undead: true },
  30: { names: ['Marineros zombis'], victories: ['258'], psychicImmune: true, undead: true },
  34: { names: ['Giaks'], victories: ['345'] },
  60: { names: ['Halvorc'], victories: ['76'], freeRounds: 2 },
  66: { names: ['Capitán Zombi'], victories: ['218'], psychicImmune: true, undead: true },
  85: { names: ['Viveka'], victories: ['124'] },
  90: { names: ['Aldeano 1', 'Szall 1', 'Aldeano 2', 'Szall 2', 'Aldeano 3'], victories: ['274'], escape: '132' },
  106: { names: ['Helghast'], victories: ['320'], psychicImmune: true, psychicDamage: 2, forcedLance: true },
  110: { names: ['Guardia de la atalaya'], victories: ['331'], escape: '65', unarmedPenalty: 4 },
  128: { names: ['Marineros zombis'], victories: ['237'], undead: true },
  131: { names: ['Jefe de los ladrones callejeros', 'Ladrón 1', 'Ladrón 2'], victories: ['301'], escape: '121' },
  146: { names: ['Giaks'], victories: ['345'] },
  157: { names: ['Guardia de la atalaya'], victories: ['331'], escape: '65', unarmedPenalty: 4 },
  158: { names: ['Sacerdote'], victories: ['220'] },
  162: { names: ['Caballero de la Montaña Blanca'], victories: ['302'], escape: '244' },
  185: { names: ['Drakkar 1', 'Drakkar 2'], victories: ['120'], escape: '286' },
  237: { names: ['Helghast'], victories: ['309'], psychicImmune: true, undead: true },
  241: { names: ['Tramposo'], victories: ['21'] },
  268: { names: ['Maleantes del puerto'], victories: ['333'], escape: '125', escapeFrom: 2 },
  270: { names: ['Ganon y Dorier'], victories: ['33'], psychicImmune: true, surpriseBonus: 2 },
  276: { names: ['Marinero'], victories: ['305'], contestLoss: '192', psychicImmune: true, unarmed: true },
  282: { names: ['Guardia 1', 'Guardia 2'], victories: ['187'] },
  296: { names: ['Sargento de la guardia', 'Cabo de la guardia', 'Guardia 1', 'Guardia 2', 'Guardia 3', 'Guardia 4'], victories: ['221'], escape: '88' },
  298: { names: ['Jefe de los ladrones callejeros', 'Ladrón 1', 'Ladrón 2'], victories: ['301'], escape: '121', unarmed: true, skillPenalty: 4 },
  306: { names: ['Guardia Fronterizo'], victories: ['35'], doubleDamage: true },
  326: { names: ['Drakkar'], victories: ['184'] },
  332: { names: ['Helghast'], victories: ['92'], escape: '183', psychicImmune: true, undead: true, psychicDamage: 2 },
  345: { names: ['Drakkar'], victories: ['243'] },
  348: { names: ['Maleantes del Puerto'], victories: ['333'], escape: '125', escapeFrom: 2 }
};
const columns = [-Infinity, -10, -8, -6, -4, -2, 0, 1, 3, 5, 7, 9, 11];
const kalteEncounters = {
  14: { names: ['Bárbaro de los Hielos'], victories: ['309'] },
  32: { names: ['Primer Kalkoth', 'Segundo Kalkoth', 'Tercer Kalkoth'], victories: ['25'], damageDestination: '66' },
  68: { names: ['Bárbaro de los Hielos'], victories: ['186'] },
  78: { names: ['Baknar'], victories: ['245'] },
  83: { names: ['Bárbaros Mutantes de los Hielos'], victories: ['313'], psychicImmune: true },
  88: { names: ['Javek'], victories: ['269'], psychicImmune: true, venomCheck: true },
  89: { names: ['Primer Lobo Maldito', 'Segundo Lobo Maldito', 'Tercer Lobo Maldito'], victories: ['161'] },
  99: { names: ['Helghast'], victories: ['230'], psychicImmune: true, undead: true, psychicDamage: 2 },
  103: { names: ['Baknar'], victories: ['305'] },
  106: { names: ['Bárbaros de los Hielos'], victories: ['338'], escape: '145', psychicImmune: true },
  123: { names: ['Kalkoth'], victories: ['174'], damageDestination: '66' },
  137: { names: ['Bárbaro de los Hielos + Lobo Maligno'], victories: ['28'], psychicBonus: 1 },
  138: { names: ['Kalkoth 1', 'Kalkoth 2'], victories: ['25'], escape: '277', damageDestination: '66' },
  147: { names: ['Kalkoth'], victories: ['84'], damageDestination: '66' },
  158: { names: ['Explorador Bárbaro'], victories: ['165', '271', '337'], compareFirstRound: ['165', '271', '337'] },
  161: { names: ['Bárbaro de los Hielos'], victories: ['210'], psychicImmune: true },
  164: { names: ['Akraa’Neonor'], victories: ['272', '324'], undead: true, victoryDeadline: 5, deadlineGoal: 'para salvar a Loi-Kymar' },
  180: { names: ['Kalkoth'], victories: ['70'], damageDestination: '129', allyDamage: 3 },
  200: { names: ['Akraa’Neonor'], victories: ['272', '324'], undead: true, victoryDeadline: 7, deadlineGoal: 'para salvar a Loi-Kymar' },
  208: { names: ['Bárbaro de los Hielos'], victories: ['4', '81'], victoryDeadline: 4, deadlineGoal: 'para evitar que lleguen refuerzos' },
  241: { names: ['Bárbaro de los Hielos'], victories: ['186'], freeRounds: 2 },
  259: { names: ['Kalkoth'], victories: ['151'], damageDestination: '129' },
  260: { names: ['Bárbaro de los Hielos'], victories: ['210'], freeRounds: 2, psychicImmune: true },
  263: { names: ['Primer Kalkoth', 'Segundo Kalkoth', 'Tercer Kalkoth'], victories: ['25'], escape: '277', damageDestination: '66' },
  265: { names: ['Serpiente de Cristal'], victories: ['3'], psychicImmune: true },
  270: { names: ['Bárbaro de los Hielos'], victories: ['340'] },
  296: { names: ['Bárbaros de los Hielos'], victories: ['173'], collapseAfter: 3 },
  304: { names: ['Helghast'], victories: ['20'], psychicImmune: true, undead: true, psychicDamage: 2 },
  343: { names: ['Primer Lobo Maldito', 'Segundo Lobo Maldito', 'Tercer Lobo Maldito', 'Bárbaro de los Hielos'], victories: ['28'] }
};

const abismoEncounters = {
  53: { names: ['Bandido herido'], victories: ['109'], unarmedPenalty: 4, resumeManualRound: true },
  56: { names: ['Guardia herido'], victories: ['69', '203'], victoryDeadline: 3,
    deadlineGoal: 'para salir antes de que lleguen sus compañeros', unarmedPenalty: 4, resumeManualRound: true },
  62: { names: ['Guerrero Bandido'], victories: ['148'], openingPenalty: 2, openingPenaltyRounds: 3,
    openingPenaltyLabel: 'Combate desde el suelo', unarmedPenalty: 4, resumeManualRound: true },
  108: { names: ['Jefe de los Guardianes del Túnel'], victories: ['28'], escape: '271', unarmedPenalty: 4, resumeManualRound: true },
  125: { names: ['Jefe de los guardianes del Túnel', 'Guardián del Túnel 1', 'Guardián del Túnel 2'],
    victories: ['261'], unarmedPenalty: 4, resumeManualRound: true },
  198: { names: ['Guardianes de la cripta'], victories: ['229'], unarmedPenalty: 4, resumeManualRound: true },
  122: { names: ['Barraka'], victories: ['350'], psychicImmune: true, psychicPenalty: 4, psychicPenaltyStart: 0,
    unarmedPenalty: 4, resumeManualRound: true },
  325: { names: ['Barraka'], victories: ['350'], psychicImmune: true, unarmedPenalty: 4, resumeManualRound: true },
  77: { names: ['Capitán de Vassagonia'], victories: ['10'], escape: '98', escapeAfter: 2,
    psychicImmune: true, psychicDamage: 1, unarmedPenalty: 4, resumeManualRound: true },
  14: { names: ['Guerrero Bandido'], victories: ['146'], escape: '31', unarmedPenalty: 4, resumeManualRound: true },
  26: { names: ['Gusano de Piedra'], victories: ['321'], psychicImmune: true, unarmedPenalty: 4 },
  36: { names: ['Dogo de Vassagonia'], victories: ['155', '277'], victoryDeadline: 3,
    deadlineGoal: 'para salir antes de que llegue el resto de la jauría', unarmedPenalty: 4 },
  46: { names: ['Monstruo del Túnel'], victories: ['281'], unarmedPenalty: 4 },
  47: { names: ['Pulpo Gigante'], victories: ['32', '340'], victoryDeadline: 5,
    deadlineGoal: 'para salir del agua antes de agotarte', unarmedPenalty: 4 },
  65: { names: ['Monstruos del túnel'], victories: ['298'], unarmedPenalty: 4 },
  88: { names: ['Gusano de piedra'], victories: ['321'], psychicImmune: true, unarmedPenalty: 4 },
  89: { names: ['Guerrero Bandido'], victories: ['7'], unarmedPenalty: 4 },
  90: { names: ['Jinete enemigo'], victories: ['249'], unarmedPenalty: 4, resumeManualRound: true },
  93: { names: ['Guerrero Bandido'], victories: ['2'], unarmedPenalty: 4, resumeManualRound: true },
  114: { names: ['Guerrero Bandido'], victories: ['295'], unarmedPenalty: 4 },
  133: { names: ['Patrulla de Bandidos'], victories: ['265'], escape: '307', damageDestination: '17', unarmedPenalty: 4 },
  138: { names: ['Guardián Borracho'], victories: ['152'], freeEscape: '81', unarmedPenalty: 4 },
  143: { names: ['Guardián del Túnel 1', 'Guardián del Túnel 2'], victories: ['230'],
    freeEscape: '87', freeEscapeAfterEnemies: 1, unarmedPenalty: 4, resumeManualRound: true },
  147: { names: ['Guardián del Puente'], victories: ['280'], unarmedPenalty: 4, resumeManualRound: true,
    freeRounds: 1, freeRoundsLabel: 'La sorpresa evita que pierdas Resistencia en el primer asalto.' },
  153: { names: ['Guerrero de Vassagonia'], victories: ['174'], disarmedRounds: 2, unarmedPenalty: 4, resumeManualRound: true },
  169: { names: ['Guerrero Bandido'], victories: ['123'], unarmedPenalty: 4 },
  176: { names: ['Guerrero Bandido'], victories: ['7'], unarmedPenalty: 4 },
  186: { names: ['Guerrero de Vassagonia'], victories: ['243'], escape: '66', unarmedPenalty: 4, resumeManualRound: true },
  193: { names: ['Dogos de Vassagonia'], victories: ['311'], limitDestination: '311', roundLimit: 2,
    limitText: /sigues con vida tras 2 asaltos/iu, unarmedPenalty: 4, resumeManualRound: true },
  194: { names: ['Pulpo gigante'], victories: ['32'], rollForBreath: true, unarmedPenalty: 4 },
  196: { names: ['Guerrero Bandido'], victories: ['217'], unarmedPenalty: 4 },
  202: { names: ['Guardián 1', 'Guardián 2', 'Guardián 3', 'Guardián 4', 'Guardián 5', 'Guardián 6'],
    victories: ['237'], escape: '342', unarmedPenalty: 4 },
  208: { names: ['Guardián del Túnel 1', 'Guardián del Túnel 2', 'Guardián del Túnel 3'],
    victories: ['199'], unarmedPenalty: 4, resumeManualRound: true },
  233: { names: ['Guerrero Bandido'], victories: ['312'], unarmedPenalty: 4 },
  234: { names: ['Pulpo Gigante'], victories: ['32'], rollForBreath: true, unarmedPenalty: 4 },
  260: { names: ['Dogos de Vassagonia'], victories: ['311'], limitDestination: '311', roundLimit: 3,
    limitText: /sigues con vida tras 3 asaltos/iu, unarmedPenalty: 4, resumeManualRound: true },
  277: { names: ['Dogos de Vassagonia'], victories: ['155'], unarmedPenalty: 4 },
  284: { names: ['Guerrero Bandido'], victories: ['7'], escape: '89', unarmedPenalty: 4 },
  285: { names: ['Guardián'], victories: ['71'], unarmedPenalty: 4 },
  287: { names: ['Guerrero Bandido'], victories: ['75'], unarmedPenalty: 4 },
  299: { names: ['Jefe de los bandidos'], victories: ['121'], unarmedPenalty: 4 },
  308: { names: ['Elix'], victories: ['127'], unarmedPenalty: 4 },
  310: { names: ['Guerrero de Vassagonia'], victories: ['24'], unarmedPenalty: 4, resumeManualRound: true },
  316: { names: ['Guerrero Bandido'], victories: ['146'], escape: '31', skillPenalty: 2, unarmedPenalty: 6,
    penaltyLabel: 'Mal apoyo en las rocas', resumeManualRound: true }
};

const sunSwordName = /^(?:sommerswerd|espada del sol|espada de sommer)$/iu;
const otherThanSunSword = /^(?!(?:sommerswerd|espada del sol|espada de sommer)$)./iu;
const vashnaDagger = /^daga de vashna$/iu;

const denkaAssassin = { names: ['Asesino con armadura'], victories: ['28'], resumeManualRound: true };

const piedraEncounters = {
  164: { ...denkaAssassin, animalSkillBonus: 1 },
  234: denkaAssassin,
  283: { ...denkaAssassin, animalSkillBonus: 1 },
  12: { names: ['Yawshath'], victories: ['112'], escape: '305', resumeManualRound: true, freeRounds: 2,
    freeRoundsLabel: 'La caída del yawshath evita pérdidas de Resistencia durante los dos primeros asaltos.' },
  155: { names: ['Yawshath'], victories: ['112'], escape: '305', resumeManualRound: true, escapeFrom: 4, firstRoundUnarmed: true },
  343: { names: ['Yawshath'], victories: ['112'], escape: '305', resumeManualRound: true, escapeFrom: 3 },
  344: { names: ['Dakomyd'], victories: ['310'], psychicImmune: true, unarmedPenalty: 4,
    stopAtEndurance: 25, stopAtEnduranceText: /resistencia a 25 puntos o menos/iu, nonlethalDefeat: true,
    resumeManualRound: true },
  156: { names: ['Puerta de la alcantarilla'], victories: ['200'], freeEscape: '339',
    stopAtEndurance: 0, stopAtEnduranceText: /reduces a 0 la resistencia de la puerta/iu,
    forcedUnarmed: true, unarmed: true, psychicImmune: true, resumeManualRound: true },
  42: { names: ['Ladrón'], victories: ['86'], escape: '70', unarmedPenalty: 4, resumeManualRound: true },
  77: { names: ['Piratas'], victories: ['297'], mindBlastImmune: true, unarmedPenalty: 4, resumeManualRound: true },
  92: { names: ['Pirata del río'], victories: ['77', '215'], escape: '286', victoryDeadline: 3,
    deadlineGoal: 'antes de que lleguen refuerzos', unarmedPenalty: 4, resumeManualRound: true },
  215: { names: ['Piratas del río'], victories: ['111'], escape: '286', escapeAfter: 2,
    unarmedPenalty: 4, resumeManualRound: true },
  254: { names: ['Piratas'], victories: ['77'], openingPenalty: 2, openingPenaltyRounds: 1,
    openingPenaltyAvoidedByHunting: true, openingPenaltyLabel: 'Ataque por la espalda', unarmedPenalty: 4,
    resumeManualRound: true },
  37: { names: ['Chanda el taxidermista'], victories: ['8'], escape: '279', resumeManualRound: true },
  208: { names: ['Chanda el taxidermista'], victories: ['8'], escape: '279', resumeManualRound: true },
  159: { names: ['Mercenarios de Varetta'], victories: ['48'], resumeManualRound: true },
  194: { names: ['Acólitos de Vashna'], victories: ['145'], escape: '289', animalSkillBonus: 2, resumeManualRound: true },
  71: { names: ['Barbarroja'], victories: ['237'], escape: '279', animalSkillBonus: 2, resumeManualRound: true },
  116: { names: ['Perro de guerra'], victories: ['193'], escape: '105', escapeAfter: 0, resumeManualRound: true },
  201: { names: ['Sargento de la guardia de la ciudad'], victories: ['15', '87'], victoryDeadline: 3,
    deadlineGoal: 'para que los guardias retrocedan', resumeManualRound: true },
  78: { names: ['Roark'], victories: ['180'], stopAtEndurance: 11 },
  47: { names: ['Guardaespaldas'], victories: ['263'], resumeManualRound: true },
  114: { names: ['Ladrón'], victories: ['88'], surpriseBonus: 2, resumeManualRound: true },
  138: { names: ['Guardias de la ciudad de Varetta'], victories: ['34'], resumeManualRound: true },
  282: { names: ['Ladrones'], victories: ['88'], resumeManualRound: true },
  270: { names: ['Seres de ultratumba'], victories: ['326'], combatFootnote: 6, undead: true, psychicImmune: true,
    openingPenalty: 2, openingPenaltyRounds: 2, openingPenaltyLabel: 'Ataque por sorpresa',
    coldWithoutConcentration: 2, resumeManualRound: true },
  337: { names: ['Ladrones de tumbas'], victories: ['40'], escape: '191', escapeAfter: 0, resumeManualRound: true }
};

const torgarWolf = {
  names: ['Lobo de Taintor'], victories: ['202'], limitDestination: '234', roundLimit: 4,
  limitText: /(?:la lucha|el combate) (?:dura|se prolonga) m[aá]s de cuatro asaltos/iu,
  limitNotice: 'Resuelve como máximo cuatro asaltos.'
};

const excavapiedras = { names: ['Excavapiedras'], skillPenalty: 3, penaltyLabel: 'Posición precaria' };
const chasmSpecialWeapons = /^(?:sommerswerd|espada de sommer|espada del sol|maza enjoyada)$/iu;

const torgarEncounters = {
  2: { names: ['Drakkarim Garrison'], victories: ['332'] },
  23: { names: ['Guerrillero montado'], victories: ['239'] },
  28: { names: ['Ciqualis'], victories: ['169', '309'], victoryDeadline: 4, deadlineGoal: 'para evitar el ataque al caer al río',
    openingPenalty: 3, openingPenaltyRounds: 1, openingPenaltyAvoidedByHunting: true },
  33: { names: ['Halgar'], victories: ['145'] },
  41: { names: ['Roark'], victories: ['326'], limitDestination: '10', roundLimit: 3,
    limitText: /la pelea dura m[aá]s de tres asaltos/iu, limitNotice: 'Resuelve como máximo tres asaltos.' },
  54: { ...excavapiedras, victories: ['237'], allowedWeapons: chasmSpecialWeapons, tutorUnarmed: true },
  76: { names: ['Bhakishs'], victories: ['34'], mindBlastImmune: true },
  81: { names: ['Jauría de akataces'], victories: ['268'], escape: '340',
    psychicSkillMultiplier: 2, spiritPsychicSkillMultiplier: 3 },
  109: { names: ['Caballeros de la Muerte'], victories: ['162'] },
  113: { names: ['Barón Shinzar (con Ogg-kor-kaggaz)'], victories: ['300'], escape: '229', escapeFrom: 3,
    mindBlastImmune: true, allowedWeapons: sunSwordName },
  115: { names: ['Drakkarim'], victories: ['297'] },
  118: { names: ['Guerrilleros Montados'], victories: ['239'], escape: '39', escapeAfter: 2, animalSkillBonus: 2 },
  119: { names: ['Krorn'], victories: ['84'] },
  126: { names: ['Jauría Krorn'], victories: ['11', '321'], victoryDeadline: 4, deadlineGoal: 'para abrirte paso hasta Shinzar' },
  132: { names: ['Guerrilleros'], victories: ['170'], escape: '23' },
  133: { names: ['Fantasmas de Cener'], victories: ['156'], mindBlastImmune: true, undead: true, allowedWeapons: sunSwordName },
  143: { names: ['Ziran'], victories: ['56'] },
  148: { names: ['Caballero de la Muerte'], victories: ['206'], mindBlastImmune: true },
  168: { names: ['Fantasmas de Cener'], victories: ['156'], mindBlastImmune: true, spectralWhip: true, skillBonus: 2 },
  170: { names: ['Guerrillero Montado'], victories: ['239'] },
  172: { names: ['Gorodon'], victories: ['217'], allySharesDamage: true, ally: 'Jarel' },
  180: { names: ['Caballero de la Muerte'], victories: ['316', '261'], victoryDeadline: 2,
    deadlineGoal: 'para salir antes de que se acerquen los soldados', mindBlastImmune: true },
  187: torgarWolf,
  208: { names: ['Halgar'], victories: ['145'] },
  211: { names: ['Hammerlandés'], victories: ['87'], mindBlastImmune: true },
  216: { names: ['Guerrilleros'], victories: ['170'], escape: '23' },
  245: { names: ['Ciqualis'], victories: ['169', '309'], victoryDeadline: 4, deadlineGoal: 'para evitar el ataque al caer al río',
    skillBonus: 2 },
  251: { names: ['Zagganozodes'], victories: ['271'], surpriseBonus: 2 },
  252: { names: ['Ziran (con el Cetro de Energía)'], victories: ['305'], mindBlastImmune: true, allowedWeapons: sunSwordName },
  254: { names: ['Akataces'], victories: ['220'], psychicSkillMultiplier: 2, spiritPsychicSkillMultiplier: 3 },
  274: { names: ['Guerrero Pirsiano 1', 'Guerrero Pirsiano 2'], victories: ['68'] },
  286: { names: ['Tagazin, Señor de los Demonios'], victories: ['20'], mindBlastImmune: true,
    stopAtEndurance: 20, stopAtEnduranceText: /su resistencia a 20 puntos o menos/iu, nonlethalDefeat: true },
  288: { names: ['Hammerlandeses'], victories: ['44'], skillBonus: 2 },
  304: { ...excavapiedras, victories: ['72'], tutorUnarmed: true,
    allowedWeapons: /^(?:espada|maza|hacha|daga|espad[ií]n|martillo de guerra)\b|^sommerswerd$/iu },
  311: { names: ['Bhakishs'], victories: ['34'], mindBlastImmune: true },
  312: { names: ['Lobo de Taintor (herido)'], victories: ['178'] },
  315: { names: ['Krorn'], victories: ['84'] },
  318: { names: ['Guarnición Drakkarim'], victories: ['332'] },
  320: { names: ['Caballeros de la Muerte'], victories: ['162'] },
  336: { ...torgarWolf, disarmedRounds: 1 },
  344: { names: ['Zagganozodes'], victories: ['271'] },
  348: { names: ['Capitán Drakkar'], victories: ['177'] },
  349: torgarWolf
};

const tiempoScarletWarrior = {
  names: ['Guerrero Escarlata'], victories: ['306', '123'],
  stopAtEndurance: 20, stopAtEnduranceText: /resistencia a 20 puntos o menos/iu,
  automaticKillDestination: '123'
};

const tiempoOctagtahs = {
  names: ['Octagtahs'], victories: ['133'],
  endurancePerRound: 2, mentorMedicineAvoidsEnduranceLoss: true
};

const tiempoEncounters = {
  31: { names: ['Jozinda'], victories: ['245'] },
  105: { names: ['Jozinda'], victories: ['245'] },
  199: { names: ['Jozinda'], victories: ['245'], skillBonus: 3 },
  270: { names: ['Sombras Sigilosas'], victories: ['149'], spiritDuel: true },
  41: { names: ['Sombras Sigilosas (corpóreas)'], victories: ['149'] },
  10: { names: ['Banda de Agtahs'], victories: ['114'], mindBlastImmune: true, disarmedRounds: 2 },
  22: tiempoScarletWarrior,
  34: tiempoOctagtahs,
  37: { names: ['Jefe de la Banda de Agtahs'], victories: ['254'], escape: '303', escapeFrom: 3, mindBlastImmune: true },
  68: { names: ['Batidores Agtahs'], victories: ['101'], mindBlastImmune: true,
    openingPenalty: 3, openingPenaltyRounds: 2, openingPenaltyAvoidedByHunting: true, openingPenaltyLabel: 'Ataque por sorpresa' },
  72: { names: ['Yoacor Herido'], victories: ['56'], mindBlastImmune: true },
  84: { names: ['Villanos de Sommerlund'], victories: ['120'] },
  120: { names: ['Vonotar el Traidor (con Anillo de Energía)'], victories: ['350'], psychicImmune: true },
  77: { names: ['Agtah'], victories: ['201'], mindBlastImmune: true, openingPenalty: 3, openingPenaltyRounds: 2,
    openingPenaltyAvoidedByHunting: true, openingPenaltyLabel: 'Ataque por sorpresa' },
  97: tiempoScarletWarrior,
  103: { names: ['Agtahs Anfibios'], victories: ['71'], escape: '298', escapeFrom: 3, mindBlastImmune: true },
  108: { names: ['Ookors'], victories: ['203'] },
  127: { names: ['Gusano de Tazgar'], victories: ['162'], mindBlastImmune: true },
  128: { names: ['Agtah'], victories: ['289'], mindBlastImmune: true },
  155: { names: ['Agtah'], victories: ['289'], mindBlastImmune: true },
  187: { names: ['Ratas del Caos'], victories: ['71'], escape: '298', escapeFrom: 3, mindBlastImmune: true },
  194: { names: ['Ookors'], victories: ['203'] },
  201: { names: ['Perro Agtah'], victories: ['254', '37'], mindBlastImmune: true,
    victoryDeadline: 3, deadlineGoal: 'para despejar el paso', longWeaponPenalty: 2 },
  204: { names: ['Señor del Caos (gravemente herido)'], victories: ['302'], mindBlastImmune: true,
    allowedWeapons: baylonSword, sheathedSunSword: true, weaponBonus: { name: baylonSword, value: 8 } },
  206: tiempoScarletWarrior,
  220: { names: ['Gusano de Tazgar'], victories: ['162'], mindBlastImmune: true, firstRoundUnarmed: true },
  225: { names: ['Yoacor'], victories: ['56'], mindBlastImmune: true },
  226: { names: ['Agtah'], victories: ['201'], mindBlastImmune: true },
  227: { names: ['Lagarto Gigantesco de Guakor'], victories: ['265'], psychicSkillMultiplier: 2 },
  257: { names: ['Gusano de Tazgar'], victories: ['162'], mindBlastImmune: true },
  259: { names: ['Guardias del Templo de los Sandais'], victories: ['195'] },
  327: { names: ['Serpiente de las Alcantarillas de Haagadar'], victories: ['70'], mindBlastImmune: true },
  329: { names: ['Zhengha'], victories: ['265'], mindBlastImmune: true },
  240: { names: ['Ookors'], victories: ['203'] },
  256: { names: ['Ookors'], victories: ['203'], openingPenalty: 2, openingPenaltyRounds: 1,
    openingPenaltyAvoidedByHunting: true, openingPenaltyLabel: 'Ataque por sorpresa' },
  273: { names: ['Agtah Rayado'], victories: ['201'], mindBlastImmune: true },
  274: tiempoScarletWarrior,
  298: { ...tiempoOctagtahs, escape: '166' },
  319: { names: ['Agtah'], victories: ['201'], mindBlastImmune: true, openingPenalty: 3, openingPenaltyRounds: 2,
    openingPenaltyAvoidedByHunting: true, openingPenaltyLabel: 'Ataque por sorpresa' },
  341: { names: ['Señor del Caos (ligeramente herido)'], victories: ['47'], mindBlastImmune: true,
    allowedWeapons: sunSwordName, spiritCircleBonus: 2 }
};

const helgedadCombat = { freeEscape: '208', sheathedSunSword: true, allowedWeapons: otherThanSunSword };
const helgedadRelicDuel = {
  allowedWeapons: /^(?:daga de vashna|(?:espada )?helshezag)$/iu,
  sheathedSunSword: true, helgedadRelicBonus: 12, mindBlastImmune: true
};
const mindReaper = { names: ['Segador de Mentes'], victories: ['306'], psychicSkillMultiplier: 2 };
const helgedadLiganim = {
  names: ['Liganim'], victories: ['246'], psychicDamage: 1, psychicDefense: /^pantalla ps[ií]quica$/iu, unarmedPenalty: 4
};

const senoresEncounters = {
  15: { names: ['Vladoka'], victories: ['308'], unarmedPenalty: 4 },
  289: { names: ['Vladoka (herido)'], victories: ['308'], unarmedPenalty: 4 },
  88: { ...helgedadRelicDuel, names: ['Señor de la Oscuridad Gnaag'], victories: ['350'] },
  102: mindReaper,
  114: mindReaper,
  133: { names: ['Señor de la Oscuridad Kraagenskûl (sin Helshezag)'], victories: ['240'],
    sheathedSunSword: true, providedWeapon: 'Helshezag', skillBonus: 7, mindBlastImmune: true },
  160: helgedadLiganim,
  230: { ...helgedadRelicDuel, names: ['Señor de la Oscuridad Taktaal (herido)'], victories: ['78'] },
  275: { names: ['Señor de la Oscuridad Kraagenskûl (herido)'], victories: ['318'],
    allowedWeapons: sunSwordName, mindBlastImmune: true },
  348: helgedadLiganim,
  291: { ...helgedadCombat, names: ['Guardias del Sector Imperial'], victories: ['95', '199'],
    mindBlastImmune: true, victoryDeadline: 5, deadlineGoal: 'para abrir paso antes de la alarma' },
  67: { ...helgedadCombat, names: ['Servidores de Taktaal'], victories: ['228', '121'], victoryDeadline: 4,
    deadlineGoal: 'para escapar antes de que lleguen refuerzos' },
  83: { ...helgedadCombat, names: ['Servidores de Taktaal'], victories: ['228'], freeRounds: 2,
    freeRoundsLabel: 'La sorpresa evita que pierdas Resistencia en los dos primeros asaltos.' },
  104: { ...helgedadCombat, names: ['Servidores de Taktaal'], victories: ['164'] },
  170: { ...helgedadCombat, names: ['Gules de Helgedad'], victories: ['280'], psychicImmune: true },
  342: { ...helgedadCombat, names: ['Xaghash'], victories: ['106'] },
  23: { names: ['Plaak'], victories: ['312'], psychicImmune: true, unarmedPenalty: 4,
    disarmedRounds: 1, disarmedUnlessHunting: true },
  136: { names: ['Plaak'], victories: ['218'], psychicImmune: true, unarmedPenalty: 4,
    disarmedRounds: 1, disarmedUnlessHunting: true },
  205: { names: ['Plaak'], victories: ['312'], psychicImmune: true, unarmedPenalty: 4 },
  27: { names: ['Giaks de Aarnak'], victories: ['322'], unarmedPenalty: 4 },
  108: { names: ['Centinela Giak de Aarnak'], victories: ['52'], unarmedPenalty: 4 },
  158: { names: ['Caballero de la Muerte Centinela'], victories: ['139'], unarmedPenalty: 4 },
  189: { names: ['Caballero de la Muerte Centinela'], victories: ['139'], unarmedPenalty: 4 },
  2: { names: ['Egorgh'], victories: ['153'], psychicSkillMultiplier: 2 },
  4: { names: ['Infante de Marina Drakkarim'], victories: ['91'], escape: '58', escapeFrom: 2, mindBlastImmune: true },
  5: { names: ['Oficial de Marina Drakkar'], victories: ['232', '148'], disarmedRounds: 1,
    victoryDeadline: 4, deadlineGoal: 'para que los asaltantes vacilen' },
  7: { names: ['Infante de Marina Drakkar'], victories: ['294'], mindBlastImmune: true },
  8: { names: ['Giaks'], victories: ['311', '252'], victoryDeadline: 3,
    deadlineGoal: 'para dejar atrás a la primera patrulla', openingPenalty: 2, openingPenaltyRounds: 2,
    openingPenaltyLabel: 'Emboscada', openingPenaltyAvoidedByHunting: true, divinationAvoidsHuntingPenalty: true },
  16: { names: ['Marinero Drakkar'], victories: ['243'], openingPenalty: 4, openingPenaltyRounds: 2, openingPenaltyLabel: 'Caída y ataque sorpresa' },
  22: { names: ['Centinelas Giaks'], victories: ['349'], escape: '96', freeEscape: '247',
    sheathedSunSword: true, allowedWeapons: otherThanSunSword },
  32: { names: ['Drakkar (atacado por sorpresa)'], victories: ['253'], disarmedRounds: 2 },
  35: { names: ['Xargath'], victories: ['66'], escape: '277', mindBlastImmune: true },
  39: { names: ['Pelotón de Asalto Drakkarim'], victories: ['28'] },
  45: { names: ['Escolta Drakkarim'], victories: ['182'] },
  55: { names: ['Ictakko'], victories: ['343'], electricWounds: true },
  57: { names: ['Aluvión de Engendros de la Cripta'], victories: ['6', '195'], victoryDeadline: 3,
    deadlineGoal: 'para actuar antes de que invoque más criaturas', allowedWeapons: sunSwordName },
  58: { names: ['Marinero Drakkar'], victories: ['243'], openingPenalty: 2, openingPenaltyRounds: 1, openingPenaltyLabel: 'Ataque sorpresa' },
  68: { names: ['Contramaestre del Acorazado'], victories: ['51'], escape: '169', escapeAfter: 1 },
  100: { names: ['Infante de Marina Drakkar'], victories: ['248'], escape: '7' },
  109: { names: ['Aluvión de Engendros de la Cripta'], victories: ['255'], sheathedSunSword: true,
    allowedWeapons: /^(?!(?:sommerswerd|espada del sol|espada de sommer|daga de vashna)$)./iu },
  148: { names: ['Infantes de Marina Drakkarim'], victories: ['28'] },
  161: { names: ['Arqueros Giaks'], victories: ['349'] },
  171: { names: ['Señor de la Oscuridad Kraagenskûl'], victories: ['240'], mindBlastImmune: true, sheathedSunSword: true,
    allowedWeapons: vashnaDagger, weaponBonus: { name: vashnaDagger, value: 7 } },
  175: { names: ['Drakkar'], victories: ['79'] },
  182: { names: ['Guardia Giak del Carro'], victories: ['335'] },
  192: { names: ['Xargath'], victories: ['299'], mindBlastImmune: true },
  194: { names: ['Marinero Drakkar'], victories: ['243'], openingPenalty: 2, openingPenaltyRounds: 1, openingPenaltyLabel: 'Ataque sorpresa' },
  198: { names: ['Drakkar'], victories: ['253'], forcedUnarmed: true },
  213: { names: ['Oficial de Marina Drakkar'], victories: ['232'], escape: '274', escapeAfter: 2 },
  224: { names: ['Infante de Marina Drakkar'], victories: ['91'], escape: '58', escapeAfter: 2, disarmedRounds: 2, mindBlastImmune: true },
  226: { names: ['Ictakko'], victories: ['343'], electricWounds: true },
  231: { names: ['Escolta Drakkarim'], victories: ['182'] },
  239: { names: ['Artillero Drakkarim'], victories: ['272', '155'], victoryDeadline: 3, deadlineGoal: 'para evitar que den la alarma' },
  247: { names: ['Centinelas Giaks'], victories: ['349'], escape: '96', escapeAfter: 2, disarmedRounds: 2,
    sheathedSunSword: true, allowedWeapons: otherThanSunSword },
  248: { names: ['Sargento de Marina Drakkarim'], victories: ['290'], escape: '7', escapeAfter: 2 },
  259: { names: ['Artillero Drakkar'], victories: ['272', '155'], disarmedRounds: 2, disarmedUnlessHunting: true,
    victoryDeadline: 3, deadlineGoal: 'para evitar que den la alarma' },
  264: { names: ['Egorgh'], victories: ['153'], psychicSkillMultiplier: 2 },
  268: { names: ['Carroñero del Mar'], victories: ['14'], mindBlastImmune: true, lastingEyeWound: true },
  276: { names: ['Ictakko (herido)'], victories: ['343'], electricWounds: true, disarmedRounds: 2 },
  292: { names: ['Artilleros Drakkarim'], victories: ['272'], freeRounds: 2,
    freeRoundsLabel: 'La sorpresa evita que pierdas Resistencia en los dos primeros asaltos.' },
  307: { names: ['Egorgh'], victories: ['153'], psychicSkillMultiplier: 2 },
  337: { names: ['Carroñero del Mar'], victories: ['14'], mindBlastImmune: true },
  347: { names: ['Infantes de Marina Drakkarim'], victories: ['28'] }
};

const desiertoEncounters = {
  64: { names: ['Kwaraz'], victories: ['177'], psychicBonus: 4, unarmedPenalty: 4, resumeManualRound: true },
  106: { names: ['Correo'], victories: ['189'], openingPenalty: 2, openingPenaltyRounds: 3,
    openingPenaltyLabel: 'Aún estás en el suelo', unarmedPenalty: 4, resumeManualRound: true },
  110: { names: ['Kwaraz'], victories: ['40'], psychicBonus: 4, unarmedPenalty: 4, resumeManualRound: true },
  123: { names: ['Oficial Sharnazim'], victories: ['198'], escape: '51', unarmedPenalty: 4, resumeManualRound: true },
  135: { names: ['Guerrero Sharnazim'], victories: ['130'], defeatDestination: '161', skillPenalty: 2,
    penaltyLabel: 'Gases nocivos', unarmedPenalty: 6, resumeManualRound: true },
  223: { names: ['Engendro de la cripta'], victories: ['353'], unarmedPenalty: 4, resumeManualRound: true },
  253: { names: ['Dhorgaan'], victories: ['335'], unarmedPenalty: 4, resumeManualRound: true,
    weaponBonus: { name: /^maza enjoyada$/iu, value: 5 } },
  324: { names: ['Centinela Drakkar'], victories: ['395'], unarmedPenalty: 4, resumeManualRound: true },
  330: { names: ['Drakkar'], victories: ['243'], limitDestination: '394', roundLimit: 2,
    limitText: /no lo contin[uú]es/iu, limitNotice: 'Resuelve como máximo dos asaltos.', unarmedPenalty: 4, resumeManualRound: true },
  353: { names: ['Señor de la Oscuridad Haakon'], victories: ['400'], psychicPenalty: 2, psychicPenaltyStart: 0,
    unarmedPenalty: 4, resumeManualRound: true },
  57: { names: ['Elix'], victories: ['2'], unarmedPenalty: 4 },
  119: { names: ['Guardias de la Puerta del Palacio'], victories: ['137'], unarmedPenalty: 4,
    freeRounds: 3, freeRoundsLabel: 'Los primeros tres asaltos no te cuestan resistencia.' },
  162: { names: ['Arañas del Vapor'], victories: ['114'], unarmedPenalty: 4, psychicImmune: true },
  231: { names: ['Drakkarim'], victories: ['290'], unarmedPenalty: 4 },
  240: { names: ['Itikar'], victories: ['217'], doubleDamage: true, unarmedPenalty: 4 },
  244: { names: ['Drakkar a lomos de Kraan'], victories: ['347', '327', '271'], compareFirstRound: ['347', '327', '271'], unarmedPenalty: 4 },
  355: { names: ['Vordak'], victories: ['249', '304'], victoryDeadline: 4,
    deadlineGoal: 'antes de que lleguen los refuerzos', psychicImmune: true, psychicPenalty: 2, psychicPenaltyStart: 0, unarmedPenalty: 4 },
  357: { names: ['Centinela de la plataforma'], victories: ['207', '224'], unarmedPenalty: 6,
    skillPenalty: 2, penaltyLabel: 'Pasarela inestable', fallOnRoll: { value: 1, to: '293' } },
  370: { names: ['Itikar'], victories: ['217'], doubleDamage: true, unarmedPenalty: 4 },
  389: { names: ['Centinela'], victories: ['207', '224'], unarmedPenalty: 4 },
  393: { names: ['Drakkar'], victories: ['255'], escape: '228', escapeFrom: 3,
    openingPenalty: 2, openingPenaltyRounds: 1, openingPenaltyLabel: 'Ataque por sorpresa', unarmedPenalty: 4 },
  375: { names: ['Guardia de la torre'], victories: ['396'], psychicImmune: true, unarmedPenalty: 4 },
  387: { names: ['Drakkarim'], victories: ['341'], escape: '205', unarmedPenalty: 4 },
  334: { names: ['Guardias de la torre'], victories: ['310'], escape: '209', unarmedPenalty: 4 },
  46: { names: ['Guardia del vestíbulo'], victories: ['3'], unarmedPenalty: 4 },
  168: { names: ['Guardia del Vestíbulo'], victories: ['101', '46'], unarmedPenalty: 4,
    victoryDeadline: 3, deadlineGoal: 'antes de que se incorpore el otro guardia' },
  273: { names: ['Drakkarim'], victories: ['345'], escape: '238', unarmedPenalty: 4 },
  159: { names: ['Guardia de la Armería'], victories: ['52'], unarmedPenalty: 4,
    openingPenalty: 2, openingPenaltyRounds: 3, openingPenaltyLabel: 'Caída por la escalera' },
  190: { names: ['Armero con Puño de Acero'], victories: ['111'], skillPenalty: 2,
    penaltyLabel: 'Calor de la fragua', unarmedPenalty: 6 },
  194: { names: ['Yas'], victories: ['35'], unarmedPenalty: 4, psychicPenalty: 3, psychicPenaltyStart: 0 },
  178: { names: ['Guardián de la Armería'], victories: ['52', '140'], unarmedPenalty: 4 },
  4: { names: ['Carcelero de Palacio'], victories: ['165', '180'], enemyFreeRounds: 1,
    enemyFreeRoundsLabel: 'En el primer asalto solo puedes parar los golpes del carcelero.',
    victoryDeadline: 4, deadlineGoal: 'para salir antes de que lleguen refuerzos' },
  12: { names: ['Garrapata gigante'], victories: ['95'], psychicImmune: true, skillPenalty: 2,
    penaltyLabel: 'Ataque veloz', unarmedPenalty: 6 },
  20: { names: ['Jinete'], victories: ['125', '82'], victoryDeadline: 3, deadlineGoal: 'para despejar el muelle',
    escape: ['142', '176'], limitDestination: '82', roundLimit: 3, limitText: /m[aá]s de tres asaltos/iu,
    defeatDestination: '161', unarmedPenalty: 4 },
  91: { names: ['Carcelero de Palacio'], victories: ['65', '180'], skillPenalty: 4, penaltyLabel: 'Combate sin arma',
    victoryDeadline: 4, deadlineGoal: 'para salir antes de que lleguen refuerzos' }
};

export function combatEscapeDestinations(encounter) {
  return encounter.escape == null ? [] : [encounter.escape].flat();
}

export function printedCombatants(scene) {
  return scene.text.flatMap(line => {
    const match = line.match(/^(.+?):{1,2}\s*destreza en el combate\s+(\d+)\s+resistencia\s+(\d+)$/iu);
    return match ? [{ name: match[1].trim(), skill: Number(match[2]), endurance: Number(match[3]) }] : [];
  });
}

function printedPsychicDuel(scene, enemies) {
  const victory = scene.choices?.[0];
  if (enemies.length !== 1 || scene.choices?.length !== 1 || !/^si vences en (?:el combate|la pelea)[,]/iu.test(victory.label)) return null;
  const penalty = scene.text.map(line =>
    /a menos que poseas la disciplina de defensa ps[ií]quica,\s*resta (\d+) puntos? de tu destreza en el combate durante (?:esta pelea|este combate)/iu.exec(line)).find(Boolean);
  if (!penalty || !scene.text.some(line => /\bes inmune al ataque ps[ií]quico\b/iu.test(line)) ||
      !scene.text.some(line => /\b(?:debes luchar a muerte|no puedes eludir el combate|el combate es inevitable)\b/iu.test(line))) return null;
  return { names: [enemies[0].name], victories: [victory.to], psychicPenalty: Number(penalty[1]),
    psychicPenaltyStart: 0, psychicImmune: true, unarmedPenalty: 4 };
}

const followingRound = { segundo: 2, tercer: 3, tercero: 3, cuarto: 4, quinto: 5, sexto: 6 };
const unresolvedRound = /^si la lucha contin[uú]a hasta un (segundo|tercer|tercero|cuarto|quinto|sexto) asalto,\s*no la resuelvas/iu;

function printedRoundRules(scene, enemies) {
  if (enemies.length !== 1 || !scene.choices?.length) return null;
  const [victory, limit] = scene.choices;
  const common = { names: [enemies[0].name], victories: [victory.to], unarmedPenalty: 4 };
  if (scene.choices.length === 1 && /^si vences en (?:la lucha|la pelea|el combate),/iu.test(victory.label)) {
    if (scene.text.some(line => /\bno restes puntos de tu resistencia en el primer asalto\b/iu.test(line))) {
      return { ...common, freeRounds: 1, freeRoundsLabel: 'El primer asalto no te cuesta resistencia.' };
    }
    const penalty = scene.text.map(line =>
      /\brestar (\d+) puntos? de tu destreza en el combate durante los (\d+) primeros asaltos\b/iu.exec(line)).find(Boolean);
    return penalty ? { ...common, openingPenalty: Number(penalty[1]), openingPenaltyRounds: Number(penalty[2]) } : null;
  }
  if (scene.choices.length !== 2) return null;
  const maximum = /^si vences en (?:la lucha|la pelea|el combate) y [eé]st[ae] dura (\d+) asaltos o menos,/iu.exec(victory.label);
  const interrupted = unresolvedRound.exec(limit.label);
  if (!maximum || !interrupted || followingRound[interrupted[1].toLowerCase()] !== Number(maximum[1]) + 1) return null;
  const roundLimit = Number(maximum[1]);
  return { ...common, limitDestination: limit.to, roundLimit, limitText: unresolvedRound,
    limitNotice: roundLimit === 1 ? 'Resuelve como máximo un asalto.' : 'Resuelve como máximo ' + roundLimit + ' asaltos.' };
}

export function combatEncounter(book, run) {
  const archery = archeryContest(book, run);
  if (archery) return archery;
  const volume = book.id === 'ls-1' ? encounters : book.id === 'ls-2' ? fuegoEncounters :
    book.id === 'ls-3' ? kalteEncounters : book.id === 'ls-4' ? abismoEncounters : book.id === 'ls-5' ? desiertoEncounters :
      book.id === 'ls-6' ? piedraEncounters : book.id === 'ls-7' ? castilloEncounters : book.id === 'ls-8' ? junglaEncounters : book.id === 'ls-9' ? calderoEncounters :
        book.id === 'ls-10' ? torgarEncounters : book.id === 'ls-11' ? tiempoEncounters :
          book.id === 'ls-12' ? senoresEncounters : null;
  if (!volume || book.mode !== 'manual') return null;
  const scene = book.scenes[run.scene];
  if (!scene) return null;
  if (isDesiertoSpiderPassage(book, run.scene) && desiertoArmUnavailable(book, run)) return null;
  const configured = Object.hasOwn(volume, run.scene) ? volume[run.scene] : null;
  if (!configured && volume !== desiertoEncounters) return null;
  const printed = printedCombatants(scene);
  const original = configured ?? printedPsychicDuel(scene, printed) ?? printedRoundRules(scene, printed);
  if (!original) return null;
  const lacksControl = original.animalPenalty && !run.disciplines?.some(name => /^control animal$/iu.test(name.trim()));
  const surprise = volume === desiertoEncounters && run.scene === '334' && run.last?.from === '226';
  const tutorUnarmed = original.tutorUnarmed && (run.disciplines?.length ?? 0) >= 5 && hasMagnakaiMastery(run.disciplines);
  const duelBonus = original.spiritDuel ? Math.max(0, (run.disciplines?.length ?? 0) - 3) +
    3 * run.inventory.filter(item => /^anillo (?:ps[ií]quico|de cristal gris)$/iu.test(item.trim())).length +
    (run.inventory.some(item => /^yelmo de plata$/iu.test(item.trim())) ? 2 : 0) : 0;
  const encounter = original.spiritDuel ? {
    ...original, fixedSkill: run.combatSkill == null ? null : run.combatSkill + duelBonus,
    armorExcluded: armorEnduranceBonus(run.inventory)
  } : lacksControl ? { ...original, skillPenalty: original.animalPenalty, penaltyLabel: original.animalPenaltyLabel ?? 'Presión de los Vordaks' } :
    surprise ? { ...original, freeRounds: 2 } : tutorUnarmed ? { ...original, unarmedSkillCost: 2 } : original;
  if (encounter.contestLoss && (!scene.choices?.some(choice => choice.to === encounter.contestLoss) ||
      run.disciplines?.some(name => /^ataque ps[ií]quico$/iu.test(name.trim())))) return null;
  const enemies = printed.map(enemy => encounter.combatFootnote ? {
    ...enemy, name: enemy.name.replace(new RegExp('\\s*[\\[(]?' + encounter.combatFootnote + '[\\])]?$','u'), '')
  } : enemy);
  if (enemies.length !== encounter.names.length || enemies.some((enemy, index) => enemy.name !== encounter.names[index]) ||
      !encounter.victories.every(destination => scene.choices?.some(choice => choice.to === destination)) ||
      (encounter.fallOnRoll && !scene.choices.some(choice => choice.to === encounter.fallOnRoll.to &&
        /obtienes un 1.*pierdes el equilibrio/iu.test(choice.label))) ||
      (encounter.stopAtEndurance != null && !scene.choices.some(choice => choice.to === encounter.victories[0] &&
        (encounter.stopAtEnduranceText ?? /resistencia de roark a 11 o menos/iu).test(choice.label))) ||
      (encounter.automaticKillDestination && !scene.choices.some(choice => choice.to === encounter.automaticKillDestination &&
        /muerte autom[aá]tica/iu.test(choice.label))) ||
      (encounter.damageDestination && !scene.choices.some(choice => choice.to === encounter.damageDestination &&
        /pierdes (?:alg[uú]n )?puntos? de resistencia/iu.test(choice.label))) ||
      (encounter.allyDamage && !scene.text.some(line => /resta 3 puntos adicionales.*fenor/iu.test(line))) ||
      (encounter.collapseAfter && !scene.text.some(line => /al final del tercero, los guardianes se desplomar[aá]n/iu.test(line))) ||
      (encounter.limitDestination && !scene.choices.some(choice => choice.to === encounter.limitDestination && (encounter.limitText ?? /despu[eé]s de 4 asaltos (?:a[uú]n )?sigues combatiendo/iu).test(choice.label))) ||
      [...combatEscapeDestinations(encounter), encounter.defeatDestination].some(destination => destination &&
        !scene.choices.some(choice => choice.to === destination)) ||
      ([encounter.invisibleEscape, encounter.freeEscape].some(destination => destination &&
        !scene.choices.some(choice => choice.to === destination)))) return null;
  const unarmed = encounter.unarmedPenalty && !run.inventory.some(item => isWeapon(item) || isHelshezag(item) || /^sommerswerd$/iu.test(item.trim()));
  if (encounter.rollForBreath && (run.tableRoll == null || !scene.text.some(line =>
    /(?:aguantar|soportar) bajo el agua, (?:perder[aá]s|tendr[aá]s que restarte) 2 puntos/iu.test(line)))) return null;
  const breath = encounter.rollForBreath ? (run.tableRoll || 10) +
    (run.disciplines?.some(name => /^poder mental sobre la materia$/iu.test(name.trim())) ? 2 : 0) : null;
  const silverHelm = volume === kalteEncounters && run.inventory.some(item => /^yelmo de plata$/iu.test(item.trim()));
  const magnakai = [piedraEncounters, castilloEncounters, junglaEncounters, calderoEncounters,
    torgarEncounters, tiempoEncounters, senoresEncounters].includes(volume);
  const selectableWeapons = magnakai && !encounter.contestLoss && encounter.fixedSkill == null &&
    !encounter.liftDoor && !encounter.borrowPaidoSword && !encounter.providedWeapon && !encounter.forcedLance &&
    (encounter.longWeaponPenalty || encounter.helgedadRelicBonus || run.inventory.some(item => isBroninHammer(item) || isHelshezag(item))) ?
    [...new Set(meleeWeapons(run, encounter))] : [];
  const weapons = encounter.longWeaponPenalty || encounter.helgedadRelicBonus ||
    selectableWeapons.some(item => isBroninHammer(item) || isHelshezag(item)) ?
    selectableWeapons : [];
  const selected = run.meleeWeapon?.scene === run.scene && run.meleeWeapon.turn === run.turn ? run.meleeWeapon.item : null;
  const activeWeapon = weapons.includes(selected) ? selected :
    weapons.find(item => sunSwordName.test(item.trim())) ??
    weapons.find(item => !isBroninHammer(item) && !isHelshezag(item)) ?? weapons[0];
  const context = encounter.spiritDuel ? { mastery: 0, skillBonus: 0, unarmed: true } :
    magnakai ? castilloCombatSkill(run, encounter, activeWeapon) : {};
  if (!context) return null;
  const shielded = run.disciplines?.some(name => /^pantalla ps[ií]quica$/iu.test(name.trim()));
  const animalSkill = run.disciplines?.some(name => /^control animal$/iu.test(name.trim())) ? encounter.animalSkillBonus ?? 0 : 0;
  const hunting = run.disciplines?.some(name => /^arte de cazar$/iu.test(name.trim()) ||
    encounter.divinationAvoidsHuntingPenalty && /^adivinaci[oó]n$/iu.test(name.trim()));
  const primate = (run.disciplines?.length ?? 0) >= 4;
  const concentration = run.disciplines?.some(name => /^concentraci[oó]n$/iu.test(name.trim()));
  const vulnerableToVenom = encounter.lowRankVenom && !primate &&
    !run.disciplines?.some(name => /^medicina$/iu.test(name.trim()));
  const stairWeapons = volume === senoresEncounters && run.scene === '68' ?
    (activeWeapon ? [activeWeapon] : meleeWeapons(run, encounter)) : [];
  const penalties = [
    stairWeapons.length && stairWeapons.every(item => !/^(?:espad[oó]n|lanza|estaca)$/iu.test(item.trim())) ?
      [2, 'Arma corta en la escalera'] : null,
    encounter.longWeaponPenalty && /^(?:espad[oó]n|lanza|estaca)$/iu.test(activeWeapon?.trim() ?? '') ?
      [encounter.longWeaponPenalty, 'Arma larga a corta distancia'] : null,
    !shielded && encounter.unshieldedSkillPenalty ? [encounter.unshieldedSkillPenalty, 'Presión psíquica'] : null,
    !hunting && encounter.withoutHuntingPenalty ? [encounter.withoutHuntingPenalty, encounter.huntingPenaltyLabel ?? 'Ataque del Xlorg'] : null,
    !primate && !concentration && encounter.gasPenalty ? [encounter.gasPenalty, 'Gas de la ciénaga'] : null
  ].filter(Boolean);
  const basePenalty = unarmed ? encounter.unarmedPenalty : context.skillPenalty ?? encounter.skillPenalty ?? 0;
  const spiritCircle = (encounter.spiritCircleBonus || encounter.spiritPsychicSkillMultiplier) &&
    hasMagnakaiCircle(run.disciplines, 'espiritu');
  const spiritSkill = spiritCircle ? encounter.spiritCircleBonus ?? 0 : 0;
  const desierto = volume === desiertoEncounters;
  const armPenalty = desiertoArmPenalty(book, run);
  const shieldBonus = desierto && !desiertoArmUnavailable(book, run) &&
    run.inventory.some(item => /^escudo$/iu.test(item.trim())) ? 2 : 0;
  const elixBonus = desierto && run.scene === '57' && run.desiertoFoughtElix &&
    scene.text.some(line => /si con anterioridad has luchado con un elix/iu.test(line)) ? 2 : 0;
  return { ...encounter, enemies, magnakai, ...context,
    ...(encounter.electricWounds && concentration && (run.disciplines?.length ?? 0) >= 9 ? { electricWounds: false } : {}),
    ...(encounter.sheathedSunSword && !run.inventory.some(item => sunSwordName.test(item.trim())) ? { freeEscape: null } : {}),
    ...(volume === tiempoEncounters && run.scene === '298' && run.tiempoBaylonVisited ? { escape: null } : {}),
    ...(encounter.mentorMedicineAvoidsEnduranceLoss && (run.disciplines?.length ?? 0) >= 7 &&
      run.disciplines.some(name => /^medicina$/iu.test(name.trim())) ? { endurancePerRound: 0 } : {}),
    ...(encounter.disarmedUnlessHunting && hunting ? { disarmedRounds: 0 } : {}),
    ...(encounter.openingPenaltyAvoidedByHunting && hunting ? { openingPenalty: 0 } : {}),
    ...(armPenalty ? { armPenalty } : {}),
    ...(shieldBonus ? { shieldBonus } : {}),
    ...(elixBonus ? { skillBonus: (encounter.skillBonus ?? 0) + elixBonus } : {}),
    ...(weapons.length ? { weapons, activeWeapon } : {}),
    ...(encounter.coldWithoutConcentration && !concentration ? { coldPerRound: encounter.coldWithoutConcentration } : {}),
    ...([torgarEncounters, tiempoEncounters, senoresEncounters].includes(volume) ? { resumeManualRound: true } : {}),
    ...(breath == null ? {} : { breath }),
    ...(encounter.animalSkillBonus || encounter.spiritCircleBonus ? { skillBonus: (context.skillBonus ?? 0) + animalSkill + spiritSkill } : {}),
    ...(spiritCircle && encounter.spiritPsychicSkillMultiplier ? { psychicSkillMultiplier: encounter.spiritPsychicSkillMultiplier } : {}),
    ...(vulnerableToVenom ? { receivedMultiplier: 2, poisonLabel: encounter.lowRankVenom } : {}),
    ...(encounter.unshieldedEnduranceCost ? { initialRoundCost: shielded ? 0 : encounter.unshieldedEnduranceCost } : {}),
    ...(encounter.unshieldedSkillLoss ? { cumulativeRoundPenalty: shielded ? 0 : encounter.unshieldedSkillLoss } : {}), sunSword: volume !== encounters && !encounter.contestLoss,
    ...(silverHelm ? { skillBonus: (encounter.skillBonus ?? 0) + 2 } : {}),
    ...(unarmed ? { unarmed: true, skillPenalty: encounter.unarmedPenalty } : {}),
    ...(penalties.length ? { skillPenalty: basePenalty + penalties.reduce((sum, [amount]) => sum + amount, 0),
      penaltyLabel: [context.penaltyLabel ?? encounter.penaltyLabel ?? (basePenalty ? 'Combate sin arma' : null),
        ...penalties.map(([, label]) => label)].filter(Boolean).join(' y ') } : {}) };
}

export function torchLit(run) {
  return run.scene === '170' && ['antorcha', 'yesca'].every(object =>
    run.inventory.some(item => item.trim().toLowerCase() === object));
}

export function combatStatus(run, encounter) {
  const saved = run.bookCombat?.turn === run.turn && run.bookCombat.scene === run.scene ? run.bookCombat : null;
  const manual = !saved && encounter.resumeManualRound && run.combat?.turn === run.turn &&
    run.combat.scene === run.scene ? run.combat : null;
  // The manual record stores only the last exchange, so only one round is known.
  const current = saved?.current ?? Number(manual?.enemy === 0);
  const enemy = encounter.enemies[current];
  const round = saved?.round ?? Number(Boolean(manual));
  const enemyEndurance = saved?.enemyEndurance ?? manual?.enemy ?? enemy?.endurance ?? 0;
  const won = !enemy || (encounter.stopAtEndurance != null && enemyEndurance <= encounter.stopAtEndurance);
  return {
    current, enemy, enemyEndurance,
    kaiEndurance: saved?.contestEndurance ?? encounter.contestStart ?? Math.max(0, run.endurance - (encounter.armorExcluded ?? 0)),
    round, last: saved?.last, won,
    canEscapeFreely: Boolean(run.endurance > 0 && !won && encounter.freeEscape &&
      current >= (encounter.freeEscapeAfterEnemies ?? 0)),
    canEscape: Boolean(run.endurance > 0 && !won && combatEscapeDestinations(encounter).length &&
      (encounter.escapeAfter == null || round === encounter.escapeAfter) && round >= (encounter.escapeFrom ?? 0))
  };
}

export function drinkCombatLaumspur(book, run, encounter) {
  if (!['ls-2', 'ls-4', 'ls-5', 'ls-7', 'ls-9'].includes(book.id) || !encounter || encounter.contestLoss || !combatStatus(run, encounter).won || run.endurance <= 0) return run;
  const name = book.id === 'ls-5' ? /^poci[oó]n curativa de laumspur$/iu : /^poci[oó]n de laumspur$/iu;
  const potion = book.id === 'ls-2' ? run.inventory.indexOf('Poción de Laumspur') :
    run.inventory.findIndex(item => name.test(item.trim()));
  const restored = Math.min(book.id === 'ls-2' ? 5 : 4, (run.initialEndurance ?? Number.MAX_SAFE_INTEGER) - run.endurance);
  if (potion < 0 || restored <= 0) return run;
  return { ...run, endurance: run.endurance + restored, combatLoss: Math.max(0, (run.combatLoss ?? 0) - restored),
    inventory: run.inventory.filter((_, index) => index !== potion) };
}

export function prepareCombatAlether(book, run, encounter) {
  if (!['ls-3', 'ls-5', 'ls-6', 'ls-8'].includes(book.id) || (book.id === 'ls-3' && run.scene === '304') ||
      !encounter || encounter.archery || encounter.contestLoss || encounter.fixedSkill != null || run.endurance <= 0 ||
      run.aletherTurn === run.turn || combatStatus(run, encounter).round > 0) return run;
  const effect = { aletherTurn: run.turn, aletherBonus: book.id === 'ls-3' ? 4 : 2 };
  if (book.id === 'ls-6') {
    if (run.backpackLost) return run;
    if (aletherFruitCount(run.inventory)) return { ...run, ...effect, inventory: changeAletherFruit(run.inventory, -1) };
  }
  const potion = run.inventory.findIndex(item => /^poci[oó]n de al[eé]th?er$/iu.test(item.trim()));
  return potion < 0 ? run : { ...run, ...effect, inventory: run.inventory.filter((_, index) => index !== potion) };
}

export function prepareCombatAdgana(book, run, encounter) {
  if (book.id !== 'ls-7' || !encounter || encounter.archery || !run.adganaKnown || !run.endurance || run.initialEndurance == null ||
      run.adgana?.turn === run.turn || (run.adgana?.doses ?? 0) >= 2 || combatStatus(run, encounter).round) return run;
  const herbs = run.inventory.findIndex(item => /^bolsa con hierbas$/iu.test(item.trim()));
  return herbs < 0 ? run : { ...run, adgana: { turn: run.turn, doses: (run.adgana?.doses ?? 0) + 1 },
    inventory: run.inventory.filter((_, index) => index !== herbs) };
}

export function finishCombatAdgana(run, random = Math.random) {
  if (run.adgana?.turn !== run.turn || run.adgana.roll != null || !run.endurance || run.initialEndurance == null) return run;
  const roll = Math.floor(random() * 10);
  const loss = roll < 2 ? Math.min(4, run.initialEndurance) : 0;
  return { ...run, adgana: { ...run.adgana, roll, loss }, initialEndurance: run.initialEndurance - loss,
    endurance: Math.max(0, run.endurance - loss) };
}

export function combatDestination(round, encounter, escaping = false) {
  const state = combatStatus(round, encounter);
  if (encounter.fallOnRoll && state.last?.value === encounter.fallOnRoll.value) return encounter.fallOnRoll.to;
  if (encounter.defeatDestination && !state.kaiEndurance) return encounter.defeatDestination;
  const failure = encounter.archery?.failure;
  if (failure && state.last?.value === failure.value) return failure.to;
  if (encounter.contestLoss && state.kaiEndurance === 0) return encounter.contestLoss;
  if (encounter.archery && state.won) return encounter.victories[0];
  if (encounter.damageDestination && state.last?.received) return encounter.damageDestination;
  if (round.endurance > 0 && encounter.stopAtEndurance != null && state.enemyEndurance <= encounter.stopAtEndurance) {
    return encounter.automaticKillDestination && state.last?.automaticKill ?
      encounter.automaticKillDestination : encounter.victories[0];
  }
  if (!escaping && encounter.limitDestination && round.endurance > 0 && !state.won && state.round >= encounter.roundLimit) return encounter.limitDestination;
  if (round.endurance > 0 && state.round === 1 && encounter.compareFirstRound) {
    const { received, dealt } = state.last;
    return encounter.compareFirstRound[received > dealt ? 0 : dealt > received ? 1 : 2];
  }
  if (round.endurance > 0 && state.won && encounter.victoryDeadline) {
    return encounter.victories[Number(state.round > encounter.victoryDeadline)];
  }
  return null;
}

export function canUsePsychicSurge(run, encounter) {
  return encounter.magnakai && !encounter.psychicImmune &&
    run.endurance - (encounter.armorExcluded ?? 0) - (encounter.initialRoundCost ?? 0) > 6 &&
    run.disciplines?.some(name => /^acometida ps[ií]quica$/iu.test(name.trim()));
}

export function resolveBookCombat(run, encounter, table, { escape = false, surge = false, random = Math.random } = {}) {
  const status = combatStatus(run, encounter);
  if (!status.kaiEndurance && encounter.spiritDuel && run.endurance > 0) return { ...run, endurance: 0 };
  if (!status.kaiEndurance || status.won || (escape && !status.canEscape) || (encounter.fixedSkill ?? run.combatSkill) == null ||
      (encounter.archery && !encounter.archery.bow)) return run;
  const lit = torchLit(run);
  const empowered = surge && !escape && canUsePsychicSurge(run, encounter);
  const mind = !encounter.psychicImmune && run.disciplines?.some(name =>
    !encounter.mindBlastImmune && (/^ataque ps[ií]quico$/iu.test(name.trim()) ||
      (encounter.magnakai && /^acometida ps[ií]quica$/iu.test(name.trim()))));
  const defense = run.disciplines?.some(name => (encounter.psychicDefense ?? /^defensa ps[ií]quica$/iu).test(name.trim()));
  const surprise = status.round === 0 ? encounter.surpriseBonus ?? 0 : 0;
  const influence = status.round >= (encounter.psychicPenaltyStart ?? 1) && !defense ? encounter.psychicPenalty ?? 0 : 0;
  const disarmed = status.round < (encounter.disarmedRounds ?? 0) || Boolean(encounter.firstRoundUnarmed && status.round === 0);
  const openingPenalty = status.round < (encounter.openingPenaltyRounds ?? 0) ? encounter.openingPenalty ?? 0 : 0;
  const penalty = (encounter.skillPenalty ?? 0) + (encounter.dark && !lit ? 3 : 0) + influence +
    openingPenalty + (status.round + 1) * (encounter.cumulativeRoundPenalty ?? 0) + (disarmed && !encounter.unarmed ? 4 : 0);
  const equipmentBlocked = status.round < (encounter.blockedEquipmentRounds ?? 0);
  const sunSword = encounter.sunSword && !encounter.sheathedSunSword && !encounter.unarmed && !disarmed && !encounter.forcedLance && !encounter.spectralWhip &&
    (encounter.activeWeapon ? [encounter.activeWeapon] : run.inventory)
      .some(item => sunSwordName.test(item.trim()));
  const broninBonus = !encounter.unarmed && !disarmed && !equipmentBlocked && encounter.activeWeapon && isBroninHammer(encounter.activeWeapon) ? 1 : 0;
  const cursedSword = !disarmed && !equipmentBlocked && encounter.activeWeapon && isHelshezag(encounter.activeWeapon);
  const cursedBonus = cursedSword ? (/^señor de la oscuridad\b/iu.test(status.enemy.name) ? 7 : 5) : 0;
  const relicBonus = !disarmed && !equipmentBlocked && encounter.activeWeapon ?
    encounter.helgedadRelicBonus ?? cursedBonus : 0;
  const masteredSword = /^(?:espada(?: corta)?|espad[oó]n)$/iu.test(run.weaponMastery ?? '') &&
    run.disciplines?.some(discipline => /^dominio en el manejo de armas$/iu.test(discipline.trim()));
  const lanceMastery = /^lanza$/iu.test(run.weaponMastery ?? '') && run.disciplines?.some(discipline => /^dominio en el manejo de armas$/iu.test(discipline.trim()));
  const masteredWeapon = encounter.forcedLance ? lanceMastery : weaponMasteryReady(run);
  const mastery = encounter.magnakai ? (sunSword ? 8 : 0) + (disarmed ? 0 : encounter.mastery) :
    sunSword ? (masteredSword ? 10 : 8) : (!encounter.unarmed && !disarmed && masteredWeapon ? 2 : 0);
  const alether = !encounter.spiritDuel && run.aletherTurn === run.turn ? (run.aletherBonus ?? 4) : 0;
  const adgana = !encounter.archery && run.adgana?.turn === run.turn && run.adgana.roll == null ? (run.adgana.doses === 1 ? 6 : 3) : 0;
  const psychicSkill = (empowered ? 4 : mind ? encounter.psychicBonus ?? 2 : 0) * (encounter.psychicSkillMultiplier ?? 1);
  const reinforcement = status.current > 0 ? encounter.bonusAfterFirstEnemy ?? 0 : 0;
  const shieldPenalty = equipmentBlocked && run.inventory.some(item => /^escudo$/iu.test(item.trim())) ? 2 : 0;
  const skill = (encounter.fixedSkill ?? run.combatSkill) + (encounter.skillBonus ?? 0) + mastery + psychicSkill +
    broninBonus + relicBonus + surprise + alether + adgana + reinforcement - penalty - shieldPenalty - (encounter.armPenalty ?? 0) + (encounter.shieldBonus ?? 0);
  const weaponBonus = !disarmed && !equipmentBlocked && encounter.weaponBonus &&
    run.inventory.some(item => encounter.weaponBonus.name.test(item.trim())) ? encounter.weaponBonus.value : 0;
  const difference = (encounter.archery ? run.combatSkill + encounter.mastery - (encounter.skillPenalty ?? 0) : skill + weaponBonus) - status.enemy.skill;
  const initialLoss = Math.min(status.kaiEndurance, encounter.initialRoundCost ?? 0);
  const remainingAfterCost = status.kaiEndurance - initialLoss;
  if (!remainingAfterCost) return { ...run, endurance: 0 };
  const value = Math.floor(random() * 10);
  const interrupted = encounter.fallOnRoll?.value === value || encounter.archery?.failure?.value === value;
  const result = interrupted ? [0, 0] : table[value]?.[columns.findLastIndex(minimum => difference >= minimum)];
  if (!result) return run;
  const [enemyLoss, kaiLoss] = result;
  const psychicDamage = defense ? 0 : encounter.psychicDamage ?? 0;
  const drowning = encounter.breath != null && status.round >= encounter.breath ? 2 : 0;
  const tableLoss = encounter.allySharesDamage && kaiLoss != null ? Math.ceil(kaiLoss / 2) : kaiLoss;
  const electricLoss = encounter.electricWounds && tableLoss > 0 ? 1 : 0;
  const extraLoss = psychicDamage + (encounter.endurancePerRound ?? 0) + (encounter.coldPerRound ?? 0) + drowning +
    electricLoss + (empowered ? 2 : 0);
  const hit = interrupted || status.round < (encounter.freeRounds ?? 0) ? 0 :
    Math.min(remainingAfterCost, (tableLoss ?? remainingAfterCost) * (encounter.receivedMultiplier ?? 1) + extraLoss);
  const venomRoll = encounter.venomCheck && hit > 0 ? Math.floor(random() * 10) : null;
  const curseLoss = cursedSword && status.round > 0 ? 1 : 0;
  const received = initialLoss + Math.min(remainingAfterCost, (venomRoll === null ? hit : venomRoll === 9 ? remainingAfterCost : 0) + curseLoss);
  const multiplier = encounter.doubleDamage || (sunSword && encounter.undead) || (encounter.psychicVulnerable && (mind || empowered)) ? 2 : 1;
  const maximumDamage = status.enemyEndurance - Number(Boolean(encounter.nonlethalDefeat));
  const dealt = interrupted || escape || status.round < (encounter.enemyFreeRounds ?? 0) ? 0 : Math.min(maximumDamage,
    (enemyLoss ?? status.enemyEndurance) * multiplier + (encounter.allyDamage ?? 0));
  const remaining = status.enemyEndurance - dealt;
  const collapsed = encounter.collapseAfter === status.round + 1;
  const current = status.current + Number(remaining === 0 || collapsed);
  const previousEyeWound = status.last ? run.bookCombat.eyeWound :
    status.round > 0 && run.combat?.received > run.combat?.dealt;
  const eyeWound = encounter.lastingEyeWound && (status.round === 0 ? received > dealt : previousEyeWound);
  const lastingLoss = eyeWound && status.round > 0 && run.initialEndurance != null ?
    Math.min(received, run.initialEndurance) : 0;
  const initialEndurance = lastingLoss ? run.initialEndurance - lastingLoss : run.initialEndurance;
  const remainingEndurance = status.kaiEndurance - received;
  const endurance = !remainingEndurance || (lastingLoss && initialEndurance <= armorEnduranceBonus(run.inventory)) ? 0 :
    remainingEndurance + (encounter.armorExcluded ?? 0);
  const resolved = { ...run, endurance: encounter.contestLoss ? run.endurance : endurance,
    ...(lastingLoss ? { initialEndurance } : {}),
    ...(encounter.archery ? { archeryBow: { item: encounter.archery.bow, scene: run.scene, turn: run.turn } } : {}),
    ...(encounter.sunSword ? { combatLoss: Math.min(Number.MAX_SAFE_INTEGER, (run.combatLoss ?? 0) + received - lastingLoss) } : {}),
    bookCombat: {
      scene: run.scene, turn: run.turn, current,
      enemyEndurance: collapsed ? 0 : remaining || encounter.enemies[current]?.endurance || 0,
      round: status.round + 1, last: { value, received, dealt, difference, ...(venomRoll != null ? { venomRoll } : {}),
        ...(encounter.automaticKillDestination && enemyLoss == null && dealt > 0 && remaining === 0 ? { automaticKill: true } : {}),
        ...(lastingLoss ? { lastingLoss } : {}) },
      ...(eyeWound ? { eyeWound: true } : {}),
      ...(encounter.defeatDestination ? { openingEndurance: status.last ? run.bookCombat.openingEndurance ?? run.endurance :
        run.endurance + (status.round ? run.combat?.received ?? 0 : 0) } : {}),
      ...(encounter.contestLoss ? { contestEndurance: endurance } : {})
    }
  };
  const forcedDeparture = encounter.damageDestination && received || encounter.limitDestination && status.round + 1 >= encounter.roundLimit ||
    encounter.compareFirstRound && !status.round;
  return adgana && endurance && (escape || current >= encounter.enemies.length || forcedDeparture) ?
    finishCombatAdgana(resolved, random) : resolved;
}
