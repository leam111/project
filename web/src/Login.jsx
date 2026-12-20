import { useState } from "react"
import { supabase } from "./supabaseClient"
import { Link } from "react-router-dom"
import AuthLayout from "./AuthLayout"
import "./Auth.css"

const EyeIcon = ({ closed }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5-9.5-6.5-9.5-6.5Z" />
    <circle cx="12" cy="12" r="3" />
    {closed && <path d="M4 20 20 4" />}
  </svg>
)

const Login = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)

  const isDigitsOnly = password.length > 0 && /^\d+$/.test(password)
  const eyeClosed = isDigitsOnly || !showPassword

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
        password: password,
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
      windowTitle="ATELIER · SIGN IN"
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
          <div className="password-wrap">
            <input
              id="login-password"
              className="input password-input"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {isDigitsOnly && <span className="password-digits-tag">digits</span>}
            <button
              type="button"
              className={eyeClosed ? "eye-btn is-closed" : "eye-btn"}
              aria-pressed={showPassword}
              aria-label={
                isDigitsOnly
                  ? "password contains only digits; eye is closed"
                  : showPassword
                    ? "hide password"
                    : "show password"
              }
              onClick={() => setShowPassword((prev) => !prev)}
            >
              <EyeIcon closed={eyeClosed} />
            </button>
          </div>
        </div>

        {message && (
          <p className="auth-message" role="alert">{message}</p>
        )}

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
