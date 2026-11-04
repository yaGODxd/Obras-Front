import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CorrigirMedidoresRequest, DiarioResponse } from '../../../interfaces/diario';
import { ModalDirective } from '../../directives/modal';
import { formatarMedidor, unidadeMedidor } from '../../utils/formatos';
import { DadosCorrecao, MOTIVO_CORRECAO_MAX, montarCorrecao, validarCorrecao } from '../../utils/medidores';

// Modal "Corrigir medidor" (gestor). Só exibe e emite (salvar) com o corpo pronto:
// a tela faz o PUT /diarios/{id}/medidores e devolve "salvando" e o erro da API (já em texto).
@Component({
  selector: 'app-modal-corrigir-medidor',
  standalone: true,
  imports: [DatePipe, FormsModule, ModalDirective],
  templateUrl: './modal-corrigir-medidor.html'
})
export class ModalCorrigirMedidorComponent {
  diario = input.required<DiarioResponse>();
  tipoMedidor = input<string | null>(null);
  salvando = input(false);
  erro = input('');

  salvar = output<CorrigirMedidoresRequest>();
  cancelar = output<void>();

  // Começam com os valores atuais (efetivos) do diário.
  inicial = linkedSignal<number | null>(() => this.diario().medidorInicial);
  final = linkedSignal<number | null>(() => this.diario().medidorFinal);
  motivo = signal('');
  propagar = signal(true);
  // Os erros do formulário só aparecem depois da primeira tentativa de salvar.
  tentou = signal(false);

  readonly motivoMax = MOTIVO_CORRECAO_MAX;
  unidade = computed(() => unidadeMedidor(this.tipoMedidor()));
  tamanhoMotivo = computed(() => this.motivo().trim().length);

  private dados = computed((): DadosCorrecao => ({
    inicialAtual: this.diario().medidorInicial,
    finalAtual: this.diario().medidorFinal,
    novoInicial: this.inicial(),
    novoFinal: this.final(),
    motivo: this.motivo(),
  }));
  erros = computed(() => validarCorrecao(this.dados()));

  atual(valor: number | null): string { return formatarMedidor(valor, this.tipoMedidor()); }

  enviar(): void {
    this.tentou.set(true);
    if (this.salvando() || this.erros().length > 0) return;
    this.salvar.emit(montarCorrecao(this.dados(), this.propagar()));
  }

  // Esc, X, fundo e Cancelar: não fecham no meio do envio.
  sair(): void {
    if (!this.salvando()) this.cancelar.emit();
  }
}
