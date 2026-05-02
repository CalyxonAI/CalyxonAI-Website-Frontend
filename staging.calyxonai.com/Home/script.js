// Constants
const getAvailCategoriesEndpoint = "[[getAvailCategoriesEndpoint]]";
const sendOTPEndpoint = "[[sendOTPEndpoint]]";
const verifyOTPEndpoint = "[[verifyOTPEndpoint]]";
const loginEndpoint = "[[loginEndpoint]]";
const signupEndpoint = "[[signupEndpoint]]";
const logoutEndpoint = "[[logoutEndpoint]]";
const getUserEndpoint = "[[getUserEndpoint]]";

// Utilities
const $ = (id) => document.getElementById(id);

const showElement = (element) => element && element.classList.remove("hidden");
const hideElement = (element) => element && element.classList.add("hidden");
const setElementText = (element, text) => {
  if (element) element.textContent = text;
};

const safeFocus = (el, delay = 100) => {
  if (!el) return;
  setTimeout(() => el.focus(), delay);
};

const enableNumericOnly = (input) => {
  if (!input || input.dataset.numericBound) return;
  input.dataset.numericBound = "true";
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
  });
};

const toggleRequired = (input, state) => {
  if (input) input.required = state;
};

const toggleMobileMenu = () => {
  const mobileMenu = $("mobileMenu");
  if (mobileMenu) mobileMenu.classList.toggle("hidden");
};

