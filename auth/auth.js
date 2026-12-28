const roles = {
  patient: {
    title: "Patient Login",
    subtitle: "Book real-time slots, manage refunds & view your token #",
    idLabel: "Mobile Number (WhatsApp) or Email",
    idPlaceholder: "e.g. +91 98765 43210",
    pwLabel: "Password or OTP",
    submit: "Sign In to Patient Portal",
    alt: "Continue via WhatsApp Bot",
    target: "../patient-portal/index.html",
    altTarget: "../whatsapp-bot/index.html"
  },
  emergency: {
    title: "Emergency & Ambulance Login",
    subtitle: "Emergency bed allotment & nearby ambulance dispatch",
    idLabel: "Hospital / Unit ID or Mobile",
    idPlaceholder: "e.g. AMB-104 or +91...",
    pwLabel: "Security PIN / Password",
    submit: "Access Emergency Dispatch",
    alt: "Request Instant Ambulance",
    target: "../emergency-ambulance/index.html",
    altTarget: "../emergency-ambulance/index.html"
  },
  admin: {
    title: "Reception & n8n Dashboard",
    subtitle: "Manage automation workflows, tokens & patient follow-ups",
    idLabel: "Staff Email / Admin ID",
    idPlaceholder: "e.g. reception@hospital.org",
    pwLabel: "Admin Password",
    submit: "Sign In to Dashboard",
    alt: "Single Sign-On (SSO)",
    target: "../n8n-reception-dashboard/index.html",
    altTarget: "../n8n-reception-dashboard/index.html"
  }
};

const tabs = document.querySelectorAll(".role-tab");
const statusMsg = document.getElementById("statusMsg");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");

    const data = roles[tab.dataset.role];
    document.getElementById("formTitle").textContent = data.title;
    document.getElementById("formSubtitle").textContent = data.subtitle;
    document.getElementById("identifierLabel").textContent = data.idLabel;
    document.getElementById("identifier").placeholder = data.idPlaceholder;
    document.getElementById("passwordLabel").textContent = data.pwLabel;
    document.getElementById("submitBtn").textContent = data.submit;
    document.getElementById("altBtn").textContent = data.alt;
    statusMsg.style.display = "none";
  });
});

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const activeRole = document.querySelector(".role-tab.active").dataset.role;
  const data = roles[activeRole];
  statusMsg.style.display = "block";
  statusMsg.innerHTML = `Demo: Logged in to the <b>${activeRole}</b> portal. <a href="${data.target}" style="color:#2c6631;font-weight:700;text-decoration:underline;">Open module →</a>`;
});

document.getElementById("altBtn").addEventListener("click", () => {
  const activeRole = document.querySelector(".role-tab.active").dataset.role;
  const data = roles[activeRole];
  const text = document.getElementById("altBtn").textContent;
  statusMsg.style.display = "block";
  statusMsg.innerHTML = `Demo: Triggered "${text}". <a href="${data.altTarget}" style="color:#2c6631;font-weight:700;text-decoration:underline;">Continue →</a>`;
});
