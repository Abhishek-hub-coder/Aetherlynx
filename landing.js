/* ==========================================================================
   AetherLynx Landing Page Interactive Logic
   Interactive Canvas Particle Mesh, Smooth Scroll Reveal, FAQ and Form Toggles
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initHeaderScroll();
  initScrollReveal();
  initFaqAccordion();
  initContactForm();
  initParticleWave();
  initGetStartedRedirect();
  initThemeToggle();
});

/* ==========================================================================
   1. Header Scroll Styling Toggle
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector(".header");
  if (!header) return;

  const checkScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };

  window.addEventListener("scroll", checkScroll);
  checkScroll(); // Run once at start
}

/* ==========================================================================
   2. Scroll Reveal Animations (Intersection Observer)
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll(".scroll-reveal");
  if (revealElements.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target); // Reveal once
      }
    });
  }, observerOptions);

  revealElements.forEach(el => observer.observe(el));
}

/* ==========================================================================
   3. F.A.Q Accordion (Smooth Height Collapsing)
   ========================================================================== */
function initFaqAccordion() {
  const faqQuestions = document.querySelectorAll(".faq-question");
  
  faqQuestions.forEach(question => {
    question.addEventListener("click", () => {
      const item = question.parentElement;
      const answer = item.querySelector(".faq-answer");
      const isActive = item.classList.contains("active");
      
      // Close other items
      document.querySelectorAll(".faq-item").forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove("active");
          otherItem.querySelector(".faq-answer").style.maxHeight = null;
        }
      });
      
      // Toggle current item
      if (isActive) {
        item.classList.remove("active");
        answer.style.maxHeight = null;
      } else {
        item.classList.add("active");
        // Set max-height to the scrollHeight so it transitions smoothly
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });
}

/* ==========================================================================
   4. Contact Form Validation & FormSubmit AJAX Delivery
   ========================================================================== */
function initContactForm() {
  const form = document.querySelector(".contact-form");
  const successOverlay = document.querySelector(".contact-success");
  
  if (!form || !successOverlay) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    
    // Clear previous error states
    const inputs = form.querySelectorAll(".form-control");
    inputs.forEach(input => {
      input.style.borderColor = "";
      input.style.boxShadow = "";
    });
    
    let isValid = true;
    const formData = {};
    
    // Simple Validation
    inputs.forEach(input => {
      if (input.hasAttribute("required") && !input.value.trim()) {
        isValid = false;
        input.style.borderColor = "var(--token-9458de5a-c286-4502-a824-b0b2c6dd15df, #e64059)";
        input.style.boxShadow = "0 0 0 3px rgba(230, 64, 89, 0.15)";
      }
      
      // Email format check
      if (input.type === "email" && input.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(input.value.trim())) {
          isValid = false;
          input.style.borderColor = "var(--token-9458de5a-c286-4502-a824-b0b2c6dd15df, #e64059)";
          input.style.boxShadow = "0 0 0 3px rgba(230, 64, 89, 0.15)";
        }
      }

      if (input.name) {
        formData[input.name] = input.value;
      }
    });
    
    if (isValid) {
      const submitBtn = document.getElementById("contact-submit-btn");
      const originalText = submitBtn.innerText;
      submitBtn.disabled = true;
      submitBtn.innerText = "Sending details...";
      
      // FormSubmit AJAX delivery
      fetch("https://formsubmit.co/ajax/bhoomisahay@aeterlynx.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(formData)
      })
      .then(response => response.json())
      .then(data => {
        submitBtn.disabled = false;
        submitBtn.innerText = originalText;
        // Show the success panel overlay
        successOverlay.classList.add("active");
        form.reset();
      })
      .catch(error => {
        console.error("Error submitting contact details:", error);
        submitBtn.disabled = false;
        submitBtn.innerText = originalText;
        // Graceful fallback: Show success state anyway in case of blocker or network issue
        successOverlay.classList.add("active");
        form.reset();
      });
    }
  });
  
  // Close success state on click
  successOverlay.addEventListener("click", () => {
    successOverlay.classList.remove("active");
  });

  const closeSuccessBtn = document.getElementById("btn-success-close");
  if (closeSuccessBtn) {
    closeSuccessBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      successOverlay.classList.remove("active");
    });
  }
}

/* ==========================================================================
   5. Get Started Redirect Scroll & Custom Pricing Highlight
   ========================================================================== */
function initGetStartedRedirect() {
  const getStartedLinks = document.querySelectorAll("#nav-get-started, #hero-btn-start");
  const targetCard = document.querySelector(".pricing-card.premium"); // Enterprise Plan Card
  
  getStartedLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      
      const pricingSection = document.getElementById("pricing");
      if (!pricingSection) return;
      
      // Smooth scroll to pricing
      pricingSection.scrollIntoView({ behavior: "smooth", block: "center" });
      
      // Highlight/glow effect on Custom Pricing Enterprise plan card
      if (targetCard) {
        setTimeout(() => {
          targetCard.classList.add("highlighted-pulse");
          targetCard.style.boxShadow = "0 0 35px rgba(212, 175, 55, 0.4)";
          targetCard.style.borderColor = "#d4af37";
          
          setTimeout(() => {
            targetCard.classList.remove("highlighted-pulse");
            targetCard.style.boxShadow = "";
            targetCard.style.borderColor = "";
          }, 2500);
        }, 850);
      }
    });
  });
}

