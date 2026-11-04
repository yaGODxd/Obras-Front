// Campo de ano dos filtros (texto digitado). Vazio = todos os anos (0, como o resto do código espera).

export const ANO_MINIMO_FILTRO = 2000;

export type ResultadoAnoFiltro =
  | { valido: true; ano: number }
  | { valido: false; mensagem: string };

// Deixa só os dígitos, no máximo 4 (o que pode ficar escrito no campo).
export function limparAnoDigitado(texto: string | null | undefined): string {
  return (texto ?? '').replace(/\D/g, '').slice(0, 4);
}

// Válido: vazio (todos) ou 4 dígitos entre 2000 e o ano atual + 1.
export function validarAnoFiltro(texto: string | null | undefined, anoAtual = new Date().getFullYear()): ResultadoAnoFiltro {
  const valor = (texto ?? '').trim();
  if (!valor) return { valido: true, ano: 0 };
  const maximo = anoAtual + 1;
  const mensagem = `Digite um ano entre ${ANO_MINIMO_FILTRO} e ${maximo}.`;
  if (!/^\d{4}$/.test(valor)) return { valido: false, mensagem };
  const ano = Number(valor);
  if (ano < ANO_MINIMO_FILTRO || ano > maximo) return { valido: false, mensagem };
  return { valido: true, ano };
}
