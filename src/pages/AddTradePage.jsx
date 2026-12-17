import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createTrade } from "../api";
import "../day8.css";
import { usePortfolio } from "../context/PortfolioContext";

function AddTradePage() {
  const navigate = useNavigate();
  const { refresh } = usePortfolio();
  const [form, setForm] = useState({
    symbol: "",
    side: "BUY",
    quantity: 1,
    price: "",
    date: new Date().toISOString().slice(0, 10),
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSubmitting(true);

    try {
      await createTrade({
        symbol: form.symbol.trim().toUpperCase(),
        side: form.side,
        quantity: Number(form.quantity),
        price: Number(form.price),
        date: form.date,
      });

      await refresh();
      navigate("/trades");
    } catch (err) {
      if (err.status === 422 && Array.isArray(err.detail)) {
        const errors = {};
        err.detail.forEach((item) => {
          errors[item.loc[item.loc.length - 1]] = item.msg;
        });
        setFieldErrors(errors);
      } else {
        setError(err.message || "Unable to create trade.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const fieldError = (name) =>
    fieldErrors[name] && <p className="field-error">{fieldErrors[name]}</p>;

  const input = (label, name, props) => (
    <div>
      <label>
        {label}{" "}
        <input name={name} value={form[name]} onChange={handleChange} {...props} />
      </label>
      {fieldError(name)}
    </div>
  );

  return (
    <section>
      <h2>Add Trade</h2>

      {error && <p className="error">{error}</p>}

      {/* noValidate lets the API's error messages show */}
      <form onSubmit={handleSubmit} noValidate>
        {input("Symbol", "symbol", { type: "text" })}

        <div>
          <label>
            Side{" "}
            <select name="side" value={form.side} onChange={handleChange}>
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </select>
          </label>
          {fieldError("side")}
        </div>

        {input("Quantity", "quantity", { type: "number" })}
        {input("Price", "price", { type: "number", step: "any" })}
        {input("Date", "date", { type: "date" })}

        <button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Add Trade"}
        </button>
        <Link to="/trades"> Cancel </Link>
      </form>
    </section>
  );
}

export default AddTradePage;
