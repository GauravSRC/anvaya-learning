"use client";
export default function LabError({ reset }: { reset: () => void }) {
  return <section className="page narrow stack" role="alert">
    <h1>We couldn’t open this view.</h1>
    <p>Check your connection and try again. Saved practice stays in this browser.</p>
    <p lang="hi">कनेक्शन जाँचें और फिर प्रयास करें। सहेजा अभ्यास इसी ब्राउज़र में रहेगा।</p>
    <button className="btn" onClick={reset}>Try again · फिर प्रयास करें</button>
  </section>;
}
