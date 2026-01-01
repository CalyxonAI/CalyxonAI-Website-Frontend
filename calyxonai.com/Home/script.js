const getAvailOpporEndpoint = "[[getAvailOpporEndpoint]]";
const sendOTPEndpoint = "[[sendOTPEndpoint]]";
const verifyOTPEndpoint = "[[verifyOTPEndpoint]]";
const loginEndpoint = "[[loginEndpoint]]";
const signupEndpoint = "[[signupEndpoint]]";

/* ===========================
   Utilities
=========================== */

const $ = (id) => document.getElementById(id);

function safeFocus(el, delay = 100) {
  if (!el) return;
  setTimeout(() => el.focus(), delay);
}

function enableNumericOnly(input) {
  if (!input || input.dataset.numericBound) return;
  input.dataset.numericBound = "true";
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
  });
}

function toggleRequired(input, state) {
  if (input) input.required = state;
}

function toggleMobileMenu() {
  const mobileMenu = document.getElementById("mobileMenu");
  mobileMenu.classList.toggle("hidden");
}

/* ===========================
   Modal Handling
=========================== */

function openModalBase(modalId, focusId) {
  const modal = $(modalId);
  if (!modal) return;

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  if (focusId) safeFocus($(focusId));
  trapFocus(modal);
}

function closeModalBase(modalId) {
  const modal = $(modalId);
  if (!modal) return;

  modal.classList.add("hidden");
  document.body.style.overflow = "auto";
}

/* Signup modal */
function openModal() {
  openModalBase("signupModal", "firstName");
}

function closeModal() {
  closeModalBase("signupModal");
  resetSignup();
}

/* Login modal */
function openLoginModal() {
  openModalBase("loginModal", "loginEmail");
}

function closeLoginModal() {
  closeModalBase("loginModal");
  resetLogin();
}

/* Terms modal */
function openTermsModal() {
  openModalBase("termsModal");
}

function closeTermsModal() {
  closeModalBase("termsModal");
}

/* ===========================
   Reset helpers
=========================== */

function resetSignup() {
  $("signupForm")?.reset();
  $("successMessage")?.classList.add("hidden");
  $("signupStep2")?.classList.add("hidden");
  $("signupStep1")?.classList.remove("hidden");

  const otp = $("signupOtp");
  if (otp) {
    otp.value = "";
    toggleRequired(otp, false);
  }
}

function resetLogin() {
  $("loginForm")?.reset();
  $("loginSuccessMessage")?.classList.add("hidden");
  $("loginStep2")?.classList.add("hidden");
  $("loginStep1")?.classList.remove("hidden");

  const otp = $("loginOtp");
  if (otp) {
    otp.value = "";
    toggleRequired(otp, false);
  }
}

/* ===========================
   Login Flow
=========================== */

function showLoginError(error) {
  let errorDiv = $("loginErrorMessage");
  errorDiv.classList.remove("hidden");
  errorDiv.children[0].innerText = error;
}

function resetLoginError() {
  let errorDiv = $("loginErrorMessage");
  errorDiv.classList.add("hidden");
  errorDiv.children[0].innerText = "";
}

function handleLoginSubmit(e) {
  e.preventDefault();

  const email = $("loginEmail")?.value;
  if (!email) return;

  console.log("Login Step 1:", { email });

  fetch(sendOTPEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (!data.success) {
        showLoginError(data.body.error || "");
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
    })
    .catch((err) => {
      throw new Error(`HTTP error! Status: ${response.status}`);
    });

  $("loginStep1").classList.add("hidden");
  $("loginStep2").classList.remove("hidden");

  const otp = $("loginOtp");
  resetLoginError();
  toggleRequired(otp, true);
  enableNumericOnly(otp);
  safeFocus(otp);
}

async function verifyLoginOtp() {
  const otp = $("loginOtp")?.value;
  const email = $("loginEmail")?.value;

  if (!/^\d{6}$/.test(otp)) {
    alert("Enter a valid 6-digit code.");
    return;
  }

  console.log("Login Step 2:", { email, otp });

  const response = await fetch(verifyOTPEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email, otp: otp }),
    credentials: "include",
  });

  if (!response.ok) {
    const res = await response.json();
    showLoginError(res.body.error);
    throw new Error(`HTTP error! Status: ${res.status}`);
  }
  resetLoginError();

  const responseData = await response.json();
  console.log("Success:", responseData);

  const form = $("loginForm");

  let dataObj = Object.fromEntries(new FormData(form));
  const res = await fetch(loginEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dataObj),
    credentials: "include",
  });

  if (!res.ok) {
    const response = await res.json();
    showLoginError(response.body.error);
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  resetLoginError();

  $("loginSuccessMessage")?.classList.remove("hidden");
  localStorage.setItem("isLoggedIn", "true");

  setTimeout(
    () =>
      (window.location.href = document.location.href =
        "https://calyxonai.com/dashboard"),
    1000
  );
}

function backToLoginStep1() {
  $("loginStep2")?.classList.add("hidden");
  $("loginStep1")?.classList.remove("hidden");
  toggleRequired($("loginOtp"), false);
}

/* ===========================
   Signup Flow
=========================== */

function showSignupError(error) {
  let errorDiv = $("signupErrorMessage");
  errorDiv.classList.remove("hidden");
  errorDiv.children[0].innerText = error;
}

function resetSignupError() {
  let errorDiv = $("signupErrorMessage");
  errorDiv.classList.add("hidden");
  errorDiv.children[0].innerText = "";
}

