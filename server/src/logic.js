export const round3 = value => Math.round((Number(value) + Number.EPSILON) * 1000) / 1000;
export function validateCut(available, requested) {
  const a = Number(available), r = Number(requested);
  if (!Number.isFinite(r) || r <= 0) return { ok:false, reason:"Cut length must be greater than zero." };
  if (!Number.isFinite(a) || a < 0) return { ok:false, reason:"Available length is invalid." };
  if (r > a + 0.000001) return { ok:false, reason:`Cannot cut ${r} m. Only ${a} m is available.` };
  return { ok:true, remaining:round3(a-r) };
}
