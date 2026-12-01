import { supabase } from '@/lib/supabase'
import { requireCurrentStoreId } from '@/lib/currentStore'
import { dataUrlToBlob } from '@/lib/image'
import type { StoreSettings, StoreSettingsUpdate } from '@/types/database'

// ============================================================
// Supabase Service: Store Settings
//
// Sejak RBAC (migrasi 0002), tabel `store_settings` sudah dilebur ke
// `stores` (1 toko = 1 baris). Nama kolom pun berubah (store_name -> name,
// dst). Service ini adalah SATU-SATUNYA tempat translasi itu terjadi, supaya
// `StoreSettings` type & 17 view pemakainya tidak perlu diubah.
//
// Akses baris: RLS `stores_select` hanya mengembalikan toko milik user
// (id = current_store_id()), jadi tidak perlu filter user_id lagi.
// ============================================================

const DEFAULT_SETTINGS: Omit<StoreSettings, 'id' | 'created_at' | 'updated_at'> = {
  store_name: 'Ucup Kasir',
  store_subtitle: 'Toko Berkat Jaya Makmur',
  store_address: '',
  store_phone: '',
  store_email: '',
  tax_enabled: false,
  tax_rate: 0,
  tax_mode: 'exclusive',
  tax_base: 'after_discount',
  currency: 'IDR',
  receipt_footer: 'Terima kasih atas kunjungan Anda',
  default_credit_limit: 0,
  loading_rate_per_sack: 0,
  unloading_rate_per_sack: 0,
  driver_fee_default: 0,
  logo_url: '',
  npwp: '',
  city: '',
  open_days: ['sen', 'sel', 'rab', 'kam', 'jum', 'sab'],
  open_time: '07:00',
  close_time: '21:00',
  bank_name: '',
  bank_number: '',
  bank_holder: '',
  show_on_receipt: true,
}

/** Baris `stores` -> bentuk `StoreSettings` (nama kolom lama). */
function fromStoreRow(r: any): StoreSettings {
  return {
    id: r.id,
    store_name: r.name ?? DEFAULT_SETTINGS.store_name,
    store_subtitle: r.subtitle ?? undefined,
    store_address: r.address ?? undefined,
    store_phone: r.phone ?? undefined,
    store_email: r.email ?? undefined,
    tax_enabled: !!r.tax_enabled,
    tax_rate: Number(r.tax_rate ?? 0),
    tax_mode: r.tax_mode === 'inclusive' ? 'inclusive' : 'exclusive',
    tax_base: r.tax_base === 'before_discount' || r.tax_base === 'after_discount_shipping'
      ? r.tax_base
      : 'after_discount',
    default_credit_limit: Number(r.default_credit_limit ?? 0),
    loading_rate_per_sack: Number(r.loading_rate_per_sack ?? 0),
    unloading_rate_per_sack: Number(r.unloading_rate_per_sack ?? 0),
    driver_fee_default: Number(r.driver_fee_default ?? 0),
    currency: r.currency ?? 'IDR',
    receipt_footer: r.receipt_footer ?? undefined,
    logo_url: r.logo_url ?? '',
    npwp: r.npwp ?? '',
    city: r.city ?? '',
    open_days: Array.isArray(r.open_days) ? (r.open_days as string[]) : DEFAULT_SETTINGS.open_days,
    open_time: r.open_time ?? DEFAULT_SETTINGS.open_time,
    close_time: r.close_time ?? DEFAULT_SETTINGS.close_time,
    bank_name: r.bank_name ?? '',
    bank_number: r.bank_number ?? '',
    bank_holder: r.bank_holder ?? '',
    show_on_receipt: r.show_on_receipt == null ? true : !!r.show_on_receipt,
    created_at: r.created_at,
    updated_at: r.updated_at,
  }
}

