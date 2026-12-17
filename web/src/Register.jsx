import { useState } from "react"
import { supabase } from "./supabaseClient"
import { Link } from "react-router-dom"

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
  const [message, setMessage] = useState("")

  const checkEmail = (email) => {
    const cleaned = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) return "please enter a valid email address"
    return null
  }

  const checkPassword = (password, confirm) => {
    for (const rule of rules) {
      if (!rule.test(password)) return "your password needs " + rule.label
    }
    if (password !== confirm) return "passwords do not match"
    return null
  }

  const handleRegister = async () => {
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

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password: password
      })
      if (error) {
        setMessage(error.message)
      } else {
        setMessage("account created!")
      }
    } catch (err) {
      setMessage("could not reach the server , pls try again")
    }
  }

  return (<>
    <input type="email" value={email} placeholder="enter your email" onChange={(e) => setEmail(e.target.value)} />
    <input type="password" value={password} placeholder="enter your password" onChange={(e) => setPassword(e.target.value)} />
    <input type="password" value={confirm} placeholder="re-enter your password" onChange={(e) => setConfirm(e.target.value)} />

    <ul style={{ listStyle: "none", padding: 0 }}>
      {rules.map((rule) => (
        <li key={rule.label} style={{ color: rule.test(password) ? "green" : "red" }}>
          {rule.test(password) ? "✓" : "✗"} {rule.label}
        </li>
      ))}
      <li style={{ color: password !== "" && password === confirm ? "green" : "red" }}>
        {password !== "" && password === confirm ? "✓" : "✗"} passwords match
      </li>
    </ul>

    <button onClick={handleRegister}>Sign Up</button>
    <Link to="/login">already have an account? log in</Link>
    <p>{message}</p>
  </>)
}
export default Register