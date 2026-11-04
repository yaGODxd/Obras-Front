// Rótulos e cores das ações gravadas nos logs (código da API em maiúsculas).

const ROTULOS_ACAO: Record<string, string> = {
  LOGIN: 'Login',
  CADASTRO: 'Cadastro de usuário',
  ATUALIZAR_PERFIL: 'Perfil atualizado',
  DEFINIR_PIN: 'PIN definido',
  ABRIR_DIARIO: 'Abriu diário',
  EDITAR_DIARIO: 'Editou diário',
  FECHAR_DIARIO: 'Fechou diário',
  ASSINAR_DIARIO: 'Assinou diário',
  CORRIGIR_MEDIDOR: 'Corrigiu medidor',
  ABASTECIMENTO: 'Abastecimento',
  OCORRENCIA: 'Ocorrência',
  OCORRENCIA_STATUS: 'Status da ocorrência',
  MANUTENCAO_ABERTA: 'Manutenção aberta',
  MANUTENCAO_STATUS: 'Status da manutenção',
  USUARIO_ATIVADO: 'Usuário ativado',
  USUARIO_DESATIVADO: 'Usuário desativado',
};

const BADGES_ACAO: Record<string, string> = {
  LOGIN: 'badge-success',
  CADASTRO: 'badge-info',
  ATUALIZAR_PERFIL: 'badge-info',
  DEFINIR_PIN: 'badge-info',
  ABRIR_DIARIO: 'badge-primary',
  EDITAR_DIARIO: 'badge-primary',
  FECHAR_DIARIO: 'badge-neutral',
  ASSINAR_DIARIO: 'badge-neutral',
  CORRIGIR_MEDIDOR: 'badge-primary',
  ABASTECIMENTO: 'badge-warning',
  OCORRENCIA: 'badge-error',
  OCORRENCIA_STATUS: 'badge-error',
  MANUTENCAO_ABERTA: 'badge-warning',
  MANUTENCAO_STATUS: 'badge-success',
  USUARIO_ATIVADO: 'badge-info',
  USUARIO_DESATIVADO: 'badge-info',
};

// As ações conhecidas, na ordem do filtro.
export const ACOES_LOG: readonly string[] = Object.keys(ROTULOS_ACAO);

// Código desconhecido nunca aparece cru: "NOVA_ACAO" vira "Nova acao".
export function rotuloAcaoLog(acao: string | null | undefined): string {
  if (!acao) return '';
  if (ACOES_LOG.includes(acao)) return ROTULOS_ACAO[acao];
  const texto = acao.replace(/_+/g, ' ').trim().replace(/\s+/g, ' ').toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function badgeAcaoLog(acao: string | null | undefined): string {
  return acao && ACOES_LOG.includes(acao) ? BADGES_ACAO[acao] : 'badge-ghost';
}

// Opções do filtro: as conhecidas e, depois, qualquer código novo que apareça nos dados.
export function acoesDoFiltro(acoesNosDados: readonly string[]): string[] {
  const novas = acoesNosDados.filter(a => a && !ACOES_LOG.includes(a));
  return [...ACOES_LOG, ...new Set(novas)];
}
