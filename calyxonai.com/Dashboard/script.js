// Constants
// TODO: Replace mock data with backend/API data later
const MOCK_OPPORTUNITIES = [
  {
    id: "opp_001",
    category: "Web3 Partnerships & Collaborations",
    typeTag: "Partnership",
    confidence: 92,
    entities: "Lido Finance ↔ Polygon",
    title: "Cross-Chain Liquid Staking Expansion",
    summary:
      "Polygon's recent zkEVM upgrades create new opportunities for liquid staking protocols to expand cross-chain offerings.",
    detectedAgo: "2 hours ago",
    whyItMatters:
      "Lido could extend stETH liquidity to Polygon-native DeFi, strengthening ecosystem reach and capturing a growing market segment.",
    outreachAngle:
      "Propose a pilot liquidity program combining stETH with top Polygon AMMs.",
    whoToContact: "Head of Business Development / Partnerships",
    contactNote:
      "Roles may be suggested when exact contacts are not available.",
    sources: [
      {
        label: "Polygon zkEVM Updates",
        url: "https://polygon.technology/zkEVM-updates",
      },
      { label: "Lido DAO Forum", url: "https://research.lido.fi/" },
    ],
    tags: ["Liquidity Staking", "Protocol Partnership"],
  },
  {
    id: "opp_002",
    category: "Web3 Partnerships & Collaborations",
    typeTag: "Integration",
    confidence: 87,
    entities: "Chainlink ↔ Avalanche",
    title: "Oracle Infrastructure Expansion for DeFi Growth",
    summary:
      "Avalanche's expanding DeFi ecosystem is driving increased demand for reliable oracle integrations and pricing infrastructure.",
    detectedAgo: "5 hours ago",
    whyItMatters:
      "Position Chainlink as the default oracle provider for new subnet DeFi projects, ensuring data reliability across the ecosystem.",
    outreachAngle:
      "Offer subnet-specific oracle packages with VRF and automation.",
    whoToContact: "Head of Partnerships / Ecosystem Growth Manager",
    contactNote:
      "Roles may be suggested when exact contacts are not available.",
    sources: [
      {
        label: "Avalanche Ecosystem Updates",
        url: "https://avax.network/ecosystem-updates",
      },
      { label: "Chainlink Blog", url: "https://blog.chain.link/" },
    ],
    tags: ["Protocol Integration", "Oracle Services"],
  },
  {
    id: "opp_003",
    category: "Emerging Markets & Regional Expansion",
    typeTag: "Market Expansion",
    confidence: 78,
    entities: "Arbitrum",
    title: "APAC Institutional Adoption Acceleration",
    summary:
      "APAC institutions are accelerating adoption of L2 infrastructure, creating partnership opportunities for exchanges and fintechs.",
    detectedAgo: "1 day ago",
    whyItMatters:
      "Arbitrum can secure early partnership positions with exchanges and fintechs, establishing market leadership in the region.",
    outreachAngle:
      "Lead with cost efficiency and developer incentives for regional partners.",
    whoToContact: "APAC Ecosystem Lead / Exchange Partnership Teams",
    contactNote:
      "Roles may be suggested when exact contacts are not available.",
    sources: [
      {
        label: "Arbitrum Foundation News",
        url: "https://arbitrum.foundation/news",
      },
      {
        label: "APAC Blockchain Report",
        url: "https://www.example.com/apac-report",
      },
    ],
    tags: ["Market Expansion", "Institutional"],
  },
];

const HOME_URL = "[[homeURL]]";

const getAvailOpporEndpoint = "[[getAvailOpporEndpoint]]";
const logoutEndpoint = "[[logoutEndpoint]]";
const getUserEndpoint = "[[getUserEndpoint]]";
const editUserEndpoint = "[[editUserEndpoint]]";

// Utility Functions
const showElement = (element) => element && element.classList.remove("hidden");
const hideElement = (element) => element && element.classList.add("hidden");
const setElementText = (element, text) => {
  if (element) element.textContent = text;
};

