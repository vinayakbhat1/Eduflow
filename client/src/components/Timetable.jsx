import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Timetable({ onLoaded }) {
  const [days, setDays] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/timetable')
      .then((d) => { setDays(d); if (onLoaded) onLoaded(d); })
      .catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!days.length) return <p className="muted">No timetable found. Run <code>npm run seed</code> on the server.</p>;

  return (
    <div className="table-wrap">
      <table className="timetable">
        <thead>
          <tr><th>Day</th><th>Time</th><th>Subject</th><th>Room</th></tr>
        </thead>
        <tbody>
          {days.flatMap((d) =>
            d.slots.map((s, i) => (
              <tr key={`${d.day}-${i}`}>
                {i === 0 && <th rowSpan={d.slots.length} scope="rowgroup">{d.day}</th>}
                <td>{s.time}</td>
                <td>{s.subject}</td>
                <td>{s.location}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
