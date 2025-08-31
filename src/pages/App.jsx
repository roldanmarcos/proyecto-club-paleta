import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function App() {
  const [ping, setPing] = useState('…')

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from('players').select('id').limit(1)
      setPing(error ? `Error: ${error.message}` : `OK (${data?.length ?? 0} filas)`)
    })()
  }, [])

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Supabase status: <span className="font-mono">{ping}</span></h1>
    </div>
  )
}
