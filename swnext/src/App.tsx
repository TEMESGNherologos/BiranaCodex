import { useEffect, useState } from 'react';
import { useStore } from './store';
import { loadBooks, setBooks } from './lib/data';
import Nav from './components/Nav';
import Dashboard from './components/Dashboard';
import Workspace from './components/Workspace';
import LibraryFlyout from './components/LibraryFlyout';
import { BRAND } from './config';
import { LoadingMark } from './components/common';

export default function App() {
  const [ready, setReady] = useState(false); const s = useStore();
  useEffect(() => { loadBooks().then(b => { setBooks(b); setReady(true); }); }, []);
  useEffect(() => { document.documentElement.dataset.theme = s.settings.theme; document.documentElement.classList.toggle('dark', s.settings.theme === 'dark'); document.title = BRAND.name; }, [s.settings.theme]);
  if (!ready) return <LoadingMark fill />;
  return <div className={'app' + (s.collapsed ? ' collapsed' : '')}>
    <Nav />
    <main className="main">{s.view === 'home' || !s.tiles.length ? <Dashboard /> : <Workspace />}</main>
    {s.flyout === 'library' && <LibraryFlyout />}
    {s.flyout === 'signin' && <div className="modal" onMouseDown={() => s.setFlyout(null)}><div className="box" onMouseDown={e => e.stopPropagation()} role="dialog" aria-label="Sign in">
      <h3>Sign in</h3><p>Accounts, sync and licensed libraries need a backend. This build stores everything in your browser. See <em>README → Backend contract → Auth</em> for the endpoints to implement (<code>me</code>, <code>auth/signin</code>).</p>
      <button className="btn" onClick={() => s.setFlyout(null)}>Continue locally</button></div></div>}
    {s.toast && <div className="toast" role="status">{s.toast}</div>}
  </div>;
}
