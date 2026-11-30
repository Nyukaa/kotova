import type { Context, District, Worker } from '../types';

export function getWorker(ctx: Pick<Context, 'workers'>, id: string): Worker {
  const worker = ctx.workers.find((w) => w.id === id);
  if (!worker) throw new Error(`Unknown worker: ${id}`);
  return worker;
}

export function workerIndex(ctx: Pick<Context, 'workers'>, id: string): number {
  return ctx.workers.findIndex((w) => w.id === id);
}

export function getDistrict(ctx: Pick<Context, 'districts'>, id: string): District {
  const district = ctx.districts.find((d) => d.id === id);
  if (!district) throw new Error(`Unknown district: ${id}`);
  return district;
}
