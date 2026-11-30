export const tekaroCryptKey = 'Pequeña Llave de Plata';
export const tekaroCryptKeyPattern = /^(?:peque[ñn]a )?llave de plata$/iu;

export function visitedInvasionRoadCabin(abismo) {
  return Boolean(abismo?.visitedInvasionRoadCabin || abismo?.scene === '84' ||
    abismo?.collectedFinds?.includes('abismo:84:pergamino'));
}
