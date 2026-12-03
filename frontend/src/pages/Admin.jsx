import { useEffect, useState } from 'react';
import { call, COURSE } from '../api';

const empty = { title: '', category: '', description: '', duration: '', trainer: '', fee: '' };

export default function Admin({ user }) {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState(null);

  const load = () => call(`${COURSE}/courses`).then(setCourses).catch((e) => setMsg({ type: 'error', text: e.message }));
  useEffect(() => { load(); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.category.trim() || !form.duration.trim() || !form.trainer.trim()) {
      return setMsg({ type: 'error', text: 'Title, category, duration and trainer are required' });
    }
    if (form.fee === '' || Number(form.fee) < 0) {
      return setMsg({ type: 'error', text: 'Enter a valid fee' });
    }
    try {
      const body = { ...form, fee: Number(form.fee) };
      if (editId) await call(`${COURSE}/courses/${editId}`, 'PUT', body, user.token);
      else await call(`${COURSE}/courses`, 'POST', body, user.token);
      setMsg({ type: 'success', text: editId ? 'Course updated' : 'Course added' });
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const edit = (c) => {
    setEditId(c.id);
    setForm({ title: c.title, category: c.category, description: c.description || '', duration: c.duration, trainer: c.trainer, fee: c.fee });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await call(`${COURSE}/courses/${id}`, 'DELETE', null, user.token);
      setMsg({ type: 'success', text: 'Course deleted' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <h2>Manage Courses</h2>
      {msg && <p className={msg.type}>{msg.text}</p>}
      <form className="card" onSubmit={submit}>
        <h3>{editId ? 'Update course' : 'Add course'}</h3>
        <input name="title" placeholder="Title" value={form.title} onChange={change} />
        <input name="category" placeholder="Category" value={form.category} onChange={change} />
        <input name="description" placeholder="Description" value={form.description} onChange={change} />
        <input name="duration" placeholder="Duration (e.g. 6 weeks)" value={form.duration} onChange={change} />
        <input name="trainer" placeholder="Trainer" value={form.trainer} onChange={change} />
        <input name="fee" type="number" placeholder="Fee" value={form.fee} onChange={change} />
        <button type="submit">{editId ? 'Update' : 'Add'}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
      </form>
      <table>
        <thead><tr><th>Title</th><th>Category</th><th>Trainer</th><th>Fee</th><th></th></tr></thead>
        <tbody>
          {courses.map((c) => (
            <tr key={c.id}>
              <td>{c.title}</td><td>{c.category}</td><td>{c.trainer}</td><td>{c.fee}</td>
              <td><button onClick={() => edit(c)}>Edit</button> <button onClick={() => remove(c.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
