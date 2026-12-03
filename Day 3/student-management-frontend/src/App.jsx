import { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api/users';
const emptyForm = { name: '', email: '', age: '', role: 'student' };


export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [name, setName] = useState('');
  const[age, setAge] = useState('');  

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API);
      setStudents(response.data);
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not load students. Check if the backend is running.');
    }
  };
  useEffect(() => { fetchStudents(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleImage = (e) => {
    const file = e.target.files?.[0] || null;
    setImage(file);
    setPreview(file ? URL.createObjectURL(file) : '');
  };

  const resetForm = () => {
    setForm(emptyForm); setImage(null); setPreview(''); setEditingId(null);
    const input = document.getElementById('image'); if (input) input.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setNotice('');
    try {
      const data = new FormData();
      data.append('name', form.name.trim());
      data.append('email', form.email.trim());
      data.append('age', form.age);
      data.append('role', form.role);
      if (image) data.append('image', image);
      if (editingId) {
        await axios.put(`${API}/${editingId}`, data);
        setNotice('Student updated successfully!');
      } else {
        await axios.post(API, data);
        setNotice('Student added successfully!');
      }
      resetForm(); await fetchStudents();
    } catch (error) {
      setNotice(error.response?.data?.message || 'Request failed. Check backend/API and form data.');
    } finally { setLoading(false); }
  };

  const startEdit = (student) => {
    setEditingId(student._id);
    setForm({ name: student.name || '', email: student.email || '', age: student.age ?? '', role: student.role || 'student' });
    setImage(null); setPreview(student.imageUrl || '');    
    const input = document.getElementById('image'); if (input) input.value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteStudent = async (student) => {
    if (!window.confirm(`Delete ${student.name}?`)) return;
    try {
      // Backend checkRole middleware expects role="admin" in the DELETE request body.
      await axios.delete(`${API}/${student._id}`, { data: { role: 'admin' } });
      setNotice('Student deleted.'); await fetchStudents();
      if (editingId === student._id) resetForm();
    } catch (error) {
      setNotice(error.response?.data?.message || 'Delete failed.');
    }
  };


  return <main className="page">
    <header className="topbar"><div className="brand"><span className="brand-icon">🎓</span><div><strong>StudentHub</strong><small>Student Management System</small></div></div><div className="total">Total Students <b>{students.length}</b></div></header>
    <section className="intro"><p className="eyebrow">STUDENT DIRECTORY</p><h1>Manage your students</h1><p>Add, view, update, and manage student profiles in one place.</p></section>
    {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
    <section className="panel form-panel"><div className="panel-heading"><div><h2>{editingId ? 'Edit student' : 'Add a student'}</h2><p>Enter the student information below.</p></div><span className="form-icon">✚</span></div>
      <form onSubmit={handleSubmit}>
        <div className="form-grid"><label>Full name<input name="name" value={form.name} onChange={handleChange} placeholder="Enter full name" required /></label><label>Email address<input name="email" type="email" value={form.email} onChange={handleChange} placeholder="student@example.com" required /></label><label>Age<input name="age" type="number" min="1" value={form.age} onChange={handleChange} placeholder="Age" required /></label><label>Role<select name="role" value={form.role} onChange={handleChange}><option value="student">Student</option><option value="admin">Admin</option></select></label></div>
        <label className="upload-label">Profile image <span className="muted">(optional, image file only; max 5 MB)</span></label><div className="upload-row"><label className="upload-box" htmlFor="image"><span>⬆</span><strong>Choose an image</strong><small>JPG, PNG, GIF, etc.</small></label><input className="file-input" id="image" type="file" accept="image/*" onChange={handleImage}/>{preview && <div className="preview"><img src={preview} alt="Student image preview"/><span>Image preview</span></div>}</div>
        <div className="actions"><button className="primary" type="submit" disabled={loading}>{loading ? 'Saving…' : editingId ? 'Save changes' : 'Add student'}</button>{editingId && <button type="button" className="secondary" onClick={resetForm}>Cancel edit</button>}</div>
      </form>
    </section>
    <section className="directory"><div className="directory-head"><div><h2>All students</h2><p>Student profiles registered in the system</p></div><span className="count-pill">{students.length} records</span></div>
      {students.length === 0 ? <div className="empty"><div>📚</div><h3>No students yet</h3><p>Add a student using the form above.</p></div> : <div className="student-grid">{students.map(student => <article className="student-card" key={student._id}><div className="student-top"><img className="avatar" src={student.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name || 'Student')}&background=e7eafe&color=3949ab`} alt={`${student.name} profile`} /><div className="student-name"><h3>{student.name}</h3><span className="role-tag">{student.role || 'student'}</span></div></div><div className="student-info"><p><span>✉</span>{student.email}</p><p><span>♙</span>Age: {student.age}</p></div><div className="card-actions"><button className="edit-btn" onClick={() => startEdit(student)}>✎ Edit</button><button className="delete-btn" onClick={() => deleteStudent(student)}>⌫ Delete</button></div></article>)}</div>}
    </section><footer>StudentHub · Student Management</footer>
  </main>;
}
