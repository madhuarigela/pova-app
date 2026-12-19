import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { DashboardClient as Dashboard } from "../src/app/(app)/dashboard/dashboard-client";
import CycleSettings from "../src/app/(auth)/onboarding/page";
import "../src/app/globals.css";

const bridge = (window as Window & { PovaNative?: { printReport: () => void } }).PovaNative;
if (bridge) window.print = () => bridge.printReport();

function App() {
  const [route, setRoute] = useState(window.location.hash);
  useEffect(() => {
    const update = () => { setRoute(window.location.hash); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return route === "#/onboarding" ? <CycleSettings /> : <Dashboard />;
}

createRoot(document.getElementById("root")!).render(<App />);
