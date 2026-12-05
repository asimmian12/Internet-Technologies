
// This function sends requests from the frontend to the backend API.
// It also handles errors and returns the response as JavaScript data.
//
// allowUnauthorized controls what happens if the user is not logged in.
// If it is true, a 401 response returns null instead of an error.
async function request(method, path, body, allowUnauthorized = false) {

  // Create a variable to store the server's response.
  let response;

  try {
    // Send a request to the backend using fetch().
    response = await fetch(path, {

      // Specify the type of request, such as GET, POST or PUT.
      method,

      // Include cookies with the request.
      // This allows the server to recognise the logged-in user.
      credentials: "include",

      // Tell the server that the information being sent is JSON.
      headers: { "Content-Type": "application/json" },

      // Convert the request body into JSON before sending it.
      // If no body was provided, send nothing.
      body: body && JSON.stringify(body),
    });

  } catch {
    // This error happens if the frontend cannot connect to the server.
    throw new Error("The API is unavailable. Start the server and make sure MySQL is running.");
  }

  // If the user is not logged in and this is allowed,
  // return null instead of treating it as an error.
  if (allowUnauthorized && response.status === 401) return null;

  // Read the response from the server as text.
  const text = await response.text();

  // Create an empty object to store the parsed response.
  let result = {};

  try {
    // If the server returned something, convert the JSON text
    // into a JavaScript object.
    if (text) result = JSON.parse(text);

  } catch {
    // If the server response is not valid JSON, show an error.
    throw new Error("The API returned an invalid response. Check the server terminal.");
  }

  // Check whether the request was successful.
  // response.ok is true for successful HTTP status codes.
  if (!response.ok) {

    // Show the error message returned by the server.
    // If no message was provided, use a default error message.
    throw new Error(result.message || "The request could not be completed.");
  }

  // Return the server's response to the function that called request().
  return result;
}


// AUTH

// Send the user's login details to the backend.
export function login(credentials) {
  return request("POST", "/api/auth/login", credentials);
}

// Send new user details to the backend to create an account.
export function register(details) {
  return request("POST", "/api/auth/register", details);
}

// Send a request to log the user out.
export function logout() {
  return request("POST", "/api/auth/logout");
}

// Retrieve information about the currently logged-in user.
export async function getCurrentUser() {

  // Request the current user's information from the backend.
  // If the user is not logged in, request() returns null.
  const result = await request("GET", "/api/auth/me", undefined, true);

  // Return the user information if it exists.
  // Otherwise, return null.
  return result?.user ?? null;
}

// Send the user's email address to request a password reset.
export function forgotPassword(email) {
  return request("POST", "/api/auth/forgot-password", { email });
}

// Send the reset token and new password to the backend.
export function resetPassword(token, password) {
  return request("POST", "/api/auth/reset-password", { token, password });
}


// VENDORS

// Retrieve vendors from the backend.
// Search and category are optional filters.
export async function getVendors({ search, category } = {}) {

  // Create URLSearchParams to build the search part of the URL.
  const params = new URLSearchParams();

  // Add the search term to the URL if one was provided.
  if (search) params.set("search", search);

  // Add the category if one was selected.
  // "All vendors" means no category filter is needed.
  if (category && category !== "All vendors") params.set("category", category);

  // Request the vendor list from the backend.
  const result = await request("GET", `/api/vendors?${params}`);

  // Return only the vendor information.
  return result.vendors;
}

// Retrieve the details of one vendor using their ID.
export async function getVendor(id) {
  const result = await request("GET", `/api/vendors/${id}`);

  // Return the vendor information.
  return result.vendor;
}

// Send updated vendor profile information to the backend.
export function updateVendor(id, details) {
  return request("PUT", `/api/vendors/${id}`, details);
}

// Retrieve feedback submitted for a particular vendor.
export async function getVendorFeedback(id) {
  const result = await request("GET", `/api/vendors/${id}/feedback`);

  // Return the feedback list.
  return result.feedback;
}

// Submit feedback for a particular vendor.
export function submitVendorFeedback(id, feedback) {
  return request("POST", `/api/vendors/${id}/feedback`, feedback);
}

// Save or remove a vendor from the user's favourites.
export function saveVendor(id, saved) {
  return request("PUT", `/api/vendors/${id}/favourite`, { saved });
}

// Tell the backend that someone has requested directions to a vendor.
export function recordDirectionRequest(id) {
  return request("POST", `/api/vendors/${id}/directions`);
}


// EVENTS AND MARKET

// Retrieve all available events from the backend.
export async function getEvents() {
  const result = await request("GET", "/api/events");

  // Return the events list.
  return result.events;
}

// Retrieve information about the market.
export async function getMarketInfo() {
  const result = await request("GET", "/api/market");

  // Return the market information.
  return result.market;
}

// Send a new event to the backend to be created.
export function createEvent(event) {
  return request("POST", "/api/events", event);
}

// Save or remove an event from the user's saved events.
export function saveEvent(id, saved) {
  return request("PUT", `/api/events/${id}/save`, { saved });
}


// Account
// Retrieve the vendors saved by the current user.
export function getFavourites() {
  return request("GET", "/api/account/favourites");
}

// Retrieve dashboard information for the current user.
export function getDashboard() {
  return request("GET", "/api/account/dashboard");
}

// Retrieve announcements from the backend.
export async function getAnnouncements() {
  const result = await request("GET", "/api/account/announcements");

  // Return the announcements list.
  return result.announcements;
}

// Send a new announcement to the backend.
export function createAnnouncement(announcement) {
  return request("POST", "/api/account/announcements", announcement);
}


// MESSAGES

// Retrieve messages sent and received by the current user.
export async function getMessages() {
  const result = await request("GET", "/api/messages");

  // Return the messages list.
  return result.messages;
}

// Retrieve the people the current user is allowed to message.
export async function getMessageRecipients() {
  const result = await request("GET", "/api/messages/recipients");

  // Return the list of available recipients.
  return result.recipients;
}

// Send a new message to another user.
export function sendMessage(message) {
  return request("POST", "/api/messages", message);
}


// VENDOR APPLICATIONS

// Submit a new application to become a vendor.
export function submitVendorApplication(application) {
  return request("POST", "/api/account/vendor-applications", application);
}

// Retrieve the current user's vendor application.
export async function getMyApplication() {
  const result = await request("GET", "/api/account/my-application");

  // Return the application information.
  return result.application;
}

// Retrieve vendor applications.
// This is used when displaying applications for review.
export async function getVendorApplications() {
  const result = await request("GET", "/api/account/vendor-applications");

  // Return the list of applications.
  return result.applications;
}

// Update the status of a vendor application.
// The application ID identifies which application to update.
export function updateVendorApplication(id, status) {
  return request("PATCH", `/api/account/vendor-applications/${id}`, { status });
}

// WEATHER
// Retrieve Paisley's current weather and forecast.
export async function getWeather() {
  return request("GET", "/api/weather");
}