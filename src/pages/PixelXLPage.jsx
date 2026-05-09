import { useState, useRef, useCallback } from "react";
import ExcelJS from "exceljs";
import pixelXLLogo from "../assets/pixelXLlogo.png";
import "./css/PixelXLPage.css";
import {
  MdPalette,
  MdSearch,
  MdLock,
  MdRefresh,
  MdDownload,
  MdCheckCircle,
  MdWarning,
  MdArrowBack,
} from "react-icons/md";

const PRESETS = [
  {
    label: "Balanced",
    key: "balanced",
    scale: 0.12,
    desc: "Fast · good for most photos",
    colW: 2.2,
    rowH: 13.5,
  },
  {
    label: "HD",
    key: "hd",
    scale: 0.22,
    desc: "Sharp · great detail",
    colW: 1.1,
    rowH: 6.75,
  },
  {
    label: "Ultra HD",
    key: "uhd",
    scale: 0.34,
    desc: "Crisp at 40% zoom",
    colW: 0.75,
    rowH: 4.5,
  },
  {
    label: "Max",
    key: "max",
    scale: 0.48,
    desc: "Insane detail · large file",
    colW: 0.55,
    rowH: 3.0,
  },
];

function getImageNaturalSize(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      resolve({ nw: img.naturalWidth, nh: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = reject;
    img.src = url;
  });
}

function resizeImageToPixels(file, w, h) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      URL.revokeObjectURL(url);
      const pixels = [];
      for (let r = 0; r < h; r++) {
        const row = [];
        for (let c = 0; c < w; c++) {
          const i = (r * w + c) * 4;
          row.push(
            ("0" + data[i].toString(16)).slice(-2).toUpperCase() +
            ("0" + data[i+1].toString(16)).slice(-2).toUpperCase() +
            ("0" + data[i+2].toString(16)).slice(-2).toUpperCase()
          );
        }
        pixels.push(row);
      }
      resolve(pixels);
    };
    img.onerror = reject;
    img.src = url;
  });
}

async function generateExcel(pixels, w, h, colW, rowH, onProgress) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Pixel Art");
  for (let c = 1; c <= w; c++) ws.getColumn(c).width = colW;
  for (let r = 0; r < h; r++) {
    const row = ws.getRow(r + 1);
    row.height = rowH;
    for (let c = 0; c < w; c++) {
      row.getCell(c + 1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF" + pixels[r][c] },
      };
    }
    if (r % 15 === 0) onProgress(10 + Math.round((r / h) * 85));
  }
  onProgress(96);
  const buf = await wb.xlsx.writeBuffer();
  onProgress(100);
  return buf;
}

