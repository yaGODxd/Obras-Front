import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalCorrigirMedidorComponent } from './modal-corrigir-medidor';
import { CorrigirMedidoresRequest, DiarioResponse } from '../../../interfaces/diario';

const diario: DiarioResponse = {
  id: 'd1', status: 'assinado', veiculoDescricao: 'Caminhão 1', veiculoPlaca: 'ABC1D23', motoristaNome: 'João',
  medidorInicial: 1200, medidorFinal: 1250, medidorPercorrido: 50, destino: 'Centro',
  abertoEm: '2026-10-18T11:00:00Z', fechadoEm: '2026-10-18T19:00:00Z',
};

describe('ModalCorrigirMedidorComponent', () => {
  let fixture: ComponentFixture<ModalCorrigirMedidorComponent>;
  const el = () => fixture.nativeElement as HTMLElement;
  const campo = <T extends HTMLElement>(id: string) => el().querySelector<T>(`#${id}`)!;
  const botao = (texto: string) => Array.from(el().querySelectorAll('button')).find(b => b.textContent?.includes(texto))!;

  async function digitar(id: string, valor: string): Promise<void> {
    const c = campo<HTMLInputElement | HTMLTextAreaElement>(id);
    c.value = valor;
    c.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ModalCorrigirMedidorComponent] }).compileComponents();
    fixture = TestBed.createComponent(ModalCorrigirMedidorComponent);
    fixture.componentRef.setInput('diario', diario);
    fixture.componentRef.setInput('tipoMedidor', 'horimetro');
    await fixture.whenStable();
  });

  it('modal acessível, com os valores atuais, a unidade e a caixa de ajuste marcada', () => {
    expect(el().querySelector('[role="dialog"]')).not.toBeNull();
    expect(el().querySelector('h3')?.textContent).toContain('Corrigir medidor');
    expect(campo<HTMLInputElement>('corrigir-inicial').value).toBe('1200');
    expect(campo<HTMLInputElement>('corrigir-final').value).toBe('1250');
    expect(el().textContent).toContain('Atual: 1.250 h');
    expect(el().textContent).toContain('O medidor inicial do próximo diário');
    expect(el().querySelector<HTMLInputElement>('input[type="checkbox"]')!.checked).toBe(true);
  });

  it('contador do motivo (sem os espaços das pontas)', async () => {
    await digitar('corrigir-motivo', '  abc  ');
    expect(el().textContent).toContain('3/300 caracteres');
  });

  it('erros só depois de tentar salvar, e nada é emitido', async () => {
    const emitidos: CorrigirMedidoresRequest[] = [];
    fixture.componentInstance.salvar.subscribe(c => emitidos.push(c));
    expect(el().querySelector('[role="alert"]')).toBeNull();

    botao('Salvar correção').click();
    await fixture.whenStable();
    const alerta = el().querySelector('[role="alert"]')?.textContent ?? '';
    expect(alerta).toContain('Nada mudou');
    expect(alerta).toContain('Motivo: escreva pelo menos 5 caracteres.');
    expect(emitidos).toEqual([]);
  });

  it('salvar emite só o campo que mudou, o motivo e o "propagar"', async () => {
    const emitidos: CorrigirMedidoresRequest[] = [];
    fixture.componentInstance.salvar.subscribe(c => emitidos.push(c));
    await digitar('corrigir-final', '1260');
    await digitar('corrigir-motivo', ' Digitado errado ');
    const caixa = el().querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    caixa.click();
    await fixture.whenStable();

    botao('Salvar correção').click();
    expect(emitidos).toEqual([{ medidorFinal: 1260, motivo: 'Digitado errado', propagar: false }]);
  });

  it('salvando: botões desligados e Esc não fecha; erro da API aparece no modal', async () => {
    let cancelou = 0;
    fixture.componentInstance.cancelar.subscribe(() => cancelou++);
    fixture.componentRef.setInput('salvando', true);
    await fixture.whenStable();
    expect(botao('Salvar correção').disabled).toBe(true);
    expect(botao('Cancelar').disabled).toBe(true);
    el().querySelector('[role="dialog"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(cancelou).toBe(0);

    fixture.componentRef.setInput('salvando', false);
    fixture.componentRef.setInput('erro', 'Diário não encontrado.');
    await fixture.whenStable();
    expect(el().textContent).toContain('Diário não encontrado.');
  });

  it('Cancelar avisa o pai', () => {
    let cancelou = 0;
    fixture.componentInstance.cancelar.subscribe(() => cancelou++);
    botao('Cancelar').click();
    expect(cancelou).toBe(1);
  });
});
