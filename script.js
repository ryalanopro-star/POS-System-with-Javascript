const menu = {
  "Fishball":   2,
  "Kikiam":     5,
  "Squidball":  5,
  "Kwek-Kwek":  20,
  "Isaw":       20,
  "Betamax":    15,
  "Hotdog":     30,
  "Calamares":  7,
  "Fries":      60,
  "Siomai":     10,
  "Lumpia":     20,
  "Taho":       30
};


let rowIdCounter = 0;  // unique ID for each order row

const menuList       = document.getElementById("menuList");
const orderRows      = document.getElementById("orderRows");
const orderCount     = document.getElementById("orderCount");
const subtotalDisplay = document.getElementById("subtotalDisplay");
const totalDisplay   = document.getElementById("totalDisplay");
const cashInput      = document.getElementById("cashInput");
const changeAmount   = document.getElementById("changeAmount");
const btnAdd         = document.getElementById("btnAdd");
const btnPay         = document.getElementById("btnPay");
const modalOverlay   = document.getElementById("modalOverlay");
const receiptBody    = document.getElementById("receiptBody");
const btnCloseModal  = document.getElementById("btnCloseModal");

function buildMenuBoard() {
  // Iterate over each key-value pair in the menu object
  Object.entries(menu).forEach(([foodName, price]) => {
    const li = document.createElement("li");

    const nameSpan = document.createElement("span");
    nameSpan.className = "menu-item-name";
    nameSpan.textContent = foodName;

    const priceSpan = document.createElement("span");
    priceSpan.className = "menu-item-price";
    priceSpan.textContent = `₱${price}`;

    li.appendChild(nameSpan);
    li.appendChild(priceSpan);
    menuList.appendChild(li);
  });
}

function createOrderRow() {
  rowIdCounter++;
  const id = rowIdCounter;

  const row = document.createElement("div");
  row.className = "order-row";
  row.dataset.rowId = id;

  // Food select field 
  const foodWrap = document.createElement("div");
  foodWrap.className = "field-wrap";

  const foodLabel = document.createElement("span");
  foodLabel.className = "row-label";
  foodLabel.textContent = "Food Item";

  const select = document.createElement("select");
  select.className = "food-select";
  select.id = `food-${id}`;

  const defaultOpt = document.createElement("option");
  defaultOpt.value = "";
  defaultOpt.textContent = "Select a food";
  defaultOpt.disabled = true;
  defaultOpt.selected = true;
  select.appendChild(defaultOpt);

  // Dropdown
  Object.keys(menu).forEach(foodName => {
    const opt = document.createElement("option");
    opt.value = foodName;
    opt.textContent = `${foodName} - ₱${menu[foodName]}`;
    select.appendChild(opt);
  });

  foodWrap.appendChild(foodLabel);
  foodWrap.appendChild(select);

  // Quantity
  const qtyWrap = document.createElement("div");
  qtyWrap.className = "field-wrap";

  const qtyLabel = document.createElement("span");
  qtyLabel.className = "row-label";
  qtyLabel.textContent = "Qty";

  const qtyInput = document.createElement("input");
  qtyInput.type = "number";
  qtyInput.className = "qty-input";
  qtyInput.id = `qty-${id}`;
  qtyInput.min = 1;
  qtyInput.value = 1;
  qtyInput.placeholder = "1";

  qtyWrap.appendChild(qtyLabel);
  qtyWrap.appendChild(qtyInput);

  // Remove button
  const removeBtn = document.createElement("button");
  removeBtn.className = "btn-remove";
  removeBtn.innerHTML = "✕";
  removeBtn.title = "Remove item";
  removeBtn.onclick = () => removeRow(id);

  row.appendChild(foodWrap);
  row.appendChild(qtyWrap);
  row.appendChild(removeBtn);

  select.addEventListener("change", updateTotals);
  qtyInput.addEventListener("input", updateTotals);

  return row;
}

// ADD ROW
function addRow() {
  const newRow = createOrderRow();
  orderRows.appendChild(newRow);
  updateRowCount();
  updateTotals();
  updateRemoveButtons();
}

// REMOVE ROW 
function removeRow(id) {
  const row = orderRows.querySelector(`[data-row-id="${id}"]`);
  if (row) {
    row.style.animation = "slideOut 0.22s ease forwards";
    setTimeout(() => {
      row.remove();
      updateRowCount();
      updateTotals();
      updateRemoveButtons();
    }, 200);
  }
}

const styleTag = document.createElement("style");
styleTag.textContent = `
  @keyframes slideOut {
    from { opacity: 1; transform: translateX(0) scale(1); max-height: 80px; }
    to   { opacity: 0; transform: translateX(10px) scale(0.97); max-height: 0; padding: 0; margin: 0; }
  }
`;
document.head.appendChild(styleTag);

function updateRowCount() {
  const count = orderRows.querySelectorAll(".order-row").length;
  orderCount.textContent = count === 1 ? "1 item" : `${count} items`;
}

function updateRemoveButtons() {
  const rows = orderRows.querySelectorAll(".order-row");
  rows.forEach(row => {
    const btn = row.querySelector(".btn-remove");
    btn.disabled = rows.length === 1;
  });
}

