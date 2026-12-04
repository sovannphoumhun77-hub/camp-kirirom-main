import { useEffect, useState } from "react";
import "./WelcomeSplash.css";

export default function WelcomeSplash() {
  const [phase, setPhase] = useState("visible"); // visible -> leaving -> done

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("leaving"), 1550);
    const t2 = setTimeout(() => setPhase("done"), 2050);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className={`welcome-splash ${phase === "leaving" ? "leaving" : ""}`}
      onClick={() => setPhase("leaving")}
      role="status"
      aria-label="Welcome to CAMP Kirirom Hotel"
    >
      <div className="welcome-splash-inner">
        <img
          src="/images/camp-logo1.webp"
          alt="CAMP Kirirom Hotel"
          className="welcome-splash-logo"
        />
        <div className="welcome-splash-text">
          <span className="welcome-splash-kicker">WELCOME TO</span>
          <h1>CAMP KIRIROM HOTEL</h1>
        </div>
        <div className="welcome-splash-bar">
          <span />
        </div>
      </div>
    </div>
  );
}
