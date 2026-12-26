import { ActiveRental, PricingConfig } from '../types';

export type BlockMinutes = 15 | 30 | 45 | 60;
export const BLOCK_MINUTES: BlockMinutes[] = [15, 30, 45, 60];

// Bloques que se ofrecen: los que tienen precio mayor a cero.
export function getActiveBlocks(pricing: PricingConfig): { minutes: BlockMinutes; price: number }[] {
  return BLOCK_MINUTES.filter((m) => pricing[m] > 0).map((minutes) => ({ minutes, price: pricing[minutes] }));
}

// El precio por minuto del bloque más caro (el que más cobra cada minuto).
export function getAutoPerMinute(pricing: PricingConfig): number {
  return Math.max(0, ...getActiveBlocks(pricing).map((b) => b.price / b.minutes));
}

export function getPerMinute(pricing: PricingConfig): number {
  return pricing.extraPerMinute ?? getAutoPerMinute(pricing);
}

// Lo que vale una cantidad total de minutos: bloques completos y el resto por minuto,
// sin superar nunca lo que saldría el bloque siguiente.
export function quoteTotalTime(pricing: PricingConfig, minutes: number): number {
  const blocks = getActiveBlocks(pricing);
  const perMinute = getPerMinute(pricing);
  const largest = blocks[blocks.length - 1];
  if (!largest) return Math.round(minutes * perMinute);
  const wholeBlocks = Math.floor(minutes / largest.minutes) * largest.price;
  const rest = minutes % largest.minutes;
  if (rest === 0) return wholeBlocks;
  const covered = blocks.filter((b) => b.minutes <= rest).pop() ?? { minutes: 0, price: 0 };
  const next = blocks.find((b) => b.minutes > rest)!;
  return wholeBlocks + Math.min(covered.price + Math.round((rest - covered.minutes) * perMinute), next.price);
}

// Al agregar tiempo se paga la diferencia con el tiempo total: 15 min más otros 15 salen lo mismo que 30.
export function quoteAddedTime(pricing: PricingConfig, rental: ActiveRental, minutes: number): number {
  const alreadyCovered = Math.max(quoteTotalTime(pricing, rental.totalMinutes), rental.pricePaid);
  return Math.max(0, quoteTotalTime(pricing, rental.totalMinutes + minutes) - alreadyCovered);
}

// Turno de duración libre: se cobra el bloque que lo cubre; si es más largo que todos, el tiempo total.
export function quoteRental(pricing: PricingConfig, minutes: number): number {
  const cover = getActiveBlocks(pricing).find((b) => b.minutes >= minutes);
  return cover ? cover.price : quoteTotalTime(pricing, minutes);
}
