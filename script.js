const header = document.querySelector("#siteHeader");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primaryNav");
const carousel = document.querySelector("[data-carousel]");
const orderForm = document.querySelector("#orderForm");
const tyreSelect = document.querySelector("#tyreSelect");
const quantitySelect = document.querySelector("#quantity");
const serviceInputs = [...document.querySelectorAll("input[name='services']")];
const carBrand = document.querySelector("#carBrand");
const otherBrandField = document.querySelector("#otherBrandField");
const otherBrand = document.querySelector("#otherBrand");
const carModel = document.querySelector("#carModel");
const formStatus = document.querySelector("#formStatus");
const gatewayModal = document.querySelector("#gatewayModal");
const gatewayRef = document.querySelector("#gatewayRef");
const gatewayAmount = document.querySelector("#gatewayAmount");
const confirmPayment = document.querySelector("#confirmPayment");
const cancelGateway = document.querySelector("#cancelGateway");
const confirmationCard = document.querySelector("#confirmationCard");
const traceInput = document.querySelector("#traceInput");
const traceButton = document.querySelector("#traceButton");
const traceResult = document.querySelector("#traceResult");
const ordersKey = "ahmadTyresOrders";
let pendingOrder = null;

const serviceOptions = {
  "tyre-replacement": { name: "Tyre Replacement", price: 80 },
  "wheel-alignment": { name: "Wheel Alignment", price: 55 },
  "wheel-balancing": { name: "Wheel Balancing", price: 35 },
  "brake-inspection": { name: "Brake Inspection", price: 25 },
  "battery-check": { name: "Battery Check", price: 20 },
  "nitrogen-fill": { name: "Nitrogen Fill", price: 18 }
};

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

menuToggle.addEventListener("click", () => {
  const isOpen = primaryNav.classList.toggle("is-open");
  header.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  document.body.style.overflow = isOpen ? "hidden" : "";
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    primaryNav.classList.remove("is-open");
    header.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    document.body.style.overflow = "";
  }
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const scrollCarousel = (direction) => {
  if (!carousel) return;
  const card = carousel.querySelector(".tyre-card");
  const distance = card ? card.offsetWidth + 18 : 340;
  carousel.scrollBy({ left: direction * distance, behavior: "smooth" });
};

document.querySelector("[data-carousel-prev]").addEventListener("click", () => scrollCarousel(-1));
document.querySelector("[data-carousel-next]").addEventListener("click", () => scrollCarousel(1));

let isDragging = false;
let startX = 0;
let scrollStart = 0;

carousel.addEventListener("pointerdown", (event) => {
  isDragging = true;
  startX = event.clientX;
  scrollStart = carousel.scrollLeft;
  carousel.classList.add("is-dragging");
  carousel.setPointerCapture(event.pointerId);
});

carousel.addEventListener("pointermove", (event) => {
  if (!isDragging) return;
  const delta = event.clientX - startX;
  carousel.scrollLeft = scrollStart - delta;
});

const stopDragging = () => {
  isDragging = false;
  carousel.classList.remove("is-dragging");
};

carousel.addEventListener("pointerup", stopDragging);
carousel.addEventListener("pointercancel", stopDragging);
carousel.addEventListener("mouseleave", stopDragging);

window.addEventListener("scroll", () => {
  const heroShell = document.querySelector(".hero-shell");
  if (!heroShell || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const offset = Math.min(window.scrollY * 0.08, 28);
  heroShell.style.setProperty("--parallax", `${offset}px`);
}, { passive: true });

const parseTyre = (value) => {
  const [brand, model, size, price] = value.split("|");
  return { brand, model, size, price: Number(price) };
};

const escapeHtml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

const formatMoney = (amount) => `RM${amount.toLocaleString("en-MY")}`;

const calculateOrder = () => {
  const tyre = parseTyre(tyreSelect.value);
  const services = serviceInputs
    .filter((input) => input.checked)
    .map((input) => serviceOptions[input.value]);
  const quantity = Number(quantitySelect.value);
  const serviceTotal = services.reduce((sum, service) => sum + service.price, 0);
  const total = tyre.price * quantity + serviceTotal;
  return { tyre, services, quantity, serviceTotal, total };
};

const updateSummary = () => {
  const order = calculateOrder();
  document.querySelector("#summaryTyre").textContent = `${order.tyre.brand} ${order.tyre.model}`;
  document.querySelector("#summarySize").textContent = order.tyre.size;
  document.querySelector("#summaryQty").textContent = `${order.quantity} tyres`;
  document.querySelector("#summaryServices").textContent = order.services.length
    ? order.services.map((service) => service.name).join(", ")
    : "No service selected";
  document.querySelector("#summaryServiceTotal").textContent = formatMoney(order.serviceTotal);
  document.querySelector("#summaryTotal").textContent = formatMoney(order.total);
};

const loadOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(ordersKey)) || [];
  } catch {
    return [];
  }
};

