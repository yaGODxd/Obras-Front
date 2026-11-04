import { DadosCorrecao, montarCorrecao, validarCorrecao } from './medidores';

const base: DadosCorrecao = {
  inicialAtual: 1200, finalAtual: 1250, novoInicial: 1200, novoFinal: 1260, motivo: 'Digitado errado',
};

describe('validarCorrecao', () => {
  it('válido: só o final mudou', () => {
    expect(validarCorrecao(base)).toEqual([]);
  });

  it('nada mudou', () => {
    expect(validarCorrecao({ ...base, novoFinal: 1250 })).toEqual(['Nada mudou: altere o medidor inicial ou o final.']);
  });

  it('valor negativo ou vazio', () => {
    expect(validarCorrecao({ ...base, novoInicial: -1 })).toEqual(['Medidor inicial: informe um valor igual ou maior que zero.']);
    expect(validarCorrecao({ ...base, novoInicial: null })).toEqual(['Medidor inicial: informe um valor igual ou maior que zero.']);
    expect(validarCorrecao({ ...base, novoInicial: NaN })).toEqual(['Medidor inicial: informe um valor igual ou maior que zero.']);
    expect(validarCorrecao({ ...base, novoFinal: -5 })).toEqual(['Medidor final: informe um valor igual ou maior que zero.']);
    expect(validarCorrecao({ ...base, novoFinal: null })).toEqual(['Medidor final: informe um valor igual ou maior que zero.']);
  });

  it('final vazio é aceito só se já estava vazio', () => {
    expect(validarCorrecao({ ...base, finalAtual: null, novoFinal: null, novoInicial: 1210 })).toEqual([]);
  });

  it('final menor que o inicial (pelos valores novos)', () => {
    expect(validarCorrecao({ ...base, novoInicial: 1300 })).toEqual(['O medidor final não pode ser menor que o inicial.']);
    expect(validarCorrecao({ ...base, novoFinal: 1260, novoInicial: 1260 })).toEqual([]);
  });

  it('motivo de 5 a 300 caracteres, contados depois do trim', () => {
    expect(validarCorrecao({ ...base, motivo: '   abcd   ' })).toEqual(['Motivo: escreva pelo menos 5 caracteres.']);
    expect(validarCorrecao({ ...base, motivo: '  abcde  ' })).toEqual([]);
    expect(validarCorrecao({ ...base, motivo: 'a'.repeat(300) })).toEqual([]);
    expect(validarCorrecao({ ...base, motivo: 'a'.repeat(301) })).toEqual(['Motivo: no máximo 300 caracteres.']);
  });

  it('junta mais de um erro', () => {
    expect(validarCorrecao({ ...base, novoFinal: 1250, motivo: '' })).toEqual([
      'Nada mudou: altere o medidor inicial ou o final.',
      'Motivo: escreva pelo menos 5 caracteres.',
    ]);
  });
});

describe('montarCorrecao', () => {
  it('só envia o campo que mudou, com o motivo sem espaços nas pontas', () => {
    expect(montarCorrecao({ ...base, motivo: '  Digitado errado ' }, true))
      .toEqual({ medidorFinal: 1260, motivo: 'Digitado errado', propagar: true });
    expect(montarCorrecao({ ...base, novoInicial: 1190, novoFinal: 1250 }, false))
      .toEqual({ medidorInicial: 1190, motivo: 'Digitado errado', propagar: false });
    expect(montarCorrecao({ ...base, novoInicial: 1190 }, true))
      .toEqual({ medidorInicial: 1190, medidorFinal: 1260, motivo: 'Digitado errado', propagar: true });
  });
});
