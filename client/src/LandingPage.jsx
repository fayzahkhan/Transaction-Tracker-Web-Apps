import "./LandingPage.css";
import webappBg from "./resources/Webappbg.png";

export default function LandingPage({ onStart }) {
  return (
    <main
      className="landing"
      style={{ "--landing-bg": `url(${webappBg})` }}
    >
      <h1>Spend less.<br />Save more.</h1>
      <div className="landing-actions">
        <button type="button" onClick={onStart}>Get started</button>
        <span>Transaction Tracker</span>
      </div>
    </main>
  );
}