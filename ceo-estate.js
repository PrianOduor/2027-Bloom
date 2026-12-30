
/* ============================================================
   MY CEO ERA ♔
   EMPIRE MANAGEMENT ENGINE
   Version 1.0
   ============================================================ */

(() => {
  "use strict";

  const STORAGE_KEY = "bloomCEOEmpireV1";

  const $ = id => document.getElementById(id);

  const pageContent = $("page-content");
  const pageHeading = $("page-heading");
  const topEyebrow = $("top-eyebrow");
  const nav = $("ceo-nav");

  let currentPage = "headquarters";
  let selectedBusiness = "all";
  let editingRecord = null;
  let activeChart = null;
  let toastTimer = null;

  const today = new Date().toISOString().slice(0, 10);

  const pageNames = {
    headquarters: "CEO Headquarters",
    portfolio: "My Empire Portfolio",
    ideas: "Business Ideas",
    roadmap: "Launch Roadmap",
    finances: "Business Finances",
    inventory: "Suppliers & Inventory",
    sales: "Customers & Sales",
    marketing: "Marketing & Branding",
    growth: "Growth & Expansion",
    vision: "Empire Vision Board",
    opportunities: "Opportunity Vault",
    assets: "Assets & Investments",
    team: "Team & Leadership",
    documents: "Contracts & Documents",
    journal: "CEO Journal"
  };

  const pageDescriptions = {
    headquarters: "Your empire, your vision, your next chapter.",
    portfolio: "Every venture has a home inside your empire.",
    ideas: "Collect ideas, research opportunities and test possibilities.",
    roadmap: "Turn your business vision into achievable steps.",
    finances: "Understand the money flowing through your ventures.",
    inventory: "Manage sourcing, suppliers, stock and purchases.",
    sales: "Keep track of your customers, orders and sales.",
    marketing: "Build memorable brands and intentional campaigns.",
    growth: "Plan the next chapter of your business journey.",
    vision: "A visual reminder of the empire you're building.",
    opportunities: "Keep valuable possibilities somewhere safe.",
    assets: "Track the things your empire owns and invests in.",
    team: "Build and lead the people behind your ventures.",
    documents: "Keep important business records organised.",
    journal: "Record the decisions, lessons and dreams behind your empire."
  };

  const recordConfig = {
    ideas: {
      title: "Business Ideas",
      singular: "idea",
      fields: [
        ["name", "Idea name", "text", true],
        ["category", "Industry or category", "text", false],
        ["description", "Description and research", "textarea", false],
        ["potential", "Potential", "select", false, ["Low", "Medium", "High"]],
        ["status", "Status", "select", false, ["To Research", "Researching", "Promising", "Rejected"]]
      ]
    },

    roadmap: {
      title: "Launch Roadmap",
      singular: "milestone",
      fields: [
        ["name", "Milestone", "text", true],
        ["business", "Business or venture", "text", false],
        ["deadline", "Deadline", "date", false],
        ["description", "Details", "textarea", false],
        ["status", "Status", "select", false, ["Not Started", "In Progress", "Completed"]]
      ]
    },

    inventory: {
      title: "Suppliers & Inventory",
      singular: "inventory record",
      fields: [
        ["name", "Product or supplier name", "text", true],
        ["type", "Record type", "select", false, ["Product", "Supplier", "Purchase", "Stock Adjustment"]],
        ["quantity", "Quantity", "number", false],
        ["unitCost", "Unit cost", "number", false],
        ["currency", "Currency", "select", false, ["KES", "USD"]],
        ["contact", "Supplier contact", "text", false],
        ["notes", "Notes", "textarea", false]
      ]
    },

    sales: {
      title: "Customers & Sales",
      singular: "customer or sale",
      fields: [
        ["name", "Customer or order name", "text", true],
        ["type", "Record type", "select", false, ["Customer", "Sale", "Order"]],
        ["contact", "Phone or email", "text", false],
        ["amount", "Amount", "number", false],
        ["currency", "Currency", "select", false, ["KES", "USD"]],
        ["date", "Date", "date", false],
        ["status", "Status", "select", false, ["Pending", "Paid", "Delivered", "Cancelled"]],
        ["notes", "Notes", "textarea", false]
      ]
    },

    marketing: {
      title: "Marketing & Branding",
      singular: "campaign",
      fields: [
        ["name", "Campaign or brand project", "text", true],
        ["platform", "Platform or channel", "text", false],
        ["budget", "Budget", "number", false],
        ["currency", "Currency", "select", false, ["KES", "USD"]],
        ["startDate", "Start date", "date", false],
        ["endDate", "End date", "date", false],
        ["status", "Status", "select", false, ["Planning", "Active", "Completed"]],
        ["description", "Campaign details", "textarea", false]
      ]
    },

    growth: {
      title: "Growth & Expansion",
      singular: "growth plan",
      fields: [
        ["name", "Expansion project", "text", true],
        ["location", "Location", "text", false],
        ["investment", "Estimated investment", "number", false],
        ["currency", "Currency", "select", false, ["KES", "USD"]],
        ["deadline", "Target date", "date", false],
        ["status", "Status", "select", false, ["Considering", "Planning", "In Progress", "Completed"]],
        ["description", "Plan and details", "textarea", false]
      ]
    },

    opportunities: {
      title: "Opportunity Vault",
      singular: "opportunity",
      fields: [
        ["name", "Opportunity name", "text", true],
        ["type", "Opportunity type", "select", false, ["Investment", "Partnership", "Tender", "Grant", "Other"]],
        ["organisation", "Organisation or contact", "text", false],
        ["deadline", "Deadline", "date", false],
        ["value", "Estimated value", "number", false],
        ["currency", "Currency", "select", false, ["KES", "USD"]],
        ["status", "Status", "select", false, ["To Investigate", "Researching", "Applied", "Accepted", "Declined"]],
        ["notes", "Research and notes", "textarea", false]
      ]
    },

    assets: {
      title: "Assets & Investments",
      singular: "asset",
      fields: [
        ["name", "Asset name", "text", true],
        ["type", "Asset type", "select", false, ["Land", "Property", "Equipment", "Vehicle", "Investment", "Other"]],
        ["value", "Estimated value", "number", false],
        ["currency", "Currency", "select", false, ["KES", "USD"]],
        ["purchaseDate", "Purchase date", "date", false],
        ["location", "Location", "text", false],
        ["notes", "Notes", "textarea", false]
      ]
    },

    team: {
      title: "Team & Leadership",
      singular: "team member",
      fields: [
        ["name", "Employee or team member", "text", true],
        ["role", "Position or responsibility", "text", false],
        ["contact", "Contact details", "text", false],
        ["salary", "Salary or pay", "number", false],
        ["currency", "Currency", "select", false, ["KES", "USD"]],
        ["startDate", "Start date", "date", false],
        ["status", "Status", "select", false, ["Active", "On Leave", "Former"]],
        ["notes", "Notes", "textarea", false]
      ]
    },

    documents: {
      title: "Contracts & Documents",
      singular: "document record",
      fields: [
        ["name", "Document title", "text", true],
        ["type", "Document type", "select", false, ["Contract", "Agreement", "Registration", "Receipt", "Invoice", "Other"]],
        ["reference", "Reference number or file location", "text", false],
        ["date", "Document date", "date", false],
        ["expiry", "Expiry date", "date", false],
        ["notes", "Description and notes", "textarea", false]
      ]
    },

    vision: {
      title: "Empire Vision Board",
      singular: "vision",
      fields: [
        ["name", "Vision title", "text", true],
        ["category", "Category", "select", false, ["Headquarters", "Business", "Lifestyle", "Financial Freedom", "Personal Growth", "Other"]],
        ["description", "Describe this vision", "textarea", false],
        ["image", "Image URL", "url", false],
        ["targetDate", "Target date", "date", false]
      ]
    }
  };


  /* ============================================================
     DATA
     ============================================================ */

  function createInitialData() {
    return {
      version: 1,

      businesses: [
        {
          id: "ladies-haven",
          name: "Ladies' Haven",
          category: "Beauty, accessories & feminine lifestyle",
          description: "A feminine lifestyle brand built around beauty, accessories and products women love.",
          status: "In Development",
          currency: "KES",
          created: new Date().toISOString()
        },
        {
          id: "property-real-estate",
          name: "Property & Real Estate",
          category: "Land, rentals & property development",
          description: "A long-term venture focused on land ownership, rentals, property development and assets.",
          status: "Long-Term Vision",
          currency: "KES",
          created: new Date().toISOString()
        }
      ],

      records: {
        ideas: [],
        roadmap: [],
        finances: [],
        inventory: [],
        sales: [],
        marketing: [],
        growth: [],
        opportunities: [],
        assets: [],
        team: [],
        documents: [],
        vision: [],
        journal: [],
        priorities: [],
        affirmations: [],
        meetings: []
      },

      settings: {
        affirmation: "I am building an empire with wisdom, discipline, patience and purpose.",
        priorities: "",
        selectedBusiness: "all"
      }
    };
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);

      if (!raw) {
        const fresh = createInitialData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }

      const parsed = JSON.parse(raw);

      if (!Array.isArray(parsed.businesses)) {
        throw new Error("Invalid business data");
      }

      if (!parsed.records || typeof parsed.records !== "object") {
        parsed.records = createInitialData().records;
      }

      const defaults = createInitialData();

      Object.keys(defaults.records).forEach(key => {
        if (!Array.isArray(parsed.records[key])) {
          parsed.records[key] = [];
        }
      });

      parsed.settings = {
        ...defaults.settings,
        ...(parsed.settings || {})
      };

      return parsed;

    } catch (error) {
      console.error("CEO data could not be read:", error);
      return createInitialData();
    }
  }

  let data = loadData();

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      notify("Your changes could not be saved. Browser storage may be full.");
      console.error(error);
      return false;
    }
  }

  function uid() {
    return crypto.randomUUID
      ? crypto.randomUUID()
      : "id-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  function money(value, currency = "KES") {
    const number = Number(value || 0);

    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency,
      maximumFractionDigits: 2
    }).format(number);
  }

  function getBusiness(id) {
    return data.businesses.find(item => item.id === id);
  }

  function businessName(id) {
    return getBusiness(id)?.name || "Empire-wide";
  }

  function scopedRecords(type) {
    const records = data.records[type] || [];

    if (selectedBusiness === "all") return records;

    return records.filter(
      record => record.businessId === selectedBusiness
    );
  }

  function addRecord(type, record) {
    if (!Array.isArray(data.records[type])) {
      data.records[type] = [];
    }

    data.records[type].push({
      id: uid(),
      created: new Date().toISOString(),
      ...record
    });

    saveData();
  }

  function updateRecord(type, id, changes) {
    const record = (data.records[type] || []).find(item => item.id === id);

    if (!record) return;

    Object.assign(record, changes, {
      updated: new Date().toISOString()
    });

    saveData();
  }

  function deleteRecord(type, id) {
    if (!confirm("Delete this record? This cannot be undone.")) return;

    data.records[type] = (data.records[type] || []).filter(
      item => item.id !== id
    );

    saveData();
    renderPage();
    notify("Record deleted.");
  }


  /* ============================================================
     UTILITIES
     ============================================================ */

  function notify(message) {
    const toast = $("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  function formatDate(value) {
    if (!value) return "Not set";

    const date = new Date(value + "T00:00:00");

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function businessSelector() {
    return `
      <div class="field">
        <label for="business-filter">VIEW BUSINESS RECORDS</label>
        <select id="business-filter">
          <option value="all" ${selectedBusiness === "all" ? "selected" : ""}>
            All businesses
          </option>

          ${data.businesses.map(business => `
            <option
              value="${escapeHTML(business.id)}"
              ${selectedBusiness === business.id ? "selected" : ""}
            >
              ${escapeHTML(business.name)}
            </option>
          `).join("")}
        </select>
      </div>
    `;
  }

  function selectedBusinessRecord() {
    if (selectedBusiness !== "all") return selectedBusiness;

    return data.businesses[0]?.id || "";
  }

  function recordBusinessField() {
    return `
      <div class="field">
        <label for="record-business">BUSINESS</label>
        <select name="businessId" id="record-business">
          ${data.businesses.map(business => `
            <option
              value="${escapeHTML(business.id)}"
              ${business.id === selectedBusinessRecord() ? "selected" : ""}
            >
              ${escapeHTML(business.name)}
            </option>
          `).join("")}
        </select>
      </div>
    `;
  }

  function pageIntro(title, description) {
    return `
      <div class="section-heading">
        <div>
          <h3>${escapeHTML(title)}</h3>
          <p>${escapeHTML(description)}</p>
        </div>
      </div>
    `;
  }

  function statCard(icon, label, value, note = "") {
    return `
      <article class="stat-card">
        <span class="stat-icon">${icon}</span>
        <span class="stat-label">${escapeHTML(label)}</span>
        <strong class="stat-value">${escapeHTML(value)}</strong>
        <span class="stat-note">${escapeHTML(note)}</span>
      </article>
    `;
  }

  function emptyState(title, message, icon = "♡") {
    return `
      <div class="empty-state">
        <span class="empty-icon">${icon}</span>
        <h4>${escapeHTML(title)}</h4>
        <p>${escapeHTML(message)}</p>
      </div>
    `;
  }


  /* ============================================================
     NAVIGATION
     ============================================================ */

  function navigate(page) {
    if (!pageNames[page]) return;

    currentPage = page;

    document.querySelectorAll(".nav-link").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.page === page
      );
    });

    pageHeading.textContent = pageNames[page];
    topEyebrow.textContent = "THE EMPIRE AT A GLANCE";

    renderPage();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  nav.addEventListener("click", event => {
    const button = event.target.closest("[data-page]");

    if (!button) return;

    navigate(button.dataset.page);
  });

  pageContent.addEventListener("change", event => {
    if (event.target.id === "business-filter") {
      selectedBusiness = event.target.value;
      data.settings.selectedBusiness = selectedBusiness;
      saveData();
      renderPage();
    }
  });

  pageContent.addEventListener("click", handlePageClick);
  pageContent.addEventListener("submit", handlePageSubmit);

  function renderPage() {
    if (!pageContent) return;

    if (activeChart) {
      activeChart.destroy();
      activeChart = null;
    }

    const renderers = {
      headquarters: renderHeadquarters,
      portfolio: renderPortfolio,
      ideas: () => renderRecordPage("ideas"),
      roadmap: () => renderRecordPage("roadmap"),
      finances: renderFinances,
      inventory: () => renderRecordPage("inventory"),
      sales: () => renderRecordPage("sales"),
      marketing: () => renderRecordPage("marketing"),
      growth: () => renderRecordPage("growth"),
      vision: () => renderRecordPage("vision"),
      opportunities: () => renderRecordPage("opportunities"),
      assets: () => renderRecordPage("assets"),
      team: () => renderRecordPage("team"),
      documents: () => renderRecordPage("documents"),
      journal: renderJournal
    };

    pageContent.innerHTML = renderers[currentPage]();
  }


  /* ============================================================
     CEO HEADQUARTERS
     ============================================================ */

  function renderHeadquarters() {
    const businesses = data.businesses;

    const active = businesses.filter(
      item => item.status === "Active"
    ).length;

    const development = businesses.filter(
      item => item.status === "In Development"
    ).length;

    const totalRevenue = data.records.finances
      .filter(item => item.type === "Revenue" && item.currency === "KES")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const totalExpenses = data.records.finances
      .filter(item => item.type === "Expense" && item.currency === "KES")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const upcoming = [
      ...data.records.roadmap,
      ...data.records.opportunities
    ]
      .filter(item => item.deadline && item.deadline >= today)
      .sort((a, b) => a.deadline.localeCompare(b.deadline))
      .slice(0, 5);

    const priorities = data.records.priorities.slice(-5).reverse();

    return `
      <section class="hero-panel">
        <div>
          <span class="hero-script">Your vision. Your legacy.</span>
          <h3>Welcome, CEO. ♡</h3>
          <p>
            You are not simply dreaming about a different future.
            You are building it, one decision and one milestone at a time.
          </p>
        </div>
        <div class="hero-decoration">🦋</div>
      </section>

      <div class="stat-grid">
        ${statCard("♕", "TOTAL BUSINESSES", businesses.length, "Your empire portfolio")}
        ${statCard("✧", "IN DEVELOPMENT", development, "Ventures being prepared")}
        ${statCard("♡", "ACTIVE BUSINESSES", active, "Operating ventures")}
        ${statCard("◈", "KES REVENUE", money(totalRevenue), "Recorded revenue")}
        ${statCard("◇", "KES EXPENSES", money(totalExpenses), "Recorded expenses")}
        ${statCard("✦", "KES NET POSITION", money(totalRevenue - totalExpenses), "Revenue less expenses")}
      </div>

      ${pageIntro("Your Empire Portfolio", "A glimpse of the ventures you're bringing to life.")}

      <div class="business-grid">
        ${businesses.slice(0, 4).map(business => `
          <article class="business-card">
            <div class="business-banner ${business.id === "property-real-estate" ? "property" : ""}">
              <span class="business-symbol">
                ${business.id === "ladies-haven" ? "♡" : "⌂"}
              </span>
              <span>♔</span>
            </div>
            <div class="business-body">
              <h3>${escapeHTML(business.name)}</h3>
              <p>${escapeHTML(business.category)}</p>
              <div class="business-meta">
                <span class="status-pill">${escapeHTML(business.status)}</span>
              </div>
              <button class="action-btn" data-open-business="${escapeHTML(business.id)}">
                View venture →
              </button>
            </div>
          </article>
        `).join("")}
      </div>

      <div class="card-grid">
        <section class="content-card">
          <h3>♡ Your CEO Priorities</h3>
          <p>Keep your attention on what matters most.</p>

          <form id="priority-form">
            <div class="field">
              <label for="priority-text">ADD A PRIORITY</label>
              <input id="priority-text" name="name" required placeholder="What needs your attention?">
            </div>
            <div class="form-actions">
              <button class="action-btn" type="submit">Add priority</button>
            </div>
          </form>

          <div class="record-list" style="margin-top:16px">
            ${priorities.length ? priorities.map(item => `
              <div class="record-item">
                <div>
                  <h4>${escapeHTML(item.name)}</h4>
                  <p>${formatDate(item.created?.slice(0, 10))}</p>
                </div>
                <div class="record-actions">
                  <button data-delete="priorities" data-id="${item.id}">Delete</button>
                </div>
              </div>
            `).join("") : emptyState("Make your first move", "Add the priorities that will move your empire forward.")}
          </div>
        </section>

        <section class="content-card">
          <h3>✧ Daily CEO Affirmation</h3>
          <p>Your reminder of the woman and business leader you're becoming.</p>

          <form id="affirmation-form">
            <div class="field">
              <textarea name="affirmation" required>${escapeHTML(data.settings.affirmation)}</textarea>
            </div>
            <div class="form-actions">
              <button class="action-btn" type="submit">Save affirmation</button>
            </div>
          </form>
        </section>
      </div>

      ${pageIntro("Upcoming Deadlines", "Keep important milestones within sight.")}

      <section class="panel">
        ${upcoming.length ? `
          <div class="record-list">
            ${upcoming.map(item => `
              <div class="record-item">
                <div>
                  <h4>${escapeHTML(item.name)}</h4>
                  <p>${formatDate(item.deadline)}</p>
                </div>
                <span class="status-pill">${escapeHTML(item.status || "Upcoming")}</span>
              </div>
            `).join("")}
          </div>
        ` : emptyState("Room for new milestones", "Add deadlines in your Launch Roadmap or Opportunity Vault.", "✧")}
      </section>
    `;
  }


  /* ============================================================
     EMPIRE PORTFOLIO
     ============================================================ */

  function renderPortfolio() {
    return `
      ${pageIntro("My Empire Portfolio", "Every venture gets its own identity, operations and financial records.")}

      <section class="form-card">
        <h3>Add a New Business ♔</h3>
        <p>Give every new venture its own place in your empire.</p>

        <form id="business-form">
          <div class="form-grid">
            <div class="field">
              <label>BUSINESS NAME</label>
              <input name="name" required placeholder="Enter business name">
            </div>

            <div class="field">
              <label>INDUSTRY OR CATEGORY</label>
              <input name="category" placeholder="e.g. Hospitality, Technology">
            </div>

            <div class="field">
              <label>STATUS</label>
              <select name="status">
                <option>Business Idea</option>
                <option>In Development</option>
                <option>Active</option>
                <option>On Hold</option>
                <option>Long-Term Vision</option>
              </select>
            </div>

            <div class="field">
              <label>PRIMARY CURRENCY</label>
              <select name="currency">
                <option>KES</option>
                <option>USD</option>
              </select>
            </div>

            <div class="field full">
              <label>BUSINESS DESCRIPTION</label>
              <textarea name="description" placeholder="Describe the business and what you want it to become."></textarea>
            </div>
          </div>

          <div class="form-actions">
            <button class="action-btn" type="submit">+ Add business to my empire</button>
          </div>
        </form>
      </section>

      ${pageIntro("Your Ventures", "Select a business to view its individual records.")}

      <div class="business-grid">
        ${data.businesses.map(business => `
          <article class="business-card">
            <div class="business-banner ${business.id === "property-real-estate" ? "property" : ""}">
              <span class="business-symbol">
                ${business.id === "ladies-haven" ? "♡" : "⌂"}
              </span>
              <span>♔</span>
            </div>

            <div class="business-body">
              <h3>${escapeHTML(business.name)}</h3>
              <p>${escapeHTML(business.category || "")}</p>
              <p>${escapeHTML(business.description || "")}</p>

              <div class="business-meta">
                <span class="status-pill">${escapeHTML(business.status)}</span>
                <span class="status-pill">${escapeHTML(business.currency)}</span>
              </div>

              <div class="business-actions">
                <button class="action-btn" data-select-business="${escapeHTML(business.id)}">
                  Open business records
                </button>
                <button class="action-btn secondary" data-edit-business="${escapeHTML(business.id)}">
                  Edit
                </button>
                ${!["ladies-haven", "property-real-estate"].includes(business.id) ? `
                  <button class="action-btn danger" data-delete-business="${escapeHTML(business.id)}">
                    Delete
                  </button>
                ` : ""}
              </div>
            </div>
          </article>
        `).join("")}
      </div>
    `;
  }


  /* ============================================================
     RECORD FORMS
     ============================================================ */

  function renderRecordPage(type) {
    const config = recordConfig[type];

    const records = scopedRecords(type)
      .slice()
      .reverse();

    const businessField = type === "ideas" || type === "vision"
      ? recordBusinessField()
      : recordBusinessField();

    return `
      ${pageIntro(config.title, pageDescriptions[currentPage])}

      <section class="form-card">
        <h3 id="record-form-title">Add ${escapeHTML(config.singular)} ♡</h3>

        <form id="record-form" data-type="${type}">
          <input type="hidden" name="recordId" value="">

          <div class="form-grid">
            ${businessField}

            ${config.fields.map(field => {
              const [name, label, kind, required, options] = field;

              if (kind === "textarea") {
                return `
                  <div class="field full">
                    <label>${escapeHTML(label)}</label>
                    <textarea name="${name}" ${required ? "required" : ""}></textarea>
                  </div>
                `;
              }

              if (kind === "select") {
                return `
                  <div class="field">
                    <label>${escapeHTML(label)}</label>
                    <select name="${name}" ${required ? "required" : ""}>
                      ${(options || []).map(option => `
                        <option value="${escapeHTML(option)}">${escapeHTML(option)}</option>
                      `).join("")}
                    </select>
                  </div>
                `;
              }

              return `
                <div class="field">
                  <label>${escapeHTML(label)}</label>
                  <input
                    type="${kind}"
                    name="${name}"
                    ${required ? "required" : ""}
                    ${kind === "number" ? 'min="0" step="any"' : ""}
                  >
                </div>
              `;
            }).join("")}
          </div>

          <div class="form-actions">
            <button class="action-btn" type="submit">Save record</button>
            <button class="action-btn secondary" type="button" data-cancel-edit hidden>
              Cancel edit
            </button>
          </div>
        </form>
      </section>

      <div class="section-heading">
        <div>
          <h3>Your Records</h3>
          <p>${records.length} saved record(s)</p>
        </div>
        <div style="min-width:190px">${businessSelector()}</div>
      </div>

      <section class="panel">
        ${records.length ? `
          <div class="record-list">
            ${records.map(record => renderRecordItem(type, record)).join("")}
          </div>
        ` : emptyState(
          "Your records will live here",
          `Start by adding your first ${config.singular}. Your records will be saved in this browser.`,
          "♡"
        )}
      </section>
    `;
  }

  function renderRecordItem(type, record) {
    const title = record.name || record.title || "Untitled record";

    const details = [
      record.category,
      record.type,
      record.status,
      record.deadline ? "Due " + formatDate(record.deadline) : "",
      record.amount !== undefined ? money(record.amount, record.currency || "KES") : "",
      record.value !== undefined ? money(record.value, record.currency || "KES") : "",
      record.quantity !== undefined ? "Quantity: " + record.quantity : ""
    ].filter(Boolean);

    return `
      <article class="record-item">
        <div>
          <h4>${escapeHTML(title)}</h4>
          <p>${escapeHTML(businessName(record.businessId))}</p>
          <p>${escapeHTML(details.join(" • "))}</p>
          ${record.description ? `<p>${escapeHTML(record.description)}</p>` : ""}
          ${record.notes ? `<p>${escapeHTML(record.notes)}</p>` : ""}
        </div>

        <div class="record-actions">
          <button data-edit="${type}" data-id="${escapeHTML(record.id)}">Edit</button>
          <button data-delete="${type}" data-id="${escapeHTML(record.id)}">Delete</button>
        </div>
      </article>
    `;
  }


  /* ============================================================
     FINANCES
     ============================================================ */

  function renderFinances() {
    const records = scopedRecords("finances");

    const revenueKES = records
      .filter(item => item.type === "Revenue" && item.currency === "KES")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const expensesKES = records
      .filter(item => item.type === "Expense" && item.currency === "KES")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const revenueUSD = records
      .filter(item => item.type === "Revenue" && item.currency === "USD")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const expensesUSD = records
      .filter(item => item.type === "Expense" && item.currency === "USD")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const recent = records.slice().reverse();

    return `
      ${pageIntro("Business Finances", "Track your capital, revenue, expenses and profit without mixing currencies.")}

      <section class="panel" style="margin-bottom:18px">
        ${businessSelector()}
      </section>

      <div class="stat-grid">
        ${statCard("↗", "KES REVENUE", money(revenueKES), "Recorded income")}
        ${statCard("↘", "KES EXPENSES", money(expensesKES), "Recorded spending")}
        ${statCard("♡", "KES PROFIT", money(revenueKES - expensesKES), "Revenue less expenses")}
        ${statCard("◈", "USD PROFIT", money(revenueUSD - expensesUSD, "USD"), "Revenue less expenses")}
      </div>

      <div class="finance-grid" style="margin-top:18px">
        <section class="chart-card">
          <h3>Financial Performance</h3>
          <div class="chart-container">
            <canvas id="finance-chart"></canvas>
          </div>
        </section>

        <section class="chart-card">
          <h3>Currency Overview</h3>
          <div class="currency-stat">
            <div class="currency-line">
              <span>USD Revenue</span>
              <strong>${escapeHTML(money(revenueUSD, "USD"))}</strong>
            </div>
            <div class="currency-line">
              <span>USD Expenses</span>
              <strong>${escapeHTML(money(expensesUSD, "USD"))}</strong>
            </div>
            <div class="currency-line">
              <span>KES Net Position</span>
              <strong>${escapeHTML(money(revenueKES - expensesKES))}</strong>
            </div>
          </div>
          <p style="color:var(--muted);font-size:10px;line-height:1.7">
            KES and USD are displayed separately. No exchange-rate conversion is applied.
          </p>
        </section>
      </div>

      <section class="form-card" style="margin-top:20px">
        <h3>Add Financial Transaction</h3>

        <form id="finance-form">
          <div class="form-grid">
            ${recordBusinessField()}

            <div class="field">
              <label>TRANSACTION TYPE</label>
              <select name="type" required>
                <option>Revenue</option>
                <option>Expense</option>
                <option>Capital</option>
              </select>
            </div>

            <div class="field">
              <label>DESCRIPTION</label>
              <input name="name" required placeholder="e.g. Product sale, stock purchase">
            </div>

            <div class="field">
              <label>AMOUNT</label>
              <input name="amount" type="number" min="0" step="any" required>
            </div>

            <div class="field">
              <label>CURRENCY</label>
              <select name="currency">
                <option>KES</option>
                <option>USD</option>
              </select>
            </div>

            <div class="field">
              <label>DATE</label>
              <input name="date" type="date" value="${today}">
            </div>

            <div class="field">
              <label>NOTES</label>
              <input name="notes" placeholder="Optional details">
            </div>
          </div>

          <div class="form-actions">
            <button class="action-btn" type="submit">Save transaction</button>
          </div>
        </form>
      </section>

      ${pageIntro("Transaction History", "Your saved financial records.")}

      <section class="panel">
        ${recent.length ? `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Business</th>
                  <th>Description</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${recent.map(record => `
                  <tr>
                    <td>${formatDate(record.date)}</td>
                    <td>${escapeHTML(businessName(record.businessId))}</td>
                    <td>${escapeHTML(record.name)}</td>
                    <td>${escapeHTML(record.type)}</td>
                    <td>${escapeHTML(money(record.amount, record.currency))}</td>
                    <td>
                      <button class="action-btn danger" data-delete="finances" data-id="${escapeHTML(record.id)}">
                        Delete
                      </button>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        ` : emptyState("No transactions yet", "Add your first transaction to begin tracking your business finances.")}
      </section>
    `;
  }

  function drawFinanceChart() {
    const canvas = $("finance-chart");

    if (!canvas || typeof Chart === "undefined") return;

    const records = scopedRecords("finances");

    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

      months.push({
        key: date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0"),
        label: date.toLocaleDateString("en", { month: "short" }),
        revenue: 0,
        expenses: 0
      });
    }

    records.forEach(record => {
      if (record.currency !== "KES" || !record.date) return;

      const key = record.date.slice(0, 7);
      const month = months.find(item => item.key === key);

      if (!month) return;

      if (record.type === "Revenue") {
        month.revenue += Number(record.amount || 0);
      }

      if (record.type === "Expense") {
        month.expenses += Number(record.amount || 0);
      }
    });

    activeChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: months.map(item => item.label),
        datasets: [
          {
            label: "Revenue (KES)",
            data: months.map(item => item.revenue),
            backgroundColor: "rgba(100, 143, 195, 0.75)",
            borderRadius: 7
          },
          {
            label: "Expenses (KES)",
            data: months.map(item => item.expenses),
            backgroundColor: "rgba(180, 195, 216, 0.85)",
            borderRadius: 7
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: "#526782",
              font: { family: "DM Sans", size: 10 }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#77869b" }
          },
          y: {
            beginAtZero: true,
            ticks: {
              color: "#77869b",
              callback: value => "KES " + Number(value).toLocaleString()
            }
          }
        }
      }
    });
  }


  /* ============================================================
     CEO JOURNAL
     ============================================================ */

  function renderJournal() {
    const entries = scopedRecords("journal").slice().reverse();

    return `
      ${pageIntro("CEO Journal", "A private space for your business decisions, lessons and reflections.")}

      <section class="journal-card">
        <h3 style="font:600 28px var(--serif);color:var(--navy)">
          Dear Future Businesswoman... ♡
        </h3>

        <form id="journal-form">
          ${recordBusinessField()}

          <div class="field" style="margin-top:14px">
            <label>ENTRY TITLE</label>
            <input name="name" required placeholder="Give today's reflection a title">
          </div>

          <div class="field" style="margin-top:14px">
            <label>YOUR THOUGHTS</label>
            <textarea name="content" required placeholder="Write about your decisions, challenges, lessons, dreams or victories..."></textarea>
          </div>

          <div class="form-actions">
            <button class="action-btn" type="submit">Save journal entry ♡</button>
          </div>
        </form>
      </section>

      ${pageIntro("Your Reflections", "Your journey, preserved one entry at a time.")}

      <section class="panel">
        ${entries.length ? `
          <div class="record-list">
            ${entries.map(entry => `
              <article class="record-item">
                <div>
                  <h4>${escapeHTML(entry.name)}</h4>
                  <p>${formatDate(entry.created?.slice(0, 10))} · ${escapeHTML(businessName(entry.businessId))}</p>
                  <p>${escapeHTML(entry.content)}</p>
                </div>
                <div class="record-actions">
                  <button data-delete="journal" data-id="${escapeHTML(entry.id)}">Delete</button>
                </div>
              </article>
            `).join("")}
          </div>
        ` : emptyState("Your story starts here", "Write your first CEO journal entry.", "✎")}
      </section>
    `;
  }


  /* ============================================================
     FORM SUBMISSION
     ============================================================ */

  function formObject(form) {
    return Object.fromEntries(new FormData(form).entries());
  }

  function handlePageSubmit(event) {
    const form = event.target;

    if (!form.matches("form")) return;

    event.preventDefault();

    const values = formObject(form);

    if (form.id === "business-form") {
      const business = {
        id: uid(),
        name: values.name.trim(),
        category: values.category.trim(),
        description: values.description.trim(),
        status: values.status,
        currency: values.currency,
        created: new Date().toISOString()
      };

      if (!business.name) return;

      data.businesses.push(business);
      saveData();
      renderPage();
      notify("Your new business has joined the empire. ♔");
      return;
    }

    if (form.id === "priority-form") {
      addRecord("priorities", {
        name: values.name.trim(),
        businessId: selectedBusinessRecord()
      });

      renderPage();
      notify("Priority saved.");
      return;
    }

    if (form.id === "affirmation-form") {
      data.settings.affirmation = values.affirmation.trim();
      saveData();
      notify("Your CEO affirmation has been saved. ♡");
      return;
    }

    if (form.id === "finance-form") {
      addRecord("finances", {
        ...values,
        amount: Number(values.amount || 0),
        businessId: values.businessId
      });

      renderPage();
      drawFinanceChart();
      notify("Financial transaction saved.");
      return;
    }

    if (form.id === "journal-form") {
      addRecord("journal", {
        ...values,
        businessId: values.businessId
      });

      renderPage();
      notify("Journal entry saved. ♡");
      return;
    }

    if (form.id === "record-form") {
      const type = form.dataset.type;
      const recordId = values.recordId;

      delete values.recordId;

      if (recordId) {
        updateRecord(type, recordId, values);
        editingRecord = null;
        notify("Record updated.");
      } else {
        addRecord(type, values);
        notify("Record saved.");
      }

      renderPage();
      return;
    }
  }


  /* ============================================================
     CLICK ACTIONS
     ============================================================ */

  function handlePageClick(event) {
    const target = event.target.closest("button");

    if (!target) return;

    if (target.dataset.delete) {
      deleteRecord(target.dataset.delete, target.dataset.id);
      return;
    }

    if (target.dataset.edit) {
      editRecord(target.dataset.edit, target.dataset.id);
      return;
    }

    if (target.dataset.cancelEdit !== undefined) {
      editingRecord = null;
      renderPage();
      return;
    }

    if (target.dataset.selectBusiness) {
      selectedBusiness = target.dataset.selectBusiness;
      data.settings.selectedBusiness = selectedBusiness;
      saveData();
      navigate("finances");
      return;
    }

    if (target.dataset.openBusiness) {
      selectedBusiness = target.dataset.openBusiness;
      data.settings.selectedBusiness = selectedBusiness;
      saveData();
      navigate("finances");
      return;
    }

    if (target.dataset.deleteBusiness) {
      deleteBusiness(target.dataset.deleteBusiness);
      return;
    }

    if (target.dataset.editBusiness) {
      editBusiness(target.dataset.editBusiness);
    }
  }


  function editRecord(type, id) {
    const record = (data.records[type] || []).find(item => item.id === id);

    if (!record) return;

    if (type === "finances" || type === "journal") {
      notify("This record type currently supports deletion and new entries only.");
      return;
    }

    const form = $("record-form");

    if (!form) return;

    const config = recordConfig[type];

    if (!config) return;

    editingRecord = id;

    Object.entries(record).forEach(([key, value]) => {
      const input = form.elements.namedItem(key);

      if (input && !["recordId"].includes(key)) {
        input.value = value ?? "";
      }
    });

    form.elements.recordId.value = id;

    $("record-form-title").textContent = "Edit " + config.singular;

    const cancelButton = form.querySelector("[data-cancel-edit]");

    if (cancelButton) cancelButton.hidden = false;

    form.scrollIntoView({ behavior: "smooth", block: "center" });
  }


  function deleteBusiness(id) {
    if (["ladies-haven", "property-real-estate"].includes(id)) {
      notify("Your two original ventures cannot be deleted from this portfolio.");
      return;
    }

    const hasRecords = Object.values(data.records).some(records =>
      records.some(record => record.businessId === id)
    );

    if (hasRecords) {
      notify("This business has records. Archive it by changing its status instead of deleting it.");
      return;
    }

    if (!confirm("Remove this business from your portfolio?")) return;

    data.businesses = data.businesses.filter(item => item.id !== id);

    if (selectedBusiness === id) selectedBusiness = "all";

    saveData();
    renderPage();
    notify("Business removed.");
  }


  function editBusiness(id) {
    const business = getBusiness(id);

    if (!business) return;

    const name = prompt("Business name:", business.name);
    if (name === null) return;

    const category = prompt("Business category:", business.category || "");
    if (category === null) return;

    const status = prompt(
      "Business status (Business Idea, In Development, Active, On Hold, Long-Term Vision):",
      business.status
    );

    if (status === null) return;

    business.name = name.trim() || business.name;
    business.category = category.trim();
    business.status = status.trim() || business.status;

    saveData();
    renderPage();
    notify("Business profile updated.");
  }


  /* ============================================================
     GLOBAL BUTTONS
     ============================================================ */

  $("export-data")?.addEventListener("click", () => {
    const content = JSON.stringify(data, null, 2);

    const blob = new Blob([content], {
      type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "my-ceo-era-backup-" + today + ".json";

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);

    notify("Your CEO Era backup has been exported.");
  });

  $("lock-button")?.addEventListener("click", () => {
    if (typeof window.ceoLock === "function") {
      window.ceoLock();
    } else {
      sessionStorage.removeItem("bloomCEOAuthenticated");
      location.reload();
    }
  });


  /* ============================================================
     STARTUP
     ============================================================ */

  function updateDate() {
    const label = $("today-label");

    if (!label) return;

    label.textContent = new Date().toLocaleDateString("en-KE", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function startApp() {
    if ($("app")?.hidden) return;

    selectedBusiness =
      data.settings.selectedBusiness || "all";

    updateDate();
    navigate("headquarters");
  }

  document.addEventListener("ceo:authenticated", startApp);

  document.addEventListener("DOMContentLoaded", () => {
    updateDate();

    if ($("app") && !$("app").hidden) {
      startApp();
    }
  });

  // Some browsers can finish authentication before this file
  // registers its event listener.
  if ($("app") && !$("app").hidden) {
    startApp();
  }

})();
