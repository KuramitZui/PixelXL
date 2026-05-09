import pixelXLLogo from "../assets/pixelXLlogo.png";
import "./css/Landingpage.css";
import {
  MdPalette,
  MdBolt,
  MdSearch,
  MdDownload,
  MdArrowForward,
} from "react-icons/md";

const FEATURES = [
  {
    icon: <MdPalette />,
    title: "Cell-Perfect Colors",
    body: "Every Excel cell is filled with the exact pixel color from your photo — no compression, no guessing.",
  },
  {
    icon: <MdBolt />,
    title: "Runs in Your Browser",
    body: "Zero uploads. Zero servers. The entire conversion happens locally on your device in seconds.",
  },
  {
    icon: <MdSearch />,
    title: "4 Quality Presets",
    body: "From a quick Balanced export to Max resolution with hundreds of thousands of colored cells.",
  },
  {
    icon: <MdDownload />,
    title: "One-Click Download",
    body: "Outputs a real .xlsx file ready for Excel, Google Sheets, or LibreOffice",
  },
];

const STEPS = [
  { num: "01", label: "Drop your photo" },
  { num: "02", label: "Pick a quality preset" },
  { num: "03", label: "Click generate & download" },
];

export default function LandingPage({ onStart }) {
  return (
    <div className="landing">
      <div className="landing-noise" />
      <div className="landing-grid-bg" />

      {/* NAV */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="nav-logo">
            <img src={pixelXLLogo} alt="PixelXL Logo" width={32} height={32} style={{ borderRadius: 7, display: 'block' }} />
            <span className="nav-brand">PixelXL</span>
          </div>
          <button className="nav-cta" onClick={onStart}>
            Open PixelXL <MdArrowForward className="nav-cta-icon" />
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-eyebrow">
          <span className="eyebrow-dot" />
          <span>Free · Private · No signup</span>
        </div>

        <h1 className="hero-title">
          Turn any photo into<br />
          <span className="hero-highlight">Excel pixel art</span>
        </h1>

        <p className="hero-sub">
          PixelXL maps every pixel of your image to an Excel cell fill color.
          The result? A spreadsheet that looks like your photo.
        </p>

        <div className="hero-actions">
          <button className="hero-btn" onClick={onStart}>
            <MdDownload className="hero-btn-icon" />
            Generate Excel Art
          </button>
          <span className="hero-hint">No account needed · Works offline</span>
        </div>

        {/* Mock preview grid */}
        <div className="hero-visual">
          <div className="visual-frame">
            <div className="visual-header">
              <span className="vdot red" /><span className="vdot yellow" /><span className="vdot green" />
              <span className="visual-filename">pixelxl_uhd_340x226.xlsx</span>
            </div>
            <div className="pixel-canvas">
              {PIXEL_ROWS.map((row, ri) => (
                <div key={ri} className="pixel-row">
                  {row.map((color, ci) => (
                    <div
                      key={ci}
                      className="pixel-cell"
                      style={{ background: color }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="visual-glow" />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section">
        <p className="section-label">How it works</p>
        <div className="steps">
          {STEPS.map((s, i) => (
            <div key={i} className="step">
              <span className="step-num">{s.num}</span>
              <span className="step-label">{s.label}</span>
              {i < STEPS.length - 1 && (
                <span className="step-arrow"><MdArrowForward /></span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section">
        <p className="section-label">Why PixelXL</p>
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-card">
              <span className="feature-icon">{f.icon}</span>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-body">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="bottom-cta">
        <h2 className="cta-title">Ready to pixelate?</h2>
        <p className="cta-sub">Drop in any PNG, JPG, WEBP, or GIF and download your art in under a minute.</p>
        <button className="hero-btn" onClick={onStart}>
          <MdDownload className="hero-btn-icon" />
          Open PixelXL
        </button>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-logo">
          <img src={pixelXLLogo} alt="PixelXL Logo" width={20} height={20} style={{ borderRadius: 5, display: 'block' }} />
          <span className="footer-brand">PixelXL</span>
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} ZuiTech. All rights reserved.</p>
        <p className="footer-note">No data leaves your browser</p>
      </footer>
    </div>
  );
}

// Decorative pixel art preview — black & white grayscale mosaic
const PIXEL_ROWS = (() => {
  const palettes = [
    ["#0a0f2e","#0d1540","#111b52","#152264","#192a78","#1e328c","#223aa0","#2742b4"],
    ["#1a1060","#221470","#2a1880","#321d90","#3a22a0","#4227b0","#4a2cc0","#522fd0"],
    ["#2c1a7a","#3a2090","#4826a6","#562cbc","#6432d2","#7238e8","#803eff","#7e42f0"],
    ["#6b2090","#7a2aa0","#8934b0","#983ec0","#a748d0","#b652e0","#c55cf0","#d466ff"],
    ["#b03060","#be3a70","#cc4480","#da4e90","#e858a0","#f062b0","#f86cc0","#ff76d0"],
    ["#d04020","#de4a30","#ec5440","#fa5e50","#ff6860","#ff7270","#ff7c80","#ff8690"],
    ["#e86010","#f06a20","#f87430","#ff7e40","#ff8850","#ff9260","#ff9c70","#ffa680"],
    ["#f08000","#f88a10","#ff9420","#ffa030","#ffaa40","#ffb450","#ffbe60","#ffc870"],
    ["#f0a000","#f8aa10","#ffb420","#ffbe30","#ffc840","#ffd250","#ffdc60","#ffe670"],
    ["#e0c020","#eaca30","#f4d440","#fede50","#ffe860","#fff270","#fffc80","#fffff0"],
  ];
  return palettes;
})();