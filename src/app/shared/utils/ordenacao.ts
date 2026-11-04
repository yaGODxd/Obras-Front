// Ordenação de tabelas pelo clique no cabeçalho (genérica, para qualquer lista).
// Ciclo por coluna: crescente -> decrescente -> sem ordenação (ordem que a API devolveu).

export type DirecaoOrdenacao = 'asc' | 'desc';

export interface Ordenacao<C extends string> {
  coluna: C;
  direcao: DirecaoOrdenacao;
}

export type ValorOrdenacao = string | number | null | undefined;

// Próximo estado depois do clique em "coluna". Outra coluna recomeça pelo crescente.
export function proximaOrdenacao<C extends string>(atual: Ordenacao<C> | null, coluna: C): Ordenacao<C> | null {
  if (!atual || atual.coluna !== coluna) return { coluna, direcao: 'asc' };
  return atual.direcao === 'asc' ? { coluna, direcao: 'desc' } : null;
}

// Textos sem diferença de maiúsculas e acentos ("ação" = "Acao"), na ordem do português.
export function compararTextos(a: string, b: string): number {
  return a.localeCompare(b, 'pt-BR', { sensitivity: 'base' });
}

function compararValores(a: ValorOrdenacao, b: ValorOrdenacao): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return compararTextos(String(a), String(b));
}

// Devolve uma cópia ordenada. Estável: empates mantêm a ordem recebida.
// Valores vazios (null/undefined/'') ficam sempre no fim, nas duas direções.
export function ordenarLista<T>(
  lista: readonly T[],
  valor: (item: T) => ValorOrdenacao,
  direcao: DirecaoOrdenacao
): T[] {
  const sinal = direcao === 'asc' ? 1 : -1;
  return lista
    .map((item, indice) => ({ item, indice, chave: valor(item) }))
    .sort((a, b) => {
      const vazioA = a.chave == null || a.chave === '';
      const vazioB = b.chave == null || b.chave === '';
      if (vazioA || vazioB) return vazioA === vazioB ? a.indice - b.indice : vazioA ? 1 : -1;
      return sinal * compararValores(a.chave, b.chave) || a.indice - b.indice;
    })
    .map(x => x.item);
}

// Valor do aria-sort do <th>.
export function ariaSortDaColuna<C extends string>(atual: Ordenacao<C> | null, coluna: C): 'ascending' | 'descending' | 'none' {
  if (atual?.coluna !== coluna) return 'none';
  return atual.direcao === 'asc' ? 'ascending' : 'descending';
}

// Ícone Tabler do cabeçalho: neutro, crescente ou decrescente.
export function iconeOrdenacao<C extends string>(atual: Ordenacao<C> | null, coluna: C): string {
  if (atual?.coluna !== coluna) return 'ti-arrows-sort';
  return atual.direcao === 'asc' ? 'ti-arrow-up' : 'ti-arrow-down';
}
