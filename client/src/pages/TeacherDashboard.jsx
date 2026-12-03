import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import useSocket from '../hooks/useSocket.js';
import { useToast } from '../components/Toast.jsx';
import NotificationFeed from '../components/NotificationFeed.jsx';
import Timetable from '../components/Timetable.jsx';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [offers, setOffers] = useState([]);
  const [notes, setNotes] = useState([]);
  const [days, setDays] = useState([]);
  const [subject, setSubject] = useState('');
  const [remarks, setRemarks] = useState('');
  const [busyId, setBusyId] = useState(null);

  // Offers and notifications are loaded from the API, so a refresh no longer wipes them.
  useEffect(() => {
    api('/offers?status=open').then(setOffers).catch((e) => toast(e.message, 'error'));
    api('/notifications').then(setNotes).catch((e) => toast(e.message, 'error'));
  }, [toast]);

  useSocket({
    'offer:created': (o) => setOffers((prev) => (prev.some((x) => x._id === o._id) ? prev : [o, ...prev])),
    // accepted or withdrawn: it is no longer open, so remove it from everyone's board
    'offer:updated': (o) => setOffers((prev) => prev.filter((x) => x._id !== o._id)),
    'notification:new': (n) => setNotes((prev) => (prev.some((x) => x._id === n._id) ? prev : [n, ...prev])),
  });

  const subjects = useMemo(
    () => [...new Set(days.flatMap((d) => d.slots.map((s) => s.subject)))],
    [days]
  );

  const cancelClass = async (e) => {
    e.preventDefault();
    try {
      await api('/offers', { method: 'POST', body: { subject, remarks } });
      toast('Class cancelled and offered to colleagues', 'success');
      setSubject('');
      setRemarks('');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const act = async (id, action, okMsg) => {
    setBusyId(id);
    try {
      await api(`/offers/${id}/${action}`, { method: 'POST' });
      toast(okMsg, 'success');
    } catch (err) {
      toast(err.message, 'error'); // e.g. "Offer is no longer available" when someone else was faster
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="dash">
      <h1>Welcome, {user.name}</h1>

      <div className="grid-2">
        <section className="panel">
          <h2>Cancel a class</h2>
          <form onSubmit={cancelClass}>
            <label>Subject
              <select value={subject} onChange={(e) => setSubject(e.target.value)} required>
                <option value="">Select a subject</option>
                {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label>Reason
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={3} minLength={3} maxLength={300} required />
            </label>
            <button className="btn btn-danger">Cancel and offer class</button>
          </form>
        </section>

        <section className="panel">
          <h2>Classes you can take ({offers.length})</h2>
          {offers.length === 0 && <p className="muted">No open offers right now.</p>}
          <ul className="offers">
            {offers.map((o) => {
              const mine = o.createdBy === user._id;
              return (
                <li key={o._id} className="offer">
                  <div>
                    <strong>{o.subject}</strong>
                    <p>{o.remarks}</p>
                    <small>{mine ? 'Your cancellation' : `From ${o.createdByName}`}</small>
                  </div>
                  {mine ? (
                    <button className="btn btn-ghost" disabled={busyId === o._id} onClick={() => act(o._id, 'withdraw', 'Cancellation withdrawn')}>Withdraw</button>
                  ) : (
                    <button className="btn" disabled={busyId === o._id} onClick={() => act(o._id, 'accept', 'You took the class')}>Accept</button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="grid-2">
        <section className="panel">
          <h2>Activity</h2>
          <NotificationFeed items={notes} />
        </section>
        <section className="panel">
          <h2>Weekly timetable</h2>
          <Timetable onLoaded={setDays} />
        </section>
      </div>
    </main>
  );
}
