// Temas do sistema (cores em src/index.html). Lista única: app.ts e Configurações usam esta.

export interface Tema {
  valor: string;
  rotulo: string;
  icone: string; // ícone Tabler
}

export const TEMAS: readonly Tema[] = [
  { valor: 'obras-slate', rotulo: 'Claro', icone: 'ti-sun' },
  { valor: 'obras-dark', rotulo: 'Escuro', icone: 'ti-moon' },
];

export const TEMA_PADRAO = 'obras-slate';

// Chave no localStorage. Fica fora das chaves da sessão: sobrevive ao logout.
export const CHAVE_TEMA = 'tema';

export function temaValido(valor: string | null | undefined): boolean {
  return TEMAS.some(t => t.valor === valor);
}

// Tema salvo; se for um que saiu (obras-light, obras-ocean, light...) ou outro valor, cai no padrão
// e o valor salvo é corrigido.
export function lerTemaSalvo(): string {
  const salvo = localStorage.getItem(CHAVE_TEMA);
  if (temaValido(salvo)) return salvo!;
  localStorage.setItem(CHAVE_TEMA, TEMA_PADRAO);
  return TEMA_PADRAO;
}

export function aplicarTema(tema: string): void {
  document.documentElement.setAttribute('data-theme', temaValido(tema) ? tema : TEMA_PADRAO);
}
