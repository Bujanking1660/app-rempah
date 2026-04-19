import { createClient } from '@/lib/supabase/server'

export default async function TestPage() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('barang')
    .select('*')

  return (
    <main className="p-6">
      <h1 className="text-xl font-bold">Test Supabase</h1>

      {error ? (
        <p className="text-red-500">Error: {error.message}</p>
      ) : (
        <pre className="mt-4 bg-gray-100 p-4 rounded">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </main>
  )
}