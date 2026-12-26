const base = '/api/incidents'

export async function request(method, id = '', data) {
  let response
  try {
    response = await fetch(id ? base + '/' + id : base, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  if (response.status === 204) return
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    throw new Error(result?.message || 'API unavailable. Check the server and MongoDB, then retry.')
  }
  return result
}
