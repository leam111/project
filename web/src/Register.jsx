import { useState } from "react"
import { supabase } from "./supabaseClient"
import { Link } from "react-router-dom"
import AuthLayout from "./AuthLayout"
import "./Auth.css"

const rules = [
  { label: "at least 8 characters", test: (p) => p.length >= 8 },
  { label: "an uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { label: "a lowercase letter", test: (p) => /[a-z]/.test(p) },
  { label: "a number", test: (p) => /[0-9]/.test(p) },
  { label: "a special character", test: (p) => /[^A-Za-z0-9]/.test(p) },
]

const Register = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState("")
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  const checkEmail = (email) => {
    const cleaned = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      return "please enter a valid email address"
    }
    return null
  }

  const checkPassword = (password, confirm) => {
    for (const rule of rules) {
      if (!rule.test(password)) return "your password needs " + rule.label
    }
    if (password !== confirm) return "passwords do not match"
    return null
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setDone(false)

    const emailProblem = checkEmail(email)
    if (emailProblem) {
      setMessage(emailProblem)
      return
    }

    const problem = checkPassword(password, confirm)
    if (problem) {
      setMessage(problem)
      return
    }

    setLoading(true)
    setMessage("")
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password: password,
      })
      if (error) {
        setMessage(error.message)
      } else {
        setDone(true)
        setMessage("account created!")
      }
    } catch (err) {
      setMessage("could not reach the server, please try again")
    } finally {
      setLoading(false)
    }
  }

  const passwordsMatch = password !== "" && password === confirm

  return (
    <AuthLayout
      windowTitle="ATELIER · MEMBERSHIP"
      heading="Create your closet"
      subheading="upload, shuffle, save your looks."
    >
      <form className="auth-form" onSubmit={handleRegister}>
        <div className="field">
          <label className="field-label" htmlFor="register-email">Email</label>
          <input
            id="register-email"
            className="input"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="register-password">Password</label>
          <div className="password-row">
            <input
              id="register-password"
              className="input"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="choose a password"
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

        <div className="field">
          <label className="field-label" htmlFor="register-confirm">Confirm password</label>
          <input
            id="register-confirm"
            className="input"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="type it again"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>

        <ul className="rules">
          {rules.map((rule) => {
            const passed = rule.test(password)
            return (
              <li key={rule.label} className={passed ? "rule-ok" : "rule-bad"}>
                <span className="rule-mark" aria-hidden="true">{passed ? "✓" : "·"}</span>
                <span>{rule.label}</span>
              </li>
            )
          })}
          <li className={passwordsMatch ? "rule-ok" : "rule-bad"}>
            <span className="rule-mark" aria-hidden="true">{passwordsMatch ? "✓" : "·"}</span>
            <span>passwords match</span>
          </li>
        </ul>

        {message && (
          <p className={done ? "auth-message ok" : "auth-message"} role="alert">
            {message}
          </p>
        )}

        <button className="btn btn-primary auth-submit" type="submit" disabled={loading}>
          {loading ? "creating..." : "sign up ✦"}
        </button>
      </form>

      <p className="auth-switch">
        already have an account? <Link to="/login">log in</Link>
      </p>
    </AuthLayout>
  )
}

export default Register
