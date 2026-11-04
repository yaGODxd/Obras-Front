import { comTransparencia, coresDoTema } from './graficos';

describe('cores dos gráficos', () => {
  it('lê as cores do tema (escuro)', () => {
    const tema: Record<string, string> = {
      '--color-base-content': ' #E2E8F0',
      '--color-base-100': '#1E293B',
      '--color-primary': '#94A3B8',
      '--color-success': '#34D399',
      '--color-warning': '#FBBF24',
      '--color-error': '#F87171',
      '--color-info': '#60A5FA',
    };
    const cores = coresDoTema(nome => tema[nome] ?? '');
    expect(cores.texto).toBe('#E2E8F0');
    expect(cores.grade).toBe('rgba(226, 232, 240, 0.15)');
    expect(cores.superficie).toBe('#1E293B');
    expect(cores.serie1).toBe('#94A3B8');
    expect(cores.serie2).toBe('#34D399');
    expect(cores.pizza).toEqual([
      'rgba(251, 191, 36, 0.85)', 'rgba(248, 113, 113, 0.85)', 'rgba(52, 211, 153, 0.85)', 'rgba(96, 165, 250, 0.85)',
    ]);
  });

  it('variável ausente usa a cor do Grafite (padrão)', () => {
    const cores = coresDoTema(() => '');
    expect(cores.texto).toBe('#0F172A');
    expect(cores.serie1).toBe('#475569');
  });

  it('comTransparencia: hex de 6 e de 3 dígitos; outro formato usa color-mix', () => {
    expect(comTransparencia('#3F51B5', 0.7)).toBe('rgba(63, 81, 181, 0.7)');
    expect(comTransparencia('#fff', 0.5)).toBe('rgba(255, 255, 255, 0.5)');
    expect(comTransparencia('oklch(70% 0.1 250)', 0.15)).toBe('color-mix(in srgb, oklch(70% 0.1 250) 15%, transparent)');
  });
});
