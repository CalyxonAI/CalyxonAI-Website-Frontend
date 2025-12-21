// Modal functions
function openModal() {
  const modal = document.getElementById("signupModal");
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  // Focus first input for accessibility
  setTimeout(() => {
    document.getElementById("firstName").focus();
  }, 100);

  // Trap focus within modal
  trapFocus(modal);
}

function closeModal() {
  const modal = document.getElementById("signupModal");
  modal.classList.add("hidden");
  document.body.style.overflow = "auto";

  // Reset form and hide success message
  document.getElementById("signupForm").reset();
  document.getElementById("successMessage").classList.add("hidden");

  // Reset to step 1
  document.getElementById("signupStep2").classList.add("hidden");
  document.getElementById("signupStep1").classList.remove("hidden");
  document.getElementById("signupOtp").value = "";
  document.getElementById("signupOtp").required = false;
}

// Terms Modal functions
function openTermsModal() {
  const modal = document.getElementById("termsModal");
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  // Trap focus within modal
  trapFocus(modal);
}

function closeTermsModal() {
  const modal = document.getElementById("termsModal");
  modal.classList.add("hidden");
  document.body.style.overflow = "auto";
}

// Login Modal functions
function openLoginModal() {
  const modal = document.getElementById("loginModal");
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  // Focus first input for accessibility
  setTimeout(() => {
    document.getElementById("loginEmail").focus();
  }, 100);

  // Trap focus within modal
  trapFocus(modal);
}

function closeLoginModal() {
  const modal = document.getElementById("loginModal");
  modal.classList.add("hidden");
  document.body.style.overflow = "auto";

  // Reset form and hide success message
  document.getElementById("loginForm").reset();
  document.getElementById("loginSuccessMessage").classList.add("hidden");

  // Reset to step 1
  document.getElementById("loginStep2").classList.add("hidden");
  document.getElementById("loginStep1").classList.remove("hidden");
  document.getElementById("loginOtp").value = "";
  document.getElementById("loginOtp").required = false;
}

// Login form submission handler
function handleLoginSubmit(event) {
  event.preventDefault();

  // Get form data
  const formData = new FormData(event.target);
  const email = formData.get("email");

  // Prepare data object
  const loginData = {
    email,
  };

  // Log to console (for demonstration)
  console.log("Login Step 1 - Email submitted:", loginData);

  // TODO: Send data to API endpoint to request OTP
  // Example:
  // fetch('/api/login/request-otp', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify(loginData)
  // })
  // .then(response => response.json())
  // .then(data => {
  //     // Handle success - OTP sent
  // })
  // .catch(error => {
  //     // Handle error
  // });

  // Show step 2 (OTP verification)
  document.getElementById("loginStep1").classList.add("hidden");
  document.getElementById("loginStep2").classList.remove("hidden");

  // Focus on OTP input
  const otpInput = document.getElementById("loginOtp");
  otpInput.required = true;
  setTimeout(() => {
    otpInput.focus();
  }, 100);
  otpInput.addEventListener("input", () => {
    otpInput.value = otpInput.value.replace(/\D/g, "");
  });
}

// Verify login OTP
function verifyLoginOtp() {
  const otpInput = document.getElementById("loginOtp");
  const otp = otpInput.value;

  if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
    alert("Please enter a valid 6-digit code.");
    return;
  }

  // Get email from form
  const email = document.getElementById("loginEmail").value;

  console.log("Login Step 2 - OTP submitted:", { email, otp });

  // TODO: Send OTP to API for verification
  // Example:
  // fetch('/api/login/verify-otp', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify({ email, otp })
  // })
  // .then(response => response.json())
  // .then(data => {
  //     // Handle success
  // })
  // .catch(error => {
  //     // Handle error
  // });

  // Show success message
  document.getElementById("loginSuccessMessage").classList.remove("hidden");
  document.getElementById("loginForm").reset();

  // Set login flag
  localStorage.setItem("isLoggedIn", "true");

  // Redirect to dashboard after a short delay
  setTimeout(() => {
    window.location.href = "dashboard.html";
  }, 1000);
}

// Back to login step 1
function backToLoginStep1() {
  document.getElementById("loginStep2").classList.add("hidden");
  document.getElementById("loginStep1").classList.remove("hidden");
  document.getElementById("loginOtp").value = "";
  document.getElementById("loginOtp").required = false;
}

// Close modal on ESC key
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    const signupModal = document.getElementById("signupModal");
    const termsModal = document.getElementById("termsModal");
    const loginModal = document.getElementById("loginModal");

    if (!signupModal.classList.contains("hidden")) {
      closeModal();
    } else if (!termsModal.classList.contains("hidden")) {
      closeTermsModal();
    } else if (!loginModal.classList.contains("hidden")) {
      closeLoginModal();
    }
  }
});

// Focus trap for accessibility
function trapFocus(element) {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  element.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  });
}

// Category selection functions
function selectAllCategories() {
  const checkboxes = document.querySelectorAll('input[name="categories"]');
  checkboxes.forEach((checkbox) => (checkbox.checked = true));
  validateSignupForm();
}

