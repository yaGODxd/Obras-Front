import { limparAnoDigitado, validarAnoFiltro } from './ano-filtro';

describe('ano do filtro', () => {
  it('limpa o texto digitado: só dígitos, no máximo 4', () => {
    expect(limparAnoDigitado('20a2-6')).toBe('2026');
    expect(limparAnoDigitado('202612')).toBe('2026');
    expect(limparAnoDigitado('')).toBe('');
    expect(limparAnoDigitado(null)).toBe('');
  });

  it('vazio = todos os anos (0)', () => {
    expect(validarAnoFiltro('', 2026)).toEqual({ valido: true, ano: 0 });
    expect(validarAnoFiltro('  ', 2026)).toEqual({ valido: true, ano: 0 });
    expect(validarAnoFiltro(undefined, 2026)).toEqual({ valido: true, ano: 0 });
  });

  it('aceita de 2000 até o ano atual + 1', () => {
    expect(validarAnoFiltro('2000', 2026)).toEqual({ valido: true, ano: 2000 });
    expect(validarAnoFiltro('2026', 2026)).toEqual({ valido: true, ano: 2026 });
    expect(validarAnoFiltro('2027', 2026)).toEqual({ valido: true, ano: 2027 });
  });

  it('recusa fora do intervalo, com mensagem', () => {
    const erro = { valido: false, mensagem: 'Digite um ano entre 2000 e 2027.' };
    expect(validarAnoFiltro('1999', 2026)).toEqual(erro);
    expect(validarAnoFiltro('2028', 2026)).toEqual(erro);
  });

  it('recusa menos de 4 dígitos ou texto que não é número', () => {
    expect(validarAnoFiltro('202', 2026).valido).toBe(false);
    expect(validarAnoFiltro('20a6', 2026).valido).toBe(false);
    expect(validarAnoFiltro('20266', 2026).valido).toBe(false);
  });
});
