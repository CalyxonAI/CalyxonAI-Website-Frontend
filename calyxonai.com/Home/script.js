// ============================================
// DATA: Partners & Testimonials
// TODO: Replace with real data from API/CMS
// ============================================

const partnersData = [
  { name: "Ethereum Foundation", logo: "EF" },
  { name: "Polygon Labs", logo: "PL" },
  { name: "Chainlink", logo: "CL" },
  { name: "Uniswap Labs", logo: "UL" },
  { name: "Arbitrum", logo: "AR" },
  { name: "Optimism", logo: "OP" },
  { name: "Avalanche", logo: "AV" },
  { name: "Cosmos Hub", logo: "CH" },
  { name: "Near Protocol", logo: "NP" },
  { name: "Solana Foundation", logo: "SF" },
  { name: "Polkadot", logo: "PD" },
  { name: "Filecoin", logo: "FC" },
];

const testimonialsData = [
  {
    quote:
      "Calyxon has transformed how we identify partnership opportunities. We're reaching out to the right teams weeks before our competitors.",
    name: "Sarah Chen",
    title: "Head of BD, DeFi Protocol",
  },
  {
    quote:
      "The AI scoring is incredibly accurate. We've tripled our qualified leads while spending less time on research.",
    name: "Marcus Rodriguez",
    title: "Partnerships Lead, Layer 2 Solution",
  },
  {
    quote:
      "Finally, a tool that understands the Web3 ecosystem. The weekly digest has become essential reading for our entire team.",
    name: "Emily Nakamoto",
    title: "VP Growth, NFT Platform",
  },
  {
    quote:
      "We closed three major integrations last quarter, all discovered through Calyxon. The ROI is undeniable.",
    name: "David Kim",
    title: "Co-founder, Cross-chain Bridge",
  },
  {
    quote:
      "The source-traceable evidence gives us confidence that every opportunity is legitimate. No more chasing ghosts.",
    name: "Lisa Anderson",
    title: "Director of Strategy, DAO Tooling",
  },
  {
    quote:
      "Calyxon helped us identify an emerging ecosystem before it exploded. That early positioning was game-changing.",
    name: "James Wu",
    title: "Business Development, Wallet Provider",
  },
];

const sampleOpportunities = [
  {
    company: "Acme Protocol",
    badge: 94,
    category: "Partnership",
    summary:
      "Launched new SDK targeting multi-chain integrations. Public roadmap shows compatibility layer release in Q1.",
  },
  {
    company: "Vertex Network",
    badge: 89,
    category: "Integration",
    summary:
      "Announced developer grants program. Actively seeking infrastructure partners for mainnet launch.",
  },
  {
    company: "Prism Labs",
    badge: 87,
    category: "Customer",
    summary:
      "Raised Series A to expand enterprise offerings. Team hiring for BD roles focused on protocol partnerships.",
  },
];

// ============================================
// NAVBAR: Sticky Shadow on Scroll
// ============================================

window.addEventListener("scroll", () => {
  const navbar = document.getElementById("navbar");
  if (window.scrollY > 50) {
    navbar.classList.add("navbar-scrolled");
  } else {
    navbar.classList.remove("navbar-scrolled");
  }
});

// ============================================
// MOBILE MENU: Toggle
// ============================================

// ========== MOBILE MENU ==========
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
const mobileMenuClose = document.getElementById("mobile-menu-close");

mobileMenuBtn.addEventListener("click", () => {
  mobileMenu.classList.add("active");
});

mobileMenuClose.addEventListener("click", () => {
  mobileMenu.classList.remove("active");
});

// Close mobile menu when clicking on a link
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.classList.remove("active");
  });
});

// ============================================
// MODAL: Open/Close with Keyboard Support
// ============================================

const modal = document.getElementById("signup-modal");
const modalFocusableElements =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
let firstFocusableElement;
let lastFocusableElement;

function openModal() {
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.style.overflow = "hidden";

  // Reset form and show signup form
  document.getElementById("signup-form").reset();
  document.getElementById("signup-form-container").classList.remove("hidden");
  document.getElementById("success-message").classList.add("hidden");

  // Focus trap setup
  const focusableContent = modal.querySelectorAll(modalFocusableElements);
  firstFocusableElement = focusableContent[0];
  lastFocusableElement = focusableContent[focusableContent.length - 1];
  firstFocusableElement.focus();
}

function closeModal() {
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  document.body.style.overflow = "auto";
}

// Close modal on Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.classList.contains("hidden")) {
    closeModal();
  }

  // Focus trap
  if (!modal.classList.contains("hidden")) {
    if (e.key === "Tab") {
      if (e.shiftKey) {
        if (document.activeElement === firstFocusableElement) {
          lastFocusableElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastFocusableElement) {
          firstFocusableElement.focus();
          e.preventDefault();
        }
      }
    }
  }
});

// Close modal on overlay click
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    closeModal();
  }
});

// ============================================
// FORM: Validation & Submission
// TODO: Connect to actual API endpoint for signup
// ============================================

const signupForm = document.getElementById("signup-form");

