const timeFmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

// Messages are rendered as text nodes, so React escapes any HTML in them (no XSS).
export default function NotificationFeed({ items }) {
  if (!items.length) return <p className="muted">Nothing yet. Updates will appear here live.</p>;
  return (
    <ul className="feed">
      {items.map((n) => (
        <li key={n._id} className={`feed-item feed-${n.type}`}>
          <p>{n.message}</p>
          <time>{timeFmt.format(new Date(n.createdAt))}</time>
        </li>
      ))}
    </ul>
  );
}
