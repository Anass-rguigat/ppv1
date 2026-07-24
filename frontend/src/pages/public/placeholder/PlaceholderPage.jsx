export default function PlaceholderPage({ title = "Bientot..." }) {
  return (
    <div className="container">
      <h2>{title}</h2>
      <div className="panel"><p>Cette page sera completee dans les prochaines iterations.</p></div>
    </div>
  );
}
