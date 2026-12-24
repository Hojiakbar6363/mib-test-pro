import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icon from './Icons.jsx';

const TITLES = { course: 'Bosqichma-bosqich o‘rganish', study: 'Modda', test: 'Test ishlash', written: 'Yozma savol-javob', laws: 'Qonunlar va kodekslar', articles: 'Moddalarni o‘rganish', upload: 'Ma’lumot qo‘shish', results: 'Natijalarim', mistakes: 'Xatolar ustida ishlash' };
const TABS = [['/', 'home', 'Bosh sahifa'], ['/test', 'test', 'Test'], ['/written', 'pen', 'Yozma'], ['/laws', 'book', 'Qonunlar'], ['/results', 'chart', 'Natijalar']];

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const section = pathname.split('/')[1];
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]); // effekt hech narsa qaytarmasligi kerak

  return (
    <div className="app">
      <header className="topbar">
        {section
          ? <button className="iconbtn" onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))} aria-label="Orqaga"><Icon name="back" /></button>
          : <span className="logo"><Icon name="scale" /></span>}
        <h1>{TITLES[section] ?? <>MIB <span>TEST PRO</span></>}</h1>
      </header>
      {!online && <p className="offline">Internet yo‘q — saqlangan ma’lumotlar bilan ishlayapsiz.</p>}
      <main key={pathname}><Outlet /></main>
      <nav className="tabbar">
        {TABS.map(([to, icon, label]) => (
          <NavLink key={to} to={to} end={to === '/'}><Icon name={icon} size={22} /><span>{label}</span></NavLink>
        ))}
      </nav>
    </div>
  );
}