/* ==========================================================================
   6. Interactive 3D Perspective Canvas Dot Grid Particle Wave (Framer Style)
   ========================================================================== */
function initParticleWave() {
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  
  // High-density Grid Settings
  const gridWidth = 70; // Dense columns
  const gridHeight = 55; // Dense rows
  const spacingX = 26;
  const spacingZ = 26;
  
  let time = 0;
  let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  
  // Projection settings
  const focalLength = 380;
  const cameraHeight = 150;
  const cameraDistance = 380;
  
  // Mouse hover camera offset tracking
  const heroSection = document.querySelector(".hero");
  if (heroSection) {
    heroSection.addEventListener("mousemove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouse.targetX = (e.clientX - rect.left) / rect.width - 0.5;
      mouse.targetY = (e.clientY - rect.top) / rect.height - 0.5;
    });
    
    heroSection.addEventListener("mouseleave", () => {
      mouse.targetX = 0;
      mouse.targetY = 0;
    });
  }

  // Handle Resize
  const resizeCanvas = () => {
    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth * window.devicePixelRatio;
    canvas.height = parent.clientHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  };
  
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // Animation render loop
  const render = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const width = canvas.width / window.devicePixelRatio;
    const height = canvas.height / window.devicePixelRatio;
    
    const centerX = width / 2;
    const centerY = height * 0.75; // Lower horizon
    
    // Smooth mouse dampening
    mouse.x += (mouse.targetX - mouse.x) * 0.04;
    mouse.y += (mouse.targetY - mouse.y) * 0.04;
    
    const angleX = 0.5 + mouse.y * 0.15; // Pitch
    const angleY = mouse.x * 0.25; // Yaw
    
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);
    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    
    for (let iz = 0; iz < gridHeight; iz++) {
      const relativeZ = (iz - gridHeight / 2) * spacingZ;
      
      for (let ix = 0; ix < gridWidth; ix++) {
        const relativeX = (ix - gridWidth / 2) * spacingX;
        
        // Multi-frequency wave calculation (Organic rolling wave)
        const dist = Math.sqrt(relativeX * relativeX + relativeZ * relativeZ);
        const wave1 = Math.sin(relativeX * 0.004 + time) * Math.cos(relativeZ * 0.004 + time);
        const wave2 = Math.sin(dist * 0.007 - time * 1.3) * 0.45;
        const wave3 = Math.cos(relativeX * 0.008 + time * 0.6) * 0.15;
        const localHeight = (wave1 + wave2 + wave3) * 45;
        
        // Coordinates in 3D
        const x3d = relativeX;
        const y3d = cameraHeight + localHeight;
        const z3d = relativeZ + cameraDistance;
        
        // Yaw & Pitch
        const xRot = x3d * cosY - z3d * sinY;
        const zRotTemp = x3d * sinY + z3d * cosY;
        const yRot = y3d * cosX - zRotTemp * sinX;
        const zRot = y3d * sinX + zRotTemp * cosX;
        
        if (zRot > 50) {
          const scale = focalLength / zRot;
          const projectedX = centerX + xRot * scale;
          const projectedY = centerY + yRot * scale;
          
          if (projectedX >= 0 && projectedX <= width && projectedY >= 0 && projectedY <= height) {
            const opacity = Math.max(0.08, Math.min(0.75, scale * 0.9)) * (1 - (zRot - 200) / 600);
            const size = Math.max(0.8, Math.min(3.2, scale * 2.0));
            
            // Neon Green shading gradient based on height
            const heightFactor = (localHeight + 45) / 90; // 0 to 1
            const r = Math.round(16 + heightFactor * 20);
            const g = Math.round(185 + heightFactor * 50);
            const b = Math.round(129 + heightFactor * 15);
            
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
            ctx.beginPath();
            ctx.arc(projectedX, projectedY, size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
    
    time += 0.012;
    requestAnimationFrame(render);
  };
  
  render();
}

/* ==========================================================================
   7. Theme Switcher (Light / Dark Mode)
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle-btn");
  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const currentMode = localStorage.getItem("theme-mode") || "light";
    const newMode = currentMode === "light" ? "dark" : "light";
    localStorage.setItem("theme-mode", newMode);
    applyThemeMode(newMode);
  });

  function applyThemeMode(mode) {
    const sunIcon = toggleBtn.querySelector(".sun-icon");
    const moonIcon = toggleBtn.querySelector(".moon-icon");
    if (mode === "dark") {
      document.body.classList.add("dark-mode");
      if (sunIcon) sunIcon.style.display = "block";
      if (moonIcon) moonIcon.style.display = "none";
    } else {
      document.body.classList.remove("dark-mode");
      if (sunIcon) sunIcon.style.display = "none";
      if (moonIcon) moonIcon.style.display = "block";
    }
  }

  // Load and apply persistent state
  const savedMode = localStorage.getItem("theme-mode") || "light";
  applyThemeMode(savedMode);
}
