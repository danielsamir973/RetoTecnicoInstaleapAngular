import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Button } from './button';

describe('Button', () => {
  let fixture: ComponentFixture<Button>;
  let emitted: number;

  const nativeButton = (): HTMLButtonElement =>
    (fixture.nativeElement as HTMLElement).querySelector('button') as HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Button] }).compileComponents();
    fixture = TestBed.createComponent(Button);
    fixture.componentRef.setInput('label', 'Guardar');
    emitted = 0;
    fixture.componentInstance.clicked.subscribe(() => emitted++);
    await fixture.whenStable();
  });

  it('muestra el texto de label', () => {
    expect(nativeButton().textContent).toContain('Guardar');
  });

  it('emite clicked cuando está habilitado', () => {
    nativeButton().click();
    expect(emitted).toBe(1);
  });

  it('NO emite clicked cuando disabled es true', async () => {
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();
    nativeButton().click();
    expect(nativeButton().disabled).toBe(true);
    expect(emitted).toBe(0);
  });

  it('NO emite clicked y muestra spinner cuando loading es true', async () => {
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    nativeButton().click();
    expect(emitted).toBe(0);
    expect(nativeButton().querySelector('.animate-spin')).not.toBeNull();
    expect(nativeButton().getAttribute('aria-busy')).toBe('true');
  });

  it('handleClick tampoco emite si se invoca directo estando bloqueado', async () => {
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();
    fixture.componentInstance.handleClick();
    expect(emitted).toBe(0);
  });
});