// API Helper
const apiRequest = async (endpoint, options = {}, errorElementId) => {
  try {
    const response = await fetch(endpoint, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    const data = await response.json();
    if (!response.ok) {
      errorElement = document.getElementById(errorElementId);
      if (["404", "502"].includes(response.status)) {
        alert("The Server is down; Please wait until server is back up");
        setElementText(
          errorElement,
          `ERROR: Server Down; Please try after few seconds`,
        );
      } else {
        setElementText(
          errorElement,
          `${data.body.error}` || `HTTP ${response.status}`,
        );
        errorElement.style.color = "Red";
        errorElement.style.fontWeight = "700";
      }
      showElement(errorElementId);
      throw Error(
        `ERROR (HTTP ${response.status}): ${data.body.errorCode} ${data.body.error}` ||
          `HTTP ${response.status}`,
      );
    }
    return data;
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
};

// Modal Handling
const openModalBase = (modalId, focusId) => {
  const modal = $(modalId);
  if (!modal) return;
  showElement(modal);
  document.body.style.overflow = "hidden";
  if (focusId) safeFocus($(focusId));
  trapFocus(modal);
};

const closeModalBase = (modalId) => {
  const modal = $(modalId);
  if (!modal) return;
  hideElement(modal);
  document.body.style.overflow = "auto";
};

const openModal = () => openModalBase("signupModal", "firstName");
const closeModal = () => {
  closeModalBase("signupModal");
  resetSignupError();
  resetSignup();
};

const openLoginModal = () => openModalBase("loginModal", "loginEmail");
const closeLoginModal = () => {
  closeModalBase("loginModal");
  resetLoginError();
  resetLogin();
};

const openTermsModal = () => openModalBase("termsModal");
const closeTermsModal = () => closeModalBase("termsModal");

const openPrivacyModal = () => openModalBase("privacyModal");
const closePrivacyModal = () => closeModalBase("privacyModal");

// Reset Helpers
const resetSignup = () => {
  $("signupForm")?.reset();
  hideElement($("successMessage"));
  hideElement($("signupStep2"));
  showElement($("signupStep1"));
  const otp = $("signupOtp");
  if (otp) {
    otp.value = "";
    toggleRequired(otp, false);
  }
};

const resetLogin = () => {
  $("loginForm")?.reset();
  hideElement($("loginSuccessMessage"));
  hideElement($("loginStep2"));
  showElement($("loginStep1"));
  const otp = $("loginOtp");
  if (otp) {
    otp.value = "";
    toggleRequired(otp, false);
  }
};

// Error Handling
const showLoginError = (error) => {
  const errorDiv = $("loginErrorMessage");
  if (errorDiv) {
    showElement(errorDiv);
    setElementText(errorDiv.children[0], error);
  }
};

const resetLoginError = () => {
  const errorDiv = $("loginErrorMessage");
  if (errorDiv) {
    hideElement(errorDiv);
    setElementText(errorDiv.children[0], "");
  }
};

const showSignupError = (error) => {
  const errorDiv = $("signupErrorMessage");
  if (errorDiv) {
    showElement(errorDiv);
    setElementText(errorDiv.children[0], error);
  }
};

const resetSignupError = () => {
  const errorDiv = $("signupErrorMessage");
  if (errorDiv) {
    hideElement(errorDiv);
    setElementText(errorDiv.children[0], "");
  }
};

// Login Flow
const handleLoginSubmit = async (e) => {
  e.preventDefault();
  const email = $("loginEmail")?.value;
  if (!email) return;

  try {
    await apiRequest(
      sendOTPEndpoint,
      {
        method: "POST",
        body: JSON.stringify({ email }),
      },
      "loginError",
    );
  } catch (error) {
    showLoginError(`ERROR: ${error.message}`);
    return;
  }

  hideElement($("loginStep1"));
  showElement($("loginStep2"));
  const otp = $("loginOtp");
  resetLoginError();
  toggleRequired(otp, true);
  enableNumericOnly(otp);
  safeFocus(otp);
};

const verifyLoginOtp = async () => {
  const otp = $("loginOtp")?.value;
  const email = $("loginEmail")?.value;
  if (!/^\d{6}$/.test(otp)) {
    alert("Enter a valid 6-digit code.");
    return;
  }

  try {
    await apiRequest(
      verifyOTPEndpoint,
      {
        method: "POST",
        body: JSON.stringify({ email, otp }),
        credentials: "include",
      },
      "loginError",
    );
  } catch (error) {
    showLoginError(`ERROR: ${error.message}`);
    return;
  }
  resetLoginError();

  try {
    const form = $("loginForm");
    const dataObj = Object.fromEntries(new FormData(form));
    await apiRequest(
      loginEndpoint,
      {
        method: "POST",
        body: JSON.stringify(dataObj),
        credentials: "include",
      },
      "loginError",
    );
  } catch (error) {
    showLoginError(error.message);
    return;
  }
  resetLoginError();

  showElement($("loginSuccessMessage"));
  localStorage.setItem("isLoggedIn", "true");
  setTimeout(() => (window.location.href = "/dashboard"), 1000);
};

const backToLoginStep1 = () => {
  hideElement($("loginStep2"));
  showElement($("loginStep1"));
  toggleRequired($("loginOtp"), false);
};

// Signup Flow
const handleSignupSubmit = async (e) => {
  e.preventDefault();
  const form = $("signupForm");
  const email = $("email")?.value;
  const data = new FormData(form);
  const categories = data.getAll("categories");
  if (!categories.length) {
    alert("Select at least one Opportunity Category.");
    return;
  }

  try {
    await apiRequest(
      sendOTPEndpoint,
      {
        method: "POST",
        body: JSON.stringify({ email }),
      },
      "signupError",
    );
  } catch (error) {
    showSignupError(error.message);
    return;
  }

  hideElement($("signupStep1"));
  showElement($("signupStep2"));
  const otp = $("signupOtp");
  resetSignupError();
  toggleRequired(otp, true);
  enableNumericOnly(otp);
  safeFocus(otp);
};

const verifySignupOtp = async () => {
  const email = $("email")?.value;
  const otp = $("signupOtp")?.value;
  if (!/^\d{6}$/.test(otp)) {
    alert("Enter a valid 6-digit code.");
    return;
  }

  try {
    await apiRequest(
      verifyOTPEndpoint,
      {
        method: "POST",
        body: JSON.stringify({ email, otp }),
        credentials: "include",
      },
      "signupError",
    );
  } catch (error) {
    showSignupError(`ERROR: ${error.message}`);
    return;
  }
  resetSignupError();

  try {
    const form = $("signupForm");
    const data = new FormData(form);
    const firstName = data.get("firstName") || "";
    const lastName = data.get("lastName") || "";
    data.set("name", `${firstName} ${lastName}`.trim());
    const dataObj = Object.fromEntries(data);
    dataObj.categories = data.getAll("categories").join(",");
    await apiRequest(
      signupEndpoint,
      {
        method: "POST",
        body: JSON.stringify(dataObj),
        credentials: "include",
      },
      "signupError",
    );
  } catch (error) {
    showSignupError(error.message);
    return;
  }
  resetSignupError();

  hideElement($("signupStep2"));
  showElement($("successMessage"));
  setTimeout(() => (window.location.href = "/dashboard"), 1000);
};

const backToSignupStep1 = () => {
  hideElement($("signupStep2"));
  showElement($("signupStep1"));
  toggleRequired($("signupOtp"), false);
};

// Form Validation
const validateSignupForm = () => {
  const form = $("signupForm");
  const submitButton = $("submitButton");
  if (!form || !submitButton) return;
  const firstNameInput = form.querySelector('input[name="firstName"]');
  const lastNameInput = form.querySelector('input[name="lastName"]');
  const emailInput = form.querySelector('input[name="email"]');
  const companyInput = form.querySelector('input[name="company"]');
  const websiteInput = form.querySelector('input[name="website"]');
  const termsCheckbox = $("termsAcceptance");
  const categoryCheckboxes = form.querySelectorAll('input[name="categories"]');
  const isFormValid =
    firstNameInput?.value.trim() &&
    lastNameInput?.value.trim() &&
    emailInput?.value.trim() &&
    companyInput?.value.trim() &&
    websiteInput?.value.trim() &&
    termsCheckbox?.checked &&
    Array.from(categoryCheckboxes).some((cb) => cb.checked);
  submitButton.disabled = !isFormValid;
};

// Accessibility
const trapFocus = (container) => {
  const focusable = container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
  );
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  container.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    if (e.shiftKey && document.activeElement === first) {
      last.focus();
      e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === last) {
      first.focus();
      e.preventDefault();
    }
  });
};

