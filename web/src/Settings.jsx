import { useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "./supabaseClient"
import { API_URL } from "./api"
import { rules, firstPasswordProblem } from "./passwordRules"
import ConfirmModal from "./ConfirmModal"
import "./Settings.css"

const Settings = ({ session }) => {
  const [copied, setCopied] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPasswords, setShowPasswords] = useState(false)
  const [pwMessage, setPwMessage] = useState("")
  const [pwOk, setPwOk] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteWord, setDeleteWord] = useState("")
  const [deletePassword, setDeletePassword] = useState("")
  const [deleteError, setDeleteError] = useState("")
  const [deleting, setDeleting] = useState(false)

  const email = session?.user?.email || "Member"
  const provider = session?.user?.app_metadata?.provider || "email"
  const userId = session?.user?.id || ""
  const shortId = userId ? `${userId.slice(0, 8)}…` : "—"
  const initials = email.slice(0, 2).toUpperCase()
  const canChangePassword = provider === "email"

  const handleCopyEmail = async () => {
    if (!session?.user?.email) return
    try {
      await navigator.clipboard.writeText(session.user.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await supabase.auth.signOut()
    } finally {
      setSigningOut(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPwOk(false)

    if (currentPassword === "") {
      setPwMessage("enter your current password")
      return
    }
    const problem = firstPasswordProblem(newPassword)
    if (problem) {
      setPwMessage(problem)
      return
    }
    if (newPassword !== confirmPassword) {
      setPwMessage("the new passwords do not match")
      return
    }
    if (newPassword === currentPassword) {
      setPwMessage("choose a password different from the current one")
      return
    }

    setPwLoading(true)
    setPwMessage("")
    try {
      const { error: checkError } = await supabase.auth.signInWithPassword({
        email: session.user.email,
        password: currentPassword,
      })
      if (checkError) {
        setPwMessage("your current password is wrong")
        return
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      })
      if (updateError) {
        setPwMessage(updateError.message)
        return
      }

      setPwOk(true)
      setPwMessage("password updated ♡")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (error) {
      setPwMessage("could not reach the server, please try again")
    } finally {
      setPwLoading(false)
    }
  }

  const openDelete = () => {
    setDeleteWord("")
    setDeletePassword("")
    setDeleteError("")
    setDeleteOpen(true)
  }

  const closeDelete = () => {
    if (deleting) return
    setDeleteOpen(false)
  }

  const handleDeleteAccount = async () => {
    if (deleting) return

    if (deleteWord.trim().toLowerCase() !== "delete") {
      setDeleteError('type the word "delete" to confirm')
      return
    }
    if (canChangePassword && deletePassword === "") {
      setDeleteError("enter your password to confirm")
      return
    }

    setDeleting(true)
    setDeleteError("")
    try {
      if (canChangePassword) {
        const { error: checkError } = await supabase.auth.signInWithPassword({
          email: session.user.email,
          password: deletePassword,
        })
        if (checkError) {
          setDeleteError("your password is wrong")
          return
        }
      }

      const { data } = await supabase.auth.getSession()
      const token = data.session ? data.session.access_token : session.access_token

      const response = await fetch(`${API_URL}/account`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        setDeleteError(body.detail || "could not delete your account, please try again")
        return
      }

      await supabase.auth.signOut({ scope: "local" })
    } catch (error) {
      setDeleteError("could not reach the server, please try again")
    } finally {
      setDeleting(false)
    }
  }

  const passwordsMatch = newPassword !== "" && newPassword === confirmPassword
  const fieldType = showPasswords ? "text" : "password"

  return (
    <div className="settings-shell">
      <div className="settings-plaid-bg" aria-hidden="true" />

      <div className="settings-container">
        <header className="settings-header">
          <div className="settings-title-block">
            <span className="settings-eyebrow">
              <span className="settings-sparkle" aria-hidden="true">✦</span>
              CLIENT SUITE · PREFERENCES
            </span>
            <h1 className="settings-heading">Settings</h1>
          </div>


        </header>

        <section className="settings-grid" aria-label="Account settings">
          <article className="atelier-panel profile-card">
            <div className="profile-top">
              <div className="atelier-monogram" aria-hidden="true">
                {initials}
              </div>
              <div className="profile-meta">
                <span className="panel-kicker">ACTIVE MEMBER</span>
                <h2 className="panel-title">Account</h2>
                <p className="profile-email" title={email}>
                  {email}
                </p>
              </div>
            </div>

            <dl className="meta-list">
              <div className="meta-row">
                <dt>Sign-in method</dt>
                <dd className="mono-pill">{provider}</dd>
              </div>
              
              <div className="meta-row">
                <dt>Session status</dt>
                <dd className="status-pill">
                  <span className="status-dot" aria-hidden="true" />
                  Authenticated
                </dd>
              </div>
            </dl>

            <div className="profile-actions">
              <button
                type="button"
                className="btn-secondary-atelier"
                onClick={handleCopyEmail}
              >
                {copied ? "Email copied ✓" : "Copy email"}
              </button>
            </div>
          </article>

          <article className="atelier-panel session-card">
            <span className="panel-kicker">WARDROBE SESSION</span>
            <h2 className="panel-title">Sign out</h2>
            <p className="panel-copy">
              End this session on your current device. Your uploaded cutouts,
              color tags, and saved looks stay safely stored in your closet.
            </p>

            <div className="session-footer">
              <button
                type="button"
                className="btn-signout"
                onClick={handleSignOut}
                disabled={signingOut}
              >
                {signingOut ? "Signing out..." : "Logout"}
              </button>
            </div>
          </article>

          <article className="atelier-panel password-card">
            <span className="panel-kicker">SECURITY</span>
            <h2 className="panel-title">Change password</h2>

            {!canChangePassword ? (
              <p className="panel-copy">
                You signed in with {provider}, so your password is managed there.
              </p>
            ) : (
              <form className="pw-form" onSubmit={handleChangePassword}>
                <div className="pw-field">
                  <label className="pw-label" htmlFor="pw-current">Current password</label>
                  <input
                    id="pw-current"
                    className="pw-input"
                    type={fieldType}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>

                <div className="pw-field">
                  <label className="pw-label" htmlFor="pw-new">New password</label>
                  <input
                    id="pw-new"
                    className="pw-input"
                    type={fieldType}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>

                <div className="pw-field">
                  <label className="pw-label" htmlFor="pw-confirm">Confirm new password</label>
                  <input
                    id="pw-confirm"
                    className="pw-input"
                    type={fieldType}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <label className="pw-check">
                  <input
                    type="checkbox"
                    checked={showPasswords}
                    onChange={(e) => setShowPasswords(e.target.checked)}
                  />
                  show passwords
                </label>

                <ul className="pw-rules">
                  {rules.map((rule) => (
                    <li
                      key={rule.label}
                      className={rule.test(newPassword) ? "pw-ok" : "pw-bad"}
                    >
                      {rule.test(newPassword) ? "✓" : "✗"} {rule.label}
                    </li>
                  ))}
                  <li className={passwordsMatch ? "pw-ok" : "pw-bad"}>
                    {passwordsMatch ? "✓" : "✗"} passwords match
                  </li>
                </ul>

                {pwMessage && (
                  <p className={pwOk ? "pw-message is-ok" : "pw-message"} role="alert">
                    {pwMessage}
                  </p>
                )}

                <button className="pw-submit" type="submit" disabled={pwLoading}>
                  {pwLoading ? "Updating..." : "Update password"}
                </button>
              </form>
            )}
          </article>

          <article className="atelier-panel danger-card">
            <span className="panel-kicker">DANGER ZONE</span>
            <h2 className="panel-title">Delete account</h2>
            <p className="panel-copy">
              Permanently delete your account, every photo in your closet, all your
              pieces and all your saved looks. This cannot be undone.
            </p>
            <div className="session-footer">
              <button
                type="button"
                className="btn-danger-atelier"
                onClick={openDelete}
              >
                Delete my account
              </button>
            </div>
          </article>
        </section>

        {deleteOpen && (
          <ConfirmModal
            title="Delete your account?"
            text="Everything will be erased for good: your photos, pieces and saved looks. There is no way to get them back."
            confirmLabel={deleting ? "deleting..." : "yes, delete everything"}
            cancelLabel="keep my account"
            onConfirm={handleDeleteAccount}
            onCancel={closeDelete}
            body={
              <>
                <input
                  className="confirm-input"
                  type="text"
                  name="confirm-word"
                  autoComplete="off"
                  placeholder='type "delete" to confirm'
                  value={deleteWord}
                  onChange={(e) => setDeleteWord(e.target.value)}
                />
                {canChangePassword && (
                  <input
                    className="confirm-input"
                    type="password"
                    name="confirm-password"
                    autoComplete="new-password"
                    placeholder="your password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                  />
                )}
                {deleteError && <p className="confirm-error">{deleteError}</p>}
              </>
            }
          />
        )}
      </div>
    </div>
  )
}

export default Settings