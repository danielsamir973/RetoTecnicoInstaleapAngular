import { HttpClient, HttpParams } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { TableColumn } from 'ui-lib';
import {
  ApiPaginatedResponse,
  Character,
  CharacterStatusFilter,
  Episode,
  ExplorerItem,
  Location,
  ResourceType,
} from '../models/rick-and-morty.models';

/**
 * Servicio centralizado que gestiona el estado reactivo del explorador de Rick & Morty
 * mediante Signals y realiza las consultas HTTP a la API.
 */
@Injectable({
  providedIn: 'root',
})
export class ExplorerStateService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://rickandmortyapi.com/api';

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

  /**
   * Cambia el recurso activo, reinicia el filtro de status a su estado inicial
   * y consulta el nuevo endpoint.
   * @param resource Nuevo recurso (`'characters' | 'episodes' | 'locations'`).
   */
  public selectResource(resource: ResourceType): void {
    this.activeResource.set(resource);
    this.statusFilter.set('');
    this.selectedItem.set(null);
    this.fetchResources();
  }

  /**
   * Actualiza el filtro de estado y vuelve a consultar los datos.
   * @param status Valor del filtro (`'' | 'alive' | 'dead' | 'unknown'`).
   */
  public setStatusFilter(status: CharacterStatusFilter): void {
    this.statusFilter.set(status);
    this.fetchResources();
  }

  /**
   * Ejecuta la petición HTTP según el recurso activo y el filtro vigente.
   */
  public fetchResources(): void {
    const resource = this.activeResource();
    const endpoint = `${this.baseUrl}/${resource === 'characters' ? 'character' : resource === 'episodes' ? 'episode' : 'location'}`;

    let params = new HttpParams();
    const currentStatus = this.statusFilter();

    if (resource === 'characters' && currentStatus !== '') {
      params = params.set('status', currentStatus);
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    if (resource === 'characters') {
      this.http
        .get<ApiPaginatedResponse<Character>>(endpoint, { params })
        .subscribe({
          next: (res) => {
            this.rows.set(res.results);
            this.loading.set(false);
          },
          error: () => {
            this.rows.set([]);
            this.errorMessage.set(
              'No se pudieron cargar los personajes con el filtro actual.'
            );
            this.loading.set(false);
          },
        });
    } else if (resource === 'episodes') {
      this.http
        .get<ApiPaginatedResponse<Episode>>(endpoint, { params })
        .subscribe({
          next: (res) => {
            this.rows.set(res.results);
            this.loading.set(false);
          },
          error: () => {
            this.rows.set([]);
            this.errorMessage.set('No se pudieron cargar los episodios.');
            this.loading.set(false);
          },
        });
    } else {
      this.http
        .get<ApiPaginatedResponse<Location>>(endpoint, { params })
        .subscribe({
          next: (res) => {
            this.rows.set(res.results);
            this.loading.set(false);
          },
          error: () => {
            this.rows.set([]);
            this.errorMessage.set('No se pudieron cargar las ubicaciones.');
            this.loading.set(false);
          },
        });
    }
  }

  /**
   * Abre el modal de detalle asignando el elemento seleccionado.
   * @param item Registro seleccionado desde la tabla.
   */
  public openDetail(item: ExplorerItem): void {
    this.selectedItem.set(item);
  }

  /**
   * Cierra el modal de detalle limpiando la selección actual.
   */
  public closeDetail(): void {
    this.selectedItem.set(null);
  }
}
