import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import './App.css'

type FormPayload = {
  name: string
  data: unknown
}

const ENDPOINT = 'https://api.restful-api.dev/objects'

const EXAMPLE = `{
  "year": 2019,
  "price": 1849.99,
  "CPU model": "Intel Core i9",
  "Hard disk size": "1 TB"
}`

async function postObject(payload: FormPayload) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return res.json()
}

function App() {
  const [name, setName] = useState('Apple MacBook Pro 16')
  const [dataText, setDataText] = useState(EXAMPLE)
  const [parseError, setParseError] = useState<string | null>(null)

  const mutation = useMutation({ mutationFn: postObject })

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    let data: unknown
    try {
      data = dataText.trim() ? JSON.parse(dataText) : null
      setParseError(null)
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Invalid JSON')
      return
    }
    mutation.mutate({ name, data })
  }

  return (
    <main>
      <h1>Create object</h1>
      <form onSubmit={onSubmit}>
        <label>
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label>
          Data (JSON)
          <textarea
            value={dataText}
            onChange={(e) => setDataText(e.target.value)}
            rows={10}
            spellCheck={false}
          />
        </label>
        <button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Sending…' : 'Send'}
        </button>
      </form>

      {parseError && <p className="error">JSON parse error: {parseError}</p>}
      {mutation.isError && (
        <p className="error">Error: {mutation.error.message}</p>
      )}
      {mutation.isSuccess && (
        <pre className="result">{JSON.stringify(mutation.data, null, 2)}</pre>
      )}
    </main>
  )
}

export default App
