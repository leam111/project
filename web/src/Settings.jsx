import { Link } from "react-router-dom"
import { supabase } from "./supabaseClient"

const Settings = ({ session }) => {
  return (
    <div className="page page-narrow">
      <Link to="/">← back to my closet</Link>
      <h1>Settings</h1>

      <div className="card">
        <h2>Account</h2>
        <p>Signed in as <strong>{session.user.email}</strong></p>
        <button className="btn" onClick={() => supabase.auth.signOut()}>
          Logout
        </button>
      </div>
    </div>
  )
}

export default Settings