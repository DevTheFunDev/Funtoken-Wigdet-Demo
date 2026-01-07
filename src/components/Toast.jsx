function Toast({ message }) {
  return (
    <div className="toast toast-success">
      <span className="toast-icon">✓</span>
      <span>{message}</span>
    </div>
  )
}

export default Toast
