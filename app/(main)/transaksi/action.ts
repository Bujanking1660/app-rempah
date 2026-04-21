'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function createTransaksi(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User tidak ditemukan')
  }

  const barang_id = Number(formData.get('barang_id'))
  const qty_keluar = Number(formData.get('qty_keluar'))
  const harga_jual = Number(formData.get('harga_jual'))
  const nama_pembeli =
    formData.get('nama_pembeli')?.toString().trim() || null
  const keterangan =
    formData.get('keterangan')?.toString().trim() || null

  if (!barang_id) {
    throw new Error('Barang wajib dipilih')
  }

  if (!qty_keluar || qty_keluar <= 0) {
    throw new Error('Jumlah transaksi harus lebih dari 0')
  }

  if (harga_jual < 0) {
    throw new Error('Harga jual tidak valid')
  }

  const { error } = await supabase.from('transaksi').insert({
    barang_id,
    qty_keluar,
    harga_jual,
    nama_pembeli,
    keterangan,
    created_by: user.id,
  })

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/transaksi')
  revalidatePath('/barang')
  revalidatePath('/dashboard')
  revalidatePath('/report')
  redirect('/transaksi')
}

export async function updateTransaksi(formData: FormData) {
  const supabase = await createClient()

  const id = Number(formData.get('id'))
  const barang_id = Number(formData.get('barang_id'))
  const qty_keluar = Number(formData.get('qty_keluar'))
  const harga_jual = Number(formData.get('harga_jual'))
  const nama_pembeli =
    formData.get('nama_pembeli')?.toString().trim() || null
  const keterangan =
    formData.get('keterangan')?.toString().trim() || null

  if (!id) {
    throw new Error('ID transaksi tidak valid')
  }

  if (!barang_id) {
    throw new Error('Barang wajib dipilih')
  }

  if (!qty_keluar || qty_keluar <= 0) {
    throw new Error('Jumlah transaksi harus lebih dari 0')
  }

  if (harga_jual < 0) {
    throw new Error('Harga jual tidak valid')
  }

  const { error } = await supabase
    .from('transaksi')
    .update({
      barang_id,
      qty_keluar,
      harga_jual,
      nama_pembeli,
      keterangan,
    })
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/transaksi')
  revalidatePath('/barang')
  revalidatePath('/dashboard')
  revalidatePath('/report')
  redirect('/transaksi')
}

export async function deleteTransaksi(formData: FormData) {
  const supabase = await createClient()

  const id = Number(formData.get('id'))

  if (!id) {
    throw new Error('ID transaksi tidak valid')
  }

  const { error } = await supabase
    .from('transaksi')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/transaksi')
  revalidatePath('/barang')
  revalidatePath('/dashboard')
  revalidatePath('/report')
}