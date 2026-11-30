import { desiertoAfterCombat, desiertoBattleLaumspur, desiertoOede } from './desierto-wound.js';
import { addMeals, mealCount, removeMealUnits, yanisMeal } from './scene-meals.js';
import { combatEncounter, combatStatus } from './book-combat.js';
import { meleeWeapons } from './castillo-rules.js';
import { addBoza, addQuiverArrows, aletherFruitCount, aletherFruitName, amoryPass, arrowsInQuiver, backpackPositions, backpackSlots,
  broninHammer, changeAletherFruit, isBroninHammer, isDesiertoWeapon, isHelshezag, isWeapon, isZejarArrow, loseBackpackPositions, removeSpecialObject, specialObjects } from './magnakai-inventory.js';

import { tekaroMap } from './rhem-rules.js';
import { tekaroCorrodedWeapon } from './tekaro-sewer.js';
import { tekaroCryptKey, tekaroCryptKeyPattern } from './varetta-observatory.js';

export { isWeapon };

const finds = {
  62: {
    matches: /28 coronas de oro y dos mochilas/iu,
    items: [{ id: '62:coronas', label: 'Recoger 28 coronas', gold: 28 },
      { id: '62:mochila', label: 'Recoger una mochila', backpack: true },
      { id: '62:comidas', label: 'Guardar tres comidas', meals: 3 },
      { id: '62:espada', label: 'Guardar una espada', item: 'Espada', weapon: true }]
  },
  113: {
    matches: /\bcomida de laumspur\b.*\b2 comidas\b/iu,
    items: [{ id: '113:laumspur', label: 'Guardar dos comidas de Laumspur', item: '2 Comidas de Laumspur' }]
  },
  124: {
    matches: /\b15 coronas de oro y una llave de plata\b/iu,
    items: [{ id: '124:coronas', label: 'Recoger 15 coronas', gold: 15 },
      { id: '124:llave', label: 'Guardar la llave de plata', item: 'Llave de plata' }]
  },
  137: {
    matches: /\btomas 20 de esas gemas\b/iu,
    items: [{ id: '137:gemas', label: 'Guardar las 20 gemas', item: '20 Gemas de la cripta', special: true }]
  },
  148: {
    matches: /\bapoyado contra el hogar hay un martillo de guerra\b/iu,
    items: [{ id: '148:martillo', label: 'Guardar el martillo de guerra', item: 'Martillo de guerra', weapon: true }]
  },
  164: {
    matches: /es al[eé]ter, una poci[oó]n vigorizante/iu,
    items: [{ id: '164:aleter', label: 'Guardar la poción de aléter', item: 'Poción de aléter' }]
  },
  184: {
    matches: /\b40 coronas de oro, una espada y provisiones suficientes para 4 comidas\b/iu,
    items: [{ id: '184:coronas', label: 'Recoger 40 coronas', gold: 40 },
      { id: '184:espada', label: 'Guardar la espada', item: 'Espada', weapon: true },
      { id: '184:comidas', label: 'Guardar cuatro comidas', meals: 4 }]
  },
  193: {
    matches: /encuentras un pergamino medio oculto/iu,
    items: [{ id: '193:pergamino', label: 'Guardar el pergamino', item: 'Pergamino' }]
  },
  197: {
    matches: /tiene una espada corta y 6 coronas de oro/iu,
    items: [{ id: '197:coronas', label: 'Recoger 6 coronas', gold: 6 },
      { id: '197:espada-corta', label: 'Guardar la espada corta', item: 'Espada corta', weapon: true }]
  },
  199: {
    matches: /fruta suficiente para una comida/iu,
    items: [{ id: '199:fruta', label: 'Guardar fruta para una comida', meals: 1 }]
  },
  255: {
    matches: /la espada del pr[ií]ncipe yace a tus pies/iu,
    items: [{ id: '255:espada-principe', label: 'Tomar la espada del Príncipe', item: 'Espada del Príncipe', weapon: true }]
  },
  267: {
    matches: /puedes quedarte, si lo deseas, con ambas cosas: el mensaje y la daga/iu,
    items: [{ id: '267:mensaje', label: 'Guardar el mensaje', item: 'Mensaje', special: true },
      { id: '267:daga', label: 'Guardar la daga de la bolsa', item: 'Daga', weapon: true }]
  },
  269: {
    matches: /te entrega una recompensa de 10 coronas de oro/iu,
    items: [{ id: '269:recompensa', label: 'Recibir 10 coronas de recompensa', gold: 10 }]
  },
  290: {
    matches: /dentro de una larga caja hay una estaca envuelta en piel/iu,
    items: [{ id: '290:estaca', label: 'Tomar la estaca', item: 'Estaca', weapon: true }]
  },
  291: {
    matches: /6 coronas de oro, 2 lanzas y 1 daga/iu,
    items: [{ id: '291:coronas', label: 'Recoger 6 coronas', gold: 6 },
      { id: '291:daga', label: 'Guardar la daga', item: 'Daga', weapon: true, exclusive: '291:arma' },
      { id: '291:lanza', label: 'Guardar una lanza', item: 'Lanza', weapon: true, exclusive: '291:arma' }]
  },
  307: {
    matches: /hay suficiente para una comida.*el ermitaño saca también un magnífico martillo de guerra/iu,
    items: [{ id: '307:fruta', meals: 1, automatic: true }],
    barter: { item: 'Martillo de guerra', matches: /si la cambias por otra de las que t[uú] tengas/iu }
  },
  315: {
    matches: /contiene 6 coronas de oro y una pastilla de jab[oó]n perfumado/iu,
    items: [{ id: '315:coronas', label: 'Recoger 6 coronas', gold: 6 },
      { id: '315:jabon', label: 'Guardar el jabón', item: 'Jabón perfumado' }]
  },
  346: {
    matches: /entre las costillas del esqueleto hay una lanza/iu,
    items: [{ id: '346:lanza', label: 'Guardar la lanza', item: 'Lanza', weapon: true }]
  },
  319: {
    matches: /encuentras en su interior 20 coronas de oro/iu,
    items: [{ id: '319:coronas', label: 'Recoger 20 coronas', gold: 20 },
      { id: '319:daga', label: 'Guardar la daga', item: 'Daga', weapon: true }]
  },
  349: {
    matches: /te pones la cadena alrededor del cuello y tapas el medall[oó]n de la estrella de cristal/iu,
    items: [{ id: '349:medallon', item: 'Colgante de la Estrella de Cristal', special: true, automatic: true }]
  }
};

const fuegoFinds = {
  10: {
    matches: /compras un billete .*objeto especial/iu,
    items: [{ id: 'fuego:10:billete', item: 'Billete para Port Bax', special: true, automatic: true }]
  },
  15: {
    matches: /coloca sobre una gran mesa de roble los siguientes objetos/iu,
    items: [{ id: 'fuego:15:espadon', label: 'Tomar el espadón', item: 'Espadón', weapon: true },
      { id: 'fuego:15:maza', label: 'Tomar la maza', item: 'Maza', weapon: true },
      { id: 'fuego:15:estaca', label: 'Tomar la estaca', item: 'Estaca', weapon: true },
      { id: 'fuego:15:pocion', label: 'Guardar la poción curativa', item: 'Poción curativa' },
      { id: 'fuego:15:comidas', label: 'Guardar tres comidas', meals: 3 },
      { id: 'fuego:15:mochila', label: 'Recoger una mochila', backpack: true },
      { id: 'fuego:15:coronas', label: 'Recoger 12 coronas', gold: 12 }]
  },
  21: {
    matches: /puedes quedarte con la daga del tramposo/iu,
    items: [{ id: 'fuego:21:daga', label: 'Recoger la daga', item: 'Daga', weapon: true, afterRoll: true }]
  },
  40: {
    matches: /te da una poderosa poci[oó]n de laumspur/iu,
    items: [{ id: 'fuego:40:laumspur', item: 'Poción de Laumspur', automatic: true }]
  },
  55: {
    matches: /es suya por s[oó]lo 12 coronas de oro/iu,
    items: [{ id: 'fuego:55:espadon', label: 'Comprar el espadón · 12 coronas', item: 'Espadón', weapon: true, gold: -12 }]
  },
  58: {
    matches: /dominio que tiene del samor y le das 10 coronas de oro/iu,
    items: [{ id: 'fuego:58:apuesta', gold: -10, automatic: true }]
  },
  76: {
    matches: /todo lo que encuentras son 2 coronas de oro y una daga/iu,
    items: [{ id: 'fuego:76:coronas', label: 'Recoger 2 coronas', gold: 2 },
      { id: 'fuego:76:daga', label: 'Recoger la daga', item: 'Daga', weapon: true }]
  },
  91: {
    matches: /te ofrece dos art[ií]culos de su cargamento/iu,
    maxItems: 2,
    items: [{ id: 'fuego:91:estaca', label: 'Recoger la estaca', item: 'Estaca', weapon: true },
      { id: 'fuego:91:manta', label: 'Recoger la manta', item: 'Manta' },
      { id: 'fuego:91:comidas', label: 'Recoger 2 comidas', meals: 2 },
      { id: 'fuego:91:mochila', label: 'Recoger la mochila', backpack: true },
      { id: 'fuego:91:daga', label: 'Recoger la daga', item: 'Daga', weapon: true },
      { id: 'fuego:91:cuerda', label: 'Recoger los 10 metros de cuerda', item: '10 metros de Cuerda' }]
  },
  103: {
    matches: /recoges hierbas suficientes para una comida/iu,
    items: [{ id: 'fuego:103:laumspur', item: 'Comida de Laumspur', automatic: true }]
  },
  106: {
    matches: /si ganas la pelea, puedes conservar la lanza/iu,
    items: [{ id: 'fuego:106:lanza', item: 'Lanza Mágica', special: true, automatic: true }]
  },
  124: {
    matches: /encuentras 42 coronas de oro, una espada corta y una daga/iu,
    items: [{ id: 'fuego:124:coronas', label: 'Recoger las coronas', gold: 42, goldLimit: 50 },
      { id: 'fuego:124:espada', label: 'Recoger la espada corta', item: 'Espada corta', weapon: true },
      { id: 'fuego:124:daga', label: 'Recoger la daga', item: 'Daga', weapon: true }]
  },
  139: {
    matches: /guardas en la mochila suficientes para 2 comidas/iu,
    items: [{ id: 'fuego:139:larnuma', meals: 2, automatic: true }]
  },
  181: {
    matches: /abarrotado escaparate de una tienda/iu,
    items: [{ id: 'fuego:181:espada', label: 'Comprar la espada · 4 coronas', item: 'Espada', weapon: true, gold: -4 },
      { id: 'fuego:181:daga', label: 'Comprar la daga · 2 coronas', item: 'Daga', weapon: true, gold: -2 },
      { id: 'fuego:181:espada-corta', label: 'Comprar la espada corta · 3 coronas', item: 'Espada corta', weapon: true, gold: -3 },
      { id: 'fuego:181:martillo', label: 'Comprar el martillo de guerra · 6 coronas', item: 'Martillo de guerra', weapon: true, gold: -6 },
      { id: 'fuego:181:lanza', label: 'Comprar la lanza · 5 coronas', item: 'Lanza', weapon: true, gold: -5 },
      { id: 'fuego:181:maza', label: 'Comprar la maza · 4 coronas', item: 'Maza', weapon: true, gold: -4 },
      { id: 'fuego:181:manta', label: 'Comprar la manta de piel · 3 coronas', item: 'Manta de piel', gold: -3 },
      { id: 'fuego:181:mochila', label: 'Comprar la mochila · 1 corona', backpack: true, gold: -1 }]
  },
  187: {
    matches: /\b6 coronas de oro\b/iu,
    items: [{ id: 'fuego:187:coronas', gold: 6, goldLimit: 50 },
      { id: 'fuego:187:lanza', label: 'Recoger una lanza', item: 'Lanza', weapon: true },
      { id: 'fuego:187:espada', label: 'Recoger una espada', item: 'Espada', weapon: true }]
  },
  196: {
    matches: /toma la espada del sol, lobo solitario/iu,
    items: [{ id: 'fuego:196:sommerswerd', item: 'Sommerswerd', special: true, automatic: true }]
  },
  228: {
    matches: /recoges frutos suficientes para 2 comidas/iu,
    items: [{ id: 'fuego:228:larnuma', meals: 2, automatic: true }]
  },
  231: {
    matches: /encuentras 5 coronas de oro, una daga/iu,
    items: [{ id: 'fuego:231:coronas', label: 'Recoger 5 coronas', gold: 5 },
      { id: 'fuego:231:daga', label: 'Recoger la daga', item: 'Daga', weapon: true },
      { id: 'fuego:231:sello', label: 'Recuperar el Sello de Hammerdal', item: 'Sello de Hammerdal', special: true }]
  },
  235: {
    matches: /junto a la chimenea de esa planta cuelga una espada corta/iu,
    items: [{ id: 'fuego:235:espada', label: 'Agarrar la espada corta', item: 'Espada corta', weapon: true }]
  },
  260: {
    matches: /uno de los pescadores te ofrece una magn[ií]fica espada/iu,
    items: [{ id: 'fuego:260:espada', label: 'Aceptar la espada de los pescadores', item: 'Espada', weapon: true }]
  },
  262: {
    matches: /poci[oó]n de naranjada/iu,
    items: [{ id: 'fuego:262:espada', label: 'Recoger la espada', item: 'Espada', weapon: true },
      { id: 'fuego:262:maza', label: 'Recoger la maza', item: 'Maza', weapon: true },
      { id: 'fuego:262:estaca', label: 'Recoger la estaca', item: 'Estaca', weapon: true },
      { id: 'fuego:262:comida', label: 'Guardar la ración', meals: 1 },
      { id: 'fuego:262:coronas', gold: 6, goldLimit: 50 },
      { id: 'fuego:262:frasco', label: 'Guardar el frasco naranja', item: 'Frasco de líquido naranja' }]
  },
  263: {
    matches: /recoges el salvoconducto rojo/iu,
    items: [{ id: 'fuego:263:salvoconducto', item: 'Salvoconducto Rojo', special: true, automatic: true }]
  },
  266: {
    matches: /precios de las armas en venta/iu,
    items: [],
    shop: { Espada: 4, Daga: 2, 'Espadón': 7, 'Espada corta': 3,
      'Martillo de guerra': 6, Lanza: 5, Maza: 4, Hacha: 3, Estaca: 3 }
  },
  269: {
    matches: /retiras la lanza m[aá]gica/iu,
    items: [{ id: 'fuego:269:lanza', item: 'Lanza Mágica', special: true, automatic: true }]
  },
  274: {
    matches: /encontrar una espada, 6 coronas de oro y una maza/iu,
    items: [{ id: 'fuego:274:coronas', gold: 6, goldLimit: 50 },
      { id: 'fuego:274:espada', label: 'Recoger la espada', item: 'Espada', weapon: true },
      { id: 'fuego:274:maza', label: 'Recoger la maza', item: 'Maza', weapon: true }]
  },
  283: {
    matches: /los precios de los productos en venta/iu,
    items: [{ id: 'fuego:283:espada', label: 'Comprar una espada · 4 coronas', item: 'Espada', weapon: true, gold: -4 },
      { id: 'fuego:283:daga', label: 'Comprar una daga · 2 coronas', item: 'Daga', weapon: true, gold: -2 },
      { id: 'fuego:283:espadon', label: 'Comprar un espadón · 6 coronas', item: 'Espadón', weapon: true, gold: -6 },
      { id: 'fuego:283:lanza', label: 'Comprar una lanza · 5 coronas', item: 'Lanza', weapon: true, gold: -5 },
      { id: 'fuego:283:comida', label: 'Comprar una comida · 2 coronas', meals: 1, gold: -2, repeatable: true },
      { id: 'fuego:283:anillo', label: 'Comprar un anillo de oro · 8 coronas', item: 'Anillo de oro', gold: -8, unique: true },
      { id: 'fuego:283:manta', label: 'Comprar una manta de piel · 3 coronas', item: 'Manta de piel', gold: -3, unique: true },
      { id: 'fuego:283:mochila', label: 'Comprar una mochila · 1 corona', backpack: true, gold: -1 }]
  },
  301: {
    matches: /3 coronas de oro, 3 dagas y una espada corta/iu,
    items: [{ id: 'fuego:301:coronas', gold: 3, goldLimit: 50 },
      { id: 'fuego:301:daga', label: 'Recoger una daga', item: 'Daga', weapon: true },
      { id: 'fuego:301:espada', label: 'Recoger la espada corta', item: 'Espada corta', weapon: true }]
  },
  302: {
    matches: /toma los objetos que quieras y abandona en seguida la atalaya/iu,
    items: [{ id: 'fuego:302:maza', label: 'Recoger la maza', item: 'Maza', weapon: true },
      { id: 'fuego:302:espadon', label: 'Recoger el espadón', item: 'Espadón', weapon: true },
      { id: 'fuego:302:estaca', label: 'Recoger la estaca', item: 'Estaca', weapon: true },
      { id: 'fuego:302:pocion', label: 'Guardar la poción curativa', item: 'Poción curativa' },
      { id: 'fuego:302:comidas', label: 'Guardar tres comidas', meals: 3 },
      { id: 'fuego:302:mochila', label: 'Recoger la mochila', backpack: true },
      { id: 'fuego:302:coronas', gold: 12, goldLimit: 50 }]
  },
  305: {
    matches: /recoges de la mesa las 5 coronas de oro/iu,
    items: [{ id: 'fuego:305:premio', gold: 5, goldLimit: 50, automatic: true }]
  },
  327: {
    matches: /con estos papeles conseguir[aá] un salvoconducto rojo/iu,
    items: [{ id: 'fuego:327:documentos', label: 'Conseguir los documentos de acceso', item: 'Documentos de acceso',
      special: true, gold: -6, reducedPrice: true }]
  },
  329: {
    matches: /te entrega una bolsita con 10 coronas de oro/iu,
    items: [{ id: 'fuego:329:apuesta', gold: 10, automatic: true }]
  },
  331: {
    matches: /encuentras una espada, una daga y 3 coronas de oro/iu,
    items: [{ id: 'fuego:331:espada', label: 'Recoger la espada', item: 'Espada', weapon: true },
      { id: 'fuego:331:daga', label: 'Recoger la daga', item: 'Daga', weapon: true },
      { id: 'fuego:331:coronas', label: 'Recoger las coronas', gold: 3, goldLimit: 50 }]
  }
};

