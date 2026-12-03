import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <main className="landing">
      <h1>When a class is cancelled, it should not just disappear.</h1>
      <p className="lede">
        EduFlow lets a teacher hand a cancelled class to a colleague in one click.
        Students see every change the moment it happens.
      </p>
      <div className="steps">
        <div><strong>Teacher cancels</strong><span>picks the subject, adds a reason</span></div>
        <div><strong>Colleagues see an offer</strong><span>the first to accept gets the class</span></div>
        <div><strong>Students are told</strong><span>live, with the new teacher's name</span></div>
      </div>
      <Link to="/signup" className="btn btn-lg">Get started</Link>
    </main>
  );
}
