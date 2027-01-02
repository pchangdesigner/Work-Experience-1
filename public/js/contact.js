const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");
let formToken = "";
const formLoadedAt = Date.now();

async function getFormToken() {
  const response = await fetch("/contact-token");
  const result = await response.json();

  if (!response.ok || !result.token) {
    throw new Error("Unable to initialize contact form.");
  }

  formToken = result.token;
}

const formTokenPromise = getFormToken();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  statusEl.textContent = "";
  statusEl.className = "form-status";

  try {
    const honeypot = form.querySelector(".honeypot").value.trim();

    if (honeypot) {
      form.reset();
      statusEl.textContent =
        "Thanks, we'll be in touch within one business day.";
      statusEl.classList.add("form-status--success");
      return;
    }

    const elapsedTime = Date.now() - formLoadedAt;

    if (elapsedTime < 3000) {
      form.reset();
      statusEl.textContent =
        "Thanks, we'll be in touch within one business day.";
      statusEl.classList.add("form-status--success");
      return;
    }

    await formTokenPromise;

    const data = Object.fromEntries(new FormData(form));
    data.formToken = formToken;

    const response = await fetch("/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!result.ok) {
      throw new Error(result.error || "Something went wrong.");
    }

    form.reset();
    statusEl.textContent = "Thanks, we'll be in touch within one business day.";
    statusEl.classList.add("form-status--success");
  } catch (error) {
    statusEl.textContent =
      error.message ||
      "Something went wrong. Please email hello@calicomedia.co instead.";
    statusEl.classList.add("form-status--error");
  } finally {
    button.disabled = false;
  }
});