function kalteSledSupplies(scene) {
  const id = `kalte:${scene}`;
  return [
    ...Array.from({ length: 5 }, (_, index) => {
      const meals = index + 1;
      return { id: `${id}:comidas:${meals}`, label: meals === 1 ? 'Guardar una comida' : `Guardar ${meals} comidas`,
        meals, slots: meals, exclusive: `${id}:comidas` };
    }),
    { id: `${id}:manta`, label: 'Guardar la Manta de Piel · 2 espacios', item: 'Manta de Piel', slots: 2, unique: true },
    { id: `${id}:tienda`, label: 'Guardar la Tienda de Campaña · 3 espacios', item: 'Tienda de Campaña', slots: 3, unique: true },
    { id: `${id}:cuerda`, label: 'Guardar la Cuerda · 2 espacios', item: 'Cuerda', slots: 2, unique: true }
  ];
}

const kalteFinds = {
  4: {
    matches: /encuentras una espada de hueso y un disco azul de piedra/iu,
    items: [{ id: 'kalte:4:espada', label: 'Guardar la Espada de Hueso', item: 'Espada de Hueso', special: true },
      { id: 'kalte:4:disco', label: 'Guardar el Disco Azul de Piedra', item: 'Disco Azul de Piedra', special: true }]
  },
  10: {
    matches: /la mochila contiene cuatro frascos/iu,
    items: [{ id: 'kalte:10:mochila', label: 'Recoger la mochila', backpack: true }]
  },
  25: {
    matches: /cadena con un tri[aá]ngulo azul de piedra/iu,
    items: [{ id: 'kalte:25:triangulo', label: 'Guardar el Triángulo Azul de Piedra', item: 'Triángulo Azul de Piedra', special: true }]
  },
  38: {
    matches: /una mochila de piel y un gran rollo de cuerda/iu,
    items: [{ id: 'kalte:38:mochila', label: 'Recoger la mochila', backpack: true },
      { id: 'kalte:38:cuerda', label: 'Guardar la Cuerda', item: 'Cuerda', unique: true, slots: 2 }]
  },
  102: {
    matches: /una efigie de piedra que representa a un extra[ñn]o ser dotado de tent[aá]culos/iu,
    items: [{ id: 'kalte:102:efigie', label: 'Guardar la Efigie de Piedra', item: 'Efigie de Piedra', special: true }]
  },
  119: {
    matches: /llevar en [eé]sta un m[aá]ximo de 8 objetos/iu,
    items: kalteSledSupplies(119)
  },
  156: {
    matches: /reconoces el olor del arbusto de la horca/iu,
    items: [{ id: 'kalte:156:pocion', label: 'Guardar la Poción Verde de Arbusto de la Horca',
      item: 'Poción Verde de Arbusto de la Horca', slots: 1, unique: true }]
  },
  177: {
    matches: /si deseas quedarte con esta poci[oó]n concentrada de hierbas de las tumbas/iu,
    items: [{ id: 'kalte:177:pocion', label: 'Guardar la Poción Concentrada de Hierbas de las Tumbas',
      item: 'Poción Concentrada de Hierbas de las Tumbas', slots: 1, unique: true }]
  },
  210: {
    matches: /una espada de hueso incrustada de dientes/iu,
    items: [{ id: 'kalte:210:espada', label: 'Guardar la Espada de Hueso', item: 'Espada de Hueso', weapon: true }]
  },
  218: {
    matches: /la caja de hueso contiene un bello diamante/iu,
    items: [{ id: 'kalte:218:diamante', label: 'Guardar el Diamante', item: 'Diamante', special: true, unique: true }]
  },
  223: {
    matches: /el trineo contiene el material que se indica/iu,
    items: kalteSledSupplies(223)
  },
  233: {
    matches: /reconoces enseguida el l[ií]quido: es un brebaje de laumspur/iu,
    items: [{ id: 'kalte:233:laumspur', label: 'Guardar la Poción Concentrada de Laumspur',
      item: 'Poción Concentrada de Laumspur', slots: 1, unique: true }]
  },
  280: {
    matches: /la llave se halla impregnada de un corrosivo jugo digestivo/iu,
    items: [{ id: 'kalte:280:llave', label: 'Limpiar y guardar la llave', item: 'Llave de Plata', special: true, unique: true }]
  },
  282: {
    matches: /descubres un curioso disco azul de piedra/iu,
    items: [
      { id: 'kalte:282:lanza', label: 'Guardar la Lanza', item: 'Lanza', weapon: true },
      { id: 'kalte:282:disco', label: 'Guardar el Disco Azul de Piedra', item: 'Disco Azul de Piedra', special: true, unique: true }
    ]
  },
  298: {
    matches: /si deseas quedarte con este tri[aá]ngulo azul de piedra/iu,
    items: [{ id: 'kalte:298:triangulo', label: 'Guardar el Triángulo Azul de Piedra', item: 'Triángulo Azul de Piedra', special: true, unique: true }]
  },
  309: {
    matches: /una cadena con un tri[aá]ngulo azul de piedra/iu,
    items: [
      { id: 'kalte:309:triangulo', label: 'Guardar el Triángulo Azul de Piedra', item: 'Triángulo Azul de Piedra', special: true, unique: true },
      { id: 'kalte:309:esfera', label: 'Guardar la Esfera de Fuego', item: 'Esfera de Fuego', special: true, unique: true }
    ]
  },
  311: {
    matches: /se trata de un brebaje de alether/iu,
    items: [{ id: 'kalte:311:alether', label: 'Guardar la Poción de Alether',
      item: 'Poción de Alether', slots: 1, unique: true }]
  },
  334: {
    matches: /un compartimento secreto que guarda una centelleante piedra/iu,
    items: [{ id: 'kalte:334:piedra', label: 'Guardar la Piedra Centelleante', item: 'Piedra Centelleante', special: true }]
  }
};

export function kalteSledSuppliesPending(book, run) {
  return book.id === 'ls-3' && book.mode === 'manual' && run.scene === '223' &&
    run.sledDepartureTurn !== run.turn && !run.dialogueStep &&
    book.scenes[run.scene]?.text.some(text => kalteFinds[223].matches.test(text));
}

function kalteBackpackSlots(inventory) {
  return inventory.reduce((slots, item) => {
    const name = item.trim();
    if (isWeapon(name) || /^(?:sommerswerd|mapa(?: de kalte)?|disco azul de piedra|tri[aá]ngulo azul de piedra|llave de plata|brazalete de oro|piedra centelleante|efigie de piedra|esfinge|esfera de fuego(?: de kalte)?|cota de mallas?|casco|yelmo de plata|mochila|diamante)$/iu.test(name)) return slots;
    const size = /^tienda de campa[ñn]a$/iu.test(name) ? 3 : /^(?:cuerda|mantas? de piel)$/iu.test(name) ? 2 : mealCount(name) || 1;
    return slots + size;
  }, 0);
}

export function crushedKaltePackOptions(book, run) {
  if (book.id !== 'ls-3' || book.mode !== 'manual' || run.scene !== '16' ||
      run.crushedPackTurn !== run.turn || run.crushedPackLosses <= 0 || run.backpackLost) return [];
  return run.inventory.flatMap((item, index) => kalteBackpackSlots([item]) ? [{ item, index }] : []);
}

export function discardCrushedKalteObject(book, run, index) {
  if (!crushedKaltePackOptions(book, run).some(option => option.index === index)) return run;
  const inventory = run.inventory.map((item, at) => at !== index ? item :
    mealCount(item) ? removeMealUnits(item, 1) : null).filter(Boolean);
  return { ...run, inventory, crushedPackLosses: run.crushedPackLosses - 1 };
}

export function hasBackpackItem(run) {
  return !run.backpackLost && run.inventory.some(item => !isWeapon(item) &&
    !/^(?:mapa de sommerlund|casco|cota de malla|colgante de la estrella de cristal)$/iu.test(item.trim()));
}

export function brokenWeaponOptions(book, run) {
  if (book.mode !== 'manual' || run.weaponLossTurn === run.turn) return [];
  if (book.id === 'ls-4' && run.scene === '272' && run.endurance > 0 &&
      book.scenes[run.scene]?.choices?.some(choice => choice.to === '79' && /has perdido tambi[eé]n un arma/iu.test(choice.label))) {
    return [...new Set(run.inventory.filter(item => isWeapon(item) && specialObjects([item]).length === 0))];
  }
  if (book.id === 'ls-6' && run.scene === '4' &&
      book.scenes[run.scene]?.text.some(text => tekaroCorrodedWeapon.test(text))) {
    return [...new Set(meleeWeapons(run, {}))];
  }
  if (book.id === 'ls-10' && run.scene === '210' && book.scenes[run.scene]?.text.some(text =>
    /tu arma se desintegra.*borrar el arma/iu.test(text))) {
    return [...new Set(meleeWeapons(run, {}))];
  }
  if (book.id === 'ls-10' && run.scene === '11' && book.scenes[run.scene]?.text.some(text =>
    /tu arma.*queda destruida.*b[oó]rrala de tu carta de acci[oó]n/iu.test(text))) {
    const weapons = meleeWeapons(run, {});
    const ordinary = weapons.filter(item => !specialObjects([item]).length);
    return [...new Set(ordinary.length ? ordinary : weapons)];
  }
  if (book.id === 'ls-8' && run.scene === '187' && book.scenes[run.scene]?.text.some(text =>
    /tacha esa arma en tu carta de acci[oó]n/iu.test(text))) {
    return [...new Set(run.inventory.filter(item => /^(?:maza|martillo|estaca|arco)\b/iu.test(item.trim())))];
  }
  if (book.id === 'ls-9' && run.scene === '24' && book.scenes[run.scene]?.text.some(text =>
    /borrar un arma de tu carta de acci[oó]n/iu.test(text))) {
    return [...new Set(run.inventory.filter(item => isWeapon(item) || /^sommerswerd$/iu.test(item.trim())))];
  }
  const lost = book.id === 'ls-8' && run.scene === '258' ? /tacha esa arma en la lista de tu carta de acci[oó]n/iu :
    book.id === 'ls-7' && run.scene === '131' ? /tacha el arma que elijas/iu :
    book.id === 'ls-1' && run.scene === '277' ? /el arma se ha partido en dos y es.+inservible/iu : null;
  return lost && book.scenes[run.scene]?.text.some(text => lost.test(text)) ?
    [...new Set(run.inventory.filter(item => isWeapon(item) &&
      (book.id !== 'ls-7' || !/^espada (?:del sol|de sommer)$/iu.test(item.trim())) &&
      (book.id !== 'ls-8' || !/^(?:arco\b|espada (?:del sol|de sommer)$)/iu.test(item.trim()))))] : [];
}

export function discardBrokenWeapon(book, run, item) {
  if (!brokenWeaponOptions(book, run).includes(item)) return run;
  const index = run.inventory.indexOf(item);
  return { ...run, inventory: run.inventory.filter((_, position) => position !== index), weaponLossTurn: run.turn };
}

function resaleFinds(prices, run, discount) {
  if (!prices) return [];
  const entries = Object.entries(prices);
  return run.inventory.flatMap((item, index) => {
    const price = entries.find(([name]) => name.toLocaleLowerCase('es') === item.trim().toLocaleLowerCase('es'))?.[1];
    const gold = Math.min((price ?? 0) - discount, 50 - run.gold);
    return gold > 0 ? [{ id: 'vender:' + index, label: 'Vender ' + item + ' · +' + gold + (gold === 1 ? ' corona' : ' coronas'),
      trade: item, gold, repeatable: true }] : [];
  });
}

function shopFinds(prices, run, duplicate) {
  if (!prices) return [];
  const entries = Object.entries(prices);
  const sales = resaleFinds(prices, run, 1);
  return [...entries.map(([item, price], index) => ({ id: `comprar:${index}`, item, weapon: true, gold: -price,
    label: `Comprar ${item} · ${price} coronas`, repeatable: true, duplicate })), ...sales];
}

const castilloArmory = {
  matches: /contiene una lanza y un espad[oó]n/iu,
  items: [{ id: 'castillo:panoplia:lanza', label: 'Guardar la Lanza', item: 'Lanza', weapon: true },
    { id: 'castillo:panoplia:espadon', label: 'Guardar el Espadón', item: 'Espadón', weapon: true }]
};

