import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, map, Observable, of, Subject, switchMap, tap } from 'rxjs';
import { TableColumn } from 'ui-lib';
import {
  ActionLogEntry,
  ApiPaginatedResponse,
  CharacterStatusFilter,
  ExplorerItem,
  ResourceType,
} from '../models/rick-and-morty.models';

/**
 * Resultado de una petición ya normalizado: el servicio nunca expone errores HTTP
 * crudos, solo uno de estos tres casos.
 */
type FetchResult =
  | { kind: 'success'; response: ApiPaginatedResponse<ExplorerItem> }
  | { kind: 'empty' }
  | { kind: 'error'; message: string };

/** Cantidad máxima de entradas que conserva el historial de acciones. */
const MAX_HISTORY_ENTRIES = 50;

/**
 * Servicio centralizado que gestiona el estado reactivo del explorador de Rick & Morty
 * mediante Signals y realiza las consultas HTTP a la API.
 *
 * Los componentes solo leen signals y llaman métodos públicos: nunca hacen HTTP.
 */
@Injectable({
  providedIn: 'root',
})
export class ExplorerStateService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://rickandmortyapi.com/api';

  /** Segmento de URL de cada recurso en la API. */
  private readonly endpoints: Record<ResourceType, string> = {
    characters: 'character',
    episodes: 'episode',
    locations: 'location',
  };

  /** Nombre en español de cada recurso, usado en mensajes de error e historial. */
  private readonly resourceNames: Record<ResourceType, string> = {
    characters: 'personajes',
    episodes: 'episodios',
    locations: 'ubicaciones',
  };

  /**
   * Cada `next()` solicita una carga. Con `switchMap`, si llega una solicitud nueva
   * mientras otra sigue en vuelo, la anterior se cancela y su respuesta se descarta.
   */
  private readonly fetchTrigger$ = new Subject<void>();
  private nextLogId = 1;

  /** Recurso activo seleccionado por el usuario (`Characters` por defecto). */
  public readonly activeResource = signal<ResourceType>('characters');

  /** Filtro de estado (`alive`, `dead`, `unknown` o `''` sin filtro). */
  public readonly statusFilter = signal<CharacterStatusFilter>('');

  /** Registros actuales mostrados en la tabla. */
  public readonly rows = signal<ExplorerItem[]>([]);

  /** Indica si hay una petición en curso. */
  public readonly loading = signal<boolean>(false);

  /** Mensaje de error de red o API, o `null` si no hay error. */
  public readonly errorMessage = signal<string | null>(null);

  /** Registro seleccionado para visualizar en el modal de detalle. */
  public readonly selectedItem = signal<ExplorerItem | null>(null);

  /** Página actual (la API pagina de 20 en 20, empezando en 1). */
  public readonly page = signal<number>(1);

  /** Total de páginas que reporta la API para la consulta actual. */
  public readonly totalPages = signal<number>(1);

  /** Total de registros que reporta la API para la consulta actual. */
  public readonly totalCount = signal<number>(0);

  /** Historial de acciones del usuario, de la más reciente a la más antigua. */
  public readonly history = signal<ActionLogEntry[]>([]);

  /** `true` si existe una página anterior a la actual. */
  public readonly hasPrev = computed(() => this.page() > 1);

  /** `true` si existe una página posterior a la actual. */
  public readonly hasNext = computed(() => this.page() < this.totalPages());

  /** Columnas dinámicas según el recurso activo. */
  public readonly columns = computed<TableColumn[]>(() => {
    switch (this.activeResource()) {
      case 'characters':
        return [
          { key: 'id', header: 'ID' },
          { key: 'name', header: 'Nombre' },
          { key: 'status', header: 'Estado' },
          { key: 'species', header: 'Especie' },
          { key: 'gender', header: 'Género' },
        ];
      case 'episodes':
        return [
          { key: 'id', header: 'ID' },
          { key: 'name', header: 'Nombre' },
          { key: 'episode', header: 'Código' },
          { key: 'air_date', header: 'Emisión' },
        ];
      case 'locations':
        return [
          { key: 'id', header: 'ID' },
          { key: 'name', header: 'Nombre' },
          { key: 'type', header: 'Tipo' },
          { key: 'dimension', header: 'Dimensión' },
        ];
    }
  });

  /** Indica si el filtro de status aplica (solo para personajes en la API). */
  public readonly isStatusFilterSupported = computed(
    () => this.activeResource() === 'characters'
  );

  constructor() {
    this.fetchTrigger$
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap(() => this.requestCurrentPage()),
        takeUntilDestroyed()
      )
      .subscribe((result) => this.applyResult(result));
  }

  /**
   * Cambia el recurso activo, reinicia el filtro de status y la página a su estado
   * inicial y consulta el nuevo endpoint.
   * @param resource Nuevo recurso (`'characters' | 'episodes' | 'locations'`).
   */
  public selectResource(resource: ResourceType): void {
    this.activeResource.set(resource);
    this.statusFilter.set('');
    this.page.set(1);
    this.selectedItem.set(null);
    this.registerAction(`Recurso cambiado a ${this.resourceNames[resource]}`);
    this.fetchResources();
  }

  /**
   * Actualiza el filtro de estado, vuelve a la página 1 y consulta de nuevo.
   * Si el valor no cambió no hace nada, para evitar peticiones duplicadas.
   * @param status Valor del filtro (`'' | 'alive' | 'dead' | 'unknown'`).
   */
  public setStatusFilter(status: CharacterStatusFilter): void {
    if (status === this.statusFilter()) {
      return;
    }
    this.statusFilter.set(status);
    this.page.set(1);
    this.registerAction(
      status === '' ? 'Filtro de estado quitado' : `Filtro de estado: ${status}`
    );
    this.fetchResources();
  }

  /**
   * Navega a otra página de resultados, respetando los límites `1..totalPages`.
   * @param page Número de página solicitado.
   */
  public goToPage(page: number): void {
    const target = Math.min(Math.max(page, 1), this.totalPages());
    if (target === this.page()) {
      return;
    }
    this.page.set(target);
    this.registerAction(`Página ${target} de ${this.totalPages()}`);
    this.fetchResources();
  }

  /**
   * Solicita la carga de datos según el recurso, el filtro y la página vigentes.
   * Cancela cualquier petición anterior que siga en curso.
   */
  public fetchResources(): void {
    this.fetchTrigger$.next();
  }

  /**
   * Abre el modal de detalle asignando el elemento seleccionado.
   * @param item Registro seleccionado desde la tabla.
   */
  public openDetail(item: ExplorerItem): void {
    this.selectedItem.set(item);
    this.registerAction(`Ver detalle: ${item.name}`);
  }

  /**
   * Cierra el modal de detalle limpiando la selección actual.
   */
  public closeDetail(): void {
    this.selectedItem.set(null);
    this.registerAction('Detalle cerrado');
  }

  /**
   * Elimina un registro solo del estado local (la API no se modifica).
   * Al cambiar de página o de filtro el registro vuelve a aparecer.
   * @param item Registro a quitar de la tabla.
   */
  public removeItem(item: ExplorerItem): void {
    this.rows.update((current) => current.filter((row) => row.id !== item.id));
    this.registerAction(`Registro eliminado: ${item.name}`);
  }

  /**
   * Agrega una entrada al historial de acciones (máximo {@link MAX_HISTORY_ENTRIES}).
   * Crea un arreglo nuevo en lugar de mutar el actual, para que el signal notifique.
   * @param message Descripción de la acción.
   */
  public registerAction(message: string): void {
    const entry: ActionLogEntry = {
      id: this.nextLogId++,
      timestamp: new Date(),
      message,
    };
    this.history.update((current) => [entry, ...current].slice(0, MAX_HISTORY_ENTRIES));
  }

  /** Vacía el historial de acciones. */
  public clearHistory(): void {
    this.history.set([]);
  }

  /** Construye y ejecuta la petición HTTP, convirtiendo cualquier fallo en un `FetchResult`. */
  private requestCurrentPage(): Observable<FetchResult> {
    const resource = this.activeResource();
    let params = new HttpParams().set('page', this.page());

    const status = this.statusFilter();
    if (this.isStatusFilterSupported() && status !== '') {
      params = params.set('status', status);
    }

    return this.http
      .get<ApiPaginatedResponse<ExplorerItem>>(
        `${this.baseUrl}/${this.endpoints[resource]}`,
        { params }
      )
      .pipe(
        map((response): FetchResult => ({ kind: 'success', response })),
        catchError((error: HttpErrorResponse) => of(this.toFailure(error, resource)))
      );
  }

  /**
   * Traduce un error HTTP. La API responde 404 cuando una búsqueda no tiene resultados:
   * eso NO es un fallo, es un estado vacío.
   */
  private toFailure(error: HttpErrorResponse, resource: ResourceType): FetchResult {
    if (error.status === 404) {
      return { kind: 'empty' };
    }
    const name = this.resourceNames[resource];
    if (error.status === 0) {
      return {
        kind: 'error',
        message: `Sin conexión: no se pudieron cargar los ${name}. Revisa tu internet e intenta de nuevo.`,
      };
    }
    return {
      kind: 'error',
      message: `La API respondió con un error (${error.status}) al cargar los ${name}.`,
    };
  }

  /** Vuelca el resultado normalizado en los signals de estado. */
  private applyResult(result: FetchResult): void {
    switch (result.kind) {
      case 'success':
        this.rows.set(result.response.results);
        this.totalPages.set(result.response.info.pages);
        this.totalCount.set(result.response.info.count);
        break;
      case 'empty':
        this.rows.set([]);
        this.totalPages.set(1);
        this.totalCount.set(0);
        break;
      case 'error':
        this.rows.set([]);
        this.totalPages.set(1);
        this.totalCount.set(0);
        this.errorMessage.set(result.message);
        break;
    }
    this.loading.set(false);
  }
}
