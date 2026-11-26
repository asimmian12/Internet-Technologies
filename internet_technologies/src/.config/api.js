async function request(path, options = {}, allowUnauthorized = false) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error("The API is unavailable. Start the server and make sure MySQL is running.");
  }

  const text = await response.text();
  let result;
  try {
    result = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("The API returned an invalid response. Check the server terminal.");
  }

  if (allowUnauthorized && response.status === 401) return null;
  if (!response.ok) {
    throw new Error(result.message || "The request could not be completed.");
  }
  return result;
}

function send(method, body) {
  return { method, body: JSON.stringify(body) };
}

export function login(credentials) {
  return request("/api/auth/login", send("POST", credentials));
}

export function register(details) {
  return request("/api/auth/register", send("POST", details));
}

export async function getCurrentUser() {
  const result = await request("/api/auth/me", {}, true);
  return result?.user ?? null;
}

export function logout() {
  return request("/api/auth/logout", { method: "POST" });
}

export async function getVendors(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.category && filters.category !== "All vendors") {
    params.set("category", filters.category);
  }
  const query = params.toString();
  const result = await request(`/api/vendors${query ? `?${query}` : ""}`);
  return result.vendors;
}

export async function getVendor(id) {
  const result = await request(`/api/vendors/${id}`);
  return result.vendor;
}

export async function getVendorFeedback(id) {
  const result = await request(`/api/vendors/${id}/feedback`);
  return result.feedback;
}

export function submitVendorFeedback(id, feedback) {
  return request(`/api/vendors/${id}/feedback`, send("POST", feedback));
}

export function saveVendor(id, saved) {
  return request(`/api/vendors/${id}/favourite`, send("PUT", { saved }));
}

export function recordDirectionRequest(id) {
  return request(`/api/vendors/${id}/directions`, { method: "POST" });
}

export async function getEvents() {
  const result = await request("/api/events");
  return result.events;
}

export async function getMarketInfo() {
  const result = await request("/api/market");
  return result.market;
}

export function createEvent(event) {
  return request("/api/events", send("POST", event));
}

export function saveEvent(id, saved) {
  return request(`/api/events/${id}/save`, send("PUT", { saved }));
}

export async function getFavourites() {
  return request("/api/account/favourites");
}

export async function getDashboard() {
  return request("/api/account/dashboard");
}

export async function getAnnouncements() {
  const result = await request("/api/account/announcements");
  return result.announcements;
}

export function createAnnouncement(announcement) {
  return request("/api/account/announcements", send("POST", announcement));
}

export function submitVendorApplication(application) {
  return request("/api/account/vendor-applications", send("POST", application));
}

export async function getMyApplication() {
  const result = await request("/api/account/my-application");
  return result.application;
}

export async function getVendorApplications() {
  const result = await request("/api/account/vendor-applications");
  return result.applications;
}

export function updateVendorApplication(id, status) {
  return request(`/api/account/vendor-applications/${id}`, send("PATCH", { status }));
}
