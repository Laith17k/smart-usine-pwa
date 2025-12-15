import React from "react";

export default function LoadingScreen({ message = "Chargement en cours..." }) {
  return (
    <div style={styles.container}>
      <div className="spinner" />
      <p style={styles.text}>{message}</p>
      <style>{`
        .spinner {
          width: 60px; height: 60px;
          border: 5px solid #333;
          border-top-color: var(--color-accent);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "50vh",
    background: "transparent",
    color: "var(--color-accent)",
    fontFamily: "Inter, sans-serif",
  },
  text: { marginTop: 10, fontSize: "1.1rem" },
};