// Event Listeners
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const signupModal = $("signupModal");
  const termsModal = $("termsModal");
  const loginModal = $("loginModal");
  if (signupModal && !signupModal.classList.contains("hidden")) closeModal();
  else if (termsModal && !termsModal.classList.contains("hidden"))
    closeTermsModal();
  else if (loginModal && !loginModal.classList.contains("hidden"))
    closeLoginModal();
});

document.addEventListener("DOMContentLoaded", () => {
  const form = $("signupForm");
  if (form) {
    const inputs = form.querySelectorAll(
      'input[type="text"], input[type="email"], input[type="url"]',
    );
    inputs.forEach((input) =>
      input.addEventListener("input", validateSignupForm),
    );
    const checkboxes = form.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((checkbox) =>
      checkbox.addEventListener("change", validateSignupForm),
    );
    validateSignupForm();
  }
  getCategoriesFromBackend();
});

// Opportunities
const selectAllCategories = () => {
  document
    .querySelectorAll('input[name="categories"]')
    .forEach((cb) => (cb.checked = true));
  validateSignupForm();
};

const clearAllCategories = () => {
  document
    .querySelectorAll('input[name="categories"]')
    .forEach((cb) => (cb.checked = false));
  validateSignupForm();
};

let loadedCategories = [];

const getCategoriesFromBackend = async () => {
  try {
    const data = await apiRequest(getAvailCategoriesEndpoint);
    if (Array.isArray(data?.body?.categories)) {
      loadedCategories = data.body.categories;
      initCategories();
    }
  } catch (error) {
    console.error("Failed to load categories:", error);
    // Optionally alert user, but since no UI, just log
  }
};

const initCategories = () => {
  const grid = $("availCategories");
  if (!grid) return;
  grid.innerHTML = "";
  loadedCategories.forEach((category) => {
    const [category_name, category_id] = Object.values(category);
    const label = document.createElement("label");
    label.className = "flex gap-3 cursor-pointer group";
    label.innerHTML = `
      <input type="checkbox" name="categories" value="${category_id}" class="custom-checkbox w-5 h-5" />
      <span class="text-sm group-hover:text-emerald-400">${category_name}</span>
    `;
    grid.appendChild(label);
  });
};

// Handle direct authentication
try {
  const params = new URLSearchParams(window.location.search);
  const isAuth = params.get("isAuth");

  if (isAuth == "true") {
    const isLogin = params.get("isLogin");
    if (isLogin == "true") {
      openLoginModal();
    } else {
      openModal();
    }
  }
} catch (err) {}

function notAuthenticated() {
  const joinBetaBtn = document.getElementById("joinBeta");
  const joinBetaBtn1 = document.getElementById("joinBeta1");
  const authButtons = document.getElementById("authButtons");
  const authButtonsMobile = document.getElementById("authButtonsMobile");

  if (authButtons) {
    const notAuthenticated = authButtons.querySelector("#notAuthenticated");
    const Authenticated = authButtons.querySelector("#Authenticated");

    hideElement(Authenticated);
    showElement(notAuthenticated);
  }
  if (authButtonsMobile) {
    const notAuthenticated = authButtonsMobile.querySelector(
      "#notAuthenticatedMobile",
    );
    const Authenticated = authButtonsMobile.querySelector(
      "#authenticatedMobile",
    );

    hideElement(Authenticated);
    showElement(notAuthenticated);
  }

  joinBetaBtn.innerHTML = `<button
            onclick="window.location.href = '/?isAuth=true&isLogin=false'"
            class="btn-primary text-sm font-semibold px-6 py-2 inline-flex items-center gap-2"
            style="border-radius: 10px"
          >
            Join Beta
          </button>`;

  joinBetaBtn1.innerHTML = `<button
            onclick="window.location.href = '/?isAuth=true&isLogin=false'"
            class="btn-primary text-sm font-semibold px-6 py-2 inline-flex items-center gap-2"
            style="border-radius: 10px"
          >
            Join Beta
          </button>`;
}

