import { Chart } from 'chart.js';

// Cores dos gráficos (Chart.js) tiradas do tema atual, na hora de criar o gráfico.
// O tema só muda em Configurações, então não é preciso recriar os gráficos ao vivo.

export interface CoresGrafico {
  texto: string;     // eixos, legenda e título
  grade: string;     // linhas de grade e bordas dos eixos
  superficie: string; // fundo do card (borda entre as fatias da pizza)
  serie1: string;    // litros
  serie2: string;    // valor (R$)
  pizza: string[];   // fatias, na ordem: amarelo, vermelho, verde, azul
}

// Cores do Grafite (tema padrão), se a variável não existir.
const PADRAO: Record<string, string> = {
  '--color-base-content': '#0F172A',
  '--color-base-100': '#F1F5F9',
  '--color-primary': '#475569',
  '--color-success': '#10B981',
  '--color-warning': '#F59E0B',
  '--color-error': '#EF4444',
  '--color-info': '#3B82F6',
};

function lerVariavelCss(nome: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(nome);
}

export function coresDoTema(ler: (nome: string) => string = lerVariavelCss): CoresGrafico {
  const cor = (nome: string) => ler(nome).trim() || PADRAO[nome];
  const texto = cor('--color-base-content');
  return {
    texto,
    grade: comTransparencia(texto, 0.15),
    superficie: cor('--color-base-100'),
    serie1: cor('--color-primary'),
    serie2: cor('--color-success'),
    pizza: ['--color-warning', '--color-error', '--color-success', '--color-info'].map(n => comTransparencia(cor(n), 0.85)),
  };
}

// "#RRGGBB" (ou "#RGB") com transparência. Outro formato (oklch, rgb...) usa color-mix.
export function comTransparencia(cor: string, alfa: number): string {
  let hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(cor)?.[1];
  if (!hex) return `color-mix(in srgb, ${cor} ${Math.round(alfa * 100)}%, transparent)`;
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(hex!.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alfa})`;
}

// Textos e grades de todos os gráficos criados depois desta chamada.
export function aplicarCoresChartJs(cores: CoresGrafico): void {
  Chart.defaults.color = cores.texto;
  Chart.defaults.borderColor = cores.grade;
}
