import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import AlarmScreen from "../components/AlarmScreen";
import { unlockAudio } from "../utils/alarm";

const emptyForm = { name: "", dosage: "", time: "", instructions: "", stockRemaining: 10 };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const isPatient = user.role === "patient";

  const [medicines, setMedicines] = useState([]);
  const [pending, setPending] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [caregiverEmail, setCaregiverEmail] = useState(user.caregiverEmail || "");
  const [saved, setSaved] = useState("");
  const [notice, setNotice] = useState({ message: "", isError: false });

  const loadMedicines = useCallback(async () => {
    try {
      const { data } = await api.get("/medicines");
      setMedicines(data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const loadPending = useCallback(async () => {
    try {
      const { data } = await api.get("/doses/pending");
      setPending(data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (!isPatient) return;
    loadMedicines();
    loadPending();
    const id = setInterval(loadPending, 10000);
    return () => clearInterval(id);
  }, [isPatient, loadMedicines, loadPending]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addMedicine = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/medicines", {
        name: form.name,
        dosage: form.dosage,
        times: [form.time],
        startDate: new Date().toISOString().slice(0, 10),
        instructions: form.instructions,
        stockRemaining: Number(form.stockRemaining),
      });
      setForm(emptyForm);
      loadMedicines();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add medicine");
    }
  };

  const removeMedicine = async (id) => {
    await api.delete(`/medicines/${id}`);
    loadMedicines();
  };

  const markTaken = async (dose) => {
    setNotice({ message: "", isError: false });
    try {
      const { data } = await api.patch(`/doses/${dose._id}/taken`);
      setPending((list) => list.filter((d) => d._id !== dose._id));
      setNotice({
        message: data.notificationMessage,
        isError: !data.caregiverNotified,
      });
      loadMedicines();
    } catch (err) {
      setNotice({
        message: err.response?.data?.message || "Could not confirm this dose.",
        isError: true,
      });
    }
  };

  const snoozeDose = async (dose) => {
  try {
    await api.patch(`/doses/${dose._id}/snooze`);
    setPending((list) => list.filter((d) => d._id !== dose._id));
  } catch (err) {
    console.error(err);
  }
};


  const saveCaregiver = async (e) => {
    e.preventDefault();
    try {
      await api.put("/auth/caregiver-email", { caregiverEmail });
      setSaved("Saved ✅");
      setTimeout(() => setSaved(""), 2000);
    } catch (err) {
      setSaved(err.response?.data?.message || "Could not save");
    }
  };

  if (!isPatient) {
    return (
      <div className="app">
        <header className="topbar">
          <div className="brand">💊 Medicine Reminder</div>
          <button className="btn btn-outline" onClick={logout}>Logout</button>
        </header>
        <main className="container">
          <h1>Hello, {user.name} 👋</h1>
          <div className="card">
            <h2>👪 Caregiver account</h2>
            <p className="muted">
              You will receive an email whenever a patient linked to you misses a dose.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const lowStock = medicines.filter((m) => m.stockRemaining <= m.refillThreshold).length;

  return (
    <div className="app">
      {pending.length > 0 && (
  <AlarmScreen
    key={pending[0]._id}
    dose={pending[0]}
    onTaken={() => markTaken(pending[0])}
    onSnooze={() => snoozeDose(pending[0])}
  />
  )}


      <header className="topbar">
        <div className="brand">💊 Medicine Reminder</div>
        <div className="topbar-actions">
          <button className="btn btn-ghost" onClick={unlockAudio}>🔔 Enable alarm sound</button>
          <button className="btn btn-outline" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="container">
        <h1>Hello, {user.name} 👋</h1>
        {notice.message && (
          <p className={notice.isError ? "error" : "muted"} role="status">
            {notice.message}
          </p>
        )}
        <p className="muted">Tap "Enable alarm sound" once after opening this page so your alarm can ring.</p>

        <div className="stats">
          <div className="stat"><span>{medicines.length}</span>Medicines</div>
          <div className="stat"><span>{lowStock}</span>Low stock</div>
        </div>

        <section className="grid">
          <div className="card">
            <h2>➕ Add medicine</h2>
            {error && <p className="error">{error}</p>}
            <form className="form" onSubmit={addMedicine}>
              <label>Medicine name
                <input name="name" placeholder="e.g. Metformin" value={form.name} onChange={onChange} required />
              </label>
              <label>Dosage
                <input name="dosage" placeholder="e.g. 500 mg" value={form.dosage} onChange={onChange} required />
              </label>
              <label>Time to take
                <input name="time" type="time" value={form.time} onChange={onChange} required />
              </label>
              <label>Instructions
                <input name="instructions" placeholder="e.g. after food" value={form.instructions} onChange={onChange} />
              </label>
              <label>Tablets in stock
                <input name="stockRemaining" type="number" min="0" value={form.stockRemaining} onChange={onChange} />
              </label>
              <button className="btn btn-primary" type="submit">Add medicine</button>
            </form>
          </div>

          <div className="card">
            <h2>👪 Caregiver</h2>
            <p className="muted">They get an email if you miss a dose.</p>
            <form className="form" onSubmit={saveCaregiver}>
              <input
                type="email" placeholder="caregiver@example.com" value={caregiverEmail}
                onChange={(e) => setCaregiverEmail(e.target.value)} required
              />
              <button className="btn btn-primary" type="submit">Save</button>
              {saved && <span className="muted">{saved}</span>}
            </form>
          </div>
        </section>

        <h2 className="section-title">My medicines</h2>
        {medicines.length === 0 ? (
          <div className="empty">No medicines yet. Add your first one above.</div>
        ) : (
          <div className="med-list">
            {medicines.map((m) => {
              const low = m.stockRemaining <= m.refillThreshold;
              return (
                <div key={m._id} className={`med ${low ? "low" : ""}`}>
                  <div className="med-icon">💊</div>
                  <div className="med-info">
                    <div className="med-name">{m.name} · {m.dosage}</div>
                    <div className="med-meta">
                      {m.times.map((t) => (
                        <span key={t} className="badge badge-time">⏰ {t}</span>
                      ))}
                      {low && <span className="badge badge-low">Low stock</span>}
                      {m.instructions && <span>{m.instructions} · </span>}
                      <span>{m.stockRemaining} left</span>
                    </div>
                  </div>
                  <button className="btn btn-danger" onClick={() => removeMedicine(m._id)}>Delete</button>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}