export const combatEffects = {
  swing: { label: 'Lanzar golpe', detail: 'wind', pattern: /\b(?:lanzas? (?:un )?(?:golpe|ataque|mandoble|estocada)|descargas? (?:un )?(?:golpe|mandoble)|arremetes|blandes (?:el|la|tu)\s+\w+|you swing|you lunge)\b/ },
  hit: { label: 'Golpe acertado', detail: 'metal', pattern: /\b(?:golpeas|asestas? (?:un )?(?:golpe|mandoble)|le das un golpe|tu golpe (?:acierta|alcanza|impacta)|tu ataque (?:acierta|alcanza|impacta)|alcanzas a golpear|your blow lands|you strike)\b/ },
  damage: { label: 'Recibir golpe', detail: 'fall', pattern: /\b(?:recibes (?:un |el )?(?:golpe|punetazo|impacto)|te golpea[n]?|te asesta[n]?|el golpe te alcanza|el ataque te alcanza|te alcanza (?:un |el )?(?:golpe|impacto|punetazo)|you take a hit|the blow hits you)\b/ },
  dodge: { label: 'Esquivar', detail: 'wind', pattern: /\b(?:esquivas|esquiva[sn]? (?:el golpe|el ataque)|te apartas (?:del golpe|del ataque|a tiempo)|el golpe pasa de largo|el golpe no te alcanza|you dodge|you duck|the blow misses)\b/ },
  block: { label: 'Bloquear', detail: 'metal', pattern: /\b(?:bloqueas (?:el |un )?(?:golpe|ataque)|paras (?:el |un )?(?:golpe|ataque)|desvias (?:el |un )?(?:golpe|ataque)|interpones (?:tu |el )?escudo|you block|you parry)\b/ }
};

export const combatAsset = id => `media/event-${id}.wav`;
