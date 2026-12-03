/** Recursos disponibles en el explorador de la demo app. */
export type ResourceType = 'characters' | 'episodes' | 'locations';

/** Estados posibles para filtrar personajes en la Rick and Morty API. */
export type CharacterStatusFilter = '' | 'alive' | 'dead' | 'unknown';

/** Referencia básica de ubicación u origen devuelta por la API. */
export interface ApiNamedResource {
  name: string;
  url: string;
}

/** Modelo de un personaje de Rick and Morty. */
export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: string;
  origin: ApiNamedResource;
  location: ApiNamedResource;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

/** Modelo de un episodio de Rick and Morty. */
export interface Episode {
  id: number;
  name: string;
  air_date: string;
  episode: string;
  characters: string[];
  url: string;
  created: string;
}

/** Modelo de una ubicación de Rick and Morty. */
export interface Location {
  id: number;
  name: string;
  type: string;
  dimension: string;
  residents: string[];
  url: string;
  created: string;
}

/** Metadatos de paginación de la Rick and Morty API. */
export interface ApiInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

/** Respuesta paginada estándar de la Rick and Morty API. */
export interface ApiPaginatedResponse<T> {
  info: ApiInfo;
  results: T[];
}

/** Unión de cualquiera de los tres modelos principales del explorador. */
export type ExplorerItem = Character | Episode | Location;

/** Entrada del historial de acciones que se muestra al final de la página. */
export interface ActionLogEntry {
  /** Identificador incremental, usado como clave de seguimiento en `@for`. */
  id: number;
  /** Momento exacto en que ocurrió la acción. */
  timestamp: Date;
  /** Descripción legible de la acción del usuario. */
  message: string;
}
