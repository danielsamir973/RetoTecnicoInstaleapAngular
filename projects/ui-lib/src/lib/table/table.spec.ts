import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Table, TableAction, TableColumn } from './table';

interface Row {
  id: number;
  name: string;
}

describe('Table', () => {
  const columns: TableColumn[] = [
    { key: 'id', header: 'ID' },
    { key: 'name', header: 'Nombre' },
  ];
  const rows: Row[] = [
    { id: 1, name: 'Rick' },
    { id: 2, name: 'Morty' },
  ];
  let fixture: ComponentFixture<Table<Row>>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Table] }).compileComponents();
    fixture = TestBed.createComponent<Table<Row>>(Table);
    fixture.componentRef.setInput('columns', columns);
    fixture.componentRef.setInput('rows', rows);
    await fixture.whenStable();
  });

  it('renderiza una fila por registro con los valores de cada columna', () => {
    const bodyRows = el().querySelectorAll('tbody tr');
    expect(bodyRows.length).toBe(2);
    expect(bodyRows[0].textContent).toContain('Rick');
  });

  it('muestra skeleton rows cuando loading es true', async () => {
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    expect(el().querySelectorAll('tbody tr.animate-pulse').length).toBe(5);
    expect(el().textContent).not.toContain('Rick');
  });

  it('muestra el mensaje vacío cuando no hay filas', async () => {
    fixture.componentRef.setInput('rows', []);
    fixture.componentRef.setInput('emptyMessage', 'Nada por aquí');
    await fixture.whenStable();
    expect(el().textContent).toContain('Nada por aquí');
    expect(el().querySelector('table')).toBeNull();
  });

  it('muestra el error con role=alert y tiene prioridad sobre los datos', async () => {
    fixture.componentRef.setInput('errorMessage', 'Sin conexión');
    await fixture.whenStable();
    expect(el().querySelector('[role="alert"]')?.textContent).toContain('Sin conexión');
    expect(el().querySelector('table')).toBeNull();
  });

  it('emite { action: "delete", row } al pulsar Eliminar', () => {
    const emitted: TableAction<Row>[] = [];
    fixture.componentInstance.actionTriggered.subscribe((a) => emitted.push(a));
    const buttons = el().querySelectorAll<HTMLButtonElement>('tbody tr:first-child button');
    buttons[1].click();
    expect(emitted).toEqual([{ action: 'delete', row: rows[0] }]);
  });

  it('emite { action: "view", row } al pulsar Ver', () => {
    const emitted: TableAction<Row>[] = [];
    fixture.componentInstance.actionTriggered.subscribe((a) => emitted.push(a));
    el().querySelectorAll<HTMLButtonElement>('tbody tr:last-child button')[0].click();
    expect(emitted).toEqual([{ action: 'view', row: rows[1] }]);
  });
});
