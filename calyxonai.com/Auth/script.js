let getAvailOpporEndpoint = "[[getAvailOpporEndpoint]]";

let currentMode = "[[currentMode]]";
let userEmail = "";

let loadedOpportunities = [];

switchMode(currentMode);

// Initialize on page load
document.addEventListener("DOMContentLoaded", function () {
  lucide.createIcons();
  getOpportunityFromBackend();
});

// Re-initialize icons when mode changes
const originalSwitchMode = switchMode;
switchMode = function (mode) {
  originalSwitchMode(mode);
  lucide.createIcons();
};

// Initialize opportunities grid
function initOpportunities(opportunities) {
  loadedOpportunities = opportunities;
  opportunities.forEach((oppor) => {
    initializeOpportunity(oppor[0], oppor[1]);
  });
}
function initializeOpportunity(opportunity, opportunityID) {
  const grid = document.getElementById("opportunitiesGrid");
  grid.innerHTML += `
        <div class="opportunity-item">
          <label class="opportunity-label">
            <input
              type="checkbox"
              value="${opportunityID}"
              class="opportunity-checkbox"
            />
            <span class="opportunity-text">${opportunity}</span>
          </label>
        </div>
      `;
}

// Select all opportunities
function selectAllOpportunities() {
  document.querySelectorAll(".opportunity-checkbox").forEach((checkbox) => {
    checkbox.checked = true;
  });
}

// Clear all opportunities
function clearAllOpportunities() {
  document.querySelectorAll(".opportunity-checkbox").forEach((checkbox) => {
    checkbox.checked = false;
  });
}

// Switch between login and signup modes
function switchMode(mode) {
  currentMode = mode;
  const loginToggle = document.getElementById("loginToggle");
  const signupToggle = document.getElementById("signupToggle");
  const loginFields = document.getElementById("loginFields");
  const signupFields = document.getElementById("signupFields");

  if (mode === "login") {
    loginToggle.classList.add("active");
    signupToggle.classList.remove("active");
    loginFields.classList.remove("hidden");
    signupFields.classList.add("hidden");

    // Update required attributes
    document.getElementById("loginEmail").required = true;
    document.getElementById("signupName").required = false;
    document.getElementById("signupEmail").required = false;
    document.getElementById("signupCompany").required = false;
    document.getElementById("signupWebsite").required = false;
  } else {
    signupToggle.classList.add("active");
    loginToggle.classList.remove("active");
    signupFields.classList.remove("hidden");
    loginFields.classList.add("hidden");

    // Update required attributes
    document.getElementById("loginEmail").required = false;
    document.getElementById("signupName").required = true;
    document.getElementById("signupEmail").required = true;
    document.getElementById("signupCompany").required = true;
    document.getElementById("signupWebsite").required = true;

    // Initialize opportunities if in signup mode
    initOpportunities(loadedOpportunities);
  }

  clearAlert();
}

// Handle Send OTP
function handleSendOTP(event) {
  event.preventDefault();

  if (currentMode === "login") {
    userEmail = document.getElementById("loginEmail").value;
  } else {
    userEmail = document.getElementById("signupEmail").value;
    const selectedOpportunities = Array.from(
      document.querySelectorAll(".opportunity-checkbox:checked")
    ).map((checkbox) => checkbox.value);

    if (selectedOpportunities.length === 0) {
      showAlert("Please select at least one opportunity type", "error");
      return;
    }

    // In a real application, you would store signup data here
    const signupData = {
      name: document.getElementById("signupName").value,
      email: userEmail,
      company: document.getElementById("signupCompany").value,
      website: document.getElementById("signupWebsite").value,
      opportunities: selectedOpportunities,
    };
    console.log("Signup data:", signupData);
  }

  // Simulate sending OTP
  showAlert("OTP sent successfully! Check your email.", "success");

  // Switch to step 2
  setTimeout(() => {
    document.getElementById("step1").classList.add("hidden");
    document.getElementById("step2").classList.remove("hidden");
    document.getElementById("step2").classList.add("fade-in");
    document.getElementById("sentToEmail").textContent = userEmail;
    document.getElementById("modeToggle").classList.add("hidden");

    // Update verify button text
    document.getElementById("verifyButtonText").textContent =
      currentMode === "login" ? "Login" : "Sign Up";

    // Focus first OTP input
    document.getElementById("otp1").focus();

    // Reinitialize icons
    lucide.createIcons();
  }, 1000);
}

// Handle OTP input navigation
function handleOTPInput(event, position) {
  const input = event.target;
  const value = input.value;

  // Only allow numbers
  if (value && !/^\d$/.test(value)) {
    input.value = "";
    return;
  }

  // Move to next input
  if (value && position < 6) {
    document.getElementById(`otp${position + 1}`).focus();
  }
}

// Handle OTP keydown for backspace
function handleOTPKeydown(event, position) {
  if (event.key === "Backspace" && !event.target.value && position > 1) {
    document.getElementById(`otp${position - 1}`).focus();
  }
}

// Handle Verify OTP
function handleVerifyOTP(event) {
  event.preventDefault();

  // Collect OTP
  const otp = Array.from(
    { length: 6 },
    (_, i) => document.getElementById(`otp${i + 1}`).value
  ).join("");

  if (otp.length !== 6) {
    showAlert("Please enter all 6 digits", "error");
    return;
  }

  // Simulate OTP verification
  console.log("Verifying OTP:", otp);
  console.log("Mode:", currentMode);
  console.log("Email:", userEmail);

  // Show success message
  showAlert(
    currentMode === "login"
      ? "Login successful! Redirecting..."
      : "Account created successfully! Redirecting...",
    "success"
  );

  // In a real app, redirect after successful verification
  setTimeout(() => {
    console.log("Redirect to dashboard");
  }, 2000);
}

// Resend OTP
function resendOTP() {
  showAlert("OTP resent successfully!", "success");
  // Clear OTP inputs
  for (let i = 1; i <= 6; i++) {
    document.getElementById(`otp${i}`).value = "";
  }
  document.getElementById("otp1").focus();
}

// Back to Step 1
function backToStep1() {
  document.getElementById("step2").classList.add("hidden");
  document.getElementById("step1").classList.remove("hidden");
  document.getElementById("step1").classList.add("fade-in");
  document.getElementById("modeToggle").classList.remove("hidden");
  clearAlert();

  // Clear OTP inputs
  for (let i = 1; i <= 6; i++) {
    document.getElementById(`otp${i}`).value = "";
  }
}

// Show alert message
function showAlert(message, type) {
  const alertContainer = document.getElementById("alertContainer");
  const alertClass = type === "success" ? "success-message" : "error-message";

  alertContainer.innerHTML = `
        <div class="${alertClass} p-4 rounded-lg flex items-start gap-3 fade-in">
          <i data-lucide="${
            type === "success" ? "check-circle" : "alert-circle"
          }" class="w-5 h-5 flex-shrink-0 mt-0.5"></i>
          <p class="text-sm font-medium">${message}</p>
        </div>
      `;

  lucide.createIcons();
}

// Clear alert message
function clearAlert() {
  document.getElementById("alertContainer").innerHTML = "";
}

function getOpportunityFromBackend() {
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