export default function PixelXLPage({ onBack }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [naturalSize, setNaturalSize] = useState(null);
  const [preset, setPreset] = useState(2);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle");
  const [dragOver, setDragOver] = useState(false);
  const [cellCount, setCellCount] = useState(null);
  const inputRef = useRef();

  const handleFile = useCallback(async (f) => {
    if (!f || !f.type.startsWith("image/")) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setStatus("idle");
    setProgress(0);
    const size = await getImageNaturalSize(f);
    setNaturalSize(size);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const getPixelDims = () => {
    if (!naturalSize) return null;
    const { nw, nh } = naturalSize;
    const scale = PRESETS[preset].scale;
    const w = Math.max(20, Math.round(nw * scale));
    const h = Math.max(20, Math.round(nh * scale));
    return { w, h };
  };

  const dims = getPixelDims();

  const handleGenerate = async () => {
    if (!file || !naturalSize) return;
    setStatus("processing");
    setProgress(0);
    try {
      const { w, h } = dims;
      const { colW, rowH } = PRESETS[preset];
      setProgress(5);
      const pixels = await resizeImageToPixels(file, w, h);
      setProgress(10);
      const buf = await generateExcel(pixels, w, h, colW, rowH, setProgress);
      setCellCount(w * h);
      const blob = new Blob([buf], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `pixelxl_${PRESETS[preset].key}_${w}x${h}.xlsx`;
      a.click();
      setStatus("done");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  return (
    <div className="pxl-app">
      <div className="noise" />
      <div className="grid-bg" />

      {/* NAV */}
      <nav className="pxl-nav">
        <div className="pxl-nav-inner">
          <button className="back-btn" onClick={onBack}>
            <MdArrowBack style={{ verticalAlign: 'middle' }} /> Back
          </button>
          <div className="nav-logo">
            <img src={pixelXLLogo} alt="PixelXL Logo" width={28} height={28} style={{ borderRadius: 7, display: 'block' }} />
            <span className="nav-brand">PixelXL</span>
          </div>
          <div style={{ width: 80 }} />
        </div>
      </nav>

      <header className="pxl-header">
        <p className="pxl-tagline">Transform any photo into Excel pixel art — entirely in your browser</p>
      </header>

      <main className="pxl-main">
        {/* LEFT COLUMN — Upload Zone */}
        <div className="col-left">
          <div
            className={`drop-zone ${dragOver ? "drag-over" : ""} ${preview ? "has-preview" : ""}`}
            onClick={() => inputRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => handleFile(e.target.files[0])}
            />
            {preview ? (
              <div className="preview-wrap">
                <img src={preview} alt="preview" className="preview-img" />
                <div className="preview-overlay">
                  <MdRefresh className="overlay-icon" />
                  <span>Click to change image</span>
                </div>
                {naturalSize && (
                  <div className="img-badge">{naturalSize.nw} × {naturalSize.nh}px</div>
                )}
              </div>
            ) : (
              <div className="drop-placeholder">
                <div className="pixel-grid-icon">
                  {Array.from({ length: 25 }).map((_, i) => (
                    <div
                      key={i}
                      className="pixel-dot"
                      style={{ animationDelay: `${(i * 0.07).toFixed(2)}s` }}
                    />
                  ))}
                </div>
                <p className="drop-title">Drop your photo here</p>
                <p className="drop-sub">PNG · JPG · WEBP · GIF · BMP</p>
              </div>
            )}
          </div>

          <div className="info-cards">
            <div className="info-card">
              <MdPalette className="info-icon" />
              <div>
                <p className="info-title">Cell fill colors</p>
                <p className="info-body">Every Excel cell gets a fill color sampled from your image pixels</p>
              </div>
            </div>
            <div className="info-card">
              <MdSearch className="info-icon" />
              <div>
                <p className="info-title">Zoom out to 40%</p>
                <p className="info-body">Best viewed at 40% zoom in Excel or Google Sheets</p>
              </div>
            </div>
            <div className="info-card">
              <MdLock className="info-icon" />
              <div>
                <p className="info-title">100% private</p>
                <p className="info-body">All processing is local — your photo never leaves your device</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Preset Selector + Generate */}
        <div className="col-right">
          <div className="presets">
            <div className="presets-header">
              <p className="presets-label">Quality Preset</p>
              {dims && (
                <p className="dims-badge">
                  → {dims.w} × {dims.h} cells ({(dims.w * dims.h).toLocaleString()} total)
                </p>
              )}
            </div>
            <div className="preset-grid">
              {PRESETS.map((p, i) => {
                const d = naturalSize
                  ? { w: Math.max(20, Math.round(naturalSize.nw * p.scale)), h: Math.max(20, Math.round(naturalSize.nh * p.scale)) }
                  : null;
                return (
                  <button
                    key={i}
                    className={`preset-btn ${preset === i ? "active" : ""}`}
                    onClick={() => setPreset(i)}
                  >
                    <span className="preset-name">{p.label}</span>
                    {d && <span className="preset-cells">{d.w}×{d.h}</span>}
                    <span className="preset-desc">{p.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            className={`generate-btn ${!file ? "disabled" : ""} ${status === "processing" ? "processing" : ""}`}
            onClick={handleGenerate}
            disabled={!file || status === "processing"}
          >
            {status === "processing" ? (
              <span className="btn-inner">
                <span className="spinner" />
                Weaving pixels… {progress}%
              </span>
            ) : status === "done" ? (
              <span className="btn-inner">
                <MdCheckCircle className="btn-arrow" />
                Downloaded {cellCount?.toLocaleString()} cells! Generate again?
              </span>
            ) : (
              <span className="btn-inner">
                <MdDownload className="btn-arrow" />
                Generate Excel Art
              </span>
            )}
          </button>

          {status === "processing" && (
            <div className="progress-bar-wrap">
              <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>
          )}

          {status === "error" && (
            <p className="error-msg">
              <MdWarning style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Something went wrong. Please try again.
            </p>
          )}
        </div>
      </main>

      <footer className="pxl-footer">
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