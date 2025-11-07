import React from "react";
import Lottie from "lottie-react";

const ANIMATION_URL = "https://assets9.lottiefiles.com/private_files/lf30_m6j5igxb.json";

export default function LoadingScreen({ message = "Initialisation du cockpit..." }) {
  return (
    <div className="loading-screen">
      <Lottie
        animationData={null}
        path={ANIMATION_URL}
        loop
        autoplay
        style={{ width: 240, height: 240 }}
      />
      <p>{message}</p>
    </div>
  );
}
