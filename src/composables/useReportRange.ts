/**
 * Rentang tanggal bersama untuk halaman laporan.
 *
 * Menyimpan preset (Hari Ini, 7 Hari, …) dan rentang tanggal lokal
 * (`YYYY-MM-DD`) sesuai zona waktu perangkat. Jangan memakai
 * `toISOString()` untuk tanggal — itu UTC dan bisa menggeser tanggal WIB.
 */
import { ref } from 'vue'
import { localDateStr, localTodayStr, localDateOffsetStr } from '@/utils/date'

export type ReportPreset =
  | 'today'
  | '7days'
  | '30days'
  | 'thisMonth'
  | 'lastMonth'
  | 'thisYear'
  | 'custom'

export const REPORT_PRESETS: { label: string; value: ReportPreset }[] = [
  { label: 'Hari Ini', value: 'today' },
  { label: '7 Hari', value: '7days' },
  { label: '30 Hari', value: '30days' },
  { label: 'Bulan Ini', value: 'thisMonth' },
  { label: 'Bulan Lalu', value: 'lastMonth' },
  { label: 'Tahun Ini', value: 'thisYear' },
]

export function rangeForPreset(preset: ReportPreset): { start: string; end: string } {
  const today = localTodayStr()
  const now = new Date()

  switch (preset) {
    case 'today':
      return { start: today, end: today }
    case '7days':
      return { start: localDateOffsetStr(-6), end: today }
    case '30days':
      return { start: localDateOffsetStr(-29), end: today }
    case 'thisMonth':
      return { start: localDateStr(new Date(now.getFullYear(), now.getMonth(), 1)), end: today }
    case 'lastMonth':
      return {
        start: localDateStr(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        end: localDateStr(new Date(now.getFullYear(), now.getMonth(), 0)),
      }
    case 'thisYear':
      return { start: localDateStr(new Date(now.getFullYear(), 0, 1)), end: today }
    default:
      return { start: today, end: today }
  }
}

export function useReportRange(initial: ReportPreset = 'thisMonth') {
  const preset = ref<ReportPreset>(initial)
  const initialRange = rangeForPreset(initial)
  const start = ref(initialRange.start)
  const end = ref(initialRange.end)

  function applyPreset(next: ReportPreset) {
    preset.value = next
    if (next === 'custom') return
    const range = rangeForPreset(next)
    start.value = range.start
    end.value = range.end
  }

  /** Dipanggil saat pengguna memilih tanggal manual di DateRangeField. */
  function markCustom() {
    preset.value = 'custom'
  }

  return { preset, start, end, applyPreset, markCustom, presets: REPORT_PRESETS }
}
