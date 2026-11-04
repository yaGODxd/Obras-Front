import { ariaSortDaColuna, iconeOrdenacao, ordenarLista, proximaOrdenacao, Ordenacao } from './ordenacao';

type Coluna = 'nome' | 'idade';

describe('proximaOrdenacao (ciclo do clique)', () => {
  it('crescente -> decrescente -> sem ordenação', () => {
    const primeiro = proximaOrdenacao<Coluna>(null, 'nome');
    expect(primeiro).toEqual({ coluna: 'nome', direcao: 'asc' });
    const segundo = proximaOrdenacao(primeiro, 'nome');
    expect(segundo).toEqual({ coluna: 'nome', direcao: 'desc' });
    expect(proximaOrdenacao(segundo, 'nome')).toBeNull();
  });

  it('trocar de coluna recomeça pelo crescente', () => {
    const atual: Ordenacao<Coluna> = { coluna: 'nome', direcao: 'desc' };
    expect(proximaOrdenacao(atual, 'idade')).toEqual({ coluna: 'idade', direcao: 'asc' });
  });
});

describe('ordenarLista', () => {
  const pessoas = [
    { id: 1, nome: 'Érica', idade: 30 },
    { id: 2, nome: 'carlos', idade: 25 },
    { id: 3, nome: 'Ana', idade: 30 },
    { id: 4, nome: 'erica', idade: 40 },
  ];
  const ids = (lista: { id: number }[]) => lista.map(p => p.id);

  it('textos em pt-BR, sem diferença de maiúsculas e acentos', () => {
    expect(ids(ordenarLista(pessoas, p => p.nome, 'asc'))).toEqual([3, 2, 1, 4]);
    expect(ids(ordenarLista(pessoas, p => p.nome, 'desc'))).toEqual([1, 4, 2, 3]);
  });

  it('números pelo valor', () => {
    expect(ids(ordenarLista(pessoas, p => p.idade, 'asc'))).toEqual([2, 1, 3, 4]);
    expect(ids(ordenarLista(pessoas, p => p.idade, 'desc'))).toEqual([4, 1, 3, 2]);
  });

  it('estável: empate mantém a ordem recebida, nas duas direções', () => {
    expect(ids(ordenarLista(pessoas, () => 'igual', 'asc'))).toEqual([1, 2, 3, 4]);
    expect(ids(ordenarLista(pessoas, () => 'igual', 'desc'))).toEqual([1, 2, 3, 4]);
  });

  it('vazios ficam no fim, nas duas direções', () => {
    const lista = [{ id: 1, v: null }, { id: 2, v: 5 }, { id: 3, v: undefined }, { id: 4, v: 1 }];
    expect(ids(ordenarLista(lista, x => x.v, 'asc'))).toEqual([4, 2, 1, 3]);
    expect(ids(ordenarLista(lista, x => x.v, 'desc'))).toEqual([2, 4, 1, 3]);
  });

  it('não altera a lista original', () => {
    const copia = [...pessoas];
    ordenarLista(pessoas, p => p.nome, 'asc');
    expect(pessoas).toEqual(copia);
  });
});

describe('indicadores do cabeçalho', () => {
  it('aria-sort e ícone', () => {
    const asc: Ordenacao<Coluna> = { coluna: 'nome', direcao: 'asc' };
    const desc: Ordenacao<Coluna> = { coluna: 'nome', direcao: 'desc' };
    expect(ariaSortDaColuna(asc, 'nome')).toBe('ascending');
    expect(ariaSortDaColuna(desc, 'nome')).toBe('descending');
    expect(ariaSortDaColuna(asc, 'idade')).toBe('none');
    expect(ariaSortDaColuna<Coluna>(null, 'nome')).toBe('none');
    expect(iconeOrdenacao(asc, 'nome')).toBe('ti-arrow-up');
    expect(iconeOrdenacao(desc, 'nome')).toBe('ti-arrow-down');
    expect(iconeOrdenacao(asc, 'idade')).toBe('ti-arrows-sort');
  });
});
