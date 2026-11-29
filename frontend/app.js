const API_BASE = "http://localhost:8080/api/v1";

const CATALOGO_VEHICULOS = {
  Toyota: ["Yaris", "Corolla", "Hilux", "RAV4", "Etios", "Avanza"],
  Hyundai: ["Accent", "Elantra", "Tucson", "Creta", "i10"],
  Kia: ["Rio", "Soluto", "Cerato", "Sportage", "Picanto"],
  Nissan: ["Versa", "Sentra", "Kicks", "Qashqai", "Frontier"],
  Mazda: ["Mazda 2", "Mazda 3", "CX-3", "CX-5"],
  Suzuki: ["Swift", "Baleno", "Vitara", "Alto"],
  Chevrolet: ["Sail", "Onix", "Tracker", "Captiva"],
  Volkswagen: ["Gol", "Polo", "Virtus", "T-Cross"],
  Honda: ["Civic", "City", "HR-V", "CR-V"],
  Tesla: ["Model 3", "Model Y", "Model S"]
};

let state = {
  selectedRole: "PASAJERO",
  selectedColor: "Blanco",
  pendingEmail: "",
  user: JSON.parse(localStorage.getItem("yallego_user") || "null"),
  vehicle: JSON.parse(localStorage.getItem("yallego_vehicle") || "null")
};

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3000);
}

function showAlert(elId, msg) {
  const el = document.getElementById(elId);
  el.textContent = msg;
  el.classList.remove("hidden");
}

function hideAlert(elId) {
  document.getElementById(elId).classList.add("hidden");
}

