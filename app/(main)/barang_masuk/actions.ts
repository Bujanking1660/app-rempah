'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function createBarangMasuk(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User tidak ditemukan')
  }

  const barang_id = Number(formData.get('barang_id'))
  const qty_masuk = Number(formData.get('qty_masuk'))
  const harga_beli_raw = formData.get('harga_beli')?.toString().trim() || ''
  const keterangan = formData.get('keterangan')?.toString().trim() || ''

  const harga_beli = harga_beli_raw ? Number(harga_beli_raw) : null

  if (!barang_id) {
    throw new Error('Barang wajib dipilih')
  }

  if (!qty_masuk || qty_masuk <= 0) {
    throw new Error('Jumlah masuk harus lebih dari 0')
  }

  if (harga_beli !== null && harga_beli < 0) {
    throw new Error('Harga beli tidak valid')
  }

  const { error } = await supabase.from('barang_masuk').insert({
    barang_id,
    qty_masuk,
    harga_beli,
    keterangan: keterangan || null,
    created_by: user.id,
  })

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/barang')
  revalidatePath('/barang_masuk')
  revalidatePath('/dashboard')
  revalidatePath('/report')
  redirect('/barang_masuk')
}

export async function updateBarangMasuk(formData: FormData) {
  const supabase = await createClient()

  const id = Number(formData.get('id'))
  const barang_id = Number(formData.get('barang_id'))
  const qty_masuk = Number(formData.get('qty_masuk'))
  const harga_beli_raw = formData.get('harga_beli')?.toString().trim() || ''
  const keterangan = formData.get('keterangan')?.toString().trim() || ''

  const harga_beli = harga_beli_raw ? Number(harga_beli_raw) : null

  if (!id) {
    throw new Error('ID barang masuk tidak valid')
  }

  if (!barang_id) {
    throw new Error('Barang wajib dipilih')
  }

  if (!qty_masuk || qty_masuk <= 0) {
    throw new Error('Jumlah masuk harus lebih dari 0')
  }

  if (harga_beli !== null && harga_beli < 0) {
    throw new Error('Harga beli tidak valid')
  }

  const { error } = await supabase
    .from('barang_masuk')
    .update({
      barang_id,
      qty_masuk,
      harga_beli,
      keterangan: keterangan || null,
    })
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/barang')
  revalidatePath('/barang_masuk')
  revalidatePath('/dashboard')
  revalidatePath('/report')
  redirect('/barang_masuk')
}

export async function deleteBarangMasuk(formData: FormData) {
  const supabase = await createClient()

  const id = Number(formData.get('id'))

  if (!id) {
    throw new Error('ID barang masuk tidak valid')
  }

  const { error } = await supabase
    .from('barang_masuk')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/barang')
  revalidatePath('/barang_masuk')
  revalidatePath('/dashboard')
  revalidatePath('/report')
}