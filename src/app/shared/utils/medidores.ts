import { CorrigirMedidoresRequest } from '../../interfaces/diario';

// Correção de medidor pelo gestor (PUT /diarios/{id}/medidores): regras do formulário.

export const MOTIVO_CORRECAO_MIN = 5;
export const MOTIVO_CORRECAO_MAX = 300;

export interface DadosCorrecao {
  inicialAtual: number;
  finalAtual: number | null;
  // Valor digitado (null = campo vazio).
  novoInicial: number | null;
  novoFinal: number | null;
  motivo: string;
}

// Vazio também pode chegar como '' ou NaN do <input type="number">.
function vazio(valor: number | null): boolean {
  return valor === null || typeof valor !== 'number' || Number.isNaN(valor);
}

function mudou(atual: number | null, novo: number | null): boolean {
  return !vazio(novo) && novo !== atual;
}

// Mensagens de erro (vazio = pode enviar).
export function validarCorrecao(d: DadosCorrecao): string[] {
  const erros: string[] = [];

  const inicialOk = !vazio(d.novoInicial) && d.novoInicial! >= 0;
  if (!inicialOk) erros.push('Medidor inicial: informe um valor igual ou maior que zero.');

  // O final só pode ficar vazio se já estava vazio.
  const finalVazio = vazio(d.novoFinal);
  const finalOk = finalVazio ? d.finalAtual === null : d.novoFinal! >= 0;
  if (!finalOk) erros.push('Medidor final: informe um valor igual ou maior que zero.');

  if (inicialOk && finalOk && !finalVazio && d.novoFinal! < d.novoInicial!) {
    erros.push('O medidor final não pode ser menor que o inicial.');
  }

  if (inicialOk && finalOk && !mudou(d.inicialAtual, d.novoInicial) && !mudou(d.finalAtual, d.novoFinal)) {
    erros.push('Nada mudou: altere o medidor inicial ou o final.');
  }

  const motivo = d.motivo.trim().length;
  if (motivo < MOTIVO_CORRECAO_MIN) erros.push(`Motivo: escreva pelo menos ${MOTIVO_CORRECAO_MIN} caracteres.`);
  else if (motivo > MOTIVO_CORRECAO_MAX) erros.push(`Motivo: no máximo ${MOTIVO_CORRECAO_MAX} caracteres.`);

  return erros;
}

// Corpo do PUT: só o medidor que mudou, e o motivo sem espaços nas pontas.
export function montarCorrecao(d: DadosCorrecao, propagar: boolean): CorrigirMedidoresRequest {
  const corpo: CorrigirMedidoresRequest = { motivo: d.motivo.trim(), propagar };
  if (mudou(d.inicialAtual, d.novoInicial)) corpo.medidorInicial = d.novoInicial!;
  if (mudou(d.finalAtual, d.novoFinal)) corpo.medidorFinal = d.novoFinal!;
  return corpo;
}
