import "./ConfirmModal.css"

const ConfirmModal = ({
  title,
  text,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  variant,
  body,
  children,
}) => {
  return (
    <div className="confirm-backdrop" onClick={onCancel}>
      <div
        className={variant === "primary" ? "confirm-box primary" : "confirm-box"}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
        <h2 className="confirm-title">{title}</h2>
        <p className="confirm-text">{text}</p>
        {body && <div className="confirm-body">{body}</div>}
        <div className="confirm-actions">
          <button className="confirm-cancel" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button className="confirm-ok" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal