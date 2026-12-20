import { Link } from "react-router-dom"
import { supabase } from "./supabaseClient"

const Settings = ({ session }) => {
  return (
    <div>
      <Link to="/">← back to my closet</Link>
      <h1>Settings</h1>

      <h2>Account</h2>
      <p>Signed in as: {session.user.email}</p>
      <button onClick={() => supabase.auth.signOut()}>Logout</button>
    </div>
  )
}

export default Settings