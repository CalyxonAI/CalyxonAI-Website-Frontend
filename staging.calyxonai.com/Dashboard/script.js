// Constants
const HOME_URL = "[[homeURL]]";

const getAvailCategoriesEndpoint = "[[getAvailCategoriesEndpoint]]";
const getOpportunitiesEndpoint = "[[getOpportunitiesEndpoint]]";
const getFiltersEndpoint = "[[getFiltersEndpoint]]";
const logoutEndpoint = "[[logoutEndpoint]]";
const getUserEndpoint = "[[getUserEndpoint]]";
const editUserEndpoint = "[[editUserEndpoint]]";
const getSubscriptionStatusEndpoint = "[[getSubscriptionStatusEndpoint]]";

const opportunitiesPerPage = 20;
currentPage = 1;

// Utility Functions
const showElement = (element) => element && element.classList.remove("hidden");
const hideElement = (element) => element && element.classList.add("hidden");
const setElementText = (element, text) => {
  if (element) element.textContent = text;
};

const toTitleCase = (str) =>
  str
    .toLowerCase() // Normalize the string to lowercase first
    .split(" ")
    .map((word) => {
      // Capitalize the first character of each word and lowercase the rest
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" "); // Join the words back with spaces

const parseReason = (reasonText) => {
  if (!reasonText) return reasonText;

  // Extract Evidence type, Evidence snippet, and Reason using regex
  const evidenceTypeMatch = reasonText.match(
    /Evidence type:\s*([^\n]+?)(?=\s+Evidence snippet:|$)/i,
  );
  const evidenceSnippetMatch = reasonText.match(
    /Evidence snippet:\s*([^\n]+?)(?=\s+Reason:|$)/i,
  );
  const reasonMatch = reasonText.match(/Reason:\s*(.+)$/is);

  if (evidenceTypeMatch || evidenceSnippetMatch || reasonMatch) {
    let formatted =
      '<ul class="list-disc list-inside space-y-2 text-sm text-gray-300">';

    if (evidenceSnippetMatch && evidenceSnippetMatch[1]) {
      formatted += `<li><strong>Evidence (quoted from target company):</strong> "${evidenceSnippetMatch[1].trim()}"</li>`;
    }

    if (reasonMatch && reasonMatch[1]) {
      formatted += `<li><strong>Reason:</strong> ${reasonMatch[1].trim()}</li>`;
    }

    formatted += "</ul>";
    return formatted;
  }

  return reasonText;
};

// Search & Filter State
const filterState = {
  searchText: "",
  reportPeriod: "Latest Report",
  chainFilter: [],
  sectorFilter: [],
  seekingFilter: [],
};

// Search & Filter Functions
async function loadFilters() {
  const data = await apiRequest(getFiltersEndpoint);
  if (data?.success && Array.isArray(data?.body?.filters)) {
    const filters = data.body.filters;
    filters.forEach((filter) => {
      const filterId = filter.filter_text_id;
      const filterType = filter.filter_type;
      const filterName = filter.filter_name;

      // if (filterType === "period") {
      //   if ((filterId == "period-week")) {
      //     document.querySelector("label[for='period1']").innerText = filterName;
      //   } else if ((filterId == "period-month")) {
      //     document.querySelector("label[for='period2']").innerText = filterName;
      //   }
      // }

      const container = document.getElementById(`${filterType}FilterMenu`);
      if (container) {
        container.innerHTML += `<div class="filter-option"
        onclick="toggleFilterOption('${filterType}Filter', '${filterId}')">
                    <input type="checkbox" id="${filterType}Filter_${filterId}" /><label
                      for="${filterId}"
                      >${filterName}</label
                    >
                  </div>`;
      }
      // container.innerHTML += `<div class="filter-actions">
      //                 <button
      //                   class="filter-action-btn"
      //                   onclick="clearFilter('${filterType}Filter')"
      //                 >
      //                   Clear
      //                 </button>
      //               </div>`;
    });
  }
}

const toggleDropdown = (dropdownId, open = null) => {
  const menu = document.getElementById(`${dropdownId}Menu`);
  const button = document.getElementById(`${dropdownId}Button`);
  const icon = button.querySelector(".dropdown-icon");

  // Close all other dropdowns
  document.querySelectorAll(".filter-dropdown-menu").forEach((m) => {
    if (m.id !== `${dropdownId}Menu`) {
      m.classList.remove("show");
    }
  });
  document.querySelectorAll(".filter-button").forEach((b) => {
    if (b.id !== `${dropdownId}Button`) {
      b.classList.remove("active");
      const i = b.querySelector(".dropdown-icon");
      if (i) i.classList.remove("rotate");
    }
  });

  if (open != null) {
    open ? menu.classList.add("show") : menu.classList.remove("show");
    button ? menu.classList.add("active") : button.classList.remove("active");
    icon ? menu.classList.add("rotate") : icon.classList.remove("rotate");
    return;
  }

  // Toggle current dropdown
  menu.classList.toggle("show");
  button.classList.toggle("active");
  icon.classList.toggle("rotate");
};

const selectReportPeriod = (period) => {
  filterState.reportPeriod = period;
  const button = document.getElementById("reportPeriodButton");
  button.querySelector("span").textContent = period;

  // Update radio buttons
  document.querySelectorAll('input[name="reportPeriod"]').forEach((radio) => {
    radio.checked = radio.parentElement.textContent.trim() === period;
  });

  // Close dropdown
  toggleDropdown("reportPeriod", false);
  renderDashboard();
  resetPagination();
  toggleResetAllBtn();
  document.getElementById("searchInput").value = "";
  console.log("Report period changed:", filterState);
};

const toggleFilterOption = (filterId, optionId) => {
  const checkbox = document.getElementById(`${filterId}_${optionId}`);
  // checkbox.checked = !checkbox.checked;

  // Update filter state
  const filterKey = filterId;
  // if (checkbox.checked) {
  if (!filterState[filterKey].includes(optionId)) {
    filterState[filterKey].push(optionId);
    checkbox.checked = true;
  } else {
    filterState[filterKey] = filterState[filterKey].filter(
      (id) => id !== optionId,
    );
    checkbox.checked = false;
  }

  // Update button badge
  updateFilterBadge(filterId);
  renderDashboard();
  resetPagination();
  toggleResetAllBtn();
  updateSummary(filterId);
  // toggleDropdown(filterId); // Close dropdown after selecting option
  console.log("Filter state updated:", filterState);
};

const updateFilterBadge = (filterId) => {
  const button = document.getElementById(`${filterId}Button`);
  const span = button.querySelector("span");
  const count = filterState[filterId].length;

  // Remove existing badge
  const existingBadge = button.querySelector(".filter-badge");
  if (existingBadge) {
    existingBadge.remove();
  }

  // Add badge if there are selected items
  if (count > 0) {
    const badge = document.createElement("span");
    badge.className = "filter-badge";
    badge.textContent = count;
    span.appendChild(badge);
  }
};

function clearFilter(filterId) {
  document
    .querySelectorAll(`#${filterId}Menu .filter-option input[type="checkbox"]`)
    .forEach((checkbox) => {
      checkbox.checked = false;
    });
  filterState[filterId] = [];
  updateFilterBadge(filterId);
  updateSummary(filterId);
  renderDashboard();
  resetPagination();
  toggleResetAllBtn();
}

function resetAllFilters() {
  ["chainFilter", "sectorFilter", "seekingFilter"].forEach((filterId) => {
    clearFilter(filterId);
  });
  document.getElementById("searchInput").value = "";
  handleSearchInput({ target: document.getElementById("searchInput") });
  search("");
  selectReportPeriod("Latest Report");
  toggleResetAllBtn();
}

function toggleResetAllBtn() {
  const anyFilterActive = Object.values(filterState).some((filter) => {
    if (filter == "Latest Report") {
      return false;
    }
    return Boolean(filter.length);
  });
  if (anyFilterActive) {
    document.getElementById("resetAllBtn").style.display = "block";
  } else {
    document.getElementById("resetAllBtn").style.display = "none";
  }
}

function updateSummary(filterId) {
  const summaryElement = document.getElementById(`${filterId}Summary`);
  summaryElement.innerText = filterState[filterId]
    .join(", ")
    .replace(/(^|(?<=, ))[^-]+-/g, "")
    .toUpperCase();
  summaryElement.style.display = summaryElement.innerText.length
    ? "block"
    : "none";
}

// Close dropdowns when clicking outside
const closeAllDropdowns = (event) => {
  if (!event.target.closest(".filter-dropdown")) {
    document.querySelectorAll(".filter-dropdown-menu").forEach((menu) => {
      menu.classList.remove("show");
    });
    document.querySelectorAll(".filter-button").forEach((button) => {
      button.classList.remove("active");
      const icon = button.querySelector(".dropdown-icon");
      if (icon) icon.classList.remove("rotate");
    });
  }
};

const handleSearchInput = (event) => {
  filterState.searchText = event.target.value;
  toggleResetAllBtn();
  console.log("Search text updated:", filterState);
};

function search(
  userOpps = userOpportunities,
  searchStr = filterState.searchText,
) {
  if (searchStr == "") return userOpps;
  currentPage = 1;

  let passedOpps = [];
  userOpps.forEach((opportunity) => {
    passOpportunity = false;

    passOpportunity = Object.values(opportunity)
      .join(", ") // opportunity.innerText
      .toLowerCase()
      .includes(searchStr.toLowerCase());

    if (passOpportunity) {
      passedOpps.push(opportunity);
    }
  });

  return passedOpps;
}

// Pagination
const goToPage = (pageNumber) => {
  // Go to Page
  if (
    pageNumber < 1 ||
    pageNumber > Math.ceil(userOpportunities.length / opportunitiesPerPage)
  ) {
    return;
  }
  currentPage = pageNumber;
  renderDashboard();
  // renderPagination();
  scrollToTop();
};

const createPageButton = (pageNumber) => {
  // Create Page Button
  const btn = document.createElement("button");
  btn.className = "pagination-btn";
  if (pageNumber == currentPage) {
    btn.classList.add("active");
  }
  btn.textContent = pageNumber;
  btn.onclick = () => goToPage(pageNumber);
  return btn;
};

function renderPagination(totalOpps = userOpportunities.length) {
  // totalOpps = userOpportunities.length;
  totalPages = Math.ceil(totalOpps / opportunitiesPerPage);

  const paginationContainer = document.getElementById("paginationControls");

  // Hide pagination if total opportunities <= items per page
  if (totalOpps <= opportunitiesPerPage) {
    paginationContainer.classList.add("hidden");
    return;
  }

  paginationContainer.classList.remove("hidden");
  paginationContainer.innerHTML = "";

  // Left arrow
  const leftArrow = document.createElement("button");
  leftArrow.className = "pagination-btn";
  leftArrow.innerHTML = '<span class="pagination-arrow">←</span>';
  leftArrow.disabled = currentPage === 1;
  leftArrow.onclick = () => goToPage(currentPage - 1);
  paginationContainer.appendChild(leftArrow);

  // Page numbers (show max 7 pages with ellipsis)
  const maxPagesToShow = 7;
  let startPage = Math.max(1, currentPage - 3);
  let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

  // Adjust start if we're near the end
  if (endPage - startPage < maxPagesToShow - 1) {
    startPage = Math.max(1, endPage - maxPagesToShow + 1);
  }

  // Always show first page
  if (startPage > 1) {
    const firstPageBtn = createPageButton(1);
    paginationContainer.appendChild(firstPageBtn);
    if (startPage > 2) {
      const ellipsis = document.createElement("span");
      ellipsis.className = "pagination-ellipsis";
      ellipsis.textContent = "...";
      ellipsis.style.color = "var(--soft-white)";
      paginationContainer.appendChild(ellipsis);
    }
  }

  // Page numbers
  for (let i = startPage; i <= endPage; i++) {
    const pageBtn = createPageButton(i);
    paginationContainer.appendChild(pageBtn);
  }

  // Always show last page
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      const ellipsis = document.createElement("span");
      ellipsis.className = "pagination-ellipsis";
      ellipsis.textContent = "...";
      ellipsis.style.color = "var(--soft-white)";
      paginationContainer.appendChild(ellipsis);
    }
    const lastPageBtn = createPageButton(totalPages);
    paginationContainer.appendChild(lastPageBtn);
  }

  // Right arrow
  const rightArrow = document.createElement("button");
  rightArrow.className = "pagination-btn";
  rightArrow.innerHTML = '<span class="pagination-arrow">→</span>';
  rightArrow.disabled = currentPage === totalPages;
  rightArrow.onclick = () => goToPage(currentPage + 1);
  paginationContainer.appendChild(rightArrow);
}

