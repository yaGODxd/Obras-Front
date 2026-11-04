// Ciclo do diário na API: aberto -> fechado (pendente de assinatura) -> assinado.
export type StatusDiario = 'aberto' | 'fechado' | 'assinado';

// Usado na lista (GET /diarios) e no diário aberto do motorista (GET /diarios/aberto/{login}).
export interface DiarioResponse {
  id: string;
  veiculoDescricao: string;
  veiculoPlaca: string | null;
  motoristaNome: string;
  medidorInicial: number;
  medidorFinal: number | null;
  medidorPercorrido: number | null;
  destino: string | null;
  status: StatusDiario;
  abertoEm: string | null;
  fechadoEm: string | null;
  // Correção de medidor pelo gestor (PUT /diarios/{id}/medidores). Os medidores acima já vêm EFETIVOS
  // (corrigidos); os originais assinados ficam guardados à parte. Ausente = sem correção.
  corrigido?: boolean;
  medidorInicialOriginal?: number | null;
  medidorFinalOriginal?: number | null;
  corrigidoPor?: string | null;
  corrigidoEm?: string | null;
  motivoCorrecao?: string | null;
}

// PUT /diarios/{id}/medidores (só gestor). Vai só o medidor que mudou; motivo de 5 a 300 caracteres.
export interface CorrigirMedidoresRequest {
  medidorInicial?: number;
  medidorFinal?: number;
  motivo: string;
  // Ajusta também o diário vizinho quando o medidor dele era o mesmo valor.
  propagar: boolean;
}

export interface DiarioAjustado {
  id: string;
  campo: 'medidorInicial' | 'medidorFinal';
  de: number;
  para: number;
}

// Resposta: o diário corrigido, os vizinhos ajustados e avisos em texto (opcionais).
export interface CorrigirMedidoresResponse extends DiarioResponse {
  diariosAjustados?: DiarioAjustado[];
  avisos?: string[];
}

// GET /diarios/{id}/verificar (exige token). "integro: false" = conteúdo mudou depois da assinatura.
export interface VerificacaoDiario {
  assinado: boolean;
  integro: boolean;
  assinadoEm: string | null;
  mensagem: string;
}

export interface DiarioResumoMensal {
  veiculoId: string;
  veiculoDescricao: string;
  veiculoPlaca: string | null;
  mes: number;
  ano: number;
  totalDiarios: number;
  primeiroMedidor: number;
  ultimoMedidor: number;
  totalPercorrido: number;
}
