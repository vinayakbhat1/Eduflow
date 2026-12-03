import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import useSocket from '../hooks/useSocket.js';
import { useToast } from '../components/Toast.jsx';
import NotificationFeed from '../components/NotificationFeed.jsx';
import Timetable from '../components/Timetable.jsx';

export default function StudentDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    api('/notifications').then(setNotes).catch((e) => toast(e.message, 'error'));
  }, [toast]);

  useSocket({
    'notification:new': (n) => {
      setNotes((prev) => (prev.some((x) => x._id === n._id) ? prev : [n, ...prev]));
      toast(n.message, n.type === 'class_cancelled' ? 'error' : 'success');
    },
  });

  return (
    <main className="dash">
      <h1>Hello, {user.name}</h1>
      <div className="grid-2">
        <section className="panel">
          <h2>Live updates</h2>
          <NotificationFeed items={notes} />
        </section>
        <section className="panel">
          <h2>Weekly timetable</h2>
          <Timetable />
        </section>
      </div>
    </main>
  );
}
