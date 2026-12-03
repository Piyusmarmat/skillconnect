import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { call, AUTH } from '../api';

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = useState(null);
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!isLogin && !form.name.trim()) return 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Enter a valid email';
    if (form.password.length < 6) return 'Password must be at least 6 characters';
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    const error = validate();
    if (error) return setMsg({ type: 'error', text: error });
    try {
      if (isLogin) {
        const user = await call(`${AUTH}/auth/login`, 'POST', { email: form.email, password: form.password });
        onLogin(user);
        navigate(user.role === 'ADMIN' ? '/admin' : '/');
      } else {
        await call(`${AUTH}/auth/register`, 'POST', form);
        setIsLogin(true);
        setMsg({ type: 'success', text: 'Registered successfully. Please login.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>{isLogin ? 'Login' : 'Register'}</h2>
      {msg && <p className={msg.type}>{msg.text}</p>}
      {!isLogin && <input name="name" placeholder="Name" value={form.name} onChange={change} />}
      <input name="email" placeholder="Email" value={form.email} onChange={change} />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} />
      <button type="submit">{isLogin ? 'Login' : 'Register'}</button>
      <p>
        {isLogin ? 'New student? ' : 'Already registered? '}
        <a href="#" onClick={(e) => { e.preventDefault(); setIsLogin(!isLogin); setMsg(null); }}>
          {isLogin ? 'Register' : 'Login'}
        </a>
      </p>
    </form>
  );
}
