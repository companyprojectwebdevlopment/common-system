// ===============================
// SESSION HELPERS
// ===============================
function getTodayEndTime() {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return end.getTime();
}

function saveLoginSession(result) {
  const user = result.user;

  // Admin: browser/app close then  logout automatically, for security
  if (user.role === "admin") {
    sessionStorage.setItem("token", result.token);
    sessionStorage.setItem("user", JSON.stringify(user));
  } 
  
  // User: oneday onetime login, night 11:59  valid
  else {
    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("expiresAt", getTodayEndTime());
  }
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("expiresAt");

  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
}

function checkSessionExpiry() {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) return;

  if (user.role !== "admin") {
    const expiresAt = localStorage.getItem("expiresAt");

    if (expiresAt && Date.now() > Number(expiresAt)) {
      clearSession();
      alert("Session expired. Please login again.");
      window.location.href = "/login";
    }
  }
}

function redirectByRole(user) {
  if (user.role === "admin") {
    window.location.href = "/admin/dashboard";
  } else {
    window.location.href = "/user/dashboard";
  }
}

checkSessionExpiry();


// ===============================
// STEP 1: REGISTER → SEND OTP
// ===============================
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const registerData = {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      password: document.getElementById("password").value,
    };

    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registerData),
      });

      const result = await res.json();
      alert(result.message);

      if (result.success) {
        localStorage.setItem("registerData", JSON.stringify(registerData));
        window.location.href = "/verify-otp";
      }
    } catch (err) {
      alert("Register failed");
    }
  });
}


// ===============================
// STEP 2: VERIFY OTP PAGE → STORE OTP
// ===============================
const otpForm = document.getElementById("otpForm");

if (otpForm) {
  const saved = JSON.parse(localStorage.getItem("registerData"));

  if (saved?.email) {
    document.getElementById("otpEmail").value = saved.email;
  }

  otpForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const otpData = {
      email: document.getElementById("otpEmail").value,
      otp: document.getElementById("otp").value,
    };

    localStorage.setItem("otpData", JSON.stringify(otpData));
    window.location.href = "/setup-account";
  });
}


// ===============================
// STEP 3: SETUP ACCOUNT WIZARD
// ===============================
const setupWizardForm = document.getElementById("setupWizardForm");

