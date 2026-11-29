const amounts = { una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };

export function characterGuide(book) {
  const reference = book.reference ?? [];
  const find = (key, title) => reference.find(entry => entry.key === key || entry.title === title);
  const disciplines = find('discplnz', 'Disciplinas');
  const names = [...new Set(disciplines?.headings ?? [])];
  const instruction = disciplines?.text.join(' ').match(/\b(?:has aprendido|dominas)\s+(\d+|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s+de las disciplinas\b/iu);
  const count = instruction ? Number(instruction[1]) || amounts[instruction[1].toLowerCase()] : null;
  return {
    intro: find('tssf', 'Introducción')?.text ?? [],
    count: count && (!names.length || count <= names.length) ? count : null,
    names,
    reference: [find('gamerulz', 'Reglas'), find('equipmnt', 'Equipo'), disciplines].filter(Boolean)
  };
}
