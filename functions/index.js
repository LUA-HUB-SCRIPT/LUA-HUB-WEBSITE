const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");
const admin = require("firebase-admin");
admin.initializeApp();
const REDEEM_CODE = defineSecret("REDEEM_CODE");
const ADMIN_EMAIL = defineString("ADMIN_EMAIL");

exports.redeemAccess = onCall({ secrets: [REDEEM_CODE], enforceAppCheck: false }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Login terlebih dahulu.");
  const code = String(request.data?.code || "");
  if (!code || code !== REDEEM_CODE.value()) throw new HttpsError("permission-denied", "Kode redeem tidak valid.");
  await admin.firestore().doc(`access/${request.auth.uid}`).set({
    redeemed: true, redeemedAt: admin.firestore.FieldValue.serverTimestamp()
  }, { merge: true });
  return { success: true };
});

exports.createLink = onCall(async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Login terlebih dahulu.");
  const email = String(request.auth.token.email || "").toLowerCase();
  if (!email || email !== ADMIN_EMAIL.value().toLowerCase()) {
    throw new HttpsError("permission-denied", "Hanya admin yang dapat mengupload link.");
  }
  const { title, category, url, description } = request.data || {};
  if (typeof title !== "string" || title.trim().length < 2 || title.length > 80)
    throw new HttpsError("invalid-argument", "Nama link harus 2–80 karakter.");
  if (!["Website", "Download", "Script", "Lainnya"].includes(category))
    throw new HttpsError("invalid-argument", "Kategori tidak valid.");
  let parsed;
  try { parsed = new URL(String(url)); } catch { throw new HttpsError("invalid-argument", "URL tidak valid."); }
  if (!["http:", "https:"].includes(parsed.protocol)) throw new HttpsError("invalid-argument", "URL harus menggunakan HTTP atau HTTPS.");
  if (String(description || "").length > 250) throw new HttpsError("invalid-argument", "Deskripsi maksimal 250 karakter.");
  const ref = await admin.firestore().collection("links").add({
    title: title.trim(), category, url: parsed.href, description: String(description || "").trim(),
    active: true, createdAt: admin.firestore.FieldValue.serverTimestamp(), createdBy: request.auth.uid
  });
  return { id: ref.id };
});
