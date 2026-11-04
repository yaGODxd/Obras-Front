import { Component, OnInit, signal, computed, linkedSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { VeiculoService } from '../../services/veiculo';
import { VeiculoResponse } from '../../interfaces/veiculo';
import { PaginacaoComponent } from '../../shared/components/paginacao/paginacao';
import { ErroCarregarComponent } from '../../shared/components/erro-carregar/erro-carregar';
import { mensagemDeErro } from '../../shared/utils/erros';
import { STATUS_VEICULO, badgeStatusVeiculo, rotuloStatusVeiculo } from '../../shared/utils/veiculos';
import { ClicavelDirective } from '../../shared/directives/clicavel';
import { formatarMedidor } from '../../shared/utils/formatos';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-veiculos',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginacaoComponent, ErroCarregarComponent, ClicavelDirective, StatusBadgeComponent],
  templateUrl: './veiculos.html',
  styleUrl: './veiculos.css'
})
export class Veiculos implements OnInit {

  veiculos = signal<VeiculoResponse[]>([]);
  carregando = signal(true);
  erroCarregar = signal('');
  busca = signal('');
  filtroStatus = signal('');

  veiculosFiltrados = computed(() => {
    let lista = this.veiculos();
    const termo = this.busca().toLowerCase();
    if (termo) {
      lista = lista.filter(v =>
        v.descricao.toLowerCase().includes(termo) ||
        (v.placa?.toLowerCase().includes(termo) ?? false) ||
        v.tipoNome.toLowerCase().includes(termo)
      );
    }
    if (this.filtroStatus()) {
      lista = lista.filter(v => v.status === this.filtroStatus());
    }
    return lista;
  });

  constructor(
    private router: Router,
    private veiculoService: VeiculoService
  ) {}

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erroCarregar.set('');
    this.veiculoService.listarVeiculos().subscribe({
      next: (data) => {
        this.veiculos.set(data);
        this.carregando.set(false);
      },
      error: (e) => {
        this.erroCarregar.set(mensagemDeErro(e));
        this.carregando.set(false);
      }
    });
  }

  limparFiltros() {
    this.paginaAtual.set(1);
    this.busca.set('');
    this.filtroStatus.set('');
  }

  verDetalhe(id: string) {
    this.router.navigate(['/veiculos', id]);
  }

  readonly statusVeiculo = STATUS_VEICULO;

  badgeStatus(status: string): string {
    return badgeStatusVeiculo(status);
  }

  labelStatus(status: string): string {
    return rotuloStatusVeiculo(status);
  }

  getMedidor(v: VeiculoResponse): string {
    return formatarMedidor(v.medidorAtual, v.tipoMedidor);
  }

  // Volta para a página 1 sempre que a busca ou um filtro muda.
  paginaAtual = linkedSignal({
    source: () => [this.busca(), this.filtroStatus()],
    computation: () => 1
  });
readonly porPagina = 10;

veiculosPaginados = computed(() => {
  const inicio = (this.paginaAtual() - 1) * this.porPagina;
  return this.veiculosFiltrados().slice(inicio, inicio + this.porPagina);
});

mudarPagina(p: number): void {
  this.paginaAtual.set(p);
}
}