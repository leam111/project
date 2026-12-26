import { supabase } from "./supabaseClient"

export const API_URL = import.meta.env.VITE_API_URL

// asks Supabase for the current token (it gives a fresh one if the old one expired)
export const getToken = async () => {
  const { data } = await supabase.auth.getSession()
  return data.session ? data.session.access_token : null
}

// works like fetch, but adds the fresh token for you
// the path starts with "/" , for example authFetch("/getAll")
export const authFetch = async (path, options = {}) => {
  const token = await getToken()
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
  })
}