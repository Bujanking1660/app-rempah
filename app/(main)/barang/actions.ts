'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function createBarang(formData: FormData) {
  const supabase = await createClient()

  const nama_barang = formData.get('nama_barang')?.toString().trim() || ''
  const harga = Number(formData.get('harga') || 0)
  const jenis_stok = formData.get('jenis_stok')?.toString() || ''

  if (!nama_barang) {
    throw new Error('Nama barang wajib diisi')
  }

  if (harga < 0) {
    throw new Error('Harga tidak valid')
  }

  if (!['karung', 'ball', 'kardus'].includes(jenis_stok)) {
    throw new Error('Jenis stok tidak valid')
  }

  const { error } = await supabase.from('barang').insert({
    nama_barang,
    harga,
    jenis_stok,
    stok: 0,
    is_active: true,
  })

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/barang')
  redirect('/barang')
}

export async function updateBarang(formData: FormData) {
  const supabase = await createClient()

  const id_barang = Number(formData.get('id_barang'))
  const nama_barang = formData.get('nama_barang')?.toString().trim() || ''
  const harga = Number(formData.get('harga') || 0)
  const jenis_stok = formData.get('jenis_stok')?.toString() || ''
  const is_active = formData.get('is_active') === 'true'

  if (!id_barang) {
    throw new Error('ID barang tidak valid')
  }

  if (!nama_barang) {
    throw new Error('Nama barang wajib diisi')
  }

  if (harga < 0) {
    throw new Error('Harga tidak valid')
  }

  if (!['karung', 'ball', 'kardus'].includes(jenis_stok)) {
    throw new Error('Jenis stok tidak valid')
  }

  const { error } = await supabase
    .from('barang')
    .update({
      nama_barang,
      harga,
      jenis_stok,
      is_active,
    })
    .eq('id_barang', id_barang)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/barang')
  redirect('/barang')
}