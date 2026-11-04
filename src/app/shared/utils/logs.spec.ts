import { ACOES_LOG, acoesDoFiltro, badgeAcaoLog, rotuloAcaoLog } from './logs';

describe('ações dos logs', () => {
  it('rótulos das 16 ações', () => {
    const esperado: Record<string, string> = {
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
    expect(ACOES_LOG).toEqual(Object.keys(esperado));
    for (const [codigo, rotulo] of Object.entries(esperado)) {
      expect(rotuloAcaoLog(codigo)).toBe(rotulo);
    }
  });

  it('cores: as antigas mantidas e as novas como as parecidas', () => {
    expect(badgeAcaoLog('LOGIN')).toBe('badge-success');
    expect(badgeAcaoLog('CADASTRO')).toBe('badge-info');
    expect(badgeAcaoLog('ATUALIZAR_PERFIL')).toBe('badge-info');
    expect(badgeAcaoLog('ABRIR_DIARIO')).toBe('badge-primary');
    expect(badgeAcaoLog('FECHAR_DIARIO')).toBe('badge-neutral');
    expect(badgeAcaoLog('ABASTECIMENTO')).toBe('badge-warning');
    expect(badgeAcaoLog('OCORRENCIA')).toBe('badge-error');
    expect(badgeAcaoLog('MANUTENCAO_ABERTA')).toBe('badge-warning');
    expect(badgeAcaoLog('MANUTENCAO_STATUS')).toBe('badge-success');

    expect(badgeAcaoLog('EDITAR_DIARIO')).toBe(badgeAcaoLog('ABRIR_DIARIO'));
    expect(badgeAcaoLog('ASSINAR_DIARIO')).toBe(badgeAcaoLog('FECHAR_DIARIO'));
    expect(badgeAcaoLog('CORRIGIR_MEDIDOR')).toBe(badgeAcaoLog('EDITAR_DIARIO'));
    expect(badgeAcaoLog('DEFINIR_PIN')).toBe(badgeAcaoLog('ATUALIZAR_PERFIL'));
    expect(badgeAcaoLog('OCORRENCIA_STATUS')).toBe(badgeAcaoLog('OCORRENCIA'));
    expect(badgeAcaoLog('USUARIO_ATIVADO')).toBe(badgeAcaoLog('CADASTRO'));
    expect(badgeAcaoLog('USUARIO_DESATIVADO')).toBe(badgeAcaoLog('CADASTRO'));
  });

  it('código desconhecido vira texto normal, em cinza (nunca cru)', () => {
    expect(rotuloAcaoLog('EXCLUIR_VEICULO')).toBe('Excluir veiculo');
    expect(rotuloAcaoLog('BACKUP')).toBe('Backup');
    expect(rotuloAcaoLog('toString')).toBe('Tostring');
    expect(badgeAcaoLog('toString')).toBe('badge-ghost');
    expect(rotuloAcaoLog('_NOVA__ACAO_')).toBe('Nova acao');
    expect(badgeAcaoLog('EXCLUIR_VEICULO')).toBe('badge-ghost');
  });

  it('sem ação fica vazio', () => {
    expect(rotuloAcaoLog('')).toBe('');
    expect(rotuloAcaoLog(null)).toBe('');
    expect(badgeAcaoLog(undefined)).toBe('badge-ghost');
  });

  it('filtro: as 16 (com CORRIGIR_MEDIDOR) e os códigos novos dos dados, sem repetir', () => {
    expect(acoesDoFiltro([])).toContain('CORRIGIR_MEDIDOR');
    const opcoes = acoesDoFiltro(['LOGIN', 'EXCLUIR_VEICULO', 'ASSINAR_DIARIO', 'EXCLUIR_VEICULO', '']);
    expect(opcoes).toEqual([...ACOES_LOG, 'EXCLUIR_VEICULO']);
    expect(acoesDoFiltro([])).toEqual([...ACOES_LOG]);
  });
});
