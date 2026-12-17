function Modal({ title, children, onClose, onConfirm }) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{title}</h2>

        {children}

        <div className="modal-actions">
          <button onClick={onConfirm}>Yes, Delete</button>
          <button onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default Modal;