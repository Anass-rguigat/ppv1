import React from "react";

/** Affiche un texte à puces avec segments en gras. */
export default function PriorBulletText({ parts }) {
  return (
    <>
      {parts.map((part, index) => {
        if (typeof part === "string") {
          return <React.Fragment key={index}>{part}</React.Fragment>;
        }
        if (part.bold) {
          return <strong key={index}>{part.bold}</strong>;
        }
        return null;
      })}
    </>
  );
}
