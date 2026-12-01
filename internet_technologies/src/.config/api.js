// Sends a request to the server and returns the parsed JSON.
// If allowUnauthorized is true, a 401 returns null instead of an error.
async function request(method, path, body, allowUnauthorized = false) {
  let response;
  try {
    response = await fetch(path, {
      method,
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("The API is unavailable. Start the server and make sure MySQL is running.");
  }

  if (allowUnauthorized && response.status === 401) return null;

  const text = await response.text();
  let result = {};
  try {
    if (text) result = JSON.parse(text);
  } catch {
    throw new Error("The API returned an invalid response. Check the server terminal.");
  }

  if (!response.ok) {
    throw new Error(result.message || "The request could not be completed.");
  }
  return result;
}

// Auth

export function login(credentials) {
  return request("POST", "/api/auth/login", credentials);
}

export function register(details) {
  return request("POST", "/api/auth/register", details);
}

export function logout() {
  return request("POST", "/api/auth/logout");
}

export async function getCurrentUser() {
  const result = await request("GET", "/api/auth/me", undefined, true);
  return result?.user ?? null;
}

export function forgotPassword(email) {
  return request("POST", "/api/auth/forgot-password", { email });
}

export function resetPassword(token, password) {
  return request("POST", "/api/auth/reset-password", { token, password });
}

// Vendors

export async function getVendors({ search, category } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category && category !== "All vendors") params.set("category", category);

  const result = await request("GET", `/api/vendors?${params}`);
  return result.vendors;
}

export async function getVendor(id) {
  const result = await request("GET", `/api/vendors/${id}`);
  return result.vendor;
}

export function updateVendor(id, details) {
  return request("PUT", `/api/vendors/${id}`, details);
}

export async function getVendorFeedback(id) {
  const result = await request("GET", `/api/vendors/${id}/feedback`);
  return result.feedback;
}

export function submitVendorFeedback(id, feedback) {
  return request("POST", `/api/vendors/${id}/feedback`, feedback);
}

export function saveVendor(id, saved) {
  return request("PUT", `/api/vendors/${id}/favourite`, { saved });
}

export function recordDirectionRequest(id) {
  return request("POST", `/api/vendors/${id}/directions`);
}

// Events and market

export async function getEvents() {
  const result = await request("GET", "/api/events");
  return result.events;
}

export async function getMarketInfo() {
  const result = await request("GET", "/api/market");
  return result.market;
}

export function createEvent(event) {
  return request("POST", "/api/events", event);
}

export function saveEvent(id, saved) {
  return request("PUT", `/api/events/${id}/save`, { saved });
}

// Account

export function getFavourites() {
  return request("GET", "/api/account/favourites");
}

export function getDashboard() {
  return request("GET", "/api/account/dashboard");
}

export async function getAnnouncements() {
  const result = await request("GET", "/api/account/announcements");
  return result.announcements;
}

export function createAnnouncement(announcement) {
  return request("POST", "/api/account/announcements", announcement);
}

// Messages

export async function getMessages() {
  const result = await request("GET", "/api/messages");
  return result.messages;
}

export async function getMessageRecipients() {
  const result = await request("GET", "/api/messages/recipients");
  return result.recipients;
}

export function sendMessage(message) {
  return request("POST", "/api/messages", message);
}

// Vendor applications

export function submitVendorApplication(application) {
  return request("POST", "/api/account/vendor-applications", application);
}

export async function getMyApplication() {
  const result = await request("GET", "/api/account/my-application");
  return result.application;
}

export async function getVendorApplications() {
  const result = await request("GET", "/api/account/vendor-applications");
  return result.applications;
}

export function updateVendorApplication(id, status) {
  return request("PATCH", `/api/account/vendor-applications/${id}`, { status });
}