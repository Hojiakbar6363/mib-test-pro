import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icons.jsx';
import { percent, statsStore } from '../services/stats.js';
import { useStore } from '../services/store.js';

const MENU = [
  ['/course', 'article', 'Bosqichma-bosqich o‘rganish', '1-moddadan tartib bilan'],
  ['/test', 'test', 'Test ishlash', '4 variantli savollar'],
  ['/written', 'pen', 'Yozma savol-javob', 'Javobni o‘zingiz yozing'],
  ['/laws', 'book', 'Qonunlar va kodekslar', 'Hujjatlarni o‘qish'],
  ['/articles', 'article', 'Moddalarni o‘rganish', 'Moddama-modda'],
  ['/upload', 'upload', 'Ma’lumot qo‘shish', 'Matn, fayl va savollar'],
  ['/results', 'chart', 'Natijalarim', 'Statistika va tarix'],
  ['/mistakes', 'repeat', 'Xatolar ustida ishlash', 'Qayta yeching'],
];

export default function Home() {
  const s = useStore(statsStore);
  const mistakes = Object.keys(s.mistakes).length;
  const [installer, setInstaller] = useState(() => window.installPrompt);
  useEffect(() => {
    const ready = () => setInstaller(window.installPrompt);
    window.addEventListener('install-ready', ready);
    return () => window.removeEventListener('install-ready', ready);
  }, []);
  const install = async () => { installer.prompt(); await installer.userChoice; window.installPrompt = null; setInstaller(null); };

  return (
    <div className="stack">
      <section className="hero">
        <p>Huquqiy ta’lim platformasi</p>
        <h2>Imtihonga tizimli tayyorlaning</h2>
        <div className="herostats">
          <span><b>{s.answered}</b>ishlangan</span>
          <span><b>{percent(s.correct, s.answered)}%</b>o‘zlashtirish</span>
          <span><b>{mistakes}</b>xato savol</span>
        </div>
      </section>
      {installer && <button className="btn gold" onClick={install}>Telefonga o‘rnatish</button>}
      <nav className="menu">
        {MENU.map(([to, icon, title, sub], i) => (
          <Link key={to} to={to} className="tile" style={{ '--i': i }}>
            <span className="tileicon"><Icon name={icon} /></span>
            <span><b>{title}</b><small>{sub}</small></span>
          </Link>
        ))}
      </nav>
      <p className="muted small center">Mustaqil o‘quv ilovasi. Majburiy ijro byurosining rasmiy mahsuloti emas.</p>
    </div>
  );
}