const castilloFinds = {
  73: {
    matches: /el cilindro de cobre est[aá] limpio y nuevo/iu,
    items: [{ id: 'castillo:73:diamante', label: 'Guardar el Diamante', item: 'Diamante', special: true, unique: true }]
  },
  80: {
    matches: /registras r[aá]pidamente los cad[aá]veres antes de bajar la escalera/iu,
    items: [
      { id: 'castillo:80:lanza', label: 'Guardar la Lanza', item: 'Lanza', weapon: true },
      { id: 'castillo:80:espadin', label: 'Guardar un Espadín', item: 'Espadín', weapon: true, duplicate: true },
      { id: 'castillo:80:espadin-2', label: 'Guardar el otro Espadín', item: 'Espadín', weapon: true, duplicate: true, afterFind: 'castillo:80:espadin' },
      { id: 'castillo:80:hacha', label: 'Guardar el Hacha', item: 'Hacha', weapon: true },
      { id: 'castillo:80:daga', label: 'Guardar una Daga', item: 'Daga', weapon: true, duplicate: true },
      { id: 'castillo:80:daga-2', label: 'Guardar la otra Daga', item: 'Daga', weapon: true, duplicate: true, afterFind: 'castillo:80:daga' },
      { id: 'castillo:80:maza', label: 'Guardar la Maza', item: 'Maza', weapon: true },
      { id: 'castillo:80:coronas', gold: 6, goldLimit: 50 }
    ]
  },
  148: {
    matches: /entre los desechos de la nidada descubres varios objetos/iu,
    items: [
      { id: 'castillo:148:maza', label: 'Guardar la Maza', item: 'Maza', weapon: true },
      { id: 'castillo:148:cuero', label: 'Equipar la Cota de Cuero · +2 de resistencia', item: 'Cota de Cuero',
        special: true, unique: true, endurance: 2 },
      { id: 'castillo:148:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true },
      { id: 'castillo:148:casco', label: 'Equipar el Casco · +2 de resistencia', item: 'Casco',
        special: true, unique: true, endurance: 2, incompatible: /^(?:casco|yelmo)(?: de plata)?$/iu },
      { id: 'castillo:148:manta', label: 'Guardar la Manta', item: 'Manta', slots: 1, unique: true },
      { id: 'castillo:148:vino', label: 'Guardar la Botella de Vino', item: 'Botella de Vino', slots: 1, unique: true },
      { id: 'castillo:148:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true },
      { id: 'castillo:148:pocion', label: 'Guardar la Poción de Laumspur', item: 'Poción de Laumspur', slots: 1, unique: true }
    ]
  },
  220: {
    matches: /le saca del cinto un espad[ií]n y una daga/iu,
    items: [
      { id: 'castillo:220:hacha', label: 'Guardar el Hacha', item: 'Hacha', weapon: true },
      { id: 'castillo:220:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true }
    ]
  },
  186: {
    matches: /silbato de plata.*atado al cuello/iu,
    items: [
      { id: 'castillo:186:lanza', label: 'Guardar la Lanza', item: 'Lanza', weapon: true },
      { id: 'castillo:186:silbato', label: 'Guardar el Silbato de plata', item: 'Silbato de plata', special: true, unique: true }
    ]
  },
  238: {
    matches: /con la punta de la bota das la vuelta/iu,
    items: [
      { id: 'castillo:238:hacha', label: 'Guardar el Hacha', item: 'Hacha', weapon: true },
      { id: 'castillo:238:espadin', label: 'Guardar el Espadín', item: 'Espadín', weapon: true },
      { id: 'castillo:238:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true },
      { id: 'castillo:238:coronas', gold: 2, goldLimit: 50 }
    ]
  },
  56: {
    matches: /registras los cuerpos de las bestias muertas/iu,
    items: [
      { id: 'castillo:56:hacha', label: 'Guardar un Hacha', item: 'Hacha', weapon: true, duplicate: true },
      { id: 'castillo:56:hacha-2', label: 'Guardar la otra Hacha', item: 'Hacha', weapon: true, duplicate: true, afterFind: 'castillo:56:hacha' },
      { id: 'castillo:56:arco', label: 'Guardar el Arco', item: 'Arco', weapon: true },
      { id: 'castillo:56:lanza', label: 'Guardar una Lanza', item: 'Lanza', weapon: true, duplicate: true },
      { id: 'castillo:56:lanza-2', label: 'Guardar la otra Lanza', item: 'Lanza', weapon: true, duplicate: true, afterFind: 'castillo:56:lanza' },
      { id: 'castillo:56:carcaj', label: 'Guardar las cuatro flechas del carcaj', quiverArrows: 4, special: true },
      ...Array.from({ length: 4 }, (_, index) => {
        const quantity = index + 1;
        return { id: 'castillo:56:comidas:' + quantity, label: quantity === 1 ? 'Guardar una comida' : 'Guardar ' + quantity + ' comidas',
          meals: quantity, slots: quantity, exclusive: 'castillo:56:comidas' };
      }),
      { id: 'castillo:56:hierbas', label: 'Guardar la Bolsa con Hierbas', item: 'Bolsa con Hierbas', slots: 1, unique: true },
      { id: 'castillo:56:vino', label: 'Guardar el Frasco de Vino', item: 'Frasco de Vino', slots: 1, unique: true }
    ]
  },
  15: {
    matches: /un amuleto de platino/iu,
    items: [{ id: 'castillo:15:amuleto', label: 'Guardar el Amuleto de platino', item: 'Amuleto de platino', special: true, unique: true }]
  },
  227: {
    matches: /su mochila y los bolsillos de su armadura de cuero/iu,
    items: [{ id: 'castillo:227:comida', label: 'Guardar una comida', meals: 1, slots: 1 },
      { id: 'castillo:227:cuerda', label: 'Guardar la Cuerda', item: 'Cuerda', slots: 1, unique: true },
      { id: 'castillo:227:manta', label: 'Guardar la Manta', item: 'Manta', slots: 1, unique: true },
      { id: 'castillo:227:daga', label: 'Guardar la Daga de Tavig en la mochila', item: 'Daga de Tavig (mochila)', slots: 1 },
      { id: 'castillo:227:pildoras', label: 'Guardar el frasco de píldoras azules', item: 'Frasco de píldoras azules', slots: 1 },
      { id: 'castillo:227:agua', label: 'Guardar la Botella de agua', item: 'Botella de agua', slots: 1, unique: true },
      { id: 'castillo:227:llave', label: 'Guardar la Llave de energía', item: 'Llave de energía', special: true, unique: true }]
  },
  31: {
    matches: /una llave de hueso y un pergamino/iu,
    items: [{ id: 'castillo:31:llave', item: 'Llave de hueso', special: true, automatic: true },
      { id: 'castillo:31:pergamino', item: 'Pergamino', special: true, automatic: true }]
  },
  305: {
    matches: /un gran diamante.*lo arrancas del tapiz/iu,
    items: [{ id: 'castillo:305:diamante', item: 'Diamante', special: true, automatic: true }]
  },
  161: castilloArmory,
  236: castilloArmory,
  199: {
    matches: /descubres 6 coronas de oro.*una cuerda y una t[uú]nica con capucha/iu,
    items: [{ id: 'castillo:199:coronas', gold: 6, goldLimit: 50 },
      { id: 'castillo:199:cuerda', label: 'Guardar la Cuerda', item: 'Cuerda', slots: 1, unique: true },
      { id: 'castillo:199:tunica', label: 'Guardar la Túnica con capucha', item: 'Túnica con capucha', slots: 1, unique: true }]
  },
  262: {
    matches: /reposa un espad[ií]n y a su lado un escudo circular/iu,
    items: [{ id: 'castillo:262:espadin', label: 'Guardar el Espadín', item: 'Espadín', weapon: true },
      { id: 'castillo:262:escudo', label: 'Guardar el Escudo', item: 'Escudo', special: true, unique: true }]
  },
  333: {
    matches: /en un anaquel colgado del techo, hay una lanza y una estaca/iu,
    items: [{ id: 'castillo:333:lanza', label: 'Guardar la Lanza', item: 'Lanza', weapon: true },
      { id: 'castillo:333:estaca', label: 'Guardar la Estaca', item: 'Estaca', weapon: true }]
  },
  271: {
    matches: /una llave de oro.+objeto especial/iu,
    items: [{ id: 'castillo:271:llave', label: 'Guardar la Llave de Oro', item: 'Llave de Oro', special: true }]
  }
};

const junglaShop = [
  { id: 'jungla:168:flecha', label: 'Comprar una Flecha · 2 lunas', moons: 2, quiverArrows: 1 },
  { id: 'jungla:168:arco', label: 'Comprar el Arco · 32 lunas', item: 'Arco', moons: 32, weapon: true },
  { id: 'jungla:168:carcaj', label: 'Comprar un Carcaj vacío · 12 lunas', item: 'Carcaj', moons: 12, special: true, duplicate: true },
  { id: 'jungla:168:protecciones', label: 'Comprar Muñequeras y Dediles · 8 lunas', item: 'Muñequeras y Dediles', moons: 8, slots: 1, duplicate: true },
  { id: 'jungla:168:madera', label: 'Comprar un Estuche de madera · 20 lunas', item: 'Estuche de Arco de madera', moons: 20, slots: 1, duplicate: true },
  { id: 'jungla:168:cuero', label: 'Comprar un Estuche de cuero · 12 lunas', item: 'Estuche de Arco de cuero', moons: 12, slots: 1, duplicate: true },
  { id: 'jungla:168:cuerda', label: 'Comprar una Cuerda de Arco · 4 lunas', item: 'Cuerda de Arco', moons: 4, slots: 1, duplicate: true }
].map(item => ({ ...item, repeatable: true }));

const silverSacks = {
  matches: /cada saco de plata cuenta como un objeto de la mochila/iu,
  items: [{ id: 'jungla:saco', label: 'Guardar un Saco de plata', item: 'Saco de plata', slots: 1, duplicate: true, repeatable: true }]
};

const junglaFinds = {
  42: {
    matches: /la profetisa te ofrece una serie de pociones y armas/iu,
    items: [
      { id: 'jungla:42:aleter', label: 'Guardar la Poción de Aleter', item: 'Poción de Aleter', slots: 1, duplicate: true },
      { id: 'jungla:42:laumspur', label: 'Guardar la Poción de Laumspur', item: 'Poción de Laumspur', slots: 1, duplicate: true },
      { id: 'jungla:42:espadon', label: 'Coger el Espadón', item: 'Espadón', weapon: true },
      { id: 'jungla:42:estaca', label: 'Coger la Estaca', item: 'Estaca', weapon: true },
      { id: 'jungla:42:rendalim', label: 'Guardar el Elixir de Rendalim', item: 'Elixir de Rendalim', slots: 1, duplicate: true },
      { id: 'jungla:42:oxidin', label: 'Guardar la Tintura de Oxidín', item: 'Tintura de Oxidín', slots: 1, duplicate: true }
    ]
  },
  139: {
    matches: /el comerciante te pagar[aá] por cada uno 8 coronas/iu,
    items: []
  },
  168: {
    matches: /la pared detr[aá]s del mostrador cuelga un cartel/iu,
    items: junglaShop
  },
  201: {
    matches: /tres flechas|3 flechas y provisiones/iu,
    items: [
      { id: 'jungla:201:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true },
      { id: 'jungla:201:arco', label: 'Guardar el Arco', item: 'Arco', weapon: true },
      { id: 'jungla:201:comidas', label: 'Guardar dos Comidas', meals: 2, slots: 2 }
    ]
  },
  242: {
    matches: /aceptar[ií]a a cambio del anillo una piedra im[aá]n/iu,
    items: []
  },
  7: {
    matches: /te entrega la bonita caja de plata/iu,
    items: [{ id: 'jungla:7:caja', label: 'Guardar la Caja de plata', item: 'Caja de plata', slots: 1, unique: true }]
  },
  312: {
    matches: /conservar este pergamino, an[oó]talo en tu carta de acci[oó]n como objeto especial/iu,
    items: [{ id: 'jungla:312:pergamino', label: 'Guardar el Pergamino', item: 'Pergamino de Kezoor', special: true, unique: true }]
  },
  64: silverSacks,
  321: silverSacks,
  306: {
    matches: /el cofre contiene un mapa de tharro/iu,
    items: [{ id: 'jungla:306:mapa', label: 'Guardar el Mapa de Tharro', item: 'Mapa de Tharro', slots: 1, unique: true },
      { id: 'jungla:306:comida', label: 'Guardar una comida', meals: 1, slots: 1 },
      { id: 'jungla:306:hacha', label: 'Guardar el Hacha', item: 'Hacha', weapon: true }]
  },
  228: {
    matches: /licor suficiente para dos tragos/iu,
    items: [{ id: 'jungla:228:larnuma', label: 'Guardar el Licor de Larnuma', item: 'Licor de Larnuma · 2 tragos', slots: 1 }]
  }
};

const khmarPrizes = ['Copa de Plata', 'Redoma de Oro en Polvo', 'Sábana de Altar', 'Pergamino del Honor', 'Ajorca de Jadin'];
const sidaraItems = ['Candelabro de Plata', 'Linterna', 'Silbato de Latón', 'Manta', 'Copa de Plata', 'Chaqueta de Seda', 'Antorcha', 'Garrafa de Cristal'];

const shelterFinds = section => ({
  matches: /objetos de la mochila/iu,
  items: ['Peine', 'Cuerda', 'Linterna', 'Manta'].map((item, index) => ({
    id: 'caldero:' + section + ':cabaña:' + index, label: 'Guardar ' + item, item, slots: 1
  }))
});

const calderoFinds = {
  13: {
    matches: /alimentos para 3 comidas/iu,
    arrows: 3,
    items: [
      ...['Daga', 'Arco', 'Lanza'].map((item, index) =>
        ({ id: 'caldero:13:arma:' + index, label: 'Guardar ' + item, item, weapon: true })),
      ...['Cuerda', 'Cantimplora de Agua', 'Antorcha', 'Yesca y Pedernal', 'Manta'].map((item, index) =>
        ({ id: 'caldero:13:objeto:' + index, label: 'Guardar ' + item, item, slots: 1 })),
      ...[3, 2, 1].map(portions => ({ id: 'caldero:13:comidas:' + portions, meals: portions, slots: portions,
        label: portions === 1 ? 'Guardar una Comida' : 'Guardar ' + portions + ' Comidas', exclusive: 'caldero:13:comidas' }))
    ]
  },
  58: {
    matches: /puedes quedarte|si deseas quedarte con cualquiera de los art[ií]culos/iu,
    arrows: 6,
    items: [
      ...['Espadín', 'Maza', 'Arco', 'Espadón', 'Daga'].map((item, index) =>
        ({ id: 'caldero:58:arma:' + index, label: 'Guardar ' + item, item, weapon: true })),
      ...['Cuerda', 'Manta', 'Cantimplora de Agua', 'Linterna'].map((item, index) =>
        ({ id: 'caldero:58:objeto:' + index, label: 'Guardar ' + item, item, slots: 1 })),
      { id: 'caldero:58:carcaj', label: 'Guardar el Carcaj', item: 'Carcaj', special: true, duplicate: true, emptyQuiver: true }
    ]
  },
  5: {
    matches: /copa de plata|has resuelto el acertijo/iu,
    maxItems: 2,
    items: khmarPrizes.map((item, index) => ({ id: 'caldero:5:premio:' + index, label: 'Elegir ' + item, item, slots: 1, duplicate: true }))
  },
  87: {
    matches: /si deseas quedarte con este anillo ps[ií]quico/iu,
    items: [{ id: 'caldero:87:anillo', label: 'Guardar el Anillo Psíquico', item: 'Anillo Psíquico', special: true, unique: true }]
  },
  155: {
    matches: /28 lunas/iu,
    items: [
      { id: 'caldero:155:lunas', label: 'Recoger 28 Lunas', calderoMoons: 28 },
      { id: 'caldero:155:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true },
      { id: 'caldero:155:comidas', label: 'Guardar 2 Comidas', meals: 2, slots: 2 },
      { id: 'caldero:155:manta', label: 'Guardar la Manta', item: 'Manta', slots: 1 },
      { id: 'caldero:155:redoma', label: 'Guardar la Redoma de Píldoras Azules', item: 'Redoma de Píldoras Azules', slots: 1 }
    ]
  },
  172: {
    matches: /alimentos suficientes para 6 comidas/iu,
    items: [
      ...Array.from({ length: 6 }, (_, index) => ({
        id: 'caldero:172:comidas:' + (6 - index), label: 'Guardar ' + (6 - index) + (index === 5 ? ' Comida' : ' Comidas'),
        meals: 6 - index, slots: 6 - index, exclusive: 'caldero:172:comidas'
      })),
      { id: 'caldero:172:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true },
      { id: 'caldero:172:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true },
      ...sidaraItems.map((item, index) => ({ id: 'caldero:172:objeto:' + index, label: 'Guardar ' + item, item, slots: 1 }))
    ]
  },
  177: {
    matches: /puedes rearmarte con algunas de las siguientes/iu,
    arrows: 6,
    items: [
      ...['Espada', 'Hacha', 'Arco', 'Espadón', 'Martillo de Guerra'].map((item, index) =>
        ({ id: 'caldero:177:arma:' + index, label: 'Guardar ' + item, item, weapon: true })),
      { id: 'caldero:177:carcaj', label: 'Guardar el Carcaj', item: 'Carcaj', special: true, duplicate: true, emptyQuiver: true }
    ]
  },
  190: shelterFinds(190),
  265: shelterFinds(265),
  331: {
    matches: /podr[aá]s adquirir dos comidas o una jarrita de boza/iu,
    items: [
      { id: 'caldero:331:raciones', label: 'Comprar dos comidas · 1 corona', meals: 2, slots: 2, gold: -1, repeatable: true },
      { id: 'caldero:331:boza', label: 'Comprar una Jarrita de Boza · 1 corona', boza: true, slots: 1, gold: -1, repeatable: true }
    ]
  }
};

function mineTorches(scene, quantity) {
  const prefix = `abismo:${scene}:antorcha:`;
  return Array.from({ length: quantity }, (_, index) => ({
    id: prefix + (index + 1), label: 'Guardar una Antorcha · 1 espacio', item: 'Antorcha', slots: 1, duplicate: true,
    ...(index ? { afterFind: prefix + index } : {})
  }));
}

export function abismoBackpackSlots(inventory) {
  return backpackSlots(inventory) + inventory.filter(item => /^(?:pico|pala)$/iu.test(item.trim())).length;
}

export function maakenLossOptions(book, run) {
  if (book.id !== 'ls-4' || book.mode !== 'manual' || run.scene !== '22' || run.maakenLossTurn === run.turn ||
      !book.scenes['22']?.text.some(text => /uno de los objetos que llevabas cae por la grieta/iu.test(text))) return [];
  const indexed = run.inventory.map((item, index) => ({ item, index }));
  const pack = run.backpackLost ? [] : indexed.filter(({ item }) => abismoBackpackSlots([item]) > 0);
  const options = pack.length ? pack : indexed.filter(({ item }) => isWeapon(item) && !specialObjects([item]).length);
  return options.filter(({ item }, index) => options.findIndex(option => option.item === item) === index).map(option =>
    ({ ...option, label: mealCount(option.item) > 1 ? `Perder una ración de «${option.item}»` : `Perder ${option.item}` }));
}

export function discardMaakenItem(book, run, index) {
  if (!maakenLossOptions(book, run).some(option => option.index === index)) return run;
  const inventory = run.inventory.map((item, at) => at !== index ? item :
    mealCount(item) ? removeMealUnits(item, 1) : null).filter(Boolean);
  return { ...run, inventory, maakenLossTurn: run.turn };
}

export function quarlenLossOptions(book, run) {
  if (book.id !== 'ls-6' || book.mode !== 'manual' || run.scene !== '166' || run.quarlenPackTurn !== run.turn ||
      !run.quarlenPackLosses || run.backpackLost) return [];
  return backpackPositions(run.inventory);
}

export function discardQuarlenItem(book, run, position) {
  if (!quarlenLossOptions(book, run).some(option => option.position === position)) return run;
  return { ...run, inventory: loseBackpackPositions(run.inventory, [position]), quarlenPackLosses: run.quarlenPackLosses - 1 };
}

function desiertoItemsOfKind(run, kind) {
  if (kind === 'pack') return run.backpackLost ? [] : backpackPositions(run.inventory)
    .map(({ position, label }) => ({ kind, index: position, label }));
  if (kind === 'special') return specialObjects(run.inventory).map(({ item, index }) => ({ kind, index, label: item }));
  return run.inventory.flatMap((item, index) => {
    const name = item.trim();
    const weapon = (isWeapon(name) && !specialObjects([item]).length) || /^(?:sommerswerd|espada (?:de sommer|del sol))$/iu.test(name);
    return weapon ? [{ kind, index, label: item }] : [];
  });
}

export function desiertoTollOptions(run) {
  return run.backpackLost ? [] : backpackPositions(run.inventory).filter(({ label }) =>
    !mealCount(label.replace(/ · unidad \d+$/u, '')));
}

export function startDesiertoGearLoss(book, run) {
  const count = { 40: 1, 270: 2 }[run.scene];
  const printedLoss = run.scene === '40' ? /pierdes 1 objeto de la mochila, la bolsa con las coronas/iu : /pierdes 2 objetos de la mochila/iu;
  if (book.id !== 'ls-5' || book.mode !== 'manual' || !count || run.desiertoGearLoss?.turn === run.turn ||
      !book.scenes[run.scene]?.text.some(text => printedLoss.test(text))) return run;
  const pack = desiertoItemsOfKind(run, 'pack').length;
  const remaining = pack ? new Array(Math.min(count, pack)).fill('pack') : count === 2 ? ['weapon', 'special'] : [];
  return { ...run, gold: run.scene === '40' ? 0 : run.gold, desiertoGearLoss: { turn: run.turn, remaining } };
}

export function isDesiertoEquipmentRecovery(book, run) {
  return book.id === 'ls-5' && book.mode === 'manual' && run.scene === '14' &&
    Boolean(book.scenes['14']?.text.some(text => /equipo que te ha sido confiscado/iu.test(text)));
}

export function desiertoLossOptions(book, run) {
  if (book.id !== 'ls-5' || book.mode !== 'manual') return [];
  if (isDesiertoEquipmentRecovery(book, run) && !run.desiertoConfiscation) {
    const weapons = run.inventory.flatMap((item, index) => isDesiertoWeapon(item) ?
      [{ kind: 'weapon', index, label: item }] : []);
    if (weapons.length > 2) return weapons.filter(({ label }, index) => weapons.findIndex(option => option.label === label) === index);
    return !run.backpackLost && backpackSlots(run.inventory) > 8 ?
      backpackPositions(run.inventory, { allStacks: true }).map(({ position, label }) => ({ kind: 'pack', index: position, label })) : [];
  }
  if (!['40', '270'].includes(run.scene) || run.desiertoGearLoss?.turn !== run.turn) return [];
  return run.desiertoGearLoss.remaining.map(kind => desiertoItemsOfKind(run, kind)).find(options => options.length) ?? [];
}

export function discardDesiertoItem(book, run, index) {
  const option = desiertoLossOptions(book, run).find(candidate => candidate.index === index);
  if (!option) return run;
  const inventory = option.kind === 'pack' ? loseBackpackPositions(run.inventory, [index]) :
    option.kind === 'special' ? removeSpecialObject(run.inventory, index) : run.inventory.filter((_, at) => at !== index);
  if (run.scene === '14') return { ...run, inventory };
  const loss = run.desiertoGearLoss;
  return { ...run, inventory, desiertoGearLoss: { ...loss, remaining: loss.remaining.slice(loss.remaining.indexOf(option.kind) + 1) } };
}

function maakenBridgeLoot(section, matches) {
  const prefix = `abismo:${section}:`;
  return { matches, items: [
    { id: prefix + 'oro', label: 'Recoger 3 coronas', gold: 3, goldLimit: 50 },
    { id: prefix + 'comida', label: 'Guardar una comida', meals: 1, slots: 1 },
    { id: prefix + 'espada', label: 'Guardar la Espada', item: 'Espada', weapon: true,
      replaceWeapon: true, exclusive: prefix + 'espada', unique: true }
  ] };
}

const abismoFinds = {
  2: {
    matches: /al registrar los cad[aá]veres de los bandidos descubres/iu,
    items: [
      { id: 'abismo:2:oro', gold: 12, goldLimit: 50 },
      { id: 'abismo:2:mochila', label: 'Recuperar una mochila', backpack: true },
      { id: 'abismo:2:comidas', label: 'Guardar dos comidas', meals: 2, slots: 2 },
      ...['Espada', 'Maza', 'Daga', 'Martillo de guerra'].map(item => ({
        id: 'abismo:2:' + item.toLowerCase(), label: 'Guardar ' + item, item,
        weapon: true, replaceWeapon: true, unique: true
      }))
    ]
  },
  261: {
    matches: /8 coronas de oro y alimento suficiente para 1 comida/iu,
    items: [
      { id: 'abismo:261:oro', gold: 8, goldLimit: 50 },
      { id: 'abismo:261:comida', label: 'Guardar una comida', meals: 1, slots: 1 }
    ]
  },
  12: {
    matches: /antes de emprender tu peligrosa misi[oó]n.*te ofrece los siguientes objetos/iu,
    items: [
      { id: 'abismo:12:comida', label: 'Guardar tres comidas', meals: 3, slots: 3 },
      { id: 'abismo:12:cuerda', label: 'Guardar la Cuerda', item: 'Cuerda', slots: 1, unique: true },
      { id: 'abismo:12:laumspur', label: 'Guardar la Poción de Laumspur', item: 'Poción de Laumspur', slots: 1 },
      { id: 'abismo:12:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true },
      { id: 'abismo:12:lanza', label: 'Guardar la Lanza', item: 'Lanza', weapon: true }
    ]
  },
  231: maakenBridgeLoot(231, /al registrarlo encuentras/iu),
  280: maakenBridgeLoot(280, /das la vuelta al cuerpo del guardi[aá]n/iu),
  10: { matches: /un hermoso medall[oó]n de [óo]nice/iu, items: [
    { id: 'abismo:10:onice', label: 'Guardar el Medallón de Ónice', item: 'Medallón de Ónice', special: true, unique: true }
  ] },
  350: { matches: /guard[aá]rtela en el cinto/iu, items: [
    { id: 'abismo:350:vashna', item: 'Daga de Vashna', special: true, unique: true, automatic: true }
  ] },
  109: {
    matches: /te apresuras a registrar|lo registras con rapidez/iu,
    items: [
      { id: 'abismo:109:oro', gold: 3, goldLimit: 50 },
      { id: 'abismo:109:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true, replaceWeapon: true, unique: true },
      { id: 'abismo:109:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true, replaceWeapon: true, unique: true }
    ]
  },
  118: {
    matches: /pestillo sobre el que pende un l[aá]tigo/iu,
    items: [{ id: 'abismo:118:latigo', label: 'Guardar el Látigo en la mochila', item: 'Látigo (mochila)', slots: 1, unique: true }]
  },
  152: { matches: /al registrar el cuerpo encuentras los siguientes objetos/iu, items: [
    { id: 'abismo:152:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true },
    { id: 'abismo:152:coronas', gold: 6, goldLimit: 50 },
    { id: 'abismo:152:comidas', label: 'Guardar dos comidas', meals: 2, slots: 2 },
    { id: 'abismo:152:llave', label: 'Guardar la Llave de Bronce', item: 'Llave de Bronce', slots: 1, unique: true }
  ] },
  167: { matches: /descubrir una mochila de minero/iu, items: [
    { id: 'abismo:167:mochila', backpack: true, automatic: true },
    { id: 'abismo:167:comida', meals: 1, slots: 1, automatic: true },
    { id: 'abismo:167:pala', label: 'Guardar una Pala · 2 espacios', item: 'Pala', slots: 2, duplicate: true }
  ] },
  268: { matches: /un concienzudo registro de los dos guardianes/iu, items: [
    { id: 'abismo:268:coronas', gold: 4, goldLimit: 50 },
    { id: 'abismo:268:lanza', label: 'Guardar la Lanza', item: 'Lanza', weapon: true },
    { id: 'abismo:268:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true },
    { id: 'abismo:268:hierro', label: 'Guardar la Llave de Hierro', item: 'Llave de Hierro', slots: 1, unique: true },
    { id: 'abismo:268:bronce', label: 'Guardar la Llave de Bronce', item: 'Llave de Bronce', slots: 1, unique: true },
    { id: 'abismo:268:comidas', label: 'Guardar dos comidas', meals: 2, slots: 2 },
    { id: 'abismo:268:laumspur', label: 'Guardar la Poción de Laumspur', item: 'Poción de Laumspur', slots: 1, duplicate: true }
  ] },
  7: {
    matches: /recuperas un cuerno de combate/iu,
    items: [{ id: 'abismo:7:cuerno', item: 'Cuerno de combate', automatic: true }]
  },
  44: {
    matches: /se descubren 12 coronas de oro y alimento suficiente para 2 comidas/iu,
    items: [{ id: 'abismo:44:oro', label: 'Recoger 12 coronas', gold: 12 },
      { id: 'abismo:44:comidas', label: 'Guardar dos comidas', meals: 2 },
      { id: 'abismo:44:amuleto', label: 'Guardar el amuleto de madera', item: 'Amuleto de madera' }]
  },
  78: {
    matches: /un peque[ñn]o frasco que contiene una poci[oó]n de agua santa/iu,
    items: [{ id: 'abismo:78:agua', label: 'Guardar el frasco de Agua Santa', item: 'Frasco de Agua Santa' }]
  },
  79: {
    matches: /cinco antorchas y una caja de yesca/iu,
    items: [...mineTorches(79, 5),
      { id: 'abismo:79:yescas', label: 'Guardar la Caja de Yescas · 1 espacio', item: 'Caja de Yescas', slots: 1, unique: true }]
  },
  84: {
    matches: /guardas el pergamino en tu mochila/iu,
    items: [{ id: 'abismo:84:pergamino', item: 'Pergamino', special: true, automatic: true }]
  },
  102: {
    matches: /descubres 12 coronas de oro y alimento suficiente para 2 comidas/iu,
    items: [{ id: 'abismo:102:oro', gold: 12, automatic: true },
      { id: 'abismo:102:comidas', meals: 2, automatic: true }]
  },
  123: {
    matches: /seis antorchas y una caja de yescas/iu,
    items: [...mineTorches(123, 6),
      { id: 'abismo:123:yescas', label: 'Guardar la Caja de Yescas · 1 espacio', item: 'Caja de Yescas', slots: 1, unique: true }]
  },
  213: {
    matches: /el pico y la pala ocupan el mismo espacio que dos objetos de la mochila/iu,
    items: [
      { id: 'abismo:213:pico', label: 'Guardar un Pico · 2 espacios', item: 'Pico', slots: 2, duplicate: true },
      { id: 'abismo:213:pala', label: 'Guardar una Pala · 2 espacios', item: 'Pala', slots: 2, duplicate: true },
      { id: 'abismo:213:hacha', label: 'Guardar el Hacha', item: 'Hacha', weapon: true },
      { id: 'abismo:213:antorcha', label: 'Guardar la Antorcha', item: 'Antorcha', slots: 1, duplicate: true },
      { id: 'abismo:213:yesca', label: 'Guardar la Caja de Yescas', item: 'Caja de Yescas', slots: 1, unique: true },
      { id: 'abismo:213:reloj', label: 'Guardar el Reloj de Arena', item: 'Reloj de Arena', slots: 1 }
    ]
  },
  222: {
    matches: /si decides conservar la espada, an[oó]tala como arma/iu,
    items: [{ id: 'abismo:222:espada', label: 'Guardar la espada del capitán', item: 'Espada del capitán', weapon: true }]
  },
  269: {
    matches: /coge una de las palas/iu,
    items: [{ id: 'abismo:269:pala', label: 'Guardar una Pala · 2 espacios', item: 'Pala', slots: 2, duplicate: true }]
  },
  322: {
    matches: /coger un pico o una pala/iu,
    items: ['Pico', 'Pala'].map(item => ({ id: `abismo:322:${item.toLowerCase()}`, label: `Guardar ${item === 'Pico' ? 'un' : 'una'} ${item} · 2 espacios`,
      item, slots: 2, duplicate: true, exclusive: 'abismo:322:herramienta' }))
  }
};

const desiertoVestibuleLoot = {
  matches: /regist(?:ro de|ras) los cad[aá]veres/iu,
  items: [
    { id: 'desierto:vestibulo:coronas', gold: 4, goldLimit: 50 },
    { id: 'desierto:vestibulo:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true },
    { id: 'desierto:vestibulo:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true },
    { id: 'desierto:vestibulo:alether', label: 'Guardar la Poción de Alether', item: 'Poción de Alether', slots: 1, duplicate: true },
    { id: 'desierto:vestibulo:cerbatana', label: 'Guardar la Cerbatana', item: 'Cerbatana', slots: 1 },
    { id: 'desierto:vestibulo:dardo', label: 'Guardar el Dardo Somnífero', item: 'Dardo Somnífero', slots: 1 }
  ]
};

const desiertoTowerFinds = {
  matches: /cuelgan? una cantimplora/iu,
  items: [
    { id: 'desierto:torre:cantimplora', label: 'Guardar la Cantimplora', item: 'Cantimplora de Agua', slots: 1 },
    { id: 'desierto:torre:espadon', label: 'Guardar el Espadón', item: 'Espadón', weapon: true }
  ]
};

const desiertoPharmacy = {
  larnuma: ['Aceite de Larnuma', 3],
  laumspur: ['Poción de Laumspur', 5],
  rendalim: ['Elixir de Rendalim', 7],
  alether: ['Poción de Aléter', 4],
  horca: ['Poción de Arbusto de la Horca', 2],
  tintura: ['Tintura de Hierbas de las Tumbas', 1],
  calacena: ['Tintura de Calacena', 2]
};

function desiertoPharmacyDoses(scene, products) {
  return products.map(id => {
    const [item, price] = desiertoPharmacy[id];
    return { id: 'desierto:' + scene + ':' + id, label: 'Comprar ' + item + ' · ' + price + (price === 1 ? ' corona' : ' coronas'),
      item, gold: -price, slots: 1, duplicate: true, repeatable: true };
  });
}

const desiertoFinds = {
  71: { matches: /conservar la toalla.*2 objetos de la mochila/iu, items: [
    { id: 'desierto:71:toalla', label: 'Guardar la Toalla · 2 espacios', item: 'Toalla', slots: 2, unique: true }
  ] },
  211: { matches: /botella de kourshah, p[aá]gale 5 coronas/iu, items: [
    { id: 'desierto:211:kourshah', label: 'Comprar una botella de Kourshah · 5 coronas', item: 'Botella de Kourshah', gold: -5, slots: 1, duplicate: true }
  ] },
  130: { matches: /arrancas la mascarilla de hierbas/iu, items: [
    { id: 'desierto:130:mascarilla', label: 'Guardar la Mascarilla de Hierbas', item: 'Mascarilla de Hierbas', special: true, unique: true, automatic: true }
  ] },
  100: { matches: /reposan una llave de cobre y un prisma/iu, items: [
    { id: 'desierto:100:llave', label: 'Guardar la Llave de Cobre', item: 'Llave de Cobre', special: true, unique: true },
    { id: 'desierto:100:prisma', label: 'Guardar el Prisma', item: 'Prisma', slots: 1, unique: true }
  ] },
  2: { matches: /en la cajita queda hierba suficiente para una segunda aplicaci[oó]n/iu, items: [
    { id: 'desierto:2:oede', label: 'Guardar la Hierba de Oede', item: 'Hierba de Oede', slots: 1, unique: true,
      incompatible: desiertoOede }
  ] },
  281: { matches: /anota la maza enjoyada en tu carta de acci[oó]n/iu, items: [
    { id: 'desierto:281:maza', label: 'Aceptar la Maza enjoyada', item: 'Maza enjoyada', special: true, unique: true }
  ] },
  388: { matches: /espadas: 5 coronas de oro la pieza/iu, items: [
    { id: 'desierto:388:espada', label: 'Comprar una Espada · 5 coronas', item: 'Espada', gold: -5, weapon: true, repeatable: true },
    { id: 'desierto:388:daga', label: 'Comprar una Daga · 3 coronas', item: 'Daga', gold: -3, weapon: true, repeatable: true },
    { id: 'desierto:388:espadon', label: 'Comprar un Espadón · 9 coronas', item: 'Espadón', gold: -9, weapon: true, repeatable: true }
  ] },
  400: { matches: /cuando alzas el libro sagrado/iu, items: [
    { id: 'desierto:400:libro', item: 'Libro del Magnakai', special: true, unique: true, automatic: true }
  ] },
  207: { matches: /8 coronas de oro y un silbato de lat[oó]n/iu, items: [
    { id: 'desierto:207:coronas', gold: 8, goldLimit: 50 },
    { id: 'desierto:207:silbato', label: 'Guardar el Silbato de latón', item: 'Silbato de latón', slots: 1, unique: true }
  ] },
  255: { matches: /un cubo de cristal negro cae de su bolsillo/iu, items: [
    { id: 'desierto:255:cubo', label: 'Guardar el Cubo de cristal negro', item: 'Cubo de cristal negro', special: true, unique: true }
  ] },
  290: { matches: /descubres en su bolsillo un cubo de cristal negro/iu, items: [
    { id: 'desierto:290:cubo', label: 'Guardar el Cubo de cristal negro', item: 'Cubo de cristal negro', special: true, unique: true }
  ] },
  310: desiertoTowerFinds,
  341: desiertoTowerFinds,
  3: desiertoVestibuleLoot,
  101: desiertoVestibuleLoot,
  35: { matches: /descubres seis mazas/iu, items: [
    { id: 'desierto:35:maza', label: 'Guardar la Maza enjoyada', item: 'Maza enjoyada', special: true, unique: true },
    { id: 'desierto:35:llave', label: 'Guardar la Llave de Cobre', item: 'Llave de Cobre', special: true, unique: true }
  ] },
  52: { matches: /registras su ropa, descubriendo/iu, items: [
    { id: 'desierto:52:coronas', gold: 4, goldLimit: 50 },
    { id: 'desierto:52:llaves', label: 'Guardar las Llaves de Carcelero', item: 'Llaves de Carcelero', special: true, unique: true },
    { id: 'desierto:52:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true },
    { id: 'desierto:52:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true }
  ] },
  67: { matches: /descubres una estaca apoyada/iu, items: [
    { id: 'desierto:67:estaca', label: 'Guardar la Estaca', item: 'Estaca', weapon: true }
  ] },
  111: { matches: /descubres 3 coronas de oro y una llave de cobre/iu, items: [
    { id: 'desierto:111:coronas', gold: 3, goldLimit: 50 },
    { id: 'desierto:111:llave', label: 'Guardar la Llave de Cobre', item: 'Llave de Cobre', special: true, unique: true }
  ] },
  27: { matches: /poci[oó]n de laumspur.+5 coronas/iu,
    items: desiertoPharmacyDoses('27', ['larnuma', 'laumspur', 'rendalim']) },
  56: { matches: /el estuche contiene un jakan/iu,
    items: [{ id: 'desierto:56:jakan', label: 'Guardar el Jakan', item: 'Jakan', weapon: true }] },
  102: { matches: /registro concienzudo de los cad[aá]veres/iu, items: [
    { id: 'desierto:102:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true },
    { id: 'desierto:102:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true },
    { id: 'desierto:102:martillo', label: 'Guardar el Martillo de Guerra', item: 'Martillo de Guerra', weapon: true },
    { id: 'desierto:102:coronas', gold: 6, goldLimit: 50 },
    { id: 'desierto:102:llaves', label: 'Guardar las Llaves de Carcelero', item: 'Llaves de Carcelero', special: true, unique: true }
  ] },
  131: { matches: /poci[oó]n curativa de laumspur/iu,
    items: [
      { id: 'desierto:131:peine', label: 'Guardar el Peine de Plata', item: 'Peine de Plata', slots: 1, unique: true },
      { id: 'desierto:131:reloj', label: 'Guardar el Reloj de Arena', item: 'Reloj de Arena', slots: 1, unique: true },
      { id: 'desierto:131:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true },
      { id: 'desierto:131:laumspur', label: 'Guardar la Poción Curativa de Laumspur', item: desiertoBattleLaumspur, slots: 1, duplicate: true },
      { id: 'desierto:131:prisma', label: 'Guardar el Prisma', item: 'Prisma', slots: 1, unique: true },
      ...[1, 2, 3].map(number => ({ id: 'desierto:131:comida:' + number, label: 'Guardar una Comida', meals: 1, slots: 1,
        afterFind: number > 1 ? 'desierto:131:comida:' + (number - 1) : null }))
    ] },
  154: { matches: /poci[oó]n de laumspur.+5 coronas/iu,
    items: desiertoPharmacyDoses('154', ['alether', 'horca', 'laumspur', 'larnuma', 'tintura', 'calacena']) },
  182: { matches: /reposan una lanza y un espad[oó]n/iu, items: [
    { id: 'desierto:182:lanza', label: 'Guardar la Lanza', item: 'Lanza', weapon: true },
    { id: 'desierto:182:espadon', label: 'Guardar el Espadón', item: 'Espadón', weapon: true }
  ] },
  169: { matches: /puesto que exhibe bandas negras/iu,
    items: [{ id: 'desierto:169:banda', label: 'Comprar Banda negra · 2 coronas', item: 'Banda negra', gold: -2, special: true, unique: true, incompatible: /^brazalete negro$/iu }] }
};

const brolLootPrefix = 'torgar:271:';
const brolArrows = 11;
const brolStock = [
  ['Espada', 2], ['Carcaj', 3], ['Daga', 2], ['Arco', 3], ['Hacha', 2], ['Maza', 1], ['Espadón', 1]
].flatMap(([item, stock], index) => Array.from({ length: stock }, (_, unit) => {
  const key = brolLootPrefix + 'equipo:' + index + ':';
  const quiver = item === 'Carcaj';
  const article = /^(?:Espada|Daga|Maza)$/u.test(item) ? 'la' : 'el';
  return { id: key + unit, label: 'Guardar ' + article + ' ' + item, item, duplicate: true, exclusive: key + unit + ':cupo',
    ...(quiver ? { special: true, emptyQuiver: true } : { weapon: true, replaceWeapon: true }),
    ...(unit ? { afterFind: key + (unit - 1) + ':cupo' } : {}) };
}));

const torgarFinds = {
  271: {
    matches: /identifica como zagganozodes/iu,
    arrows: brolArrows,
    items: [
      ...brolStock,
      { id: brolLootPrefix + 'coronas', gold: 4, goldLimit: 50 },
      ...[4, 3, 2, 1].map(quantity => ({
        id: brolLootPrefix + 'comida:' + quantity, exclusive: brolLootPrefix + 'comida',
        label: quantity === 1 ? 'Guardar una Comida' : `Guardar ${quantity} Comidas`,
        meals: quantity, slots: quantity
      }))
    ]
  },
  277: {
    matches: /alimentos suficientes para tres comidas/iu,
    items: [
      { id: 'torgar:277:espadon', label: 'Guardar el Espadón', item: 'Espadón', weapon: true, replaceWeapon: true },
      { id: 'torgar:277:hacha', label: 'Guardar el Hacha', item: 'Hacha', weapon: true, replaceWeapon: true },
      { id: 'torgar:277:agua', label: 'Guardar la Botella de Agua', item: 'Botella de Agua', slots: 1, unique: true },
      { id: 'torgar:277:antorcha', label: 'Guardar la Antorcha', item: 'Antorcha', slots: 1, unique: true },
      { id: 'torgar:277:manta', label: 'Guardar la Manta', item: 'Manta', slots: 1, unique: true },
      ...[3, 2, 1].map(quantity => ({
        id: 'torgar:277:comida:' + quantity, exclusive: 'torgar:277:comida',
        label: quantity === 1 ? 'Guardar una Comida' : `Guardar ${quantity} Comidas`,
        meals: quantity, slots: quantity
      }))
    ]
  },
  296: {
    matches: /vuelves boca abajo al drakkar muerto y abres su mochila/iu,
    arrows: 3,
    items: [
      { id: 'torgar:296:espada', label: 'Guardar la Espada', item: 'Espada', weapon: true, replaceWeapon: true },
      { id: 'torgar:296:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true, replaceWeapon: true },
      { id: 'torgar:296:arco', label: 'Guardar el Arco', item: 'Arco', weapon: true, replaceWeapon: true },
      { id: 'torgar:296:manta', label: 'Guardar la Manta', item: 'Manta', slots: 1, unique: true },
      { id: 'torgar:296:carcaj', label: 'Guardar el Carcaj', item: 'Carcaj', emptyQuiver: true, special: true, duplicate: true },
      { id: 'torgar:296:coronas', gold: 4, goldLimit: 50 }
    ]
  },
  79: {
    matches: /pone una medalla en tu mano/iu,
    items: [{ id: 'torgar:79:medalla', label: 'Guardar la Medalla de Luomi', item: 'Medalla', special: true, unique: true }]
  },
  217: {
    matches: /conservar este cuerno de gorodon/iu,
    items: [{ id: 'torgar:217:cuerno', label: 'Guardar el Cuerno de Gorodon', item: 'Cuerno de Gorodon', special: true, unique: true }]
  },
  177: {
    matches: /llave negra.*objeto especial/iu,
    items: [
      { id: 'torgar:177:llave', label: 'Guardar la Llave Negra', item: 'Llave Negra', special: true, unique: true },
      { id: 'torgar:177:coronas', gold: 20, goldLimit: 50 },
      { id: 'torgar:177:daga', label: 'Guardar la Daga', item: 'Daga', weapon: true, replaceWeapon: true, exclusive: 'torgar:177:daga' }
    ]
  },
  146: {
    matches: /truchas moteadas para 5 comidas/iu,
    items: [5, 4, 3, 2, 1].map(quantity => ({
      id: 'torgar:146:truchas:' + quantity, exclusive: 'torgar:146:truchas',
      label: quantity === 1 ? 'Guardar trucha para una Comida' : `Guardar truchas para ${quantity} Comidas`,
      meals: quantity, slots: quantity
    }))
  },
  145: {
    matches: /\b9 coronas de oro\b/iu,
    items: [
      { id: 'torgar:145:coronas', gold: 9, goldLimit: 50 },
      { id: 'torgar:145:latigo', label: 'Guardar el Látigo', item: 'Látigo', special: true, unique: true },
      { id: 'torgar:145:antorcha', label: 'Guardar la Antorcha', item: 'Antorcha', slots: 1, unique: true },
      { id: 'torgar:145:chisquero', label: 'Guardar el Chisquero', item: 'Chisquero', slots: 1, unique: true },
      { id: 'torgar:145:agua', label: 'Guardar la Botella de Agua', item: 'Botella de Agua', slots: 1, unique: true }
    ]
  },
  276: {
    matches: /cada comida de laumwort te devuelve 2 puntos de resistencia.*suficiente para 3 comidas/iu,
    items: [1, 2, 3].flatMap(number => {
      const exclusive = 'torgar:276:laumwort:' + number;
      const afterFind = number > 1 ? 'torgar:276:laumwort:' + (number - 1) : null;
      return [
        { id: exclusive + ':guardar', label: 'Guardar una Comida de Laumwort', meals: 1, mealLabel: 'Comida de Laumwort',
          slots: 1, enduranceRequired: true, exclusive, afterFind },
        { id: exclusive + ':comer', label: 'Comer Laumwort', heal: 2, exclusive, afterFind }
      ];
    })
  }
};

export function applyTorgarBrolLoss(book, run) {
  if (book.id !== 'ls-10' || book.mode !== 'manual' || run.torgarBrolLossTurn === run.turn ||
      !['43', '265'].includes(run.scene)) return run;
  const sweptDownstream = run.scene === '265';
  const text = book.scenes[run.scene]?.text ?? [];
  if (!text.some(line => sweptDownstream ? /cuarta, quinta y sexta.*la mitad del contenido de tu bolsa/iu.test(line) :
    /borra el objeto que hayas marcado como segundo.*mochila/iu.test(line))) return run;
  const slots = sweptDownstream ? [4, 5, 6] : [2];
  return { ...run, torgarBrolLossTurn: run.turn,
    inventory: run.backpackLost ? run.inventory : loseBackpackPositions(run.inventory, slots),
    gold: sweptDownstream ? Math.ceil(run.gold / 2) : run.gold };
}

export function applyTorgarFall(book, run) {
  if (book.id !== 'ls-10' || book.mode !== 'manual' || run.scene !== '340' || run.torgarFall?.turn === run.turn) return run;
  const text = book.scenes[run.scene]?.text ?? [];
  if (!text.some(line => /pierdes 4 puntos de resistencia/iu.test(line)) ||
      !text.some(line => /segunda, tercera, quinta y s[eé]ptima.*mochila/iu.test(line)) ||
      !text.some(line => /la mitad de lo que contuviera tu bolsa y el objeto especial/iu.test(line))) return run;
  const endurance = Math.max(0, run.endurance - 4);
  const inventory = endurance && !run.backpackLost ? loseBackpackPositions(run.inventory, [2, 3, 5, 7]) : run.inventory;
  const gold = endurance ? run.gold - Math.floor(run.gold / 2) : run.gold;
  return { ...run, endurance, inventory, gold,
    torgarFall: { turn: run.turn, specialPending: Boolean(endurance && specialObjects(inventory).length) } };
}

export function torgarFallOptions(book, run) {
  return book.id === 'ls-10' && book.mode === 'manual' && run.scene === '340' && run.endurance > 0 &&
    run.torgarFall?.turn === run.turn && run.torgarFall.specialPending ? specialObjects(run.inventory) : [];
}

export function discardTorgarFallObject(book, run, index) {
  if (!torgarFallOptions(book, run).some(option => option.index === index)) return run;
  return { ...run, inventory: removeSpecialObject(run.inventory, index), torgarFall: { turn: run.turn, specialPending: false } };
}

const tiempoPackLosses = {
  73: { slots: [2, 4], text: /la mitad de las comidas.*puestos segundo y cuarto/iu },
  179: { slots: [3, 4, 5], text: /objetos de la mochila.*n[uú]meros tres, cuatro y cinco/iu },
  338: { slots: [1, 3], text: /objeto especial que prefieras.*n[uú]meros uno y tres/iu }
};

export function applyTiempoPackLoss(book, run) {
  if (book.id !== 'ls-11' || book.mode !== 'manual' || run.tiempoPackLoss?.turn === run.turn) return run;
  const loss = tiempoPackLosses[run.scene];
  if (!loss || !book.scenes[run.scene]?.text.some(line => loss.text.test(line))) return run;
  const pack = loseBackpackPositions(run.inventory, loss.slots);
  let mealsToLose = run.scene === '73' ? Math.floor(run.inventory.reduce((total, item) => total + mealCount(item), 0) / 2) : 0;
  const inventory = pack.flatMap(item => {
    const removed = Math.min(mealCount(item), mealsToLose);
    mealsToLose -= removed;
    return removed ? removeMealUnits(item, removed) ?? [] : [item];
  });
  return { ...run, inventory, tiempoPackLoss: {
    turn: run.turn, specialPending: run.scene === '338' && specialObjects(inventory).length > 0
  } };
}

export function tiempoPackLossOptions(book, run) {
  return book.id === 'ls-11' && book.mode === 'manual' && run.scene === '338' && run.endurance > 0 &&
    run.tiempoPackLoss?.turn === run.turn && run.tiempoPackLoss.specialPending ? specialObjects(run.inventory) : [];
}

export function discardTiempoPackObject(book, run, index) {
  if (!tiempoPackLossOptions(book, run).some(option => option.index === index)) return run;
  return { ...run, inventory: removeSpecialObject(run.inventory, index), tiempoPackLoss: { turn: run.turn, specialPending: false } };
}

const broninFind = { id: 'taunor:martillo-bronin', label: 'Guardar el ' + broninHammer, item: broninHammer,
  weapon: true, replaceWeapon: true, exclusive: 'taunor:hallazgo-bronin' };
const broninChamber = { matches: /(?:conservar|guardar) (?:este |el )?martillo de guerra de bronin/iu, items: [broninFind] };
const amoryPassFind = {
  matches: /te guardas el cess en el bolsillo/iu,
  items: [{ id: 'amory:cess', item: 'Cess', special: true, automatic: true, incompatible: amoryPass }]
};
function luyenStock(section, products, duplicate = false) {
  return products.map(([item, price], index) => ({
    id: `luyen:${section}:${index}`, label: `Comprar ${item} · ${price} coronas`,
    item, gold: -price, slots: 1, duplicate, unique: !duplicate
  }));
}

const taunorFinds = {
  76: {
    matches: /necesitas 2 coronas de oro como m[ií]nimo/iu,
    resale: { Espada: 3, Daga: 1, Espadón: 6, Espadín: 2, Maza: 3, 'Anillo de Rubíes': 10,
      'Martillo de guerra': 5, Lanza: 4, Hacha: 2, Arco: 5, Estaca: 2, 'Broche de Plata': 7 },
    items: []
  },
  307: {
    matches: /cada hogaza de pan cuesta 2 coronas de oro/iu,
    items: [{ id: 'varetta:307:pan', label: 'Guardar una hogaza para después · 2 coronas',
      meals: 1, gold: -2, slots: 1, enduranceRequired: true, repeatable: true }]
  },
  157: {
    matches: /pan suficiente para 2 comidas/iu,
    items: [{ id: 'denka:157:comidas', label: 'Guardar pan para 2 comidas', meals: 2, slots: 2 }]
  },
  2: {
    matches: /puedes comprar cualquiera de esas pociones/iu,
    items: luyenStock('2', [
      ['Poción de Laumspur', 5], ['Poción de Arbusto de la Horca', 2], ['Elixir de Rendalim', 7],
      ['Poción de Aléter', 4], ['Concentrado de Hierba de las Tumbas', 4]
    ], true)
  },
  98: {
    matches: /el due[ñn]o de la tienda te comprar[aá] las armas/iu,
    shop: { 'Espadón': 7, Daga: 2, 'Espadín': 3, 'Martillo de guerra': 6, Lanza: 5, Maza: 4,
      Hacha: 3, Arco: 7, Estaca: 3, Espada: 4 },
    shopDuplicates: true,
    arrowTrade: true,
    items: []
  },
  275: {
    matches: /los mapas son objetos de la mochila/iu,
    items: luyenStock('275', [['Mapa de Sommerlund', 5], [tekaroMap, 4], ['Mapa de Luyen', 3]])
  },
  ...Object.fromEntries([65, 106, 112, 190, 246].map(section => {
    const draw = `taunor:${section}:agua`;
    return [section, {
      matches: /agua de taunor.*(?:resistencia|guardarla)/iu,
      items: [
        { id: draw + ':beber', label: 'Beber el Agua de Taunor', heal: 6, exclusive: draw },
        { id: draw + ':guardar', label: 'Guardar el Agua de Taunor', item: 'Agua de Taunor',
          slots: 1, unique: true, exclusive: draw }
      ]
    }];
  })),
  3: {
    matches: /quedarte con la antorcha/iu,
    items: [{ id: 'taunor:3:antorcha', label: 'Guardar la Antorcha', item: 'Antorcha', slots: 1, unique: true }]
  },
  8: {
    matches: /poci[oó]n de laumspur.*restablecer 3 puntos/iu,
    items: [
      { id: 'chanda:8:oro', gold: 10, goldLimit: 50 },
      { id: 'chanda:8:beber', label: 'Beber la Poción de Laumspur · +3 resistencia', heal: 3,
        exclusive: 'chanda:8:laumspur' },
      { id: 'chanda:8:guardar', label: 'Guardar la Poción de Laumspur · +3 resistencia',
        item: 'Poción de Laumspur (3 puntos)', slots: 1, duplicate: true, exclusive: 'chanda:8:laumspur' },
      { id: 'chanda:8:mapa', label: 'Guardar el Mapa de Varetta', item: 'Mapa de Varetta', special: true, unique: true }
    ]
  },
  16: {
    matches: /desenrollas el mapa de varetta/iu,
    items: [{ id: 'varetta:16:mapa', label: 'Guardar el Mapa de Varetta', item: 'Mapa de Varetta',
      special: true, unique: true, automatic: true }]
  },
  48: {
    matches: /5 coronas de oro y un mapa de tekaro/iu,
    items: [
      { id: 'quarlen:48:oro', gold: 5, goldLimit: 50 },
      { id: 'quarlen:48:mapa', label: 'Guardar el Mapa de Tekaro', item: tekaroMap, slots: 1, unique: true }
    ]
  },
  193: {
    matches: /recoges el mapa de varetta/iu,
    items: [{ id: 'varetta:193:mapa', item: 'Mapa de Varetta', special: true, unique: true, automatic: true }]
  },
  145: {
    matches: /12 coronas de oro y un anillo de rub[ií]es/iu,
    items: [
      { id: 'quarlen:145:oro', gold: 12, goldLimit: 50 },
      { id: 'quarlen:145:anillo', label: 'Guardar el Anillo de Rubíes', item: 'Anillo de Rubíes', special: true, unique: true }
    ]
  },
  40: {
    matches: /encuentras 27 coronas de oro, una botella de vino y un espejo/iu,
    items: [
      { id: 'soren:40:oro', gold: 27, goldLimit: 50 },
      { id: 'soren:40:vino', label: 'Guardar la Botella de Vino', item: 'Botella de Vino', slots: 1, unique: true },
      { id: 'soren:40:espejo', label: 'Guardar el Espejo', item: 'Espejo', slots: 1, unique: true }
    ]
  },
  88: {
    matches: /tu r[aá]pida victoria sobre los ladrones te proporciona 5 coronas de oro/iu,
    items: [{ id: 'varetta:88:oro', gold: 5, goldLimit: 50, automatic: true }]
  },
  109: {
    matches: /si a[uú]n no tienes un mapa de tekaro, guarda [eé]ste/iu,
    backpackReward: true,
    items: [{ id: 'rhem:109:mapa', item: tekaroMap, slots: 1, unique: true, automatic: true }]
  },
  111: {
    matches: /poci[oó]n suficiente para restablecer 4 puntos perdidos de resistencia/iu,
    items: [
      { id: 'kazonara:111:beber', label: 'Beber la Poción de Laumspur', heal: 4, exclusive: 'kazonara:111:laumspur' },
      { id: 'kazonara:111:guardar', label: 'Guardar la Poción de Laumspur', item: 'Poción de Laumspur',
        slots: 1, duplicate: true, exclusive: 'kazonara:111:laumspur' }
    ]
  },
  123: {
    matches: /pu[ñn]ado de frutos de al[eé]th?er cuesta 3 coronas de oro/iu,
    items: [1, 2, 3].map(number => ({
      id: 'varetta:123:aleter:' + number,
      afterFind: number > 1 ? 'varetta:123:aleter:' + (number - 1) : null,
      label: 'Comprar un puñado de ' + aletherFruitName + ' · 3 coronas',
      aletherFruit: 1, gold: -3, slots: 1, enduranceRequired: true
    }))
  },
  139: {
    matches: /examinas el broche de plata y decides quedarte con [eé]l/iu,
    items: [{ id: 'taunor:139:broche', label: 'Guardar el Broche de Plata', item: 'Broche de Plata',
      special: true, automatic: true }]
  },
  160: amoryPassFind,
  304: amoryPassFind,
  158: {
    matches: /guardas la peque[ñn]a llave de plata que gwynian te ha dado/iu,
    items: [
      { id: 'varetta:158:llave', item: tekaroCryptKey, special: true, automatic: true, incompatible: tekaroCryptKeyPattern },
      { id: 'varetta:158:silbato', label: 'Guardar el Silbato de Metal', item: 'Silbato de Metal', slots: 1, unique: true },
      { id: 'varetta:158:cuerda', label: 'Guardar la Cuerda', item: 'Cuerda', slots: 1, unique: true },
      ...[1, 2, 3].map(number => ({
        id: 'varetta:158:comida:' + number,
        afterFind: number > 1 ? 'varetta:158:comida:' + (number - 1) : null,
        label: 'Guardar una ración', meals: 1, slots: 1
      })),
      ...['Estaca', 'Maza', 'Espadín'].map(item => ({
        id: 'varetta:158:' + item, label: 'Guardar ' + (item === 'Espadín' ? 'el ' : 'la ') + item,
        item, weapon: true, replaceWeapon: true,
        exclusive: 'varetta:158:arma:' + item
      }))
    ]
  },
  207: broninChamber,
  276: broninChamber
};

const ookorLootPrefix = 'tiempo:203:';
const ookorWeapons = [['Lanza', 6], ['Espada', 2], ['Hacha', 1]].flatMap(([item, stock]) =>
  Array.from({ length: stock }, (_, index) => {
    const key = ookorLootPrefix + item.toLowerCase() + ':';
    return { id: key + index, label: 'Guardar ' + (item === 'Hacha' ? 'el ' : 'la ') + item,
      item, weapon: true, replaceWeapon: true, duplicate: true, exclusive: key + index + ':recogida', enduranceRequired: true,
      ...(index ? { afterFind: key + (index - 1) + ':recogida' } : {}) };
  }));

const tiempoJetuFind = {
  matches: /si deseas recoger un pu[ñn]ado de (?:esas|estas) esporas/iu,
  items: [{ id: 'tiempo:jetu', label: 'Guardar Esporas Jetu', item: 'Esporas Jetu', slots: 1, unique: true }]
};

const tiempoFinds = {
  5: {
    matches: /excedente alimenticio equivalente a 3 comidas/iu,
    items: [1, 2, 3].map(meals => ({ id: 'tiempo:5:comidas:' + meals,
      label: meals === 1 ? 'Guardar una comida' : 'Guardar ' + meals + ' comidas',
      meals, slots: meals, enduranceRequired: true, exclusive: 'tiempo:5:comidas' }))
  },
  7: {
    matches: /espad[oó]n de coraz[oó]n de hierro.*objeto especial/iu,
    specialReward: true,
    items: [{ id: 'tiempo:7:espadon', label: 'Guardar el Espadón de Corazón de Hierro',
      item: 'Espadón de Corazón de Hierro', special: true, unique: true, enduranceRequired: true }]
  },
  36: tiempoJetuFind,
  121: tiempoJetuFind,
  146: {
    matches: /hongos del [aá]rbol de baylon.*objeto de la mochila/iu,
    items: [{ id: 'tiempo:146:hongos', label: 'Guardar los Hongos del Árbol de Baylon',
      item: 'Hongos del Árbol de Baylon', slots: 1, unique: true, enduranceRequired: true }]
  },
  261: {
    matches: /si deseas quedarte con este frasco de plata/iu,
    backpackReward: true,
    items: [{ id: 'tiempo:261:frasco', label: 'Guardar el Frasco de Plata',
      item: 'Frasco de Plata · 2 tragos', slots: 1, enduranceRequired: true, exclusive: 'tiempo:261:frasco' }]
  },
  277: tiempoJetuFind,
  267: {
    matches: /la tienda rebosa de armas y provisiones/iu,
    arrows: 6,
    items: [
      ...['Espada', 'Lanza', 'Maza', 'Daga', 'Arco', 'Estaca', 'Espadín'].map(item => {
        const id = 'tiempo:267:' + item.toLowerCase();
        return { id, exclusive: id, label: 'Guardar ' + item, item, weapon: true, replaceWeapon: true };
      }),
      { id: 'tiempo:267:carcaj', label: 'Guardar el Carcaj', item: 'Carcaj', emptyQuiver: true, special: true, unique: true },
      { id: 'tiempo:267:mochila', label: 'Recoger la Mochila', backpack: true }
    ]
  },
  18: {
    matches: /si deseas conservar este talism[aá]n ookor/iu,
    items: [{ id: 'tiempo:18:talisman', label: 'Guardar el Talismán Ookor', item: 'Talismán Ookor',
      special: true, unique: true }]
  },
  119: {
    matches: /ha quedado bastante para una comida/iu,
    items: [{ id: 'tiempo:119:comida', label: 'Guardar la comida de Yanis · +3 resistencia al comer',
      item: yanisMeal, slots: 1, unique: true }]
  },
  129: {
    matches: /cada comida de senaras te devolver[aá] 3 puntos de resistencia/iu,
    items: [{ id: 'tiempo:129:senaras', label: 'Guardar una comida de Senaras', meals: 1,
      mealLabel: 'Comida de Senaras', slots: 1, enduranceRequired: true, repeatable: true }]
  },
  203: {
    matches: /descubres los siguientes objetos que pueden serte [uú]tiles/iu,
    items: [
      ...ookorWeapons,
      ...Array.from({ length: 3 }, (_, index) => ({
        id: ookorLootPrefix + 'comida:' + index, label: 'Guardar una comida', meals: 1, slots: 1, enduranceRequired: true,
        ...(index ? { afterFind: ookorLootPrefix + 'comida:' + (index - 1) } : {})
      })),
      { id: ookorLootPrefix + 'caracola', label: 'Guardar la Caracola', item: 'Caracola', slots: 1, enduranceRequired: true }
    ]
  },
  210: {
    matches: /te entrega un sello de obsidiana/iu,
    specialReward: true,
    items: [{ id: 'tiempo:210:sello', item: 'Sello de Obsidiana', special: true, unique: true, automatic: true }]
  },
  231: {
    matches: /encuentras bajo los almohadones una daga yoacor/iu,
    items: [{ id: 'tiempo:231:espada', label: 'Guardar la daga como Espada', item: 'Espada',
      weapon: true, replaceWeapon: true, unique: true, exclusive: 'tiempo:231:espada' }]
  },
  233: {
    matches: /extrae un mapa que pone en tu mano/iu,
    specialReward: true,
    items: [{ id: 'tiempo:233:mapa', item: 'Mapa de Serocca', special: true, unique: true, automatic: true }]
  }
};

function argazadSupplies(section, weapons, arrows, kikas, matches) {
  const prefix = 'senores:' + section + ':';
  return { matches, arrows, items: [
    ...weapons.map(item => ({ id: prefix + item.toLowerCase(), label: 'Guardar ' + item, item,
      weapon: true, replaceWeapon: true, exclusive: prefix + item.toLowerCase() })),
    { id: prefix + 'carcaj', label: 'Guardar el Carcaj', item: 'Carcaj', emptyQuiver: true, special: true, unique: true },
    { id: prefix + 'kikas', label: 'Recoger ' + kikas + ' Kikas', kikas, enduranceRequired: true }
  ] };
}

function rooftopSentinelFinds(matches) {
  const prefix = 'senores:tejado:';
  return { matches, items: [
    ...['Lanza', 'Hacha', 'Daga'].map(item => ({ id: prefix + item.toLowerCase(), label: 'Guardar ' + item,
      item, weapon: true, replaceWeapon: true, exclusive: prefix + item.toLowerCase() })),
    ...['Botella de Vino', 'Tabaquera', 'Pipa', 'Llave de Hierro'].map(item =>
      ({ id: prefix + item.toLowerCase(), label: 'Guardar ' + item, item, slots: 1, unique: true })),
    { id: prefix + 'kikas', label: 'Recoger 60 Kikas', kikas: 60, enduranceRequired: true },
    { id: prefix + 'comida', label: 'Guardar una comida', meals: 1, slots: 1 }
  ] };
}

const senoresFinds = {
  246: {
    matches: /todo lo que obtienes es una llave negra/iu,
    items: [{ id: 'senores:246:llave', item: 'Llave Negra (mochila)', label: 'Guardar Llave Negra', slots: 1, unique: true }]
  },
  228: {
    matches: /registras sus bolsillos y mochilas/iu,
    items: [
      ...['Espada', 'Hacha', 'Espada corta'].map(item => ({
        id: 'senores:228:' + item.toLowerCase(), label: 'Guardar ' + item, item, weapon: true, replaceWeapon: true
      })),
      { id: 'senores:228:kikas', label: 'Recoger 40 Kikas', kikas: 40 },
      { id: 'senores:228:manta', item: 'Manta', slots: 1, unique: true },
      { id: 'senores:228:llave', item: 'Llave Negra', special: true, unique: true }
    ]
  },
  179: {
    matches: /identificas el cubo negro como un cristal de poder/iu,
    items: [{ id: 'senores:vladoka:cubo', label: 'Guardar el Cubo Negro', item: 'Cubo Negro', slots: 1, unique: true }]
  },
  308: {
    matches: /contienen dos objetos: una llave negra y un cubo negro/iu,
    items: [
      { id: 'senores:vladoka:llave', label: 'Guardar la Llave Negra', item: 'Llave Negra', slots: 1, unique: true },
      { id: 'senores:vladoka:cubo', label: 'Guardar el Cubo Negro', item: 'Cubo Negro', slots: 1, unique: true }
    ]
  },
  187: {
    matches: /zejar-dulaga, una flecha venenosa/iu,
    zejarArrow: true,
    items: []
  },
  240: {
    matches: /quedarte con helshezag.*objeto especial/iu,
    items: [{ id: 'senores:240:helshezag', item: 'Helshezag', special: true, unique: true }]
  },
  52: {
    matches: /volteas el cad[aá]ver del giak y lo registras/iu,
    items: [
      { id: 'senores:52:espada', item: 'Espada corta', weapon: true, replaceWeapon: true },
      { id: 'senores:52:daga', item: 'Daga', weapon: true, replaceWeapon: true },
      { id: 'senores:52:kikas', label: 'Recoger 20 Kikas', kikas: 20 },
      { id: 'senores:52:cuerda', item: 'Cuerda', slots: 1, unique: true }
    ]
  },
  322: {
    matches: /registras r[aá]pidamente los cuerpos/iu,
    items: [
      ...[1, 2, 3].map(number => ({ id: 'senores:322:espada:' + number, label: 'Guardar la espada ' + number,
        item: 'Espada', weapon: true, replaceWeapon: true, duplicate: true })),
      { id: 'senores:322:daga', item: 'Daga', weapon: true, replaceWeapon: true },
      { id: 'senores:322:pipa', item: 'Pipa', slots: 1, unique: true },
      { id: 'senores:322:kikas', label: 'Recoger 40 Kikas', kikas: 40 },
      { id: 'senores:322:latigo', item: 'Látigo (mochila)', slots: 1, unique: true }
    ]
  },
  139: rooftopSentinelFinds(/registras su cuerpo con rapidez/iu),
  310: rooftopSentinelFinds(/un registro r[aá]pido de su cad[aá]ver/iu),
  79: argazadSupplies(79, ['Espada', 'Daga', 'Arco'], 4, 30, /descubres varios objetos que pueden serte [uú]tiles/iu),
  271: argazadSupplies(271, ['Espada', 'Hacha', 'Espadón', 'Arco', 'Daga', 'Maza'], 6, 400, /examinas otra vez las cajas del carro/iu),
  166: {
    matches: /anota el cristal explosivo.*objeto especial/iu,
    specialReward: true,
    items: [{ id: 'senores:166:cristal', item: 'Cristal Explosivo', special: true, unique: true, automatic: true }]
  },
  93: {
    matches: /suficiente para 10 comidas.*comida de gnallia te restablecer[aá] 2 puntos/iu,
    items: Array.from({ length: 10 }, (_, index) => {
      const exclusive = 'senores:93:gnallia:' + (index + 1);
      const afterFind = index ? 'senores:93:gnallia:' + index : null;
      return [
        { id: exclusive + ':guardar', label: 'Guardar una Comida de Gnallia', meals: 1, mealLabel: 'Comida de Gnallia',
          slots: 1, enduranceRequired: true, exclusive, afterFind },
        { id: exclusive + ':comer', label: 'Comer Gnallia', heal: 2, exclusive, afterFind }
      ];
    }).flat()
  }
};

function eligibleFinds(book, run) {
  const volume = book.id === 'ls-1' ? finds : book.id === 'ls-2' ? fuegoFinds :
    book.id === 'ls-3' ? kalteFinds : book.id === 'ls-4' ? abismoFinds : book.id === 'ls-5' ? desiertoFinds :
      book.id === 'ls-6' ? taunorFinds : book.id === 'ls-7' ? castilloFinds :
      book.id === 'ls-8' ? junglaFinds : book.id === 'ls-9' ? calderoFinds : book.id === 'ls-10' ? torgarFinds :
        book.id === 'ls-11' ? tiempoFinds : book.id === 'ls-12' ? senoresFinds : null;
  const scene = volume && Object.hasOwn(volume, run.scene) ? volume[run.scene] : null;
  if (volume === kalteFinds && run.scene === '223' && !kalteSledSuppliesPending(book, run)) return [];
  if (book.mode !== 'manual' || !scene ||
      !book.scenes[run.scene]?.text.some(text => scene.matches.test(text))) return [];
  if (volume === senoresFinds && run.scene === '308' &&
      run.disciplines?.some(name => /^adivinaci[oó]n$/iu.test(name.trim()))) return [];
  if (scene.maxItems && scene.items.filter(item => run.collectedFinds?.includes(item.id)).length >= scene.maxItems) return [];
  const weapons = run.inventory.filter(volume === desiertoFinds ? isDesiertoWeapon : item => isWeapon(item) &&
    (volume !== castilloFinds && volume !== taunorFinds || !/^espada (?:del sol|de sommer)$/iu.test(item.trim())) &&
    (volume !== taunorFinds || !/^arco de (?:plata de duadon|roble y plata)$/iu.test(item.trim())));
  const offers = scene.resale ? resaleFinds(scene.resale, run, 0) : volume === desiertoFinds ? scene.items.filter(find => find.repeatable || !run.collectedFinds?.includes(find.id)).map(find =>
    find.item && isDesiertoWeapon(find.item) ? { ...find, weapon: true, replaceWeapon: true,
      ...(!find.repeatable ? { exclusive: find.exclusive ?? find.id + ':unico' } : {}) } : find) : scene.items;
  const replacements = weapons.length === 2 ? offers.filter(find => find.replaceWeapon).flatMap(find =>
    [...new Set(weapons)].map(item => ({ ...find, id: find.id + ':cambio:' + item,
      label: 'Dejar ' + item + ' y ' + find.label.replace(/^(?:Guardar|Aceptar|Comprar)/u, verb => verb.toLocaleLowerCase('es')), trade: item }))) : [];
  const slots = volume === kalteFinds ? kalteBackpackSlots(run.inventory) : volume === abismoFinds ? abismoBackpackSlots(run.inventory) :
    volume === desiertoFinds || volume === castilloFinds || volume === junglaFinds || volume === calderoFinds ||
    volume === torgarFinds || volume === taunorFinds || volume === tiempoFinds || volume === senoresFinds ? backpackSlots(run.inventory) : 0;
  const trades = scene.barter && book.scenes[run.scene].text.some(text => scene.barter.matches.test(text))
    ? weapons.map((item, index) => ({ id: `${run.scene}:trueque:${index}`, exclusive: `${run.scene}:trueque`,
      label: `Cambiar ${item} por el martillo`, item: scene.barter.item, weapon: true, trade: item })) : [];
  const limitedSpecialObjects = volume === junglaFinds || volume === calderoFinds || volume === torgarFinds ||
    volume === tiempoFinds || volume === senoresFinds;
  const special = limitedSpecialObjects ? specialObjects(run.inventory) : [];
  const specialCount = special.reduce((count, item) => count + item.count, 0);
  const lunas = 4 * run.gold + (run.junglaMoons ?? 0);
  const quivers = run.inventory.filter(item => /^carcaj$/iu.test(item.trim())).length;
  const arrowTrade = [];
  if (scene.arrowTrade && quivers) {
    const quantity = arrowsInQuiver(run.inventory);
    if (quantity + 2 <= 6 * quivers) arrowTrade.push({
      id: 'luyen:98:comprar-flechas', label: 'Comprar dos flechas · 1 corona', gold: -1, quiverArrows: 2, repeatable: true
    });
    if (quantity >= 4 && run.gold < 50) arrowTrade.push({
      id: 'luyen:98:vender-flechas', label: 'Vender cuatro flechas · +1 corona', gold: 1, quiverArrows: -4, repeatable: true
    });
  }
  const supplyArrowOffers = [];
  if ((volume === torgarFinds || volume === tiempoFinds) && scene.arrows && quivers > 0) {
    const key = (volume === torgarFinds ? 'torgar:' : 'tiempo:') + run.scene + ':flechas:';
    const gathered = (run.collectedFinds ?? []).reduce((total, id) =>
      id.startsWith(key) ? Math.max(total, Number(id.slice(key.length)) || 0) : total, 0);
    const space = Math.min(scene.arrows - gathered, 6 * quivers - arrowsInQuiver(run.inventory));
    for (const quantity of space > 1 ? [1, space] : space === 1 ? [1] : []) {
      supplyArrowOffers.push({ id: key + (gathered + quantity), quiverArrows: quantity,
        label: quantity === 1 ? 'Guardar una Flecha' : `Guardar ${quantity} Flechas` });
    }
  }
  const ring = 'Anillo de Cristal Gris';
  const hasRing = special.some(({ item }) => item.toLocaleLowerCase('es') === ring.toLocaleLowerCase('es'));
  const ringDeals = volume !== junglaFinds ? [] : run.scene === '139' && hasRing ?
    special.filter(({ item }) => item.toLocaleLowerCase('es') !== ring.toLocaleLowerCase('es'))
      .map(({ item, index }) => ({ id: 'jungla:139:venta:' + index, label: 'Vender ' + item + ' · 8 coronas',
        gold: 8, goldLimit: 50, tradeSpecial: index, repeatable: true })) :
    run.scene === '242' && !hasRing ? special.filter(({ item }) => /^(?:piedra im[aá]n|maza enjoyada|yelmo de plata)$/iu.test(item.trim()))
      .map(({ item, index }) => ({ id: 'jungla:242:trueque:' + index, label: 'Cambiar ' + item + ' por el Anillo de Cristal Gris',
        item: ring, special: true, tradeSpecial: index, repeatable: true })) : [];
  const spareArrows = volume === junglaFinds && run.scene === '201' && quivers > 0 ?
    Math.max(0, Math.min(3, 6 * quivers - arrowsInQuiver(run.inventory))) : 0;
  const templeArrows = spareArrows ? [{ id: 'jungla:201:flechas', quiverArrows: spareArrows,
    label: spareArrows === 1 ? 'Guardar una Flecha' : 'Guardar ' + spareArrows + ' Flechas' }] : [];
  const calderoArrows = volume === calderoFinds && scene.arrows && quivers > 0 ?
    Math.max(0, Math.min(scene.arrows, 6 * quivers - arrowsInQuiver(run.inventory))) : 0;
  const vaultArrows = calderoArrows ? [{ id: 'caldero:' + run.scene + ':flechas', quiverArrows: calderoArrows,
    label: calderoArrows === 1 ? 'Guardar una Flecha' : 'Guardar ' + calderoArrows + ' Flechas' }] : [];
  const argazadArrows = volume === senoresFinds && scene.arrows && quivers > 0 ?
    Math.max(0, Math.min(scene.arrows, 6 - arrowsInQuiver(run.inventory) - Number(run.inventory.some(isZejarArrow)))) : 0;
  const roadArrows = argazadArrows ? [{ id: 'senores:' + run.scene + ':flechas', quiverArrows: argazadArrows,
    label: argazadArrows === 1 ? 'Guardar una Flecha' : 'Guardar ' + argazadArrows + ' Flechas' }] : [];
  const crowdedQuiver = quivers > 0 && arrowsInQuiver(run.inventory) >= 6 * quivers;
  const zejarOffers = scene.zejarArrow && quivers > 0 && !run.inventory.some(isZejarArrow) ? [{
    id: 'senores:187:zejar', item: 'Flecha Zejar-dulaga', special: true, unique: true, exchangeQuiverArrow: crowdedQuiver,
    label: crowdedQuiver ? 'Cambiar una flecha por la Zejar-dulaga' : 'Guardar la Flecha Zejar-dulaga'
  }] : [];
  const scroll = volume === junglaFinds && run.scene === '312' && specialCount === 12 ? scene.items[0] : null;
  const scrollTrades = scroll ? special.map(({ item, index, count }) => ({
    ...scroll, id: scroll.id + ':' + index, tradeSpecial: index,
    label: 'Dejar ' + (count > 1 ? 'un Petardo' : item) + ' y guardar el Pergamino'
  })) : [];
  const prizeTrades = volume === calderoFinds && run.scene === '5' && slots >= 8 ?
    scene.items.flatMap(find => backpackPositions(run.inventory).map(({ label, position }) => ({
      ...find, id: find.id + ':cambio:' + position, exclusive: find.id, slots: 0, tradeBackpack: position,
      label: 'Dejar ' + label + ' y elegir ' + find.item
    }))) : [];
  const backpackReward = scene.backpackReward && slots >= 8 ? scene.items[0] : null;
  const specialReward = scene.specialReward && specialCount >= 12 ? scene.items[0] : null;
  const specialTrades = specialReward ? special.map(({ item, index, count }) => ({
    ...specialReward, id: specialReward.id + ':cambio:' + index, exclusive: specialReward.id, tradeSpecial: index,
    automatic: false, label: 'Dejar ' + (count > 1 ? 'un Petardo' : item) + ' y guardar el ' + specialReward.item
  })) : [];
  const rewardTrades = backpackReward ? backpackPositions(run.inventory).map(({ label, position }) => ({
    ...backpackReward, id: backpackReward.id + ':cambio:' + position, exclusive: backpackReward.id,
    slots: 0, tradeBackpack: position, automatic: false, label: 'Dejar ' + label + ' y guardar ' + backpackReward.item
  })) : [];
  return [...offers, ...rewardTrades, ...replacements, ...trades, ...shopFinds(scene.shop, run, scene.shopDuplicates),
    ...arrowTrade, ...supplyArrowOffers, ...ringDeals, ...scrollTrades,
    ...templeArrows, ...vaultArrows, ...roadArrows, ...zejarOffers, ...prizeTrades, ...specialTrades].filter(find => (find.repeatable || !run.collectedFinds?.includes(find.id)) &&
    (!find.afterFind || run.collectedFinds?.includes(find.afterFind)) && (!(find.endurance || find.enduranceRequired) || run.endurance > 0) &&
    (!find.heal || (run.endurance > 0 && run.endurance < run.initialEndurance)) &&
    (!find.incompatible || !run.inventory.some(item => find.incompatible.test(item.trim()))) &&
    (find.automatic || find.reducedPrice || (find.gold ?? 0) >= -run.gold) &&
    (find.goldLimit == null || run.gold < find.goldLimit) &&
    (!find.afterRoll || run.tableRoll != null) &&
    (find.moons == null || find.moons <= lunas) &&
    (!find.moons || !find.quiverArrows || (quivers > 0 && arrowsInQuiver(run.inventory) < 6 * quivers)) &&
    (!find.special || find.tradeSpecial != null || specialCount < 12 || !limitedSpecialObjects) &&
    (!find.exclusive || !run.collectedFinds?.includes(find.exclusive)) &&
    (find.slots == null || slots + find.slots <= 8) &&
    (!find.aletherFruit || aletherFruitCount(run.inventory) + find.aletherFruit <= 3) &&
    (!find.unique || !run.inventory.some(item => item.trim().toLocaleLowerCase('es') === find.item.toLocaleLowerCase('es'))) &&
    (!find.backpack || run.backpackLost) &&
    (!run.backpackLost || (!find.item && !find.meals && !find.boza && !find.aletherFruit && (find.gold || find.kikas)) || find.heal || find.weapon || find.special || find.backpack) &&
    (!find.weapon || ((find.trade || weapons.length < 2) && (find.duplicate || !weapons.some(item => item.trim().toLowerCase() === find.item.toLowerCase())))));
}

function meleeWeaponActions(book, run) {
  const tiempoCloseCombat = book.id === 'ls-11' && run.scene === '201';
  if (!run.endurance || !tiempoCloseCombat && !run.inventory.some(item => isBroninHammer(item) || isHelshezag(item))) return [];
  const encounter = combatEncounter(book, run);
  if (!(encounter?.weapons?.length > 1)) return [];
  const { won, round } = combatStatus(run, encounter);
  if (won || encounter.firstRoundUnarmed && round === 0 ||
      round < Math.max(encounter.disarmedRounds ?? 0, encounter.blockedEquipmentRounds ?? 0)) return [];
  return encounter.weapons.filter(item => item !== encounter.activeWeapon).map(item =>
    ({ id: 'combate:usar:' + item, item, label: 'Usar ' + item + (isBroninHammer(item) ? ' · +1 de destreza' : '') }));
}

export function availableFinds(book, run) {
  const available = eligibleFinds(book, run).filter(find => !find.automatic);
  if (book.id === 'ls-9' && run.scene === '5' && available.some(find => find.tradeBackpack != null)) {
    const prizes = new Map();
    for (const find of available) {
      if (!prizes.has(find.exclusive)) prizes.set(find.exclusive, {
        id: find.exclusive, label: 'Elegir ' + find.item, replacements: []
      });
      prizes.get(find.exclusive).replacements.push(find);
    }
    return [...prizes.values()];
  }
  return [...available, ...meleeWeaponActions(book, run)].map(find => {
    if (find.tradeSpecial != null) return find.goldLimit == null ? find :
      { ...find, label: find.label.replace(/8 coronas$/u, Math.min(8, 50 - run.gold) + ' coronas') };
    if (find.goldLimit != null) {
      const amount = Math.min(find.gold, find.goldLimit - run.gold);
      return { ...find, label: `Recoger ${amount} ${amount === 1 ? 'corona' : 'coronas'}` };
    }
    if (!find.reducedPrice) return find;
    const price = Math.min(run.gold, -find.gold);
    return { ...find, label: price ? `${find.label} · ${price} ${price === 1 ? 'corona' : 'coronas'}` : `${find.label} gratis` };
  });
}

export function collectFind(book, run, id) {
  if (typeof id === 'string' && id.startsWith('combate:usar:')) {
    const action = meleeWeaponActions(book, run).find(option => option.id === id);
    return action ? { ...run, meleeWeapon: { scene: run.scene, turn: run.turn, item: action.item } } : run;
  }
  const find = eligibleFinds(book, run).find(candidate => candidate.id === id);
  if (!find) return run;
  const remainingMoons = find.moons == null ? null : run.gold * 4 + (run.junglaMoons ?? 0) - find.moons;
  const gold = remainingMoons == null ? Math.min(find.goldLimit ?? Infinity, Math.max(0, run.gold + (find.gold ?? 0))) :
    Math.floor(remainingMoons / 4);
  if (!Number.isSafeInteger(gold)) return run;
  const hasItem = find.item && run.inventory.some(item => item.trim().toLocaleLowerCase('es') === find.item.toLocaleLowerCase('es'));
  const exchanged = find.trade ? run.inventory.indexOf(find.trade) : -1;
  const carried = find.tradeSpecial != null ? removeSpecialObject(run.inventory, find.tradeSpecial) :
    find.tradeBackpack != null ? loseBackpackPositions(run.inventory, [find.tradeBackpack]) :
      find.exchangeQuiverArrow ? addQuiverArrows(run.inventory, -1) :
      exchanged < 0 ? run.inventory : run.inventory.filter((_, index) => index !== exchanged);
  const acquiredEmptyQuiver = find.emptyQuiver || find.id === 'jungla:168:carcaj' &&
    !carried.some(item => /^carcaj$/iu.test(item.trim()));
  const originalArrows = acquiredEmptyQuiver && carried.some(item => /^carcaj$/iu.test(item.trim())) ?
    arrowsInQuiver(carried) : 0;
  const inventory = acquiredEmptyQuiver ?
    [...carried.filter(item => !/^(?:\d+\s+)?flechas?$/iu.test(item.trim())), 'Carcaj',
      originalArrows === 1 ? '1 Flecha' : originalArrows + ' Flechas'] :
    find.quiverArrows ? addQuiverArrows(carried, find.quiverArrows) :
    find.meals ? addMeals(carried, find.meals, find.mealLabel) : find.boza ? addBoza(carried) :
    find.aletherFruit ? changeAletherFruit(carried, find.aletherFruit) :
    find.item && (!hasItem || find.duplicate) ? [...carried, find.item] : carried;
  return { ...run, gold, inventory,
    ...(find.kikas ? { senoresKikas: Math.min(Number.MAX_SAFE_INTEGER, (run.senoresKikas ?? 0) + find.kikas) } : {}),
    ...(find.calderoMoons ? { calderoMoons: (run.calderoMoons ?? 0) + find.calderoMoons } : {}),
    ...(remainingMoons != null ? { junglaMoons: remainingMoons % 4 } :
      run.junglaMoons && gold === 50 ? { junglaMoons: 0 } : {}),
    ...(find.endurance ? { endurance: run.endurance + find.endurance,
      ...(run.initialEndurance != null ? { initialEndurance: run.initialEndurance + find.endurance } : {}) } : {}),
    ...(find.heal ? { endurance: Math.min(run.initialEndurance, run.endurance + find.heal) } : {}),
    ...(find.backpack ? { backpackLost: false } : {}),
    ...(find.repeatable ? {} : { collectedFinds: [...(run.collectedFinds ?? []), id, ...(find.exclusive ? [find.exclusive] : [])] }) };
}

export function collectSceneRewards(book, run) {
  return eligibleFinds(book, run).filter(find => find.automatic)
    .reduce((next, find) => collectFind(book, next, find.id), run);
}

export const kalteRedPotion = /^poci[oó]n (?:(?:roja|concentrada) )?de laumspur$/iu;

const junglaRemedies = [
  { id: 'larnuma', item: /^licor de larnuma · ([12]) tragos?$/iu, label: 'Beber el Licor de Larnuma', points: 3 },
  { id: 'laumspur', item: /^poci[oó]n de laumspur$/iu, label: 'Beber la Poción de Laumspur', points: 4 },
  { id: 'rendalim', item: /^elixir de rendalim$/iu, label: 'Beber el Elixir de Rendalim', points: 6 },
  { id: 'oxidin', item: /^tintura de oxid[ií]n$/iu, label: 'Usar la Tintura de Oxidín', points: 2, antidote: true },
  { id: 'oede', item: /^hierbas? de oede$/iu, label: 'Usar la hierba de Oede', points: 0, antidote: true }
];

export function junglaRemedyOptions(book, run) {
  if (book.id !== 'ls-8' || book.mode !== 'manual' || !run.endurance) return [];
  if (run.scene === '74' && book.scenes[run.scene]?.text.some(line =>
    /no puedes usar ning[uú]n arma ni objeto especial o de la mochila/iu.test(line))) return [];
  const passage = book.scenes[run.scene]?.text ?? [];
  const treatingPaido = (run.scene === '331' && passage.some(line => /echas en [eé]l la poci[oó]n curativa/iu.test(line))) ||
    (run.scene === '349' && passage.some(line => /viertes dentro la poci[oó]n/iu.test(line)));
  const treatingTemple = run.junglaTempleRemedyTurn !== run.turn && (treatingPaido ||
    (run.scene === '178' && passage.some(line => /te fuerzas a tragar la poci[oó]n/iu.test(line))));
  const missing = Math.max(0, (run.initialEndurance ?? run.endurance) - run.endurance);
  return junglaRemedies.flatMap(remedy => {
    const index = run.inventory.findIndex(item => remedy.item.test(item.trim()));
    const temple = treatingTemple && ['laumspur', 'rendalim', 'oede'].includes(remedy.id);
    if (treatingPaido && !temple) return [];
    const antidote = remedy.antidote && run.junglaInfected && !treatingPaido;
    const restored = antidote || treatingPaido ? 0 : Math.min(missing, remedy.points);
    const label = treatingPaido && index >= 0 ? 'Administrar a Paido ' + run.inventory[index] :
      remedy.label + (temple ? ' · neutralizar el veneno' : antidote ? ' · curar la infección' : ' · +' + restored + ' resistencia');
    return index >= 0 && (temple || antidote || restored) ? [{ ...remedy, index, temple, antidote, restored, label }] : [];
  });
}

export function useJunglaRemedy(book, run, id) {
  const medicine = junglaRemedyOptions(book, run).find(option => option.id === id);
  if (!medicine) return run;
  const { index, item, restored, antidote, temple } = medicine;
  const remainingDose = id === 'larnuma' && item.exec(run.inventory[index].trim())?.[1] === '2';
  const inventory = run.inventory.flatMap((item, position) => position !== index ? [item] :
    remainingDose ? ['Licor de Larnuma · 1 trago'] : []);
  return { ...run, endurance: run.endurance + restored, combatLoss: Math.max(0, (run.combatLoss ?? 0) - restored), inventory,
    ...(antidote ? { junglaInfected: false } : {}),
    ...(temple ? { junglaTempleRemedyTurn: run.turn } : {}) };
}

const desiertoRemedies = [
  { id: 'larnuma', item: /^(?:frasco de )?aceite de larnuma$/iu, label: 'Aplicar el Aceite de Larnuma', points: 2 },
  { id: 'rendalim', item: /^elixir de rendalim$/iu, label: 'Beber el Elixir de Rendalim', points: 6 },
  { id: 'kourshah', item: /^botella de kourshah$/iu, label: 'Beber el Kourshah', points: 4 }
];

export function desiertoRemedyOptions(book, run) {
  const missing = (run.initialEndurance ?? run.endurance) - run.endurance;
  if (book.id !== 'ls-5' || book.mode !== 'manual' || !run.endurance || missing <= 0) return [];
  return desiertoRemedies.flatMap(remedy => {
    const index = run.inventory.findIndex(item => remedy.item.test(item.trim()));
    return index === -1 ? [] : [{ ...remedy, index, heal: Math.min(remedy.points, missing) }];
  });
}

export function useDesiertoRemedy(book, run, id) {
  const remedy = desiertoRemedyOptions(book, run).find(option => option.id === id);
  if (!remedy) return run;
  return { ...run, endurance: run.endurance + remedy.heal, combatLoss: Math.max(0, (run.combatLoss ?? 0) - remedy.heal),
    inventory: run.inventory.filter((_, index) => index !== remedy.index) };
}

const piedraLaumspurSmall = /^poci[oó]n de laumspur \(3 puntos\)$/iu;
export const piedraHealingPotion = /^(?:agua de taunor|poci[oó]n de laumspur(?: \(3 puntos\))?|elixir de rendalim)$/iu;

export const tiempoSilverFlask = /^frasco de plata · ([12]) tragos?$/iu;

export function drinkHealingPotion(book, run, selected = null) {
  if (book.id === 'ls-8') return useJunglaRemedy(book, run, 'larnuma');
  if (book.id === 'ls-11' && book.mode === 'manual' && run.endurance > 0 && run.endurance < run.initialEndurance &&
      !run.backpackLost) {
    const index = run.inventory.findIndex(item => (selected == null || item === selected) && tiempoSilverFlask.test(item.trim()));
    if (index === -1) return run;
    const doses = Number(tiempoSilverFlask.exec(run.inventory[index].trim())[1]);
    const inventory = [...run.inventory];
    inventory.splice(index, 1, ...(doses === 2 ? ['Frasco de Plata · 1 trago'] : []));
    const restored = Math.min(4, run.initialEndurance - run.endurance);
    return { ...run, endurance: run.endurance + restored, combatLoss: Math.max(0, (run.combatLoss ?? 0) - restored), inventory };
  }
  const infection = book.id === 'ls-5' && run.desiertoInfectionTurn != null;
  if (!['ls-2', 'ls-3', 'ls-5', 'ls-6', 'ls-7'].includes(book.id) || book.mode !== 'manual' || !run.endurance ||
      (!infection && (run.initialEndurance == null || run.endurance >= run.initialEndurance))) return run;
  const kalte = book.id === 'ls-3';
  if (kalte && (['170', '175'].includes(run.scene) || (run.scene === '304' &&
      (run.bookCombat?.turn !== run.turn || run.bookCombat.scene !== run.scene || !run.bookCombat.round)))) return run;
  const laumspur = book.id === 'ls-5' || book.id === 'ls-7';
  const taunor = book.id === 'ls-6';
  const unrestrictedDose = book.id === 'ls-5' && !infection && !desiertoAfterCombat(run);
  const potionName = taunor ? piedraHealingPotion :
    kalte ? kalteRedPotion : unrestrictedDose ? /^poci[oó]n de laumspur$/iu :
    laumspur ? /^poci[oó]n (?:curativa )?de laumspur$/iu : /^poci[oó]n curativa$/iu;
  const potion = run.inventory.findIndex(item => (selected == null || item === selected) && potionName.test(item.trim()));
  if (potion < 0) return run;
  const name = run.inventory[potion].trim();
  const points = taunor && /^(?:agua de taunor|elixir de rendalim)$/iu.test(name) ? 6 :
    kalte ? 5 : (taunor || laumspur) && !piedraLaumspurSmall.test(name) ? 4 : 3;
  const restored = Math.max(0, Math.min(points, (run.initialEndurance ?? run.endurance) - run.endurance));
  const inventory = run.inventory.filter((_, index) => index !== potion);
  return { ...run, endurance: run.endurance + restored, combatLoss: Math.max(0, (run.combatLoss ?? 0) - restored), inventory,
    ...(infection ? { desiertoInfectionTurn: null } : {}) };
}
