import React from "react";

export default function ChecklistPageFooter({ label }) {
  return (
    <footer className="checklist-step3-page-footer" aria-hidden>
      <span>{label}</span>
    </footer>
  );
}
