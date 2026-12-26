import React, { useEffect } from "react";
// import Navbar from "../components/Navbar";
import Footer1 from "../components/Footer1";
import MobileNav from "../components/MobileNav";
import { motion } from "framer-motion";
import "./About.css";

const About = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Animation Variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const imageReveal = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 1 } }
  };

  return (
    <>
      <MobileNav />
      {/* <Navbar /> */}
      
      <div className="about-page">
        
        {/* --- HERO SECTION --- */}
        <section className="about-hero">
          <div className="about-hero-overlay">
            <motion.h1 
              initial={{ y: 30, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }} 
              transition={{ duration: 1 }}
            >
              The Man Behind The Canvas
            </motion.h1>
            <motion.p 
              initial={{ y: 30, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }} 
              transition={{ duration: 1, delay: 0.2 }}
            >
              Anjaan Vivek • Inventor • Visionary • Storyteller
            </motion.p>
          </div>
        </section>

        <div className="about-container">

          {/* --- CHAPTER 1: THE BEGINNING --- */}
          <section className="story-section">
            <motion.div 
              className="story-image-wrapper"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={imageReveal}
            >
              <img src="/assets/Paintings/artist.jpg" alt="Anjaan Vivek Portrait" />
              <div className="image-frame-border"></div>
            </motion.div>
            
            <motion.div 
              className="story-content"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
            >
              <span className="chapter-label">The Origin</span>
              <h2>A Brush with Destiny</h2>
              <p>
                Art was never just a hobby for me; it was a language. Growing up, I found solace in the silence of colors. 
                While the world rushed by, I paused to observe the texture of old walls, the dance of shadows, and the 
                untold stories in people's eyes.
              </p>
              <p>
                My journey began not in a fancy studio, but with charcoal on scrap paper. Over the last two decades, 
                that charcoal turned into oil, acrylics, and mixed media, but the hunger to tell stories remains the same.
              </p>
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/e/e4/Signature_sample.svg" 
                alt="Signature" 
                className="about-signature" 
                style={{filter: "invert(0)"}}
              />
            </motion.div>
          </section>

          {/* --- ✅ NEW: THE INNOVATION (PICTORIAL BIOGRAPHY) --- */}
          <section className="innovation-section">
            <motion.div 
                className="innovation-content"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
            >
                <div className="innovation-badge">
                    <i className="fa-solid fa-crown"></i> World's First
                </div>
                <h2>The Inventor of Pictorial Biography</h2>
                <h3>"A Lifetime in a Single Frame"</h3>
                
                <p>
                  Anjaan Vivek pioneered a revolutionary concept in contemporary art: 
                  <strong> Pictorial Biography in a Single Frame</strong>. 
                </p>
                <p>
                  Breaking the boundaries of traditional portraiture, this concept weaves a person’s 
                  entire life journey—from humble beginnings to their pinnacle of success—into a 
                  single, cohesive visual narrative. It is not just a painting; it is a time capsule.
                </p>

                <div className="iconic-works">
                    <span>Iconic Works:</span>
                    <div className="work-tags">
                        <span className="work-tag">Elon Musk</span>
                        <span className="work-tag">Sudha Murthy</span>
                        <span className="work-tag">PM Narendra Modi</span>
                    </div>
                </div>
            </motion.div>
            
            <motion.div 
                className="innovation-visual"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={imageReveal}
            >
                {/* Replace this src with the actual image of the Elon Musk/Modi painting */}
                <img src="https://res.cloudinary.com/digze3wuc/image/upload/v1763389205/catagory_jukrvj.jpg" alt="Pictorial Biography Art" />
                <div className="gold-accent-box"></div>
            </motion.div>
          </section>

          {/* --- STATS BANNER --- */}
          <div className="stats-banner">
            <div className="stat-item">
              <h3>20+</h3>
              <p>Years of Experience</p>
            </div>
            <div className="stat-item">
              <h3>50+</h3>
              <p>Global Exhibitions</p>
            </div>
            <div className="stat-item">
              <h3>500+</h3>
              <p>Artworks Collected</p>
            </div>
          </div>

          {/* --- CHAPTER 2: THE PHILOSOPHY --- */}
          <section className="story-section reverse-layout">
            <motion.div 
              className="story-image-wrapper"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={imageReveal}
            >
              <img src="https://res.cloudinary.com/digze3wuc/image/upload/v1763389498/peta2_phjxvz.jpg" alt="In the Studio" />
              <div className="image-frame-border"></div>
            </motion.div>

            <motion.div 
              className="story-content"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
            >
              <span className="chapter-label">The Philosophy</span>
              <h2>Beyond The Surface</h2>
              <p>
                I believe that art should not just be seen, but felt. My work often explores the intersection of 
                <strong> Indian Mythology</strong> and <strong>Modern Realism</strong>. I don't just paint gods and goddesses; 
                I paint the emotions they represent—power, grace, fury, and serenity.
              </p>
              <p>
                Every piece starts with a meditation. Before the brush touches the canvas, the painting is already 
                finished in my mind. The rest is just an act of bringing it into this world.
              </p>
            </motion.div>
          </section>

          {/* --- QUOTE SECTION --- */}
          <section className="quote-section">
            <i className="fa-solid fa-quote-left quote-icon"></i>
            <h3>"To own art is to own a piece of the artist's soul, frozen in time."</h3>
            <p>— Anjaan Vivek</p>
          </section>

        </div>
      </div>
      <Footer1 />
    </>
  );
};

export default About;