document.addEventListener("DOMContentLoaded", () => {
  if (state.user) {
    renderProfile();
    showScreen("view-profile");
  } else {
    showScreen("view-login");
  }

  // Navegación entre pantallas de autenticación
  document.getElementById("link-go-register").addEventListener("click", e => {
    e.preventDefault();
    hideAlert("login-alert");
    showScreen("view-register");
  });

  document.getElementById("link-go-login").addEventListener("click", e => {
    e.preventDefault();
    hideAlert("register-alert");
    showScreen("view-login");
  });

  document.getElementById("btn-back-login").addEventListener("click", () => showScreen("view-login"));
  document.getElementById("btn-back-register").addEventListener("click", () => showScreen("view-register"));

  document.getElementById("link-forgot").addEventListener("click", e => {
    e.preventDefault();
    showToast("Funcionalidad disponible en el siguiente sprint");
  });

  // Selección de rol en Registro
  document.querySelectorAll("#role-pills .pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#role-pills .pill").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      state.selectedRole = btn.dataset.role;
    });
  });

  // Validación en tiempo real de confirmación de contraseña
  const regPass = document.getElementById("reg-password");
  const regConfirm = document.getElementById("reg-confirm");
  const confirmErr = document.getElementById("confirm-error");

  function checkPasswordsMatch() {
    if (regConfirm.value && regPass.value !== regConfirm.value) {
      regConfirm.classList.add("input-error");
      confirmErr.classList.remove("hidden");
      return false;
    } else {
      regConfirm.classList.remove("input-error");
      confirmErr.classList.add("hidden");
      return true;
    }
  }
  regPass.addEventListener("input", checkPasswordsMatch);
  regConfirm.addEventListener("input", checkPasswordsMatch);

  // ==================== 1. REGISTRO ====================
  document.getElementById("form-register").addEventListener("submit", async e => {
    e.preventDefault();
    hideAlert("register-alert");

    const nombres = document.getElementById("reg-nombres").value.trim();
    const correo = document.getElementById("reg-correo").value.trim().toLowerCase();
    const password = regPass.value;
    const aceptaTerminos = document.getElementById("reg-terms").checked;

    if (!nombres || !correo || !password) {
      return showAlert("register-alert", "Completa todos los campos obligatorios.");
    }
    if (!correo.endsWith("@aloe.ulima.edu.pe")) {
      return showAlert("register-alert", "El correo debe pertenecer a @aloe.ulima.edu.pe.");
    }
    if (!checkPasswordsMatch()) {
      return showAlert("register-alert", "Las contraseñas no coinciden.");
    }
    if (!aceptaTerminos) {
      return showAlert("register-alert", "Debes aceptar los términos y la política de privacidad.");
    }

    const rolBackend = state.selectedRole === "PASAJERO" ? "PASAJERO" : "CONDUCTOR";

    try {
      const res = await fetch(`${API_BASE}/auth/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo,
          password,
          rol: rolBackend,
          aceptaTerminos
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return showAlert("register-alert", data.error || data.mensaje || "Error al registrar usuario.");
      }

      state.pendingEmail = correo;
      localStorage.setItem(`yallego_name_${correo}`, nombres);
      localStorage.setItem(`yallego_role_${correo}`, formatRoleLabel(state.selectedRole));
      document.getElementById("verify-email-label").textContent = correo;

      const devCode = data.codigoVerificacion || data.codigo || data.codigoDemo;
      if (devCode) {
        const devBox = document.getElementById("verify-dev-code");
        devBox.textContent = `Código generado: ${devCode}`;
        devBox.classList.remove("hidden");
      }

      showScreen("view-verify");
    } catch (err) {
      showAlert("register-alert", "No se pudo conectar con el servidor (puerto 8080).");
    }
  });

  // ==================== 2. VERIFICAR CORREO ====================
  document.getElementById("form-verify").addEventListener("submit", async e => {
    e.preventDefault();
    hideAlert("verify-alert");

    const codigo = document.getElementById("verify-code").value.trim();
    if (codigo.length !== 6) {
      return showAlert("verify-alert", "Ingresa el código de 6 dígitos.");
    }

    try {
      const res = await fetch(`${API_BASE}/auth/verificar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: state.pendingEmail,
          codigo
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return showAlert("verify-alert", data.error || data.mensaje || "Código incorrecto.");
      }

      showToast("Cuenta verificada. Ya puedes iniciar sesión.");
      document.getElementById("login-correo").value = state.pendingEmail;
      showScreen("view-login");
    } catch (err) {
      showAlert("verify-alert", "Error de conexión con el backend.");
    }
  });

  // ==================== 3. INICIAR SESIÓN ====================
  document.getElementById("form-login").addEventListener("submit", async e => {
    e.preventDefault();
    hideAlert("login-alert");
    const passInput = document.getElementById("login-password");
    passInput.classList.remove("input-error");

    const correo = document.getElementById("login-correo").value.trim().toLowerCase();
    const password = passInput.value;

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo,
          password
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        passInput.classList.add("input-error");
        return showAlert("login-alert", data.error || data.mensaje || "Correo o contraseña incorrectos.");
      }

      const token = data.token || data.tokenSesion || "";
      const savedName = localStorage.getItem(`yallego_name_${correo}`);
      const savedRole = localStorage.getItem(`yallego_role_${correo}`);

      state.user = {
        nombre: data.nombreCompleto || savedName || correo.split("@")[0],
        correo: data.correo || correo,
        rol: savedRole || formatRoleLabel(data.rol || "CONDUCTOR"),
        token
      };

      localStorage.setItem("yallego_user", JSON.stringify(state.user));

      // Cargar vehículo existente si el conductor ya registró uno
      if (token) {
        try {
          const vehRes = await fetch(`${API_BASE}/vehiculos/mios`, {
            headers: { "X-Auth-Token": token }
          });
          if (vehRes.ok) {
            const lista = await vehRes.json();
            if (Array.isArray(lista) && lista.length > 0) {
              state.vehicle = lista[lista.length - 1];
              localStorage.setItem("yallego_vehicle", JSON.stringify(state.vehicle));
            }
          }
        } catch (_) {}
      }

      renderProfile();
      showScreen("view-profile");
    } catch (err) {
      showAlert("login-alert", "No se pudo conectar con el servidor en localhost:8080.");
    }
  });

  // Abrir pantalla de vehículo desde Perfil
  document.getElementById("btn-open-vehicle").addEventListener("click", () => {
    showScreen("view-vehicle");
  });

  document.getElementById("btn-back-profile").addEventListener("click", () => {
    showScreen("view-profile");
  });

  const brandInput = document.getElementById("veh-marca");
  const brandDropdown = document.getElementById("brand-dropdown");
  const modelSelect = document.getElementById("veh-modelo");

  function setVehicleModels(brand) {
    const models = CATALOGO_VEHICULOS[brand] || [];
    modelSelect.replaceChildren(new Option(models.length ? "Selecciona un modelo" : "Selecciona una marca primero", ""));
    models.forEach(model => modelSelect.add(new Option(model, model)));
  }

  function hideBrandDropdown() {
    brandDropdown.classList.add("hidden");
    brandDropdown.replaceChildren();
  }

  brandInput.addEventListener("input", () => {
    const query = brandInput.value.trim().toLowerCase();
    const matches = Object.keys(CATALOGO_VEHICULOS)
      .filter(brand => brand.toLowerCase().includes(query));

    setVehicleModels(CATALOGO_VEHICULOS[brandInput.value.trim()] ? brandInput.value.trim() : "");
    hideBrandDropdown();
    if (!query || matches.length === 0) return;

    matches.forEach(brand => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "brand-item";
      option.dataset.brand = brand;

      const dot = document.createElement("span");
      dot.className = "brand-dot";
      const title = document.createElement("span");
      title.className = "brand-item-title";
      title.textContent = brand;

      option.append(dot, title);
      brandDropdown.append(option);
    });
    brandDropdown.classList.remove("hidden");
  });

  brandDropdown.addEventListener("click", event => {
    const option = event.target.closest("[data-brand]");
    if (!option) return;

    brandInput.value = option.dataset.brand;
    setVehicleModels(option.dataset.brand);
    hideBrandDropdown();
  });

  document.addEventListener("click", event => {
    if (!event.target.closest(".brand-autocomplete-wrapper")) hideBrandDropdown();
  });

  document.querySelectorAll("#color-picker .color-option").forEach(option => {
    option.addEventListener("click", () => {
      document.querySelectorAll("#color-picker .color-option").forEach(color => color.classList.remove("active"));
      option.classList.add("active");
      state.selectedColor = option.dataset.color;
    });
  });

  document.getElementById("form-vehicle").addEventListener("submit", async event => {
    event.preventDefault();
    hideAlert("vehicle-alert");

    if (!state.user || !state.user.token) {
      return showAlert("vehicle-alert", "Inicia sesión nuevamente para registrar un vehículo.");
    }

    const vehicle = {
      marca: brandInput.value.trim(),
      modelo: modelSelect.value,
      placa: document.getElementById("veh-placa").value.trim(),
      color: state.selectedColor
    };

    try {
      const response = await fetch(`${API_BASE}/vehiculos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Auth-Token": state.user.token
        },
        body: JSON.stringify(vehicle)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        return showAlert("vehicle-alert", data.error || data.mensaje || "Error al registrar el vehículo.");
      }

      state.vehicle = data.vehiculo || vehicle;
      localStorage.setItem("yallego_vehicle", JSON.stringify(state.vehicle));
      renderProfile();
      showScreen("view-profile");
      showToast(data.mensaje || "Vehículo registrado correctamente.");
    } catch (error) {
      showAlert("vehicle-alert", "No se pudo conectar con el servidor.");
    }
  });

  document.getElementById("btn-open-logout-modal").addEventListener("click", () => {
    document.getElementById("logout-modal").classList.remove("hidden");
  });

  document.getElementById("btn-cancel-logout").addEventListener("click", () => {
    document.getElementById("logout-modal").classList.add("hidden");
  });

  document.getElementById("btn-confirm-logout").addEventListener("click", async () => {
    const token = state.user && state.user.token;
    if (token) {
      try {
        await fetch(`${API_BASE}/auth/logout`, {
          method: "POST",
          headers: { "X-Auth-Token": token }
        });
      } catch (error) {
        showToast("No se pudo cerrar la sesión en el servidor.");
      }
    }

    state.user = null;
    state.vehicle = null;
    localStorage.removeItem("yallego_user");
    localStorage.removeItem("yallego_vehicle");
    document.getElementById("logout-modal").classList.add("hidden");
    showScreen("view-login");
  });

  document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", () => {
      if (item.dataset.tab !== "perfil") {
        showToast("Funcionalidad disponible en el siguiente sprint");
      }
    });
  });
});

function formatRoleLabel(role) {
  const normalizedRole = String(role || "").toUpperCase();
  if (normalizedRole === "PASAJERO") return "Pasajero";
  if (normalizedRole === "CONDUCTOR") return "Conductor";
  if (normalizedRole === "AMBOS") return "Ambos";
  return "Pasajero";
}

function renderProfile() {
  if (!state.user) return;

  const name = state.user.nombre || state.user.correo.split("@")[0];
  document.getElementById("profile-name").textContent = name;
  document.getElementById("profile-email").textContent = state.user.correo;
  document.getElementById("profile-role-badge").textContent = state.user.rol || "Pasajero";
  document.getElementById("profile-initials").textContent = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join("") || "YL";

  const vehicleText = state.vehicle
    ? `${state.vehicle.marca} ${state.vehicle.modelo} · ${state.vehicle.placa}`
    : "Registrar vehículo ›";
  document.getElementById("profile-vehicle-text").textContent = vehicleText;
}