function clearAllCategories() {
  const checkboxes = document.querySelectorAll('input[name="categories"]');
  checkboxes.forEach((checkbox) => (checkbox.checked = false));
  validateSignupForm();
}

// Form submission handler
function handleSignupSubmit(event) {
  event.preventDefault();

  // Get form data
  const formData = new FormData(event.target);
  const firstName = formData.get("firstName");
  const lastName = formData.get("lastName");
  const email = formData.get("email");
  const company = formData.get("company");
  const website = formData.get("website");
  const categories = formData.getAll("categories");

  // Validate at least one category is selected
  if (categories.length === 0) {
    alert("Please select at least one opportunity category.");
    return;
  }

  // Prepare data object
  const signupData = {
    firstName,
    lastName,
    email,
    company,
    website,
    categories,
  };

  // Log to console (for demonstration)
  console.log("Signup Step 1 - Details submitted:", signupData);

  // TODO: Send data to API endpoint to request OTP
  // Example:
  // fetch('/api/signup/request-otp', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify(signupData)
  // })
  // .then(response => response.json())
  // .then(data => {
  //     // Handle success - OTP sent
  // })
  // .catch(error => {
  //     // Handle error
  // });

  // Show step 2 (OTP verification)
  document.getElementById("signupStep1").classList.add("hidden");
  document.getElementById("signupStep2").classList.remove("hidden");

  // Focus on OTP input
  const otpInput = document.getElementById("signupOtp");
  otpInput.required = true;
  setTimeout(() => {
    otpInput.focus();
  }, 100);
  otpInput.addEventListener("input", () => {
    otpInput.value = otpInput.value.replace(/\D/g, "");
  });
}

// Verify signup OTP
function verifySignupOtp() {
  const otpInput = document.getElementById("signupOtp");
  const otp = otpInput.value;

  if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
    alert("Please enter a valid 6-digit code.");
    return;
  }

  // Get all form data
  const formData = new FormData(document.getElementById("signupForm"));
  const signupData = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    company: formData.get("company"),
    website: formData.get("website"),
    categories: formData.getAll("categories"),
    otp: otp,
  };

  console.log("Signup Step 2 - OTP submitted:", signupData);

  // TODO: Send OTP to API for verification
  // Example:
  // fetch('/api/signup/verify-otp', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify(signupData)
  // })
  // .then(response => response.json())
  // .then(data => {
  //     // Handle success
  // })
  // .catch(error => {
  //     // Handle error
  // });

  // Hide step 2 and show success message
  document.getElementById("signupStep2").classList.add("hidden");
  document.getElementById("successMessage").classList.remove("hidden");
  document.getElementById("signupForm").reset();
  validateSignupForm();

  // Auto-close modal after 3 seconds
  setTimeout(() => {
    closeModal();
  }, 3000);
}

// Back to signup step 1
function backToSignupStep1() {
  document.getElementById("signupStep2").classList.add("hidden");
  document.getElementById("signupStep1").classList.remove("hidden");
  document.getElementById("signupOtp").value = "";
  document.getElementById("signupOtp").required = false;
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
  const categoryCheckboxes = form.querySelectorAll('input[name="categories"]');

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
    Array.from(categoryCheckboxes).some((checkbox) => checkbox.checked);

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

// Mobile menu toggle
function toggleMobileMenu() {
  const mobileMenu = document.getElementById("mobileMenu");
  mobileMenu.classList.toggle("hidden");
}

// Smooth scroll with offset for fixed header
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const href = this.getAttribute("href");
    if (href === "#" || href === "#pricing") return; // Skip placeholder links

    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      const headerOffset = 80;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition =
        elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });

      // Close mobile menu if open
      const mobileMenu = document.getElementById("mobileMenu");
      if (!mobileMenu.classList.contains("hidden")) {
        mobileMenu.classList.add("hidden");
      }
    }
  });
});

let getAvailOpporEndpoint = "[[getAvailOpporEndpoint]]";
function getOpportunityFromBackend() {
  loadedOpportunities = [];
  fetch(getAvailOpporEndpoint)
    .then((res) => res.json())
    .then((data) => {
      data.opportunities.forEach((oppor) => {
        loadedOpportunities.push([
          oppor.opportunity_name,
          oppor.opportunity_id,
        ]);
      });
    })
    .catch((err) => console.error(err));

  initOpportunities(loadedOpportunities);
}
function initOpportunities(opportunities) {
  loadedOpportunities = opportunities;
  opportunities.forEach((oppor) => {
    initializeOpportunity(oppor[0], oppor[1]);
  });
}
function initializeOpportunity(opportunity, opportunityID) {
  const grid = document.getElementById("availOpportunities");
  grid.innerHTML += `<label class="flex items-start gap-3 cursor-pointer group">
    <input
      type="checkbox"
      name="categories"
      value="${opportunityID}"
      class="custom-checkbox w-5 h-5 rounded border-gray-600 text-purple-600 focus:ring-2 focus:ring-purple-500 cursor-pointer"
    />
    <span class="text-sm group-hover:text-purple-400 transition-colors">
      ${opportunity}
    </span>
  </label>`;
}
getOpportunityFromBackend();
