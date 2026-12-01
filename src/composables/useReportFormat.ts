/**
 * Helper format bersama untuk halaman laporan.
 *
 * Semua laporan memakai format Rupiah & tanggal yang sama supaya konsisten.
 * Tanggal lokal memakai `src/utils/date.ts` — jangan pakai `toISOString()`
 * (zona UTC menggeser tanggal WIB).
 */
import { localDateFromIso, parseBusinessDate } from '@/utils/date'

const currencyFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
const decimalFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** Ubah timestamp ISO / tanggal 'YYYY-MM-DD' menjadi kunci tanggal lokal. */
function toDateKey(value?: string | null): string {
  if (!value) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  return localDateFromIso(value)
}

export function useReportFormat() {
  const formatCurrency = (value: number | null | undefined): string =>
    currencyFormatter.format(Number(value) || 0)

  const formatNumber = (value: number | null | undefined): string =>
    numberFormatter.format(Number(value) || 0)

  const formatDecimal = (value: number | null | undefined): string =>
    decimalFormatter.format(Number(value) || 0)

  /** Format ringkas untuk kartu di layar kecil: Rp 1,2 jt / 850 rb. */
  const formatShort = (value: number | null | undefined): string => {
    const n = Number(value) || 0
    const abs = Math.abs(n)
    if (abs >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toFixed(1).replace('.', ',')} M`
    if (abs >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1).replace('.', ',')} jt`
    if (abs >= 1_000) return `Rp ${Math.round(n / 1_000)} rb`
    return `Rp ${n}`
  }

  const formatDate = (value?: string | null): string => {
    if (!value) return '-'
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? parseBusinessDate(value)
      : new Date(value)
    if (!date || Number.isNaN(date.getTime())) return '-'
    return dateFormatter.format(date)
  }

  const formatDateTime = (value?: string | null): string => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '-'
    return dateTimeFormatter.format(date)
  }

  const formatDateRange = (start?: string | null, end?: string | null): string => {
    if (!start && !end) return 'Semua tanggal'
    if (start && end) {
      if (start === end) return formatDate(start)
      return `${formatDate(start)} – ${formatDate(end)}`
    }
    return formatDate(start || end)
  }

  const formatPercent = (value: number | null | undefined, digits = 1): string =>
    `${(Number(value) || 0).toFixed(digits)}%`

  return {
    formatCurrency,
    formatNumber,
    formatDecimal,
    formatShort,
    formatDate,
    formatDateTime,
    formatDateRange,
    formatPercent,
    toDateKey,
  }
}
