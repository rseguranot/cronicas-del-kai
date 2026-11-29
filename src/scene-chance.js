import { advance } from './engine.js';
import { swampPhase } from './scene-rules.js';

const swampLabels = ['Buscar tierra firme', 'Intentar librarte del barro', 'Hacer un último esfuerzo'];
const hasSixthSense = run => run.disciplines?.some(name => /^sexto sentido$/iu.test(name.trim()));

export function scriptedChance(book, run) {
  if (book.mode !== 'manual') return null;
  const scene = book.scenes[run.scene];
  const choices = scene.choices ?? [];
  if (book.id === 'ls-1' && run.scene === '21' && choices.length === 3 &&
      choices[0].to === '189' && choices[1].to === '189' && choices[2].to === '312' &&
      /la ci[eé]naga putrefacta te engulle/iu.test(choices[2].label)) {
    return { kind: 'swamp', buttons: swampPhase(run) < 3 ? [{ label: swampLabels[swampPhase(run)], bonus: 0 }] : [] };
  }
  if (book.id === 'ls-2' && run.scene === '12' && choices.map(choice => choice.to).join(',') === '58,167,329' &&
      scene.text.some(text => /si posees la disciplina de sexto sentido, puedes sumar 2 a ese n[uú]mero/iu.test(text))) {
    return { kind: 'samor',
      buttons: [{ label: 'Tirar y continuar', bonus: 0 }, ...(hasSixthSense(run) ? [{ label: 'Tirar con Sexto sentido', bonus: 2 }] : [])] };
  }
  if (book.id === 'ls-2' && run.scene === '21' && run.tableRoll == null && choices.length === 1 && choices[0].to === '314' &&
      scene.text.some(text => /0\s*=\s*10 en vez de cero.*multiplica ese n[uú]mero por 3/iu.test(text))) {
    return { kind: 'table-money', buttons: [{ label: 'Tirar por las coronas de la mesa', bonus: 0 }] };
  }
  if (book.id === 'ls-2' && run.scene === '57' && run.tableRoll == null && choices.length === 1 && choices[0].to === '282' &&
      scene.text.some(text => /determinar cu[aá]nto dinero has perdido \(0\s*=\s*10 coronas/iu.test(text))) {
    return { kind: 'river-money', buttons: [{ label: 'Tirar por las coronas perdidas', bonus: 0 }] };
  }
  if (book.id === 'ls-2' && run.scene === '116' && run.tableRoll == null && choices.length === 1 && choices[0].to === '314' &&
      scene.text.some(text => /s[uú]male 5\. el resultado equivale a la cantidad de coronas/iu.test(text))) {
    return { kind: 'cup-game', buttons: [{ label: 'Tirar por las coronas ganadas', bonus: 0 }] };
  }
  if (book.id === 'ls-3' && run.scene === '54' && choices.map(choice => choice.to).join(',') === '250,268' &&
      scene.text.some(text => /de poder mental sobre la materia o de ataque ps[ií]quico, suma 3/iu.test(text))) {
    const trained = run.disciplines?.some(name => /^(?:poder mental sobre la materia|ataque ps[ií]quico)$/iu.test(name.trim()));
    return { kind: 'flask', buttons: [{ bonus: trained ? 3 : 0,
      label: trained ? 'Abrir el frasco con disciplina · +3' : 'Intentar abrir el frasco' }] };
  }
  return null;
}

export function resolveScriptedRoll(book, run, bonus = 0, random = Math.random) {
  const rule = scriptedChance(book, run);
  if (!run.endurance || !rule?.buttons.some(button => button.bonus === bonus)) return null;
  const raw = Math.floor(random() * 10);
  if (rule.kind === 'table-money') {
    const earnings = (raw || 10) * 3 - 1;
    return { run: { ...run, tableRoll: raw, gold: Math.min(Number.MAX_SAFE_INTEGER, run.gold + earnings) }, raw };
  }
  if (rule.kind === 'river-money') {
    return { run: { ...run, tableRoll: raw, gold: Math.max(0, run.gold - (raw || 10)) }, raw };
  }
  if (rule.kind === 'cup-game') return { run: { ...run, tableRoll: raw, gold: Math.min(Number.MAX_SAFE_INTEGER, run.gold + raw + 5) }, raw };
  if (rule.kind === 'flask') {
    const result = raw + bonus;
    const success = result >= 5;
    const next = advance(book, run, success ? 1 : 0);
    return { run: { ...next, last: { ...next.last, automatic: true, roll: result, success,
      label: success ? 'Abres el frasco sin romperlo' : 'El cuello del frasco se rompe' } }, raw };
  }
  if (rule.kind === 'samor') {
    const result = raw + bonus;
    const choice = result <= 3 ? 0 : result <= 6 ? 1 : 2;
    const next = advance(book, { ...run, tableRoll: result }, choice);
    return { run: { ...next, last: { ...next.last, label: bonus ? 'Jugaste con Sexto sentido' : 'Jugaste al samor', roll: result } }, raw };
  }

  const phase = swampPhase(run);
  const escaped = raw >= [5, 8, 9][phase];
  if (escaped) {
    const next = advance(book, { ...run, tableRoll: raw }, phase);
    return { run: { ...next, last: { ...next.last, label: 'Alcanzaste terreno firme', roll: raw, automatic: true } }, raw };
  }
  return { run: { ...run, tableRoll: raw, swamp: { turn: run.turn, step: phase + 1 },
    endurance: phase === 2 ? 0 : run.endurance }, raw };
}
