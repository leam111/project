import { useState, useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import Login from "./Login"
import Closet from "./Closet"
import { supabase } from "./supabaseClient"

const App = () => {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  if (loading) {
    return <p>loading...</p>
  }

  return (
    <Routes>
     <Route path="/" element={session ? <Closet session={session} /> : <Navigate to="/login" />} />
<Route path="/login" element={session ? <Navigate to="/" /> : <Login />} />    </Routes>
  )
}
export default App