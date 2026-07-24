export default function ObsPolicyPanelIntro({ title, lead }) {
  return (
    <header className="obs-policy-edit__panel-head">
      <h2 className="obs-policy-edit__panel-title">{title}</h2>
      {lead ? <p className="obs-policy-edit__panel-lead">{lead}</p> : null}
    </header>
  );
}