const saveOrder = (order) => {
  const orders = loadOrders();
  orders.unshift(order);
  localStorage.setItem(ordersKey, JSON.stringify(orders.slice(0, 30)));
};

const makeOrderNumber = () => {
  const date = new Date();
  const stamp = date.toISOString().slice(0, 10).replaceAll("-", "");
  const random = Math.floor(1000 + Math.random() * 9000);
  return `AT-${stamp}-${random}`;
};

const makeGatewayReference = () => {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PG-AHMAD-${random}`;
};

const setMinAppointmentDate = () => {
  const input = document.querySelector("#appointmentDate");
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  input.min = tomorrow.toISOString().slice(0, 10);
  input.value = input.min;
};

const clearValidation = () => {
  orderForm.querySelectorAll("[aria-invalid='true']").forEach((field) => {
    field.removeAttribute("aria-invalid");
  });
};

const validateOrderForm = () => {
  clearValidation();
  const requiredFields = [...orderForm.querySelectorAll("[required]")];
  const invalid = requiredFields.filter((field) => !field.value.trim());
  const email = document.querySelector("#buyerEmail");
  const selectedServices = serviceInputs.filter((input) => input.checked);
  if (email.value && !email.validity.valid) invalid.push(email);
  if (carBrand.value === "Other" && !otherBrand.value.trim()) invalid.push(otherBrand);
  if (!selectedServices.length) serviceInputs[0].setAttribute("aria-invalid", "true");
  invalid.forEach((field) => field.setAttribute("aria-invalid", "true"));
  if (invalid.length || !selectedServices.length) {
    const focusTarget = invalid[0] || serviceInputs[0];
    focusTarget.focus();
    formStatus.textContent = !selectedServices.length
      ? "Select at least one service before payment."
      : "Complete the highlighted fields before payment.";
    return false;
  }
  formStatus.textContent = "";
  return true;
};

const getVehicleBrand = () => carBrand.value === "Other"
  ? otherBrand.value.trim()
  : carBrand.value.trim();

const buildPendingOrder = () => {
  const pricing = calculateOrder();
  return {
    ...pricing,
    orderNumber: makeOrderNumber(),
    gatewayReference: makeGatewayReference(),
    paymentStatus: "AWAITING_PAYMENT",
    workshopStatus: "WAITING_FOR_CUSTOMER",
    buyer: {
      name: document.querySelector("#buyerName").value.trim(),
      phone: document.querySelector("#phone").value.trim(),
      email: document.querySelector("#buyerEmail").value.trim()
    },
    vehicle: {
      plate: document.querySelector("#plate").value.trim().toUpperCase(),
      brand: getVehicleBrand(),
      model: carModel.value.trim()
    },
    appointment: {
      date: document.querySelector("#appointmentDate").value,
      time: document.querySelector("#appointmentTime").value
    },
    notes: document.querySelector("#notes").value.trim(),
    createdAt: new Date().toISOString()
  };
};

const openGateway = (order) => {
  pendingOrder = order;
  gatewayRef.textContent = order.gatewayReference;
  gatewayAmount.textContent = formatMoney(order.total);
  gatewayModal.classList.add("is-open");
  gatewayModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  confirmPayment.focus();
};

const closeGateway = () => {
  gatewayModal.classList.remove("is-open");
  gatewayModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
};

const renderConfirmation = (order) => {
  const tyreName = `${order.tyre.brand} ${order.tyre.model}`;
  const vehicleName = `${order.vehicle.brand} ${order.vehicle.model}`;
  const serviceNames = order.services.map((service) => service.name).join(", ");
  const appointment = `${order.appointment.date} ${order.appointment.time}`;
  confirmationCard.classList.remove("is-empty");
  confirmationCard.innerHTML = `
    <p class="eyebrow">Payment Confirmed</p>
    <h3>${escapeHtml(order.orderNumber)}</h3>
    <p>Payment received from dummy gateway. Appointment is locked for Ahmad Tyres workshop trace.</p>
    <div class="confirmation-meta">
      <span>Customer <strong>${escapeHtml(order.buyer.name)}</strong></span>
      <span>Tyre <strong>${escapeHtml(tyreName)}</strong></span>
      <span>Vehicle <strong>${escapeHtml(order.vehicle.plate)} / ${escapeHtml(vehicleName)}</strong></span>
      <span>Services <strong>${escapeHtml(serviceNames)}</strong></span>
      <span>Appointment <strong>${escapeHtml(appointment)}</strong></span>
      <span>Gateway <strong>${escapeHtml(order.gatewayReference)}</strong></span>
      <span>Status <strong>${escapeHtml(order.paymentStatus)}</strong></span>
    </div>
  `;
  traceInput.value = order.orderNumber;
  traceResult.innerHTML = formatTrace(order);
};

const formatTrace = (order) => `
  <strong>${escapeHtml(order.orderNumber)}</strong><br>
  ${escapeHtml(order.buyer.name)} &bull; ${escapeHtml(order.vehicle.plate)} &bull; ${escapeHtml(order.vehicle.brand)} ${escapeHtml(order.vehicle.model)}<br>
  ${escapeHtml(order.quantity)}x ${escapeHtml(order.tyre.brand)} ${escapeHtml(order.tyre.model)} ${escapeHtml(order.tyre.size)}<br>
  Services: ${escapeHtml(order.services.map((service) => service.name).join(", "))}<br>
  Payment: ${escapeHtml(order.paymentStatus)} via ${escapeHtml(order.gatewayReference)}<br>
  Appointment: ${escapeHtml(order.appointment.date)} at ${escapeHtml(order.appointment.time)}<br>
  Workshop status: ${escapeHtml(order.workshopStatus)}
`;

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateOrderForm()) return;
  openGateway(buildPendingOrder());
});

confirmPayment.addEventListener("click", () => {
  if (!pendingOrder) return;
  confirmPayment.textContent = "Confirming...";
  confirmPayment.disabled = true;
  window.setTimeout(() => {
    const paidOrder = {
      ...pendingOrder,
      paymentStatus: "PAID",
      workshopStatus: "PAID_APPOINTMENT_SET",
      paidAt: new Date().toISOString()
    };
    saveOrder(paidOrder);
    renderConfirmation(paidOrder);
    formStatus.textContent = `Order ${paidOrder.orderNumber} confirmed and ready for workshop trace.`;
    confirmPayment.textContent = "Confirm Dummy Payment";
    confirmPayment.disabled = false;
    closeGateway();
    pendingOrder = null;
  }, 850);
});

cancelGateway.addEventListener("click", () => {
  pendingOrder = null;
  closeGateway();
  formStatus.textContent = "Payment was cancelled. Order was not created.";
});

gatewayModal.addEventListener("click", (event) => {
  if (event.target === gatewayModal) cancelGateway.click();
});

traceButton.addEventListener("click", () => {
  const lookup = traceInput.value.trim().toUpperCase();
  const order = loadOrders().find((item) => item.orderNumber === lookup);
  traceResult.innerHTML = order ? formatTrace(order) : "No order found. Confirm a dummy payment first, then trace the generated order number.";
});

document.querySelectorAll("[data-buy-tyre]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".tyre-card");
    const value = `${card.dataset.brand}|${card.dataset.model}|${card.dataset.size}|${card.dataset.price}`;
    tyreSelect.value = value;
    updateSummary();
    document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });
  });
});

[tyreSelect, quantitySelect, ...serviceInputs].forEach((field) => {
  field.addEventListener("change", updateSummary);
});

carBrand.addEventListener("change", () => {
  const isOther = carBrand.value === "Other";
  otherBrandField.classList.toggle("is-hidden", !isOther);
  otherBrand.required = isOther;
  if (!isOther) {
    otherBrand.value = "";
    otherBrand.removeAttribute("aria-invalid");
  }
});

document.querySelector(".newsletter").addEventListener("submit", (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector("button");
  button.textContent = "Subscribed";
  window.setTimeout(() => {
    button.textContent = "Subscribe";
    event.currentTarget.reset();
  }, 1800);
});

setMinAppointmentDate();
updateSummary();