function getOrderLines() {
  const lines = [];
  const rows = orderRows.querySelectorAll(".order-row");

  rows.forEach(row => {
    const id      = row.dataset.rowId;
    const select  = document.getElementById(`food-${id}`);
    const qtyInp  = document.getElementById(`qty-${id}`);

    const food  = select ? select.value : "";
    const qty   = qtyInp ? (parseInt(qtyInp.value) || 0) : 0;
    const price = food ? (menu[food] || 0) : 0;

    if (food && qty > 0) {
      lines.push({
        food,
        qty,
        unitPrice: price,
        subtotal: price * qty
      });
    }
  });

  return lines;
}

function updateTotals() {
  const lines   = getOrderLines();
  const total   = lines.reduce((sum, line) => sum + line.subtotal, 0);

  subtotalDisplay.textContent = `₱${total.toFixed(2)}`;
  totalDisplay.textContent    = `₱${total.toFixed(2)}`;

  // Update change live
  updateChange(total);
}

// CHANGE CALCULATION
function updateChange(total) {
  const cash = parseFloat(cashInput.value) || 0;

  if (cash === 0) {
    changeAmount.textContent = "";
    changeAmount.className   = "change-amount";
    return;
  }

  const change = cash - total;

  if (change < 0) {
    changeAmount.textContent = `₱${Math.abs(change).toFixed(2)} short`;
    changeAmount.className   = "change-amount negative";
  } else {
    changeAmount.textContent = `₱${change.toFixed(2)}`;
    changeAmount.className   = "change-amount";
  }
}

// PAY
function processPayment() {
  const lines = getOrderLines();
  const total = lines.reduce((sum, l) => sum + l.subtotal, 0);
  const cash  = parseFloat(cashInput.value) || 0;

  // Validations
  if (lines.length === 0) {
    showError("Please select at least one food item with a valid quantity.");
    return;
  }

  if (total === 0) {
    showError("Your order total is ₱0. Please check your selections.");
    return;
  }

  if (cash <= 0) {
    showError("Please enter a cash payment amount.");
    return;
  }

  if (cash < total) {
    showError(`Insufficient payment. Total is ₱${total.toFixed(2)} but you entered ₱${cash.toFixed(2)}.`);
    return;
  }

  const change = cash - total;

  // Build receipt
  buildReceipt(lines, total, cash, change);

  modalOverlay.classList.add("active");
}

// BUILD RECEIPT
function buildReceipt(lines, total, cash, change) {
  receiptBody.innerHTML = "";  // clear

  // Title
  const title = document.createElement("p");
  title.className = "receipt-title";
  title.textContent = "Order Summary";
  receiptBody.appendChild(title);

  // Items list
  const ul = document.createElement("ul");
  ul.className = "receipt-items";

  lines.forEach(line => {
    const li = document.createElement("li");
    li.className = "receipt-item";

    const left  = document.createElement("span");
    left.textContent = `${line.food} × ${line.qty}`;

    const right = document.createElement("span");
    right.textContent = `₱${line.subtotal.toFixed(2)}`;

    li.appendChild(left);
    li.appendChild(right);
    ul.appendChild(li);
  });

  receiptBody.appendChild(ul);

  // Totals block
  const totalsDiv = document.createElement("div");
  totalsDiv.className = "receipt-totals";

  // Subtotal row
  const subRow = createReceiptRow("Subtotal", `₱${total.toFixed(2)}`);
  totalsDiv.appendChild(subRow);

  // Cash row
  const cashRow = createReceiptRow("Cash Paid", `₱${cash.toFixed(2)}`);
  totalsDiv.appendChild(cashRow);

  // Total row
  const totalRow = createReceiptRow("Total", `₱${total.toFixed(2)}`, true);
  totalsDiv.appendChild(totalRow);

  // Change row
  const changeRow = createReceiptRow("Change", `₱${change.toFixed(2)}`);
  changeRow.classList.add("change-row");
  totalsDiv.appendChild(changeRow);

  receiptBody.appendChild(totalsDiv);
}

function createReceiptRow(label, value, big = false) {
  const div = document.createElement("div");
  div.className = big ? "receipt-row big" : "receipt-row";

  const l = document.createElement("span");
  l.textContent = label;

  const r = document.createElement("span");
  r.textContent = value;

  div.appendChild(l);
  div.appendChild(r);
  return div;
}

function closeModal() {
  modalOverlay.classList.remove("active");
  resetOrder();
}

function resetOrder() {
  // Clear all rows and start fresh
  orderRows.innerHTML = "";
  rowIdCounter = 0;
  cashInput.value = "";
  changeAmount.textContent = "—";
  changeAmount.className = "change-amount";

  addRow();  // Add first row back
}

// ERROR FEEDBACK
function showError(message) {
  const existing = document.getElementById("inlineError");
  if (existing) existing.remove();

  const err = document.createElement("div");
  err.id = "inlineError";
  err.style.cssText = `
    background: #fff0f0;
    border: 1.5px solid #e84040;
    color: #c00;
    border-radius: 8px;
    padding: 10px 14px;
    font-size: 0.83rem;
    margin-bottom: 12px;
    font-weight: 500;
    animation: slideIn 0.22s ease;
  `;
  err.textContent = message;

  btnPay.before(err);

  setTimeout(() => { if (err.parentNode) err.remove(); }, 3500);
}

btnAdd.addEventListener("click", addRow);
btnPay.addEventListener("click", processPayment);
btnCloseModal.addEventListener("click", closeModal);
cashInput.addEventListener("input", () => {
  const lines = getOrderLines();
  const total = lines.reduce((s, l) => s + l.subtotal, 0);
  updateChange(total);
});

// Close modal on overlay click
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

buildMenuBoard();  // Render menu list from object
addRow();          // Add the first order row on load
