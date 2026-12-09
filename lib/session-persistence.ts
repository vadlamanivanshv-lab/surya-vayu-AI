const EPHEMERAL_KEY = 'svai-ephemeral-session'
const ALIVE_KEY = 'svai-session-alive'

export function markSessionPersistence(remember: boolean) {
  try {
    sessionStorage.setItem(ALIVE_KEY, '1')
    if (remember) localStorage.removeItem(EPHEMERAL_KEY)
    else localStorage.setItem(EPHEMERAL_KEY, '1')
  } catch {
    // Storage may be unavailable (private mode); the session simply persists.
  }
}

/** True when the user chose not to be remembered and this is a new browser session. */
export function shouldEndEphemeralSession() {
  try {
    const ephemeral = localStorage.getItem(EPHEMERAL_KEY) === '1'
    const alive = sessionStorage.getItem(ALIVE_KEY) === '1'
    if (!ephemeral) {
      sessionStorage.setItem(ALIVE_KEY, '1')
      return false
    }
    return !alive
  } catch {
    return false
  }
}

export function clearSessionPersistence() {
  try {
    localStorage.removeItem(EPHEMERAL_KEY)
    sessionStorage.removeItem(ALIVE_KEY)
  } catch {
    // ignore
  }
}
