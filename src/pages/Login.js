import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { api, saveSession } from "../utils/auth";
import { ROLES } from "../constants";
import AuthLayout from "../components/AuthLayout"; 


export default function Login() {
const location = useLocation();
const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
const [errors, setErrors] = useState({});
const [loading, setLoading] = useState(false);
const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const err = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = "Enter a valid email address";
    if (!form.password) err.password = "Enter your password";
    return err;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    if (Object.keys(err).length > 0) {
      setErrors(err);
      return;
    }

    setLoading(true);
    try {
      const { token, user } = await api("/api/auth/login", {
        method: "POST",
        body: { email: form.email.trim().toLowerCase(), password: form.password },
      });
      saveSession(token, user);
      navigate(user.role === ROLES.LIBRARIAN ? "/librarian-profile" : "/student-profile");
    } catch (e) {
      setErrors({ form: e.message });
    } finally {
      setLoading(false);
    }
  }

  return (
   <AuthLayout>
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>Welcome back</h2>
        <p className="subtitle">Log in to search, reserve and review books.</p>
        {location.state?.registered && (
        <p className="success">Account created successfully. Please log in.</p>
        )}

        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} />
        {errors.email && <p className="error">{errors.email}</p>}

        <label>Password</label>
        <input name="password" type="password" value={form.password} onChange={handleChange} />
        {errors.password && <p className="error">{errors.password}</p>}

        {errors.form && <p className="error">{errors.form}</p>}

        <button type="submit" disabled={loading}>{loading ? "Logging in..." : "Log in"}</button>
        <p className="link">Don't have an account? <Link to="/register">Register</Link></p>
      </form>
   </AuthLayout>
  );
}