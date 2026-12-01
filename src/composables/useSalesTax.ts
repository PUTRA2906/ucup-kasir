// ============================================================
// Perhitungan PPN penjualan.
//
// Rumus HARUS identik dengan fungsi SQL create_transaction
// (supabase/migrations/20261130_sales_ppn.sql) agar total di layar
// sama persis dengan yang disimpan server.
//
//   gross     = Σ(price × qty)
//   merchNet  = max(gross − discount − returnAmount, 0)
//   dpp       = before_discount          -> gross
//               after_discount           -> merchNet
//               after_discount_shipping  -> merchNet + shipping
//   exclusive : tax = ROUND(dpp × rate/100),        total = merchNet + shipping + tax
//   inclusive : tax = ROUND(dpp × rate/(100+rate)), total = merchNet + shipping
//   revenue   = total − tax
// ============================================================

export type TaxMode = 'exclusive' | 'inclusive'
export type TaxBase = 'before_discount' | 'after_discount' | 'after_discount_shipping'

export interface SalesTaxInput {
  gross: number
  discount: number
  returnAmount?: number
  shipping?: number
  enabled: boolean
  rate: number
  mode?: TaxMode
  base?: TaxBase
}

export interface SalesTaxResult {
  /** Dasar Pengenaan Pajak (DPP). */
  dpp: number
  /** Nilai PPN (dibulatkan ke rupiah penuh). */
  tax: number
  /** Total yang harus dibayar (termasuk PPN). */
  total: number
  /** Pendapatan bersih (total − PPN). */
  revenue: number
  /** Apakah PPN benar-benar dikenakan. */
  applied: boolean
}

const round0 = (n: number) => Math.round(n)

export function computeSalesTax(input: SalesTaxInput): SalesTaxResult {
  const gross = Math.max(input.gross || 0, 0)
  const discount = Math.max(input.discount || 0, 0)
  const returnAmount = Math.max(input.returnAmount || 0, 0)
  const shipping = Math.max(input.shipping || 0, 0)

  const merchNet = Math.max(gross - discount - returnAmount, 0)
  const base = input.base || 'after_discount'
  const mode = input.mode || 'exclusive'
  const rate = input.rate || 0

  let dpp = merchNet
  if (base === 'before_discount') dpp = gross
  else if (base === 'after_discount_shipping') dpp = merchNet + shipping
  dpp = Math.max(dpp, 0)

  const applied = !!input.enabled && rate > 0

  if (!applied) {
    const total = merchNet + shipping
    return { dpp: 0, tax: 0, total, revenue: total, applied: false }
  }

  let tax: number
  let total: number
  if (mode === 'inclusive') {
    tax = round0((dpp * rate) / (100 + rate))
    total = merchNet + shipping
    // Jaga agar pendapatan tidak negatif bila basis > total (mis. sebelum diskon).
    tax = Math.min(tax, total)
  } else {
    tax = round0((dpp * rate) / 100)
    total = merchNet + shipping + tax
  }

  return {
    dpp,
    tax,
    total,
    revenue: total - tax,
    applied: true,
  }
}

/** Composable tipis agar pemakaian di komponen konsisten. */
export function useSalesTax() {
  return { computeSalesTax }
}
