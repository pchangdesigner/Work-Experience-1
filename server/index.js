const path = require("path");
const crypto = require("crypto");
const express = require("express");
const { sendToSupport } = require("./support");

const app = express();
const PORT = process.env.PORT || 3000;
const TOKEN_SECRET = process.env.TOKEN_SECRET || "local-development-secret";

function createFormToken() {
  const timestamp = Date.now().toString();

  const signature = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(timestamp)
    .digest("hex");

  return `${timestamp}.${signature}`;
}

app.get("/contact-token", (req, res) => {
  res.json({ token: createFormToken() });
});

function verifyFormToken(token) {
  if (typeof token !== "string") {
    return null;
  }

  const [timestamp, signature] = token.split(".");

  if (!timestamp || !signature) {
    return null;
  }

  const expectedSignature = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(timestamp)
    .digest("hex");

  if (!/^[a-f0-9]{64}$/.test(signature)) {
    return null;
  }

  const signatureBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expectedSignature, "hex");

  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return null;
  }

  const formLoadedAt = Number(timestamp);

  if (!Number.isSafeInteger(formLoadedAt) || formLoadedAt <= 0) {
    return null;
  }

  return formLoadedAt;
}

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(
  express.static(path.join(__dirname, "..", "public"), {
    extensions: ["html"],
  }),
);

app.post("/contact", (req, res) => {
  const name = (req.body.name || "").trim();
  const email = (req.body.email || "").trim();
  const message = (req.body.message || "").trim();
  const honeypot = (req.body.honeypot || "").trim();

  const formLoadedAt = verifyFormToken(req.body.formToken);

  if (!formLoadedAt) {
    return res.json({ ok: true });
  }

  const elapsedTime = Date.now() - formLoadedAt;

  if (elapsedTime < 3000 || elapsedTime > 86400000) {
    return res.json({ ok: true });
  }

  // Honeypot check
  if (honeypot) {
    return res.json({ ok: true });
  }

  // Real fields
  if (!name || !email || !message) {
    return res.status(400).json({
      ok: false,
      error: "Please fill in your name, email and message.",
    });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
