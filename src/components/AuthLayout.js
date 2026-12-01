import { Link } from "react-router-dom";

// رسمة رف كتب بسيطة (SVG): ألوان الكتب من نفس ألوان الموقع
function ShelfIllustration() {
  const books = [
    { x: 10, h: 92, w: 22, c: "#c8963e" },
    { x: 36, h: 112, w: 18, c: "#8d6e63" },
    { x: 58, h: 82, w: 26, c: "#d7b98a" },
    { x: 88, h: 122, w: 20, c: "#a1887f" },
    { x: 112, h: 96, w: 24, c: "#c8963e" },
    { x: 140, h: 106, w: 18, c: "#6d4c41" },
  ];
  return (
    <svg className="auth-shelf" viewBox="0 0 170 140" aria-hidden="true">
      {books.map((b) => (
        <g key={b.x}>
          <rect x={b.x} y={126 - b.h} width={b.w} height={b.h} rx="2" fill={b.c} />
          <rect x={b.x + 3} y={126 - b.h + 12} width={b.w - 6} height="3" fill="#3e2723" opacity="0.45" />
          <rect x={b.x + 3} y={126 - b.h + 20} width={b.w - 6} height="3" fill="#3e2723" opacity="0.45" />
        </g>
      ))}
      <rect x="0" y="126" width="170" height="8" rx="2" fill="#d7b98a" />
    </svg>
  );
}

// تصميم مشترك لصفحتي Register و Login: بار علوي + شاشة كاملة (جانب بالصور والعبارات + جانب الفورم)
export default function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <header className="auth-topbar">
        <Link to="/login" className="auth-brand">📚 Smart Library</Link>
        <div className="auth-toplinks">
          <Link to="/login">Log in</Link>
          <Link to="/register" className="auth-cta">Register</Link>
        </div>
      </header>

      <div className="auth-body">
        <aside className="auth-hero">
          <div className="auth-hero-inner">
            <ShelfIllustration />
            <h2>Every great story starts on a shelf.</h2>
            <p className="auth-lead">Your university library, open from anywhere.</p>

            <ul className="auth-points">
              <li><span>🔎</span> Search the whole catalog in seconds</li>
              <li><span>📖</span> Reserve books before you visit</li>
              <li><span>💻</span> Read approved e-library resources 24/7</li>
              <li><span>⭐</span> Share reviews with other readers</li>
            </ul>

            <p className="auth-quote">Read a little every day. Small pages add up to big ideas.</p>
          </div>
        </aside>

        <main className="auth-panel">{children}</main>
      </div>
    </div>
  );
}
