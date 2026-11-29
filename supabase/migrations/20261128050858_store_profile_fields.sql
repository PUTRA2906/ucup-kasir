-- ============================================================================
-- 20261128050858_store_profile_fields.sql — profil usaha lengkap
--
-- Menambah kolom identitas usaha (logo, NPWP, kota, jam operasional, rekening
-- bank, saklar tampil di struk) ke tabel `stores`, plus bucket `store-assets`
-- untuk logo. Bucket publik (dibaca untuk struk/invoice), tetapi penulisan
-- dibatasi: folder pertama harus toko aktif & pemanggil punya settings.write.
-- ============================================================================

alter table public.stores
  add column if not exists logo_url            text,
  add column if not exists npwp                text,
  add column if not exists city                text default '',
  add column if not exists open_days           text[] default array['sen','sel','rab','kam','jum','sab']::text[],
  add column if not exists open_time           text default '07:00',
  add column if not exists close_time          text default '21:00',
  add column if not exists bank_name           text default '',
  add column if not exists bank_number         text default '',
  add column if not exists bank_holder         text default '',
  add column if not exists show_on_receipt     boolean not null default true;

comment on column public.stores.logo_url is 'URL publik logo toko (bucket store-assets). Tampil di struk/invoice.';
comment on column public.stores.npwp is 'NPWP usaha (opsional), untuk dokumen pajak.';
comment on column public.stores.open_days is 'Hari buka, kode 3 huruf: sen,sel,rab,kam,jum,sab,min.';
comment on column public.stores.show_on_receipt is 'Tampilkan identitas toko (logo, alamat, telepon, rekening) di struk.';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-assets', 'store-assets', true, 8388608, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists store_assets_insert on storage.objects;
drop policy if exists store_assets_update on storage.objects;
drop policy if exists store_assets_delete on storage.objects;

create policy store_assets_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'store-assets'
    and (storage.foldername(name))[1] = (select public.current_store_id())::text
    and (select public.has_permission('settings.write'))
  );

create policy store_assets_update on storage.objects for update to authenticated
  using (
    bucket_id = 'store-assets'
    and (storage.foldername(name))[1] = (select public.current_store_id())::text
    and (select public.has_permission('settings.write'))
  )
  with check (
    bucket_id = 'store-assets'
    and (storage.foldername(name))[1] = (select public.current_store_id())::text
    and (select public.has_permission('settings.write'))
  );

create policy store_assets_delete on storage.objects for delete to authenticated
  using (
    bucket_id = 'store-assets'
    and (storage.foldername(name))[1] = (select public.current_store_id())::text
    and (select public.has_permission('settings.write'))
  );