if (setupWizardForm) {
  let currentStep = 1;

  const setupData = {
    role: "",
    platform: "",
    sub_platform: "",
  };

  const titles = {
    1: { title: "Select Role", desc: "Choose how you want to use this platform." },
    2: { title: "Select Platform", desc: "Choose the system category you want to use." },
    3: { title: "Select Sub Platform", desc: "Choose the exact type of organization." },
    4: { title: "Organization Setup", desc: "Create or join your organization." },
    5: { title: "Profile Details", desc: "Complete your profile details for future use." },
  };

  const subPlatforms = {
    healthcare: [
      { label: "Hospital", value: "hospital" },
      { label: "Clinic", value: "clinic" },
      { label: "Diagnostic Center", value: "diagnostic" },
    ],
    education: [
      { label: "School", value: "school" },
      { label: "College", value: "college" },
      { label: "Institute", value: "institute" },
    ],
  };

  const stepText = document.getElementById("stepText");
  const stepTitle = document.getElementById("stepTitle");
  const stepDesc = document.getElementById("stepDesc");
  const backBtn = document.getElementById("backBtn");
  const nextBtn = document.getElementById("nextBtn");
  const completeBtn = document.getElementById("completeBtn");

  const subPlatformSelect = document.getElementById("wizardSubPlatform");
  const organizationName = document.getElementById("organizationName");
  const joinCode = document.getElementById("joinCode");
  const adminOrgDetails = document.getElementById("adminOrgDetails");

  function renderStep() {
    document.querySelectorAll(".wizard-step").forEach((step) => {
      step.classList.remove("active");
    });

    document
      .querySelector(`.wizard-step[data-step="${currentStep}"]`)
      .classList.add("active");

    stepText.innerText = `Step ${currentStep} of 5`;
    stepTitle.innerText = titles[currentStep].title;
    stepDesc.innerText = titles[currentStep].desc;

    backBtn.style.display = currentStep === 1 ? "none" : "inline-flex";
    nextBtn.style.display = currentStep === 5 ? "none" : "inline-flex";
    completeBtn.style.display = currentStep === 5 ? "inline-flex" : "none";

    if (currentStep === 4) {
      if (setupData.role === "admin") {
        organizationName.style.display = "block";
        joinCode.style.display = "none";
        organizationName.required = true;
        joinCode.required = false;
      } else {
        organizationName.style.display = "none";
        joinCode.style.display = "block";
        organizationName.required = false;
        joinCode.required = true;
      }
    }

    if (currentStep === 5) {
      adminOrgDetails.style.display = setupData.role === "admin" ? "block" : "none";
    }
  }

  document.querySelectorAll("[data-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setupData.role = btn.dataset.role;

      document.querySelectorAll("[data-role]").forEach((b) => {
        b.classList.remove("selected");
      });

      btn.classList.add("selected");
    });
  });

  document.querySelectorAll("[data-platform]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setupData.platform = btn.dataset.platform;
      setupData.sub_platform = "";

      document.querySelectorAll("[data-platform]").forEach((b) => {
        b.classList.remove("selected");
      });

      btn.classList.add("selected");

      subPlatformSelect.innerHTML = `<option value="">Select Sub Platform</option>`;

      subPlatforms[setupData.platform].forEach((item) => {
        const option = document.createElement("option");
        option.value = item.value;
        option.innerText = item.label;
        subPlatformSelect.appendChild(option);
      });
    });
  });

  subPlatformSelect.addEventListener("change", () => {
    setupData.sub_platform = subPlatformSelect.value;
  });

  nextBtn.addEventListener("click", () => {
    if (currentStep === 1 && !setupData.role) return alert("Please select role");
    if (currentStep === 2 && !setupData.platform) return alert("Please select platform");
    if (currentStep === 3 && !setupData.sub_platform) return alert("Please select sub platform");

    if (currentStep === 4) {
      if (setupData.role === "admin" && !organizationName.value.trim()) {
        return alert("Please enter organization name");
      }

      if (setupData.role === "user" && !joinCode.value.trim()) {
        return alert("Please enter join code");
      }
    }

    currentStep++;
    renderStep();
  });

  backBtn.addEventListener("click", () => {
    currentStep--;
    renderStep();
  });

  setupWizardForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const otpData = JSON.parse(localStorage.getItem("otpData"));

    if (!otpData?.email || !otpData?.otp) {
      alert("OTP data missing. Please register again.");
      window.location.href = "/register";
      return;
    }

    const formData = new FormData();

    formData.append("email", otpData.email);
    formData.append("otp", otpData.otp);
    formData.append("role", setupData.role);
    formData.append("platform", setupData.platform);
    formData.append("sub_platform", setupData.sub_platform);

    formData.append("organizationName", organizationName.value);
    formData.append("joinCode", joinCode.value);

    formData.append("phone", document.getElementById("phone").value);
    formData.append("designation", document.getElementById("designation").value);
    formData.append("address", document.getElementById("address").value);

    formData.append("orgEmail", document.getElementById("orgEmail").value);
    formData.append("orgPhone", document.getElementById("orgPhone").value);
    formData.append("orgAddress", document.getElementById("orgAddress").value);

    const imageFile = document.getElementById("image").files[0];
    const logoFile = document.getElementById("logo").files[0];

    if (imageFile) formData.append("image", imageFile);
    if (logoFile) formData.append("logo", logoFile);

    try {
      const res = await fetch("/api/v1/auth/verify-otp", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();
      alert(result.message);

      if (result.success) {
        if (result.orgCode) {
          alert("Your Organization Code: " + result.orgCode);
        }

        localStorage.removeItem("registerData");
        localStorage.removeItem("otpData");

        saveLoginSession(result);
        redirectByRole(result.user);
      }
    } catch (err) {
      alert("Setup failed");
    }
  });

  renderStep();
}


// ===============================
// STEP 4: LOGIN
// ===============================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const loginData = {
      email: document.getElementById("loginEmail").value,
      password: document.getElementById("loginPassword").value,
    };

    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const result = await res.json();

      if (!result.success) {
        return alert(result.message || "Account not found. Please create an account.");
      }

      saveLoginSession(result);
      redirectByRole(result.user);
    } catch (err) {
      alert("Login failed");
    }
  });
}

// ===============================
// DASHBOARD PROTECTION
// ===============================
function getCurrentToken() {
  return sessionStorage.getItem("token") || localStorage.getItem("token");
}

function getCurrentUser() {
  const sessionUser = sessionStorage.getItem("user");
  const localUser = localStorage.getItem("user");

  return JSON.parse(sessionUser || localUser || "null");
}

function protectDashboard() {
  const path = window.location.pathname;

  if (path.includes("/admin") || path.includes("/user")) {
    const token = getCurrentToken();
    const user = getCurrentUser();

    if (!token || !user) {
      window.location.href = "/login";
      return;
    }

    if (path.includes("/admin") && user.role !== "admin") {
      window.location.href = "/login";
      return;
    }

    if (path.includes("/user") && user.role !== "user") {
      window.location.href = "/login";
      return;
    }

    const adminInfo = document.getElementById("adminInfo");
    const userInfo = document.getElementById("userInfo");

    if (adminInfo) {
      adminInfo.innerHTML = `
        <p><b>Name:</b> ${user.name}</p>
        <p><b>Role:</b> ${user.role}</p>
        <p><b>Platform:</b> ${user.platform}</p>
        <p><b>Organization ID:</b> ${user.organization_id}</p>
      `;
    }

    if (userInfo) {
      userInfo.innerHTML = `
        <p><b>Name:</b> ${user.name}</p>
        <p><b>Role:</b> ${user.role}</p>
        <p><b>Platform:</b> ${user.platform}</p>
        <p><b>Organization ID:</b> ${user.organization_id}</p>
      `;
    }
  }
}

function logout() {
  clearSession();
  window.location.href = "/login";
}

protectDashboard();