async function getUser() {
  try {
    const data = await apiRequest(getUserEndpoint);
    if (!data.success) {
      if (data?.body?.errorCode) {
        notAuthenticated();
      }
      return;
    }
  } catch (error) {
    notAuthenticated();
  }
}

const handleLogout = async () => {
  try {
    await apiRequest(logoutEndpoint);
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    notAuthenticated();
    window.location.href = HOME_URL;
  }
};

// Expose handlers used by inline HTML onclick attributes.
window.toggleMobileMenu = toggleMobileMenu;
window.handleLogout = handleLogout;

getUser();

const opportunities = [
  {
    tags: ["Wallet", "Payments", "Partnership"],
    tagColors: ["blue", "blue", "green"],
    title: "Stablecoin ecosystem seeking wallet integrations",
    summary:
      "Payments-focused ecosystem looking for wallet support and distribution.",
    outreach: "Propose native wallet integration for payment flows.",
  },
  {
    tags: ["Infra", "RPC", "Integration"],
    tagColors: ["blue", "blue", "green"],
    title: "Support new L2 validator expansion",
    summary:
      "Layer-2 network expanding validator infrastructure ahead of governance activity.",
    outreach: "Offer RPC infrastructure and validator hosting support.",
  },
  {
    tags: ["Security", "Audit", "Partnership"],
    tagColors: ["blue", "blue", "green"],
    title: "Protocol preparing pre-launch audit round",
    summary:
      "DeFi team preparing for launch and seeking external security support.",
    outreach: "Offer pre-launch audit and security review.",
  },
  {
    tags: ["Oracle", "Data", "Integration"],
    tagColors: ["blue", "blue", "green"],
    title: "Derivatives protocol expanding oracle providers",
    summary: "Protocol evaluating new data infrastructure for pricing feeds.",
    outreach: "Offer oracle and price feed support.",
  },
];

let currentOpportunityIndex = 0;

function renderOpportunity(index) {
  const opp = opportunities[index];
  const cardContent = document.getElementById("cardContent");

  const tagsHtml = opp.tags
    .map((tag, i) => {
      const colorClass =
        opp.tagColors[i] === "green" ? "tag-green" : "tag-blue";
      return `<span class="tag-chip ${colorClass}">${tag}</span>`;
    })
    .join(" ");

  cardContent.innerHTML = `
                <div class="flex flex-wrap gap-2" style="min-height: 28px;">
                    ${tagsHtml}
                </div>

                <div class="space-y-2" style="flex: 1;">
                    <h3 class="text-lg md:text-xl font-semibold leading-tight" style="min-height: 56px; display: flex; align-items: center;">
                        ${opp.title}
                    </h3>

                    <p class="text-sm leading-relaxed" style="color: var(--text-muted); min-height: 40px;">
                        ${opp.summary}
                    </p>
                </div>

                <div style="height: 1px; background: linear-gradient(90deg, transparent 0%, var(--border-subtle) 50%, transparent 100%); flex-shrink: 0;"></div>

                <div class="space-y-2" style="flex-shrink: 0;">
                    <div class="text-xs font-medium tracking-wide uppercase" style="color: var(--accent-green); height: 16px;">
                        Suggested Outreach
                    </div>
                    <p class="text-sm leading-relaxed" style="min-height: 40px;">
                        ${opp.outreach}
                    </p>
                </div>
            `;

  cardContent.classList.add("fade-transition");
  setTimeout(() => {
    cardContent.classList.remove("fade-transition");
  }, 600);
}

function rotateOpportunity() {
  currentOpportunityIndex =
    (currentOpportunityIndex + 1) % opportunities.length;
  renderOpportunity(currentOpportunityIndex);
}

document.addEventListener("DOMContentLoaded", function () {
  renderOpportunity(0);
  setInterval(rotateOpportunity, 4000);
});
