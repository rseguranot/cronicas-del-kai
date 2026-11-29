const effects = [
  ['fire', /\b(?:fuego|llamas?|ascuas|brasas|incendio|humeantes?|fire|flames?|embers)\b/i],
  ['rain', /\b(?:lluvia|trueno|relampago|aguacero|tormenta|rain|thunder|lightning)\b/i],
  ['wind', /\b(?:rafaga|viento|vendaval|ramas|wind|gust|branches)\b/i],
  ['water', /\b(?:rio|arroyo|cascada|corriente|charco|stream|river|waterfall|splash)\b/i],
  ['door', /\b(?:puerta|porton|bisagra|cerrojo|rejas|door|hinge|gate|latch)\b/i],
  ['metal', /\b(?:espada|daga|armadura|acero|cadenas|metal|sword|knife|chain|blade)\b/i]
];

export function sceneEffect(scene) {
  const text = scene.text.join(' ').normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const match = effects.find(([, hint]) => hint.test(text));
  return match ? { image: `media/detail-${match[0]}.jpg`, sound: `media/event-${match[0]}.wav` } : null;
}
