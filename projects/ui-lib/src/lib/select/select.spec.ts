import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Select, SelectOption } from './select';

describe('Select', () => {
  const options: SelectOption[] = [
    { label: 'Alive', value: 'alive' },
    { label: 'Dead', value: 'dead' },
  ];
  let fixture: ComponentFixture<Select>;

  const nativeSelect = (): HTMLSelectElement =>
    (fixture.nativeElement as HTMLElement).querySelector('select') as HTMLSelectElement;

  const choose = (value: string): void => {
    nativeSelect().value = value;
    nativeSelect().dispatchEvent(new Event('change'));
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Select] }).compileComponents();
    fixture = TestBed.createComponent(Select);
    fixture.componentRef.setInput('label', 'Estado');
    fixture.componentRef.setInput('options', options);
    fixture.componentRef.setInput('placeholder', 'Todos');
    await fixture.whenStable();
  });

  it('renderiza el placeholder más una opción por cada elemento', () => {
    expect(nativeSelect().options.length).toBe(3);
    expect(nativeSelect().options[0].textContent).toContain('Todos');
  });

  it('al elegir una opción actualiza el model y emite el objeto completo', () => {
    const emitted: SelectOption[] = [];
    fixture.componentInstance.selectionChange.subscribe((o) => emitted.push(o));
    choose('dead');
    expect(fixture.componentInstance.value()).toBe('dead');
    expect(emitted).toEqual([{ label: 'Dead', value: 'dead' }]);
  });

  it('elegir el placeholder devuelve el model a null (permite quitar el filtro)', () => {
    choose('alive');
    choose('');
    expect(fixture.componentInstance.value()).toBeNull();
  });

  it('no reacciona si está disabled', async () => {
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();
    choose('alive');
    expect(fixture.componentInstance.value()).toBeNull();
  });

  it('muestra un skeleton en lugar del select mientras loading', async () => {
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    expect(nativeSelect()).toBeNull();
  });
});
