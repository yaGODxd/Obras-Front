import { TEMAS, TEMA_PADRAO, aplicarTema, lerTemaSalvo, temaValido } from './temas';

describe('temas', () => {
  beforeEach(() => localStorage.clear());

  it('só dois temas: Claro (Grafite, padrão) e Escuro', () => {
    expect(TEMAS.map(t => [t.valor, t.rotulo, t.icone])).toEqual([
      ['obras-slate', 'Claro', 'ti-sun'],
      ['obras-dark', 'Escuro', 'ti-moon'],
    ]);
    expect(TEMA_PADRAO).toBe('obras-slate');
  });

  it('temaValido aceita só os dois', () => {
    expect(temaValido('obras-slate')).toBe(true);
    expect(temaValido('obras-dark')).toBe(true);
    for (const saiu of ['obras-light', 'obras-ocean', 'obras-green', 'light', 'dark', 'qualquer', '', null, undefined]) {
      expect(temaValido(saiu)).toBe(false);
    }
  });

  it('tema salvo válido é mantido', () => {
    localStorage.setItem('tema', 'obras-dark');
    expect(lerTemaSalvo()).toBe('obras-dark');
    expect(localStorage.getItem('tema')).toBe('obras-dark');
  });

  it('tema que saiu cai no padrão e o valor salvo é corrigido', () => {
    for (const saiu of ['obras-light', 'obras-ocean', 'obras-green', 'light', 'dark', 'outro']) {
      localStorage.setItem('tema', saiu);
      expect(lerTemaSalvo()).toBe('obras-slate');
      expect(localStorage.getItem('tema')).toBe('obras-slate');
    }
  });

  it('sem tema salvo = padrão', () => {
    expect(lerTemaSalvo()).toBe('obras-slate');
  });

  it('aplicarTema põe o data-theme no <html> (inválido = padrão)', () => {
    aplicarTema('obras-dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('obras-dark');
    aplicarTema('obras-ocean');
    expect(document.documentElement.getAttribute('data-theme')).toBe('obras-slate');
  });
});
