import { Component, OnInit, signal, computed, linkedSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LogService } from '../../../services/log';
import { LogResponse } from '../../../interfaces/log';
import { PaginacaoComponent } from '../../../shared/components/paginacao/paginacao';
import { ErroCarregarComponent } from '../../../shared/components/erro-carregar/erro-carregar';
import { mensagemDeErro } from '../../../shared/utils/erros';
import { AvatarComponent } from '../../../shared/components/avatar/avatar';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge';
import { instanteDaApi } from '../../../shared/utils/datas';
import { acoesDoFiltro, badgeAcaoLog, rotuloAcaoLog } from '../../../shared/utils/logs';
import { Ordenacao, ValorOrdenacao, ariaSortDaColuna, iconeOrdenacao, ordenarLista, proximaOrdenacao } from '../../../shared/utils/ordenacao';

type ColunaLog = 'data' | 'usuario' | 'acao' | 'descricao';

@Component({
  selector: 'app-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginacaoComponent, ErroCarregarComponent, AvatarComponent, StatusBadgeComponent],
  templateUrl: './logs.html',
  styleUrl: './logs.css'
})
export class LogsComponent implements OnInit {

  logs = signal<LogResponse[]>([]);
  carregando = signal(true);
  erroCarregar = signal('');
  busca = signal('');
  filtroAcao = signal('');
  filtroInicio = signal('');
  filtroFim = signal('');

  // As ações conhecidas (shared/utils/logs.ts) e qualquer código novo que apareça nos dados.
  acoes = computed(() => acoesDoFiltro(this.logs().map(l => l.acao)));

  logsFiltrados = computed(() => {
    let lista = this.logs();
    const termo = this.busca().toLowerCase();
    if (termo) {
      lista = lista.filter(l =>
        l.usuarioLogin.toLowerCase().includes(termo) ||
        (l.usuarioNome?.toLowerCase().includes(termo) ?? false) ||
        l.descricao.toLowerCase().includes(termo) ||
        l.acao.toLowerCase().includes(termo) ||
        rotuloAcaoLog(l.acao).toLowerCase().includes(termo)
      );
    }
    if (this.filtroAcao()) {
      lista = lista.filter(l => l.acao === this.filtroAcao());
    }
    return lista;
  });

  constructor(private logService: LogService) {}

  ngOnInit(): void {
    this.carregarLogs();
  }

  carregarLogs(): void {
    this.carregando.set(true);
    this.erroCarregar.set('');
    this.logService.listarLogs(
      undefined,
      undefined,
      this.filtroInicio() || undefined,
      this.filtroFim() || undefined
    ).subscribe({
      next: (data) => {
        this.logs.set(data);
        this.carregando.set(false);
      },
      error: (e) => {
        this.erroCarregar.set(mensagemDeErro(e));
        this.carregando.set(false);
      }
    });
  }

  aplicarFiltros(): void {
    this.carregarLogs();
  }

  limparFiltros(): void {
    this.paginaAtual.set(1);
    this.busca.set('');
    this.filtroAcao.set('');
    this.filtroInicio.set('');
    this.filtroFim.set('');
    this.carregarLogs();
  }

  getCorAcao(acao: string): string { return badgeAcaoLog(acao); }
  getLabelAcao(acao: string): string { return rotuloAcaoLog(acao); }

  // ─── ordenação pelo cabeçalho (sem ordenação = ordem que a API devolveu) ───

  readonly colunas: { chave: ColunaLog; titulo: string }[] = [
    { chave: 'data', titulo: 'Data/Hora' },
    { chave: 'usuario', titulo: 'Usuário' },
    { chave: 'acao', titulo: 'Ação' },
    { chave: 'descricao', titulo: 'Descrição' }
  ];
  ordenacao = signal<Ordenacao<ColunaLog> | null>(null);

  // Ordena a lista já filtrada, antes de paginar.
  logsOrdenados = computed(() => {
    const o = this.ordenacao();
    const lista = this.logsFiltrados();
    return o ? ordenarLista(lista, l => this.valorParaOrdenar(l, o.coluna), o.direcao) : lista;
  });

  ordenarPor(coluna: ColunaLog): void { this.ordenacao.update(atual => proximaOrdenacao(atual, coluna)); }
  ariaSort(coluna: ColunaLog): string { return ariaSortDaColuna(this.ordenacao(), coluna); }
  icone(coluna: ColunaLog): string { return iconeOrdenacao(this.ordenacao(), coluna); }

  private valorParaOrdenar(l: LogResponse, coluna: ColunaLog): ValorOrdenacao {
    switch (coluna) {
      case 'data': return instanteDaApi(l.criadoEm);
      case 'usuario': return l.usuarioNome ?? l.usuarioLogin;
      case 'acao': return this.getLabelAcao(l.acao);
      case 'descricao': return l.descricao;
    }
  }

  // Volta para a página 1 quando a busca, a ação, a ordenação ou a lista (novo período) muda.
  paginaAtual = linkedSignal({
    source: () => [this.busca(), this.filtroAcao(), this.ordenacao(), this.logs()],
    computation: () => 1
  });
readonly porPagina = 10;

logsPaginados = computed(() => {
  const inicio = (this.paginaAtual() - 1) * this.porPagina;
  return this.logsOrdenados().slice(inicio, inicio + this.porPagina);
});

mudarPagina(p: number): void {
  this.paginaAtual.set(p);
}
}