/** Bentuk `StoreSettingsUpdate` -> kolom tabel `stores` (hanya field yang dikirim). */
function toStorePatch(updates: StoreSettingsUpdate): Record<string, unknown> {
  const patch: Record<string, unknown> = {}
  if (updates.store_name !== undefined) patch.name = updates.store_name
  if (updates.store_subtitle !== undefined) patch.subtitle = updates.store_subtitle
  if (updates.store_address !== undefined) patch.address = updates.store_address
  if (updates.store_phone !== undefined) patch.phone = updates.store_phone
  if (updates.store_email !== undefined) patch.email = updates.store_email
  if (updates.tax_enabled !== undefined) patch.tax_enabled = updates.tax_enabled
  if (updates.tax_rate !== undefined) patch.tax_rate = updates.tax_rate
  if (updates.tax_mode !== undefined) patch.tax_mode = updates.tax_mode
  if (updates.tax_base !== undefined) patch.tax_base = updates.tax_base
  if (updates.default_credit_limit !== undefined) patch.default_credit_limit = updates.default_credit_limit
  if (updates.loading_rate_per_sack !== undefined) patch.loading_rate_per_sack = updates.loading_rate_per_sack
  if (updates.unloading_rate_per_sack !== undefined) patch.unloading_rate_per_sack = updates.unloading_rate_per_sack
  if (updates.driver_fee_default !== undefined) patch.driver_fee_default = updates.driver_fee_default
  if (updates.currency !== undefined) patch.currency = updates.currency
  if (updates.receipt_footer !== undefined) patch.receipt_footer = updates.receipt_footer
  if (updates.logo_url !== undefined) patch.logo_url = updates.logo_url
  if (updates.npwp !== undefined) patch.npwp = updates.npwp
  if (updates.city !== undefined) patch.city = updates.city
  if (updates.open_days !== undefined) patch.open_days = updates.open_days
  if (updates.open_time !== undefined) patch.open_time = updates.open_time
  if (updates.close_time !== undefined) patch.close_time = updates.close_time
  if (updates.bank_name !== undefined) patch.bank_name = updates.bank_name
  if (updates.bank_number !== undefined) patch.bank_number = updates.bank_number
  if (updates.bank_holder !== undefined) patch.bank_holder = updates.bank_holder
  if (updates.show_on_receipt !== undefined) patch.show_on_receipt = updates.show_on_receipt
  return patch
}

export const storeSettingsService = {
  async getSettings(): Promise<StoreSettings> {
    // RLS membatasi ke toko milik user; ambil satu baris.
    const { data, error } = await supabase
      .from('stores')
      .select('*')
      .limit(1)
      .maybeSingle()

    if (error) throw error
    if (!data) {
      // Toko belum ada (mis. user belum punya membership). Kembalikan default
      // agar aplikasi tetap tampil; jangan mencoba INSERT karena `stores`
      // dibuat oleh trigger saat signup.
      return {
        id: '',
        ...DEFAULT_SETTINGS,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    }
    return fromStoreRow(data)
  },

  async updateSettings(updates: StoreSettingsUpdate): Promise<StoreSettings> {
    const patch = toStorePatch(updates)
    if (Object.keys(patch).length === 0) {
      return this.getSettings()
    }
    patch.updated_at = new Date().toISOString()

    // Update baris toko milik user. RLS `stores_update` menuntut settings.write.
    const { data: current, error: readError } = await supabase
      .from('stores')
      .select('id')
      .limit(1)
      .maybeSingle()

    if (readError) throw readError
    if (!current) throw new Error('Toko tidak ditemukan untuk akun ini')

    const { data, error } = await supabase
      .from('stores')
      .update(patch)
      .eq('id', current.id)
      .select('*')
      .single()

    if (error) throw error
    return fromStoreRow(data)
  },

  /**
   * Unggah logo toko ke bucket `store-assets` lalu simpan URL-nya ke baris toko.
   *
   * Policy storage mewajibkan folder pertama = `current_store_id()` dan
   * permission `settings.write` — keduanya sudah dipenuhi pemanggil dari layar
   * Info Toko yang dijaga rute `settings.read`.
   */
  async uploadLogo(dataUrl: string): Promise<string> {
    const storeId = await requireCurrentStoreId()
    if (!storeId) throw new Error('Toko tidak ditemukan untuk akun ini')

    const blob = dataUrlToBlob(dataUrl)
    const path = `${storeId}/logo-${Date.now()}.jpg`

    const { error: uploadError } = await supabase.storage
      .from('store-assets')
      .upload(path, blob, { upsert: true, contentType: 'image/jpeg' })
    if (uploadError) throw uploadError

    const { data } = supabase.storage.from('store-assets').getPublicUrl(path)
    const logoUrl = data.publicUrl
    await this.updateSettings({ logo_url: logoUrl })
    return logoUrl
  },
}
