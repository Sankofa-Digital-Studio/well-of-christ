// A missing value can be created. Unreadable or stale values must survive intact.
export const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value)
export const isString = value => typeof value === 'string'

export function openSlot(key, fallback, valid, plain = false) {
  let raw
  let issue = ''
  let value = fallback
  try {
    raw = localStorage.getItem(key)
    if (raw !== null) {
      const parsed = plain ? raw : JSON.parse(raw)
      if (valid(parsed)) value = parsed
      else issue = 'invalid'
    }
  } catch {
    issue = raw === undefined ? 'unavailable' : 'invalid'
  }

  function save(next) {
    if (issue === 'invalid') return issue
    try {
      const current = localStorage.getItem(key)
      // If storage was initially denied we can safely create a missing record only.
      if (current !== (raw ?? null)) return 'changed'
      if (next !== null && !valid(next)) return 'invalid'
      const encoded = next === null ? null : plain ? next : JSON.stringify(next)
      if (encoded !== current) {
        if (encoded === null) localStorage.removeItem(key)
        else localStorage.setItem(key, encoded)
      }
      raw = encoded
      return ''
    } catch {
      return 'unavailable'
    }
  }
  return { value, issue, save }
}

export function saveWarning(issue) {
  if (issue === 'invalid') return 'Unsaved. Existing data could not be read and has been left untouched. Copy your new text before leaving.'
  if (issue === 'changed') return 'Unsaved. Another tab changed this draft. Copy your text before reopening.'
  return issue ? 'Storage unavailable. Keep this tab open and retry, or copy your draft.' : ''
}
