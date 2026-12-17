

function Button({ label, onClick, variant = "primary", type = "button" }) {
  return (
    <button
      type={type}
      className={`button ${variant}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

export default Button;