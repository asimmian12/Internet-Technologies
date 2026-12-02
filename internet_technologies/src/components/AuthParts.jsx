import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
// Field Component
// Create a reusable input field component.
// It accepts a label, input type and any additional input properties.
// The default input type is "text".
export function Field({ label, type = "text", ...inputProps }) {
  // Create a state variable to remember whether the password is visible.
  // It starts as false, meaning the password is hidden.
  const [show, setShow] = useState(false);
  // Check whether this input field is being used for a password.
  const isPassword = type === "password";
  return (
    // Use a label to connect the text and input field together.
    <label className="field">
      {/* // Display the label above the input field. */}
      <span>{label}</span>
      <div className="field-box">
        {/* // Display the input field. */} 
        {/* // If it is a password field, change its type depending on show. */}
        {/* // Otherwise, use the original input type. */}
        {/* // {...inputProps} passes additional properties to the input,
        // such as name, value, placeholder and onChange. */}
        <input type={isPassword && show ? "text" : type} {...inputProps} />
        {/* // Only display the Show/Hide button for password fields. */}
        {isPassword && (
          <button
            type="button"
            className="link-btn"
            // Change the show state when the button is clicked.
            // If the password is hidden, show it.
            // If it is visible, hide it.
            onClick={() => setShow(!show)}
          >
            {/* // Display the correct button text depending on the current state. */}
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </label>
  );
}
// Apple Button Component
// Create a reusable button for Apple sign-in.
export function AppleButton() {
  return (
    // Display a disabled Apple sign-in button.
    // It is disabled because Apple sign-in has not been configured.
    <button className="btn btn-light block auth-sso" type="button" disabled>
      Apple sign-in is not configured
    </button>
  );
}
// Switch Link Component
// Create a reusable link for switching between authentication pages.
export function SwitchLink({ text, to, children }) {
  return (
    // Display the link in a paragraph with centred text.
    <p style={{ textAlign: "center", fontSize: ".88rem", marginTop: 10 }}>
      {/* // Display the introductory text. */}
      <span className="muted">{text} </span>
      {/* // Link to another page using React Router.
      // "to" determines the destination.
      // children contains the clickable link text. */}
      <Link to={to} className="link">{children}</Link>
    </p>
  );
}
// Shared Authentication Form
// Create a custom React hook to share form handling between the Login and Register components.
// initialValues contains the starting form values.
// submit is the function that sends the form information to the backend.
export function useAuthForm(initialValues, submit) {
  // Store the form information.
  // Start with the values provided through initialValues.
  const [form, setForm] = useState(initialValues);
  // Store any error message that needs to be displayed.
  // Start with an empty string because there is no error initially.
  const [error, setError] = useState("");
  // Track whether the form is currently being submitted.
  // Start as false because the user has not submitted the form yet.
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Create a navigation function to move the user to another page.
  const navigate = useNavigate();
  // Handle changes when the user types into a form field
  // or changes a checkbox.
  function handleChange(event) {
    // Get information from the input that triggered the event.
    const { name, type, value, checked } = event.target;
    // Update the form with the new value.
    // Keep the other existing form values using ...form.
    // For checkboxes, use checked (true or false).
    // For other inputs, use value (the text entered by the user).
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  // Handle the form submission when the user clicks Submit.
  async function handleSubmit(event) {
    // Prevent the browser from refreshing the page
    // when the form is submitted.
    event.preventDefault();
    // Clear any previous error message.
    setError("");
    // Show that the form is currently being submitted.
    // This can be used to disable the submit button.
    setIsSubmitting(true);

    try {
      // Call the submit function and send the form information.
      // await waits for the request to finish.
      await submit(form);
      // If the submission succeeds, navigate to the My Visit page.
      navigate("/my-visit");

    } catch (err) {
      // If something goes wrong, store the error message
      // so that the frontend can display it to the user.
      setError(err.message);

    } finally {
      // This runs whether the submission succeeds or fails.
      // Stop showing that the form is being submitted.
      setIsSubmitting(false);
    }
  }
  // Return the form information, error, loading state
  // and event handler functions.
  // Login and Register components can use these values.
  return { form, error, isSubmitting, handleChange, handleSubmit };
}