function handleSignupSubmit(e) {
  e.preventDefault();

  const form = $("signupForm");
  const email = $("email")?.value;
  const data = new FormData(form);
  const opportunities = data.getAll("opportunities");

  if (!opportunities.length) {
    alert("Select at least one Opportunity.");
    return;
  }

  fetch(sendOTPEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (!data.success) {
        showSignupError(data.body.error || "");
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
    })
    .catch((err) => {
      throw new Error(`HTTP error! Status: ${response.status}`);
    });

  console.log("Signup Step 1:", Object.fromEntries(data));

  $("signupStep1").classList.add("hidden");
  $("signupStep2").classList.remove("hidden");

  const otp = $("signupOtp");
  resetSignupError();
  toggleRequired(otp, true);
  enableNumericOnly(otp);
  safeFocus(otp);
}

async function verifySignupOtp() {
  const email = $("email")?.value;
  const otp = $("signupOtp")?.value;
  if (!/^\d{6}$/.test(otp)) {
    alert("Enter a valid 6-digit code.");
    return;
  }

  console.log("Signup Step 2:", { email, otp });

  const response = await fetch(verifyOTPEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email, otp: otp }),
    credentials: "include",
  });

  if (!response.ok) {
    const res = await response.json();
    showSignupError(res.body.error);
    throw new Error(`HTTP error! Status: ${res.status}`);
  }
  resetSignupError();

  const responseData = await response.json();
  console.log("Success:", responseData);

  const form = $("signupForm");
  const data = new FormData(form);

  const firstName = data.get("firstName") || "";
  const lastName = data.get("lastName") || "";

  data.set("name", `${firstName} ${lastName}`.trim());

  let dataObj = Object.fromEntries(data);
  dataObj.opportunities = data.getAll("opportunities").join(",");
  const res = await fetch(signupEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dataObj),
    credentials: "include",
  });

  if (!res.ok) {
    const response = await res.json();
    showSignupError(response.body.error);
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  resetSignupError();

  $("signupStep2")?.classList.add("hidden");
  $("successMessage")?.classList.remove("hidden");

  setTimeout(
    () =>
      (window.location.href = document.location.href =
        "https://calyxonai.com/dashboard"),
    1000
  );
}

function backToSignupStep1() {
  $("signupStep2")?.classList.add("hidden");
  $("signupStep1")?.classList.remove("hidden");
  toggleRequired($("signupOtp"), false);
}

// Form validation to enable/disable submit button
function validateSignupForm() {
  const form = document.getElementById("signupForm");
  const submitButton = document.getElementById("submitButton");
  if (!form || !submitButton) return;
  const firstNameInput = form.querySelector('input[name="firstName"]');
  const lastNameInput = form.querySelector('input[name="lastName"]');
  const emailInput = form.querySelector('input[name="email"]');
  const companyInput = form.querySelector('input[name="company"]');
  const websiteInput = form.querySelector('input[name="website"]');
  const termsCheckbox = document.getElementById("termsAcceptance");
  const opportunityCheckboxes = form.querySelectorAll(
    'input[name="opportunities"]'
  );
  const isFormValid =
    firstNameInput &&
    firstNameInput.value.trim() !== "" &&
    lastNameInput &&
    lastNameInput.value.trim() !== "" &&
    emailInput &&
    emailInput.value.trim() !== "" &&
    companyInput &&
    companyInput.value.trim() !== "" &&
    websiteInput &&
    websiteInput.value.trim() !== "" &&
    termsCheckbox &&
    termsCheckbox.checked &&
    Array.from(opportunityCheckboxes).some((checkbox) => checkbox.checked);
  submitButton.disabled = !isFormValid;
}

// Initialize form validation when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("signupForm");
  if (form) {
    const inputs = form.querySelectorAll(
      'input[type="text"], input[type="email"], input[type="url"]'
    );
    inputs.forEach((input) => {
      input.addEventListener("input", validateSignupForm);
    });
    const checkboxes = form.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((checkbox) => {
      checkbox.addEventListener("change", validateSignupForm);
    });
    validateSignupForm();
  }
});

/* ===========================
   Accessibility
=========================== */

function trapFocus(container) {
  const focusable = container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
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
}

/* ===========================
   ESC handling
=========================== */

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("signupModal")?.classList.contains("hidden")) closeModal();
  else if (!$("termsModal")?.classList.contains("hidden")) closeTermsModal();
  else if (!$("loginModal")?.classList.contains("hidden")) closeLoginModal();
});

/* ===========================
   Opportunities
=========================== */

function selectAllOpportunities() {
  const checkboxes = document.querySelectorAll('input[name="categories"]');
  checkboxes.forEach((checkbox) => (checkbox.checked = true));
  validateSignupForm();
}
function clearAllOpportunities() {
  const checkboxes = document.querySelectorAll('input[name="categories"]');
  checkboxes.forEach((checkbox) => (checkbox.checked = false));
  validateSignupForm();
}

let loadedOpportunities = [];

function getOpportunityFromBackend() {
  fetch(getAvailOpporEndpoint)
    .then((r) => r.json())
    .then((data) => {
      if (!Array.isArray(data?.body?.opportunities)) return;
      loadedOpportunities = data.body.opportunities;
      initOpportunities();
    })
    .catch(console.error);
}

function initOpportunities() {
  const grid = $("availOpportunities");
  if (!grid) return;

  grid.innerHTML = "";
  loadedOpportunities.forEach(({ opportunity_name, opportunity_id }) => {
    grid.insertAdjacentHTML(
      "beforeend",
      `<label class="flex gap-3 cursor-pointer group">
        <input type="checkbox" name="opportunities" value="${opportunity_id}" class="custom-checkbox w-5 h-5" />
        <span class="text-sm group-hover:text-purple-400">${opportunity_name}</span>
      </label>`
    );
  });
}

getOpportunityFromBackend();