signupForm.addEventListener("submit", (e) => {
  e.preventDefault();

  // Get form data
  const formData = new FormData(signupForm);
  const data = {
    email: formData.get("email"),
    company: formData.get("company"),
    role: formData.get("role"),
    companySize: formData.get("company-size"),
    interests: formData.getAll("interest"),
    gdprConsent: formData.get("gdpr-consent") === "on",
    timestamp: new Date().toISOString(),
  };

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.email)) {
    alert("Please enter a valid email address");
    return;
  }

  // Check required fields
  if (!data.email || !data.company || !data.role || !data.gdprConsent) {
    alert("Please fill in all required fields");
    return;
  }

  // Save to localStorage (prototype only)
  // TODO: POST to actual backend/email service provider
  const existingSignups = JSON.parse(
    localStorage.getItem("calyxon-signups") || "[]"
  );
  existingSignups.push(data);
  localStorage.setItem("calyxon-signups", JSON.stringify(existingSignups));

  console.log("Signup data saved:", data);
  console.log("All signups:", existingSignups);

  // Generate email preview
  generateEmailPreview();

  // Show success message
  document.getElementById("signup-form-container").classList.add("hidden");
  document.getElementById("success-message").classList.remove("hidden");
});

// ============================================
// EMAIL PREVIEW: Generate Sample Weekly Digest
// ============================================

function generateEmailPreview() {
  const previewContainer = document.getElementById("email-preview");
  previewContainer.innerHTML = "";

  sampleOpportunities.forEach((opp, index) => {
    const oppCard = document.createElement("div");
    oppCard.className =
      "bg-soft-black/40 p-4 rounded-lg border border-electric-violet/20";
    oppCard.innerHTML = `
                    <div class="flex items-start justify-between mb-2">
                        <div class="flex items-center space-x-2">
                            <div class="w-8 h-8 rounded-full bg-gradient-to-br from-electric-violet to-neo-mint flex items-center justify-center text-xs font-bold">
                                ${opp.company.charAt(0)}
                            </div>
                            <h5 class="font-sora font-bold text-cloud">${
                              opp.company
                            }</h5>
                        </div>
                        <span class="text-sm font-bold px-3 py-1 rounded-full ${
                          opp.badge >= 90
                            ? "bg-sun-glow/20 text-sun-glow"
                            : "bg-neo-mint/20 text-neo-mint"
                        }">${opp.badge}</span>
                    </div>
                    <span class="inline-block px-2 py-1 bg-electric-violet/20 text-electric-violet text-xs font-semibold rounded mb-2">${
                      opp.category
                    }</span>
                    <p class="text-sm text-warm-gray">${opp.summary}</p>
                `;
    previewContainer.appendChild(oppCard);
  });
}

// ============================================
// INFINITE SCROLLERS: Partners & Testimonials
// ============================================

function initializeScroller(containerId, data, type) {
  const scroller = document.getElementById(containerId);
  const scrollerContent = scroller.querySelector(".scroller-content");

  // Generate items
  let itemsHTML = "";
  data.forEach((item) => {
    if (type === "partner") {
      itemsHTML += `
                        <div class="scroller-item">
                            <div class="glass px-8 py-6 rounded-xl flex items-center justify-center min-w-[200px]">
                                <div class="w-12 h-12 rounded-full bg-gradient-to-br from-electric-violet to-neo-mint flex items-center justify-center text-white font-bold text-lg mr-3">
                                    ${item.logo}
                                </div>
                                <span class="font-semibold text-cloud">${item.name}</span>
                            </div>
                        </div>
                    `;
    } else if (type === "testimonial") {
      itemsHTML += `
                        <div class="scroller-item">
                            <div class="glass p-6 rounded-xl min-w-[350px] max-w-[400px]">
                                <p class="text-cloud/90 mb-4 italic">"${item.quote}"</p>
                                <div class="flex items-center">
                                    <div class="w-10 h-10 rounded-full bg-gradient-to-br from-neo-mint to-sun-glow mr-3"></div>
                                    <div>
                                        <p class="font-semibold text-cloud">${item.name}</p>
                                        <p class="text-sm text-warm-gray">${item.title}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
    }
  });

  // Duplicate content for seamless loop
  scrollerContent.innerHTML = itemsHTML + itemsHTML;

  // Pause on hover
  scroller.addEventListener("mouseenter", () => {
    scrollerContent.classList.add("paused");
  });

  scroller.addEventListener("mouseleave", () => {
    scrollerContent.classList.remove("paused");
  });
}

// Initialize scrollers
initializeScroller("partners-scroller", partnersData, "partner");
initializeScroller("testimonials-scroller", testimonialsData, "testimonial");

// ============================================
// FADE-IN ON SCROLL: Intersection Observer
// ============================================

const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px",
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
    }
  });
}, observerOptions);

document.querySelectorAll(".fade-in").forEach((el) => observer.observe(el));

// ============================================
// SMOOTH SCROLL: Anchor Links
// ============================================

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const href = this.getAttribute("href");
    if (href !== "#" && href !== "") {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const offsetTop = target.offsetTop - 80;
        window.scrollTo({
          top: offsetTop,
          behavior: "smooth",
        });
      }
    }
  });
});

// ============================================
// CONSOLE MESSAGE
// ============================================

console.log(
  "%c🚀 Calyxon Landing Page Prototype",
  "color: #6B5AFF; font-size: 20px; font-weight: bold;"
);
console.log(
  "%cAlways searching for opportunities.",
  "color: #A2FFDC; font-size: 14px; font-style: italic;"
);
console.log(
  "%c\nTODO for production:",
  "color: #FFB454; font-size: 14px; font-weight: bold;"
);
console.log(
  "- Connect signup form to email service provider (e.g., Mailchimp, SendGrid)"
);
console.log("- Replace partner logos with actual images");
console.log("- Add analytics tracking (e.g., Google Analytics, Mixpanel)");
console.log("- Implement proper backend API for data persistence");
console.log("- Add cookie consent banner if required by region");
console.log("- Optimize images and assets for production");

///////////////////////////////////////////////////////
