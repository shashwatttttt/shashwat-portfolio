import AdminMessages from '../../components/AdminMessages';

export const metadata = { title: 'Notes · admin', robots: { index: false, follow: false } };

export default function Admin() {
  return (
    <section className="wrap sec">
      <div className="sec-head"><h2 className="head">Notes</h2></div>
      <AdminMessages />
    </section>
  );
}
