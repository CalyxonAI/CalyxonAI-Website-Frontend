// Modal functions
function openModal() {
  const modal = document.getElementById("signupModal");
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  // Focus first input for accessibility
  setTimeout(() => {
    document.getElementById("name").focus();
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
  console.log("Login form submitted:", loginData);

  // TODO: Send data to API endpoint for authentication
  // Example:
  // fetch('/api/login', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify(loginData)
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
  const name = formData.get("name");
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
    name,
    email,
    company,
    website,
    categories,
  };

  // Log to console (for demonstration)
  console.log("Signup form submitted:", signupData);

  // TODO: Send data to API endpoint
  // Example:
  // fetch('/api/signup', {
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

  // Show success message
  document.getElementById("successMessage").classList.remove("hidden");
  document.getElementById("signupForm").reset();
  validateSignupForm();

  // Auto-close modal after 3 seconds
  setTimeout(() => {
    closeModal();
  }, 3000);
}

// Form validation to enable/disable submit button
function validateSignupForm() {
  const form = document.getElementById("signupForm");
  const submitButton = document.getElementById("submitButton");

  if (!form || !submitButton) return;

  const nameInput = form.querySelector('input[name="name"]');
  const emailInput = form.querySelector('input[name="email"]');
  const companyInput = form.querySelector('input[name="company"]');
  const websiteInput = form.querySelector('input[name="website"]');
  const termsCheckbox = document.getElementById("termsAcceptance");
  const categoryCheckboxes = form.querySelectorAll('input[name="categories"]');

  const isFormValid =
    nameInput &&
    nameInput.value.trim() !== "" &&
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
