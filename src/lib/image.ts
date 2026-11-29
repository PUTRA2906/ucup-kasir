/**
 * Utilitas gambar kecil untuk unggahan logo toko & foto profil.
 *
 * Semua unggahan dipotong tengah menjadi persegi dan diperkecil di klien agar
 * ukuran file tetap jauh di bawah batas bucket (avatars 2 MB, store-assets 8 MB)
 * dan tidak membebani kuota penyimpanan.
 */

/** Baca file gambar, potong tengah jadi persegi, perkecil, kembalikan data URL JPEG. */
export function fileToSquareDataUrl(
  file: File,
  size = 512,
  background?: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar'))
      return
    }

    const url = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('Canvas tidak didukung perangkat ini')

        // Latar opsional (logo transparan tetap terbaca di atas putih).
        if (background) {
          ctx.fillStyle = background
          ctx.fillRect(0, 0, size, size)
        }

        const m = Math.min(img.width, img.height)
        ctx.drawImage(
          img,
          (img.width - m) / 2,
          (img.height - m) / 2,
          m,
          m,
          0,
          0,
          size,
          size
        )
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      } catch (e) {
        reject(e instanceof Error ? e : new Error('Gagal memproses gambar'))
      } finally {
        URL.revokeObjectURL(url)
      }
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Gambar tidak dapat dibaca'))
    }

    img.src = url
  })
}

/** Ubah data URL menjadi Blob agar bisa diunggah ke Supabase Storage. */
export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',')
  const mime = /data:([^;]+)/.exec(header)?.[1] || 'image/jpeg'
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}
