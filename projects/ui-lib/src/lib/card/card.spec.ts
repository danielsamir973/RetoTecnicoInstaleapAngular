import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Card } from './card';

describe('Card', () => {
  let fixture: ComponentFixture<Card>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Card] }).compileComponents();
    fixture = TestBed.createComponent(Card);
    fixture.componentRef.setInput('title', 'Rick Sanchez');
    await fixture.whenStable();
  });

  it('muestra el título y oculta el subtítulo si es null', () => {
    expect(el().querySelector('h3')?.textContent).toContain('Rick Sanchez');
    expect(el().querySelector('header p')).toBeNull();
  });

  it('muestra el subtítulo cuando se entrega', async () => {
    fixture.componentRef.setInput('subtitle', 'Personaje');
    await fixture.whenStable();
    expect(el().querySelector('header p')?.textContent).toContain('Personaje');
  });

  it('emite headerClicked al hacer clic en el header', () => {
    let emitted = 0;
    fixture.componentInstance.headerClicked.subscribe(() => emitted++);
    (el().querySelector('header') as HTMLElement).click();
    expect(emitted).toBe(1);
  });
});
