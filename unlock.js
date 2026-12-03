"use strict";

async function decryptTrip(password, payload) {
  const material = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    {name: "PBKDF2", salt: payload.slice(0, 16), iterations: 600000, hash: "SHA-256"},
    material, {name: "AES-GCM", length: 256}, false, ["decrypt"]
  );
  const content = await crypto.subtle.decrypt(
    {name: "AES-GCM", iv: payload.slice(16, 28)}, key, payload.slice(28)
  );
  return new TextDecoder().decode(content);
}

document.getElementById("unlock").addEventListener("submit", async event => {
  event.preventDefault();
  const input = document.getElementById("pass");
  const status = document.getElementById("status");
  const button = event.currentTarget.querySelector("button");
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = "解鎖緊…";
  let payload;
  try {
    const response = await fetch("./trip.bin");
    if (!response.ok) throw new Error("download");
    payload = new Uint8Array(await response.arrayBuffer());
  } catch {
    status.textContent = "下載唔到行程，請檢查網絡再試。";
    button.disabled = false;
    return;
  }
  try {
    const html = await decryptTrip(input.value.trim(), payload);
    input.value = "";
    document.open();
    document.write(html);
    document.close();
  } catch {
    status.textContent = "未能解鎖，請核對行程密碼再試。";
    button.disabled = false;
    input.select();
  }
});
