import type { Sql } from 'postgres'
export const ESQUEMA: string
export const VERSION: string
export function ponerAlDia(sql: Sql): Promise<void>