// API Helpers
const apiRequest = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${endpoint}`, {
      credentials: "include",
      ...options,
    });
    const data = await response.json();
    if (!response.ok) {
      setElementText(
        document.getElementById("settingsErrorMessage").querySelector("p"),
        `ERROR: ${data.body.errorCode} ${data.body.error}` ||
          `HTTP ${response.status}`
      );
      console.log(data.body.error || `HTTP ${response.status}`);
    }
    return data;
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
};

// UI Helpers
const toggleMobileMenu = () => {
  const menu = document.getElementById("mobileMenu");
  menu && menu.classList.toggle("hidden");
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const openSettingsModal = () => {
  const modal = document.getElementById("settingsModal");
  if (!modal) return;
  showElement(modal);
  document.body.style.overflow = "hidden";
  loadUserSettings();
  hideElement(document.getElementById("settingsSuccessMessage"));
  hideElement(document.getElementById("settingsErrorMessage"));
  validateSettingsForm();
};

const closeSettingsModal = () => {
  const modal = document.getElementById("settingsModal");
  if (!modal) return;
  hideElement(modal);
  document.body.style.overflow = "auto";
};

// Settings Functions
const loadUserSettings = () => {
  // Load from localStorage as fallback
  const savedData = localStorage.getItem("userData");
  if (savedData) {
    try {
      const data = JSON.parse(savedData);
      const fields = [
        "settingsFirstName",
        "settingsLastName",
        "settingsEmail",
        "settingsCompany",
        "settingsWebsite",
      ];
      fields.forEach((field) => {
        const element = document.getElementById(field);
        if (element)
          element.value =
            data[field.replace("settings", "").toLowerCase()] || "";
      });
    } catch (error) {
      console.error("Error parsing saved user data:", error);
    }
  }
};

const validateSettingsForm = () => {
  const form = document.getElementById("settingsForm");
  const saveButton = document.getElementById("settingsSaveButton");
  if (!form || !saveButton) return;

  const requiredFields = [
    "settingsFirstName",
    "settingsLastName",
    "settingsEmail",
    "settingsCompany",
    "settingsWebsite",
  ];
  const isValid = requiredFields.every((id) => {
    const element = document.getElementById(id);
    return element && element.value.trim() !== "";
  });
  saveButton.disabled = !isValid;
};

const handleSettingsSubmit = async (event) => {
  event.preventDefault();
  const errorMsg = document.getElementById("settingsErrorMessage");
  hideElement(errorMsg);

  try {
    const formData = new FormData(event.target);
    const categories = formData.getAll("categories").join(",");
    const userData = {
      name: `${formData.get("firstName")} ${formData.get("lastName")}`,
      email: formData.get("email"),
      company: formData.get("company"),
      website: formData.get("website"),
      opportunities: categories,
    };

    await apiRequest(editUserEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });

    const successMsg = document.getElementById("settingsSuccessMessage");
    showElement(successMsg);
    setTimeout(() => hideElement(successMsg), 3000);
  } catch (error) {
    setElementText(
      errorMsg.querySelector("p"),
      error.message || "An error occurred while saving settings."
    );
    showElement(errorMsg);
  }
};

const selectAllCategories = () => {
  document
    .querySelectorAll('input[name="categories"]')
    .forEach((cb) => (cb.checked = true));
};

const clearAllCategories = () => {
  document
    .querySelectorAll('input[name="categories"]')
    .forEach((cb) => (cb.checked = false));
};

// Logout Function
const handleLogout = async () => {
  try {
    await apiRequest(logoutEndpoint);
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    notAuthenticated();
    // window.location.href = HOME_URL;
  }
};

function notAuthenticated() {
  const authButtons = document.getElementById("authButtons");
  const authButtonsMobile = document.getElementById("authButtonsMobile");

  const headerOpp = document.getElementById("headerOpp");
  const subheaderOpp = document.getElementById("subheaderOpp");
  const statsOpp = document.getElementById("statsOpp");

  headerOpp.innerText = "Not Accessible!";
  subheaderOpp.innerText = "Log In to see your dashboard!";
  hideElement(statsOpp);

  if (authButtons) {
    const notAuthenticated = authButtons.querySelector("#notAuthenticated");
    const Authenticated = authButtons.querySelector("#Authenticated");

    hideElement(Authenticated);
    showElement(notAuthenticated);
  }
  if (authButtonsMobile) {
    const notAuthenticated = authButtonsMobile.querySelector(
      "#notAuthenticatedMobile"
    );
    const Authenticated = authButtonsMobile.querySelector(
      "#authenticatedMobile"
    );

    hideElement(Authenticated);
    showElement(notAuthenticated);
  }
}

// Opportunities Functions
let loadedOpportunities = [];

const getOpportunityFromBackend = async () => {
  try {
    const data = await apiRequest(getAvailOpporEndpoint);
    if (Array.isArray(data?.body?.opportunities)) {
      loadedOpportunities = data.body.opportunities;
      initOpportunities();
    }
  } catch (error) {
    console.error("Failed to load opportunities:", error);
    // Optionally show user message, but since no UI for it, just log
  }
};

const initOpportunities = () => {
  const grid = document.getElementById("availOpportunities");
  if (!grid) return;
  grid.innerHTML = "";
  loadedOpportunities.forEach(({ opportunity_name, opportunity_id }) => {
    const label = document.createElement("label");
    label.className = "flex items-start gap-3 cursor-pointer group";
    label.innerHTML = `
            <input
              type="checkbox"
              name="categories"
              value="${opportunity_id}"
              class="custom-checkbox w-5 h-5 rounded border-gray-600 text-purple-600 focus:ring-2 focus:ring-purple-500 cursor-pointer"
            />
            <span class="text-sm group-hover:text-purple-400 transition-colors">${opportunity_name}</span>
          `;
    grid.appendChild(label);
  });
};

// Router Functions
const router = () => {
  const hash = window.location.hash || "#/dashboard";

  if (hash.startsWith("#/opportunity?id=")) {
    const urlParams = new URLSearchParams(hash.split("?")[1]);
    const oppId = urlParams.get("id");
    renderOpportunityDetails(oppId);
  } else {
    renderDashboard();
  }

  scrollToTop();
};

// Render Dashboard
const renderDashboard = () => {
  document.getElementById("dashboardView").classList.add("active");
  document.getElementById("opportunityDetailsView").classList.remove("active");

  const groupedOpportunities = {};
  MOCK_OPPORTUNITIES.forEach((opp) => {
    if (!groupedOpportunities[opp.category]) {
      groupedOpportunities[opp.category] = [];
    }
    groupedOpportunities[opp.category].push(opp);
  });

  const container = document.getElementById("opportunitiesByCategory");
  container.innerHTML = "";

  Object.keys(groupedOpportunities).forEach((category) => {
    const opportunities = groupedOpportunities[category];
    const categorySection = document.createElement("div");
    categorySection.className = "mb-10";

    categorySection.innerHTML = `
            <h2 class="text-lg md:text-xl font-bold mb-5" style="color: var(--electric-violet)">
              ${category} (${opportunities.length} ${
      opportunities.length === 1 ? "opportunity" : "opportunities"
    })
            </h2>
            <div class="space-y-8">
              ${opportunities.map((opp) => createOpportunityCard(opp)).join("")}
            </div>
          `;

    container.appendChild(categorySection);
  });
};

// Create Opportunity Card HTML
const createOpportunityCard = (opp) => {
  const confidenceClass =
    opp.confidence >= 85
      ? "confidence-high"
      : opp.confidence >= 70
      ? "confidence-medium"
      : "confidence-low";

  return `
          <div class="pb-5 border-b border-gray-800">
            <h3 class="text-sm md:text-base font-bold mb-2" style="color: var(--soft-white)">
              ${opp.entities}
            </h3>

            <h4 class="text-sm md:text-base font-semibold mb-2" style="color: var(--soft-white)">
              ${opp.title}
            </h4>

            <div class="mb-2">
              <p class="text-sm" style="color: var(--soft-white)">
                <strong>Summary:</strong>
              </p>
              <p class="text-sm" style="color: var(--soft-white)">${
                opp.summary
              }</p>
            </div>

            <div class="mb-2">
              <p class="text-sm font-semibold" style="color: var(--soft-white)">
                ${opp.tags.join(", ")}
              </p>
            </div>

            <div class="mb-2">
              <p class="text-sm font-semibold" style="color: var(--soft-white)">
                Opportunity Type: ${opp.typeTag}
              </p>
            </div>

            <div class="mb-3">
              <p class="text-sm font-semibold ${confidenceClass}">
                Confidence: ${opp.confidence}%
              </p>
            </div>

            <a
              href="#/opportunity?id=${opp.id}"
              class="inline-flex items-center text-sm font-semibold transition-colors hover:opacity-80"
              style="color: var(--sun-glow)"
            >
              👉 View full opportunity & outreach guidance
            </a>
          </div>
        `;
};

// Render Opportunity Details
const renderOpportunityDetails = (oppId) => {
  document.getElementById("dashboardView").classList.remove("active");
  document.getElementById("opportunityDetailsView").classList.add("active");

  const opportunity = MOCK_OPPORTUNITIES.find((opp) => opp.id === oppId);
  const container = document.getElementById("opportunityDetailsContent");

  if (!opportunity) {
    container.innerHTML = `
            <div class="opportunity-card p-8 rounded-xl text-center">
              <h2 class="text-2xl font-bold mb-4" style="color: var(--sun-glow)">Opportunity Not Found</h2>
              <p class="text-gray-400 mb-6">The opportunity you're looking for doesn't exist or has been removed.</p>
              <a href="#/dashboard" class="btn-primary px-6 py-3 rounded-full inline-block">
                Return to Dashboard
              </a>
            </div>
          `;
    return;
  }

  const confidenceClass =
    opportunity.confidence >= 85
      ? "confidence-high"
      : opportunity.confidence >= 70
      ? "confidence-medium"
      : "confidence-low";

  container.innerHTML = `
          <!-- Entities Header -->
          <div class="mb-3">
            <p class="text-base text-gray-400">${opportunity.entities}</p>
          </div>

          <!-- Title -->
          <h1 class="text-xl md:text-2xl font-bold mb-4" style="color: var(--neo-mint)">
            ${opportunity.title}
          </h1>

          <!-- Meta Row -->
          <div class="flex flex-wrap items-center gap-2 mb-5 pb-4 border-b border-gray-800">
            ${opportunity.tags
              .map(
                (tag) => `
              <span class="text-xs font-semibold">${tag}</span>
            `
              )
              .join(" • ")}
            <span class="text-xs ${confidenceClass} font-semibold">• Confidence: ${
    opportunity.confidence
  }%</span>
            <span class="text-xs text-gray-400">• ${opportunity.category}</span>
            <span class="text-xs text-gray-500">• ${
              opportunity.detectedAgo
            }</span>
          </div>

          <!-- Summary Section -->
          <div class="mb-4">
            <h2 class="text-base font-bold mb-2" style="color: var(--neo-mint)">Summary</h2>
            <p class="text-sm text-gray-300 leading-relaxed">${
              opportunity.summary
            }</p>
          </div>

          <!-- Why It Matters Section -->
          <div class="mb-4">
            <h2 class="text-base font-bold mb-2" style="color: var(--neo-mint)">Why It Matters</h2>
            <p class="text-sm text-gray-300 leading-relaxed">${
              opportunity.whyItMatters
            }</p>
          </div>

          <!-- Suggested Outreach Angle Section -->
          <div class="mb-4">
            <h2 class="text-base font-bold mb-2" style="color: var(--neo-mint)">Suggested Outreach Angle</h2>
            <p class="text-sm text-gray-300 leading-relaxed">${
              opportunity.outreachAngle
            }</p>
          </div>

          <!-- Who to Contact Section -->
          <div class="mb-4">
            <h2 class="text-base font-bold mb-2" style="color: var(--neo-mint)">Who to Contact</h2>
            <p class="text-sm text-gray-300 leading-relaxed mb-1">${
              opportunity.whoToContact
            }</p>
            <p class="text-xs text-gray-500 italic">${
              opportunity.contactNote
            }</p>
          </div>

          <!-- Source Material Section -->
          <div class="mb-4">
            <h2 class="text-base font-bold mb-2" style="color: var(--neo-mint)">Source Material</h2>
            <div class="space-y-2">
              ${opportunity.sources
                .map(
                  (source) => `
                <div>
                  <a href="${source.url}" target="_blank" rel="noopener noreferrer" class="text-sm text-purple-400 hover:text-purple-300 font-medium transition-colors inline-flex items-center gap-2">
                    ${source.label}
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a>
                  <p class="text-xs text-gray-500 mt-0.5">${source.url}</p>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        `;
};

// Initialization
document.addEventListener("DOMContentLoaded", async () => {
  // Load user data
  try {
    const data = await apiRequest(getUserEndpoint);
    if (!data.success) {
      if (data?.body?.errorCode) {
        notAuthenticated();
        // alert("You are not logged in. Please login first.");
        // window.location.href = HOME_URL;
      }
      return;
    }
    const { email, name, company, website, opportunities } = data.body;
    const nameParts = name ? name.split(" ") : [];
    document.getElementById("settingsFirstName").value = nameParts[0] || "";
    document.getElementById("settingsLastName").value = nameParts[1] || "";
    document.getElementById("settingsEmail").value = email || "";
    document.getElementById("settingsCompany").value = company || "";
    document.getElementById("settingsWebsite").value = website || "";

    // Load opportunities
    await getOpportunityFromBackend();

    if (opportunities) {
      const selectedIds = opportunities.split(",");
      document.querySelectorAll('input[name="categories"]').forEach((cb) => {
        if (selectedIds.includes(cb.value)) cb.checked = true;
      });
    }
  } catch (error) {
    notAuthenticated();
    console.error("Failed to load user data:", error);
    alert("Failed to load user data. Please try refreshing the page.");
    window.location.reload();
  }

  // Attach form validation
  const settingsForm = document.getElementById("settingsForm");
  if (settingsForm) {
    const inputs = settingsForm.querySelectorAll(
      'input[type="text"], input[type="email"], input[type="url"]'
    );
    inputs.forEach((input) =>
      input.addEventListener("input", validateSettingsForm)
    );
  }

  router();
});

// Global event listeners
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeSettingsModal();
});

window.addEventListener("hashchange", router);
