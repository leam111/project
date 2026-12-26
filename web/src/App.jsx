import { useState, useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import Login from "./Login"
import Closet from "./Closet"
import { supabase } from "./supabaseClient"
import Register from "./Register"
import Shuffle from "./Shuffle"
import Looks from "./Looks"
import Settings from "./Settings"
import Overview from "./Overview"
import AtelierNav from "./AtelierNav"
import Landing from "./Landing"
import StylistChat from "./StylistChat"

const App = () => {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  if (loading) {
    return <p>loading...</p>
  }

  return (
    <>
      <AtelierNav session={session} />
      <Routes>
        <Route path="/" element={session ? <Navigate to="/closet" replace /> : <Landing />} />
        <Route path="/closet" element={session ? <Closet session={session} /> : <Navigate to="/login" />} />
        <Route path="/login" element={session ? <Navigate to="/closet" /> : <Login />} />
        <Route path="/register" element={session ? <Navigate to="/closet" /> : <Register />} />
        <Route path="/shuffle" element={session ? <Shuffle session={session} /> : <Navigate to="/login" />} />
        <Route path="/looks" element={session ? <Looks session={session} /> : <Navigate to="/login" />} />
        <Route path="/overview" element={session ? <Overview session={session} /> : <Navigate to="/login" />} />
        <Route path="/settings" element={session ? <Settings session={session} /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <StylistChat session={session} />
    </>
  )
}

export default App