import "./LandingPage.css";

export default function LandingPage({ onStart }) {
  return (
    <main className="landing">
      <h1>Spend less.<br />Save more.</h1>
      <div className="landing-actions">
        <button type="button" onClick={onStart}>Get started</button>
        <span>Transaction Tracker</span>
      </div>
    </main>
  );
}