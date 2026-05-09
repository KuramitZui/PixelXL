import { useState } from "react";
import LandingPage from "./pages/LandingPage";
import PixelXLPage from "./pages/PixelXLPage";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("landing");

  if (page === "app") return <PixelXLPage onBack={() => setPage("landing")} />;
  return <LandingPage onStart={() => setPage("app")} />;
}