import { useState } from "react"
import { supabase } from "./supabaseClient"
import { Link } from "react-router-dom"
import AuthLayout from "./AuthLayout"

const Login = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    if (email.trim() === "" || password === "") {
      setMessage("please enter your email and password")
      return
    }

    setLoading(true)
    setMessage("")
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password
      })
      if (error) {
        setMessage("wrong email or password")
      }
    } catch (err) {
      setMessage("could not reach the server, please try again")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      windowTitle="LOGIN.EXE"
      heading="Welcome back"
      subheading="your closet missed you."
    >
      <form className="auth-form" onSubmit={handleLogin}>
        <div className="field">
          <label className="field-label" htmlFor="login-email">Email</label>
          <input
            id="login-email"
            className="input"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="login-password">Password</label>
          <div className="password-row">
            <input
              id="login-password"
              className="input"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-small"
              aria-pressed={showPassword}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "hide" : "show"}
            </button>
          </div>
        </div>

        <p className="auth-message" role="alert">{message}</p>

        <button className="btn btn-primary auth-submit" type="submit" disabled={loading}>
          {loading ? "logging in..." : "log in ✦"}
        </button>
      </form>

      <p className="auth-switch">
        new here? <Link to="/register">create an account</Link>
      </p>
    </AuthLayout>
  )
}

export default Login