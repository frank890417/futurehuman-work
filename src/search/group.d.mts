import type { Kind } from './kinds.mjs'
import type { Ranked } from './engine.mjs'

export interface Group<T extends Ranked> { kind: Kind; items: T[]; total: number; top: number }
export function groupResults<T extends Ranked>(results: T[], opts?: { perGroup?: number }): Group<T>[]
export function countByKind(results: Ranked[]): Partial<Record<Kind, number>>
