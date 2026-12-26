import React from "react";
import "./TopBanner.css";

const TopBanner = () => {
  return (
    <section className="top_banner_hero">
      <div className="top_banner_overlay">
        <div className="top_banner_content">
          <h1>Anjaan’s World Frames</h1>
          <p>Step into the realm of modern art & timeless imagination</p>
          <button className="explore_btn">Explore Collection</button>
        </div>
      </div>
    </section>
  );
};

export default TopBanner;