function resetPagination() {
  currentPage = 1;
  // renderPagination();
  renderDashboard();
}

// API Helpers
const apiRequest = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${endpoint}`, {
      credentials: "include",
      ...options,
    });
    const data = await response.json();
    if (!response.ok) {
      if (["404", "502"].includes(response.status)) {
        alert("The Server is down; Please wait until server is back up");

        console.error(
          `ERROR (HTTP ${response.status}): ${data.body.errorCode} ${data.body.error}` ||
            `HTTP ${response.status}`,
        );
      }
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
  loadSubscriptionStatus();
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

const formatSubscriptionLabel = (data) => {
  if (!data?.subscribed) return "No active subscription";
  if (data.plan_name) return data.plan_name;
  const plan = data.plan_interval
    ? `${data.plan_interval.charAt(0).toUpperCase()}${data.plan_interval.slice(
        1,
      )}`
    : "Active";
  return plan;
};

const formatSubscriptionEndDate = (value) => {
  if (!value) return "Subscription end date: --";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Subscription end date: --";
  return `Subscription end date: ${date.toLocaleDateString("en-US")}`;
};

const formatSubscriptionStartDate = (value) => {
  if (!value) return "Subscription start date: --";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Subscription start date: --";
  return `Subscription start date: ${date.toLocaleDateString("en-US")}`;
};

const loadSubscriptionStatus = async () => {
  const subscriptionInput = document.getElementById("settingsSubscription");
  const upgradeButton = document.getElementById("settingsUpgradeButton");
  const subscriptionEnd = document.getElementById("settingsSubscriptionEnd");
  const subscriptionStart = document.getElementById("settingsSubscriptionStart");
  if (!subscriptionInput) return;

  try {
    const data = await apiRequest(getSubscriptionStatusEndpoint);
    if (!data?.success) return;

    subscriptionInput.value = formatSubscriptionLabel(data.body);
    if (subscriptionEnd) {
      subscriptionEnd.textContent = formatSubscriptionEndDate(
        data.body.current_period_end,
      );
    }
    if (subscriptionStart) {
      subscriptionStart.textContent = formatSubscriptionStartDate(
        data.body.subscription_start_date,
      );
    }

    if (upgradeButton) {
      upgradeButton.textContent = "Change Plan";
    }
  } catch (error) {
    subscriptionInput.value = "Unavailable";
    if (subscriptionEnd) {
      subscriptionEnd.textContent = "Subscription end date: --";
    }
    if (subscriptionStart) {
      subscriptionStart.textContent = "Subscription start date: --";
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
      company: formData.get("company"),
      website: formData.get("website"),
      categories: categories,
    };

    const res = await apiRequest(editUserEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });

    if (!res.success) {
      setElementText(
        errorMsg.querySelector("p"),
        `ERROR: ${res.body.errorCode} ${res.body.error}` ||
          `HTTP ${res.status}`,
      );
      showElement(errorMsg);
    }

    const successMsg = document.getElementById("settingsSuccessMessage");
    showElement(successMsg);
    setTimeout(() => hideElement(successMsg), 3000);
  } catch (error) {
    setElementText(
      errorMsg.querySelector("p"),
      errorMsg.querySelector("p").text ||
        "An error occurred while saving settings.",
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
    window.location.href = HOME_URL;
  }
};

function notAuthenticated() {
  const authButtons = document.getElementById("authButtons");
  const authButtonsMobile = document.getElementById("authButtonsMobile");

  const headerOpp = document.getElementById("headerOpp");
  const subheaderOpp = document.getElementById("subheaderOpp");
  const statsOpp = document.getElementById("statsOpp");
  const opportunitiesByCategory = document.getElementById(
    "opportunitiesByCategory",
  );

  headerOpp.innerText = "Not Accessible!";
  subheaderOpp.innerText = "Log In to see your dashboard!";
  hideElement(statsOpp);
  hideElement(opportunitiesByCategory);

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
}

// Opportunities Functions
let loadedCategories = [];
let userOpportunities = [];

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

const loadOpportunitiesForUser = async (categories) => {
  try {
    const data = await apiRequest(getOpportunitiesEndpoint);
    if (data?.success && Array.isArray(data?.body?.opportunities)) {
      // Transform backend opportunities to frontend format
      userOpportunities = data.body.opportunities
        .map((opp) => {
          try {
            // Parse sources array (format: "Source Name: URL")
            const sources = (opp.sources || []).map((sourceStr) => {
              const parts = sourceStr.split(": ");
              if (parts.length >= 2) {
                return {
                  label: parts[0],
                  url: parts.slice(1).join(": "),
                };
              }
              return {
                label: sourceStr,
                url: "#",
              };
            });

            // Join all categories into 1 string
            const category = opp.categories.split(",") || "Uncategorized";

            skip = true;
            let matchedIndex = -1;
            for (let i = 0; i < category.length; i++) {
              if (categories.includes(category[i])) {
                skip = false; // Don't skip this opportunity
                matchedIndex = i;
                break;
              }
            }
            if (skip) return null;

            // Move matched category to first position
            if (matchedIndex > 0) {
              const matchedCat = category[matchedIndex];
              category.splice(matchedIndex, 1);
              category.unshift(matchedCat);
            }

            try {
              categoryNames = [];
              for (cat of category) {
                categoryNames.push(
                  Object.values(
                    loadedCategories.find((categoryDetails) => {
                      return Object.values(categoryDetails).includes(cat);
                    }),
                  )[0],
                );
              }
            } catch (err) {}

            // Convert confidence from decimal (0-1) to percentage (0-100)
            const confidence = Math.round((opp.confidence || 0) * 100);

            // Determine type tag from categories
            const typeTag = determineTypeTag(category);

            return {
              id: opp.opportunity_id,
              category: categoryNames,
              typeTag: typeTag,
              confidence: confidence,
              entities: opp.target_company || "Unknown",
              title: opp.title,
              summary: opp.summary,
              detectedAgo: formatTimeAgo(opp.time_found),
              whyItMatters: opp.reason,
              outreachAngle: opp.suggested_outreach_angle,
              whoToContact: opp.who_to_contact || "NA",
              contactNote: opp.who_to_contact
                ? ""
                : "Contact details couldn't be suggested",
              sources: sources,
              tags: opp.tags || [],
              chain: opp.filter_chain,
              sector: opp.filter_sector,
              seeking: opp.filter_seeking,
            };
          } catch (err) {}
        })
        .filter((opp) => opp !== null);

      // Update dashboard stats
      updateDashboardStats();

      // Render dashboard if we're on that view
      if (window.location.hash === "#/dashboard" || !window.location.hash) {
        renderDashboard();
      }
    } else {
      console.error("Invalid opportunities data structure");
      userOpportunities = [];
    }
  } catch (error) {
    console.error("Failed to load opportunities:", error);
    userOpportunities = [];
  }
};

const determineTypeTag = (categories) => {
  const categoryLower = categories.map((c) => c.toLowerCase()).join(" ");
  if (categoryLower.includes("partnership")) return "Partnership";
  if (categoryLower.includes("integration")) return "Integration";
  if (categoryLower.includes("funding")) return "Funding";
  if (categoryLower.includes("collaboration")) return "Collaboration";
  if (categoryLower.includes("market") || categoryLower.includes("expansion"))
    return "Market Expansion";
  return "Opportunity";
};

const formatTimeAgo = (timestamp) => {
  if (!timestamp) return "Recently";
  const now = new Date();
  const time = new Date(timestamp);
  const diffMs = now - time;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  // if (diffMins < 60)
  //   return `${diffMins} minute${diffMins !== 1 ? "s" : ""} ago`;
  // if (diffHours < 24)
  //   return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
  // if (diffDays === 1) return "1 day ago";
  // if (diffDays < 30) return `${diffDays} days ago`;
  return time.toLocaleDateString("en-US");
};

const updateDashboardStats = (
  totalOpps = userOpportunities.length,
  filteredOpps = userOpportunities.length,
) => {
  const statsOpp = document.getElementById("statsOpp");
  const statsOppMobile = document.getElementById("statsOppMobile");
  if (!statsOpp || !statsOppMobile) return;

  const highConfidence = userOpportunities.filter(
    (o) => o.confidence >= 85,
  ).length;
  const categories = new Set(userOpportunities.map((o) => o.category)).size;

  statsOpp.innerHTML = `
    <div class="flex items-center gap-4">
      <div class="text-right">
        <p class="text-sm text-gray-400">Total Opportunities</p>
        <p
          class="text-2xl font-bold"
          style="color: var(--neo-mint)"
          id="totalOpportunities"
        >
          ${totalOpps}
        </p>
      </div>
      <div class="text-right">
        <p class="text-sm text-gray-400">Filtered Opportunities</p>
        <p
          class="text-2xl font-bold"
          style="color: #7dd3fc"
          id="filteredOpportunities"
        >
          ${filteredOpps}
        </p>
      </div>
    </div>
  `;

  statsOppMobile.innerHTML = `
    <div class="opportunity-card p-4 rounded-xl">
            <p class="text-xs text-gray-400 mb-1">Total Opportunities</p>
            <p
              class="text-2xl font-bold"
              style="color: var(--neo-mint)"
              id="totalOpportunitiesMobile"
            >
              ${totalOpps}
            </p>
          </div>
          <div class="opportunity-card p-4 rounded-xl">
            <p class="text-xs text-gray-400 mb-1">Filtered Opportunities</p>
            <p
              class="text-2xl font-bold"
              style="color: #7dd3fc"
              id="filteredOpportunitiesMobile"
            >
              ${filteredOpps} <!-- <span class="text-base">/${totalOpps}</span> -->
            </p>
          </div>
  `;
};

const initCategories = () => {
  const grid = document.getElementById("availCategories");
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
const renderDashboard = (searchStr = "") => {
  document.getElementById("dashboardView").classList.add("active");
  document.getElementById("opportunityDetailsView").classList.remove("active");
  let filteredOpportunities = userOpportunities;
  // If report period is 'Last week', filter to only the latest detectedAgo opportunities
  if (filterState.reportPeriod.toLowerCase() === "latest report") {
    // Find the latest detectedAgo value
    let maxTime = null;
    filteredOpportunities.forEach((opp) => {
      if (opp.detectedAgo) {
        const oppTime = new Date(opp.detectedAgo).getTime();
        if (maxTime === null || oppTime > maxTime) {
          maxTime = oppTime;
        }
      }
    });
    // Filter to only those with the latest detectedAgo
    if (maxTime !== null) {
      filteredOpportunities = filteredOpportunities.filter(
        (opp) => new Date(opp.detectedAgo).getTime() === maxTime,
      );
    }
  }
  userOppsFiltered = search(filteredOpportunities, searchStr);
  userOppsFiltered = userOppsFiltered.filter((opportunity) => {
    const filters = [
      [filterState.chainFilter, opportunity.chain],
      [filterState.sectorFilter, opportunity.sector],
      [filterState.seekingFilter, opportunity.seeking],
    ];

    for (const [filterValues, opportunityValue] of filters) {
      if (
        filterValues.length > 0 &&
        !opportunityValue
          .split(",")
          .some((oppVal) => filterValues.includes(oppVal))
      ) {
        return false;
      }
    }
    return true;
  });

  renderPagination(userOppsFiltered.length);
  updateDashboardStats(filteredOpportunities.length, userOppsFiltered.length);

  userOppsFiltered = userOppsFiltered.slice(
    (currentPage - 1) * opportunitiesPerPage,
    currentPage * opportunitiesPerPage,
  );

  const groupedOpportunities = {};
  userOppsFiltered.forEach((opp) => {
    if (!groupedOpportunities[opp.category[0]]) {
      groupedOpportunities[opp.category[0]] = [];
    }
    groupedOpportunities[opp.category[0]].push(opp);
  });

  const container = document.getElementById("opportunitiesByCategory");
  container.innerHTML = "";

  if (userOppsFiltered.length === 0) {
    showNoOpportunities();
    return;
  }

  Object.keys(groupedOpportunities).forEach((category) => {
    const opportunities = groupedOpportunities[category];
    const categorySection = document.createElement("div");
    categorySection.className = "mb-10";

    categorySection.innerHTML = `
            <h2 class="text-lg md:text-xl font-bold mb-5" style="color: var(--electric-violet)">
              ${toTitleCase(category)} (${opportunities.length} ${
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

function showNoOpportunities() {
  const container = document.getElementById("opportunitiesByCategory");

  container.innerHTML = `
      <div class="opportunity-card p-8 rounded-xl text-center">
        <h2 class="text-2xl font-bold mb-4" style="color: var(--sun-glow)">No Opportunities Yet</h2>
        <p class="text-gray-400 mb-6">We're analyzing events to find personalized opportunities for your business. Check back soon!</p>
      </div>
    `;
}

// Create Opportunity Card HTML
const createOpportunityCard = (opp) => {
  const confidenceClass =
    opp.confidence >= 85 ? "confidence-high" : "confidence-medium";

  return `
          <div class="pb-5 border-b border-gray-800" opportunityID="${opp.id}">
            <h3 class="text-sm md:text-base text-gray-400 mb-2">
              ${opp.entities}
            </h3>

            <h4 class="text-sm md:text-base font-semibold mb-1" style="color: var(--soft-white)">
              ${opp.title}
            </h4>

            <!-- Meta Row -->
            <div class="flex flex-wrap items-center gap-2 mb-3">
              <span class="text-xs font-semibold ${confidenceClass}">Confidence: ${opp.confidence}% • </span>
              ${opp.tags
                .map(
                  (tag) => `
                <span class="text-xs font-semibold">${toTitleCase(tag)}</span>
              `,
                )
                .join(" • ")}
                <span class="text-xs font-semibold text-gray-400">• ${opp.detectedAgo}</span>
            </div>

            <div class="mb-2">
              <p class="text-sm" style="color: var(--soft-white)">
                <strong>Summary:</strong>
              </p>
              <p class="text-sm" style="color: var(--soft-white)">${
                opp.summary
              }</p>
            </div>

            <div style="display: none">
              <div class="mb-2">
                <p class="text-sm font-semibold" style="color: var(--soft-white)">
                  Tags: ${toTitleCase(opp.tags.join(", "))}
                </p>
              </div>

              <div class="mb-2">
                <p class="text-sm font-semibold" style="color: var(--soft-white)">
                  Opportunity Categories: ${toTitleCase(opp.category.join(", "))}
                </p>
              </div>

              <div class="mb-3">
                <p class="text-sm font-semibold ${confidenceClass}">
                  Confidence: ${opp.confidence}%
                </p>
              </div>
            </div>

            <a
              href="#/opportunity?id=${opp.id}"
              class="inline-flex items-center text-sm font-semibold transition-colors hover:opacity-80"
              style="color: var(--link-blue)"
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

  const opportunity = userOpportunities.find((opp) => opp.id === oppId);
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
    opportunity.confidence >= 85 ? "confidence-high" : "confidence-medium";

  container.innerHTML = `
          <!-- Entities Header -->
          <div class="mb-3">
            <p class="text-base text-gray-400">${opportunity.entities}</p>
          </div>

          <!-- Title -->
          <h1 class="text-lg md:text-xl font-bold mb-4 text-white">
            ${opportunity.title}
          </h1>

          <!-- Meta Row -->
          <div class="flex flex-wrap items-center gap-2 mb-5 pb-4 border-b border-gray-800">
            <span class="text-sm ${confidenceClass} font-semibold">Confidence: ${
              opportunity.confidence
            }% •</span>
            ${opportunity.tags
              .map(
                (tag) => `
              <span class="text-xs font-semibold">${toTitleCase(tag)}</span>
            `,
              )
              .join(" • ")}
            <span class="text-xs text-gray-400">• ${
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
            <div class="text-sm text-gray-300 leading-relaxed">${parseReason(
              opportunity.whyItMatters,
            )}</div>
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

          <!-- Opportunity Categories -->
          <div class="mb-4">
            <h2 class="text-base font-bold mb-2" style="color: var(--neo-mint)">Opportunity Categories</h2>
            <p class="text-sm text-gray-300 leading-relaxed mb-1">${toTitleCase(
              opportunity.category.join(", "),
            )}</p>
          </div>

          <!-- Source Material Section -->
          <div class="mb-4">
            <h2 class="text-base font-bold mb-2" style="color: var(--neo-mint)">Source Material</h2>
            <div class="space-y-2">
              ${opportunity.sources
                .map(
                  (source) => `
                <div>
                  <a href="${source.url}" target="_blank" rel="noopener noreferrer" class="text-sm font-medium transition-colors inline-flex items-center gap-2" style="color: rgb(125, 211, 252)" onmouseover="this.style.color='#2FD6A2'" onmouseout="this.style.color='#7DD3FC'">
                    ${source.label}
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a>
                  <p class="text-xs text-gray-500 mt-0.5">${source.url}</p>
                </div>
              `,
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
      if (data?.body?.errorCode == "ERR_AUTH_003") {
        notAuthenticated();
        // alert("You are not logged in. Please login first.");
        window.location.href = `${HOME_URL}/?isAuth=true&isLogin=true`;
      }
      return;
    }
    const { email, name, company, website, categories } = data.body;
    const nameParts = name ? name.split(" ") : [];
    document.getElementById("settingsFirstName").value = nameParts[0] || "";
    document.getElementById("settingsLastName").value = nameParts[1] || "";
    document.getElementById("settingsEmail").value = email || "";
    document.getElementById("settingsCompany").value = company || "";
    document.getElementById("settingsWebsite").value = website || "";

    // Load Categories
    await getCategoriesFromBackend();

    if (categories) {
      const selectedIds = categories.split(",");
      document.querySelectorAll('input[name="categories"]').forEach((cb) => {
        if (selectedIds.includes(cb.value)) cb.checked = true;
      });
    }

    await loadFilters();
    await loadOpportunitiesForUser(categories.split(","));
    // renderPagination();
  } catch (error) {
    notAuthenticated();
    console.error("Failed to load user data:", error);
    alert("Failed to load user data. Please try refreshing the page.");
    // window.location.reload();
  }

  // Attach form validation
  const settingsForm = document.getElementById("settingsForm");
  if (settingsForm) {
    const inputs = settingsForm.querySelectorAll(
      'input[type="text"], input[type="email"], input[type="url"]',
    );
    inputs.forEach((input) =>
      input.addEventListener("input", validateSettingsForm),
    );
  }

  // Attach search input event
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      handleSearchInput(e);
      // search(e.target.value);
      renderDashboard(e.target.value);
    });
  }

  // Attach global click listener to close dropdowns when clicking outside
  document.addEventListener("click", closeAllDropdowns);

  // Attach clear button event
  const clearBtn = document.querySelector(".search .absolute");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (searchInput) {
        searchInput.value = "";
        handleSearchInput({ target: searchInput });
        renderDashboard("");
      }
      // Add click effect
      clearBtn.classList.add("clear-btn-clicked");
      setTimeout(() => clearBtn.classList.remove("clear-btn-clicked"), 150);
    });
    // Add hover effect
    clearBtn.addEventListener("mouseenter", () => {
      clearBtn.classList.add("clear-btn-hovered");
    });
    clearBtn.addEventListener("mouseleave", () => {
      clearBtn.classList.remove("clear-btn-hovered");
    });
  }

  router();
});

// Global event listeners
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeSettingsModal();
});

window.addEventListener("hashchange", router);
