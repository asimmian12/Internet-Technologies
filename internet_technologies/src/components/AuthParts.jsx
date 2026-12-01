import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// Labelled input. Password fields get a Show/Hide button.
export function Field({ label, type = "text", ...inputProps }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <label className="field">
      <span>{label}</span>
      <div className="field-box">
        <input type={isPassword && show ? "text" : type} {...inputProps} />
        {isPassword && (
          <button type="button" className="link-btn" onClick={() => setShow(!show)}>
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </label>
  );
}

export function AppleButton() {
  return (
    <button className="btn btn-light block auth-sso" type="button" disabled>
      Apple sign-in is not configured
    </button>
  );
}

export function SwitchLink({ text, to, children }) {
  return (
    <p style={{ textAlign: "center", fontSize: ".88rem", marginTop: 10 }}>
      <span className="muted">{text} </span>
      <Link to={to} className="link">{children}</Link>
    </p>
  );
}

// Shared form state and submit logic for Login and Register.
export function useAuthForm(initialValues, submit) {
  const [form, setForm] = useState(initialValues);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await submit(form);
      navigate("/my-visit");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return { form, error, isSubmitting, handleChange, handleSubmit };
}