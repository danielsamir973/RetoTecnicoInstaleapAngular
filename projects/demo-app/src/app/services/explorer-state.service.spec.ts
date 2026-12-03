import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, TestRequest } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiPaginatedResponse, Character, ExplorerItem } from '../models/rick-and-morty.models';
import { ExplorerStateService } from './explorer-state.service';

const BASE = 'https://rickandmortyapi.com/api';

const makeCharacter = (id: number, name: string): Character => ({
  id,
  name,
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth', url: '' },
  location: { name: 'Earth', url: '' },
  image: '',
  episode: [],
  url: '',
  created: '',
});

const page = (results: ExplorerItem[], pages = 3): ApiPaginatedResponse<ExplorerItem> => ({
  info: { count: pages * 20, pages, next: null, prev: null },
  results,
});

describe('ExplorerStateService', () => {
  let service: ExplorerStateService;
  let http: HttpTestingController;

  const open = (path: string): TestRequest =>
    http.expectOne((req) => req.url === `${BASE}/${path}`);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ExplorerStateService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carga personajes: activa loading, llena rows y lee la paginación', () => {
    service.fetchResources();
    expect(service.loading()).toBe(true);

    const req = open('character');
    expect(req.request.params.get('page')).toBe('1');
    req.flush(page([makeCharacter(1, 'Rick')], 42));

    expect(service.loading()).toBe(false);
    expect(service.rows().length).toBe(1);
    expect(service.totalPages()).toBe(42);
    expect(service.hasNext()).toBe(true);
    expect(service.hasPrev()).toBe(false);
  });

  it('al filtrar envía status, vuelve a la página 1 y registra la acción', () => {
    service.fetchResources();
    open('character').flush(page([makeCharacter(1, 'Rick')]));

    service.goToPage(2);
    open('character').flush(page([makeCharacter(21, 'Otro')]));
    expect(service.page()).toBe(2);

    service.setStatusFilter('dead');
    const req = open('character');
    expect(req.request.params.get('status')).toBe('dead');
    expect(req.request.params.get('page')).toBe('1');
    req.flush(page([]));
  });

  it('no repite la petición si el filtro no cambió', () => {
    service.setStatusFilter('');
    http.expectNone(() => true);
  });

  it('al cambiar de recurso reinicia filtro y página', () => {
    service.fetchResources();
    open('character').flush(page([makeCharacter(1, 'Rick')]));
    service.setStatusFilter('alive');
    open('character').flush(page([makeCharacter(1, 'Rick')]));

    service.selectResource('episodes');
    const req = open('episode');
    expect(service.statusFilter()).toBe('');
    expect(service.page()).toBe(1);
    expect(req.request.params.has('status')).toBe(false);
    req.flush(page([]));
  });

  it('trata un 404 (sin resultados) como estado vacío, no como error', () => {
    service.fetchResources();
    open('character').flush({ error: 'There is nothing here' }, { status: 404, statusText: 'Not Found' });
    expect(service.rows()).toEqual([]);
    expect(service.errorMessage()).toBeNull();
    expect(service.loading()).toBe(false);
  });

  it('un error de red (status 0) genera un mensaje claro', () => {
    service.fetchResources();
    open('character').error(new ProgressEvent('error'));
    expect(service.errorMessage()).toContain('Sin conexión');
    expect(service.loading()).toBe(false);
  });

  it('un error 500 muestra el código en el mensaje', () => {
    service.fetchResources();
    open('character').flush({}, { status: 500, statusText: 'Server Error' });
    expect(service.errorMessage()).toContain('500');
  });

  it('cancela la petición anterior si llega otra (switchMap): no hay respuestas pisadas', () => {
    service.fetchResources();
    service.selectResource('episodes');
    service.selectResource('locations');

    const pending = http.match(() => true);
    expect(pending.length).toBe(3);
    expect(pending[0].cancelled).toBe(true);
    expect(pending[1].cancelled).toBe(true);
    expect(pending[2].cancelled).toBe(false);

    pending[2].flush(page([]));
    expect(service.activeResource()).toBe('locations');
    expect(service.loading()).toBe(false);
  });

  it('goToPage respeta los límites 1..totalPages', () => {
    service.fetchResources();
    open('character').flush(page([makeCharacter(1, 'Rick')], 2));

    service.goToPage(99);
    expect(service.page()).toBe(2);
    open('character').flush(page([makeCharacter(21, 'Otro')], 2));

    service.goToPage(0);
    expect(service.page()).toBe(1);
    open('character').flush(page([makeCharacter(1, 'Rick')], 2));
  });

  it('removeItem quita solo del estado local y lo anota en el historial (más reciente primero)', () => {
    service.fetchResources();
    open('character').flush(page([makeCharacter(1, 'Rick'), makeCharacter(2, 'Morty')]));

    service.removeItem(makeCharacter(1, 'Rick'));
    expect(service.rows().map((r) => r.id)).toEqual([2]);
    expect(service.history()[0].message).toContain('Rick');

    service.registerAction('otra');
    expect(service.history()[0].message).toBe('otra');
    service.clearHistory();
    expect(service.history()).toEqual([]);
  });
});
