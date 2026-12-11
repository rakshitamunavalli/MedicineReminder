import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "patient", caregiverEmail: "" });
  const [error, setError] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card form" onSubmit={onSubmit}>
        <div className="logo">💊</div>
        <div>
          <h1>Create account</h1>
          <p className="muted">Never miss a dose, and keep family informed</p>
        </div>
        {error && <p className="error">{error}</p>}
        <label>Full name
          <input name="name" placeholder="Your name" onChange={onChange} required />
        </label>
        <label>Email
          <input name="email" type="email" placeholder="you@example.com" onChange={onChange} required />
        </label>
        <label>Password
          <input name="password" type="password" placeholder="At least 6 characters" onChange={onChange} required />
        </label>
        <label>I am a
          <select name="role" value={form.role} onChange={onChange}>
            <option value="patient">Patient (I take medicines)</option>
            <option value="caregiver">Caregiver (I look after someone)</option>
          </select>
        </label>
        {form.role === "patient" && (
          <label>Caregiver's email
            <input name="caregiverEmail" type="email" placeholder="Gets dose confirmation and missed-dose alerts" onChange={onChange} required />
          </label>
        )}
        <button className="btn btn-primary" type="submit">Create account</button>
        <p className="muted center">Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}