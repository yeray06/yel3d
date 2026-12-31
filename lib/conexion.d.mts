import type postgres from 'postgres'
export function urlBase(): string
export function conectar(url: string, opciones?: postgres.Options<{}>): postgres.Sql
