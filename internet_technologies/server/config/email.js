
import emailjs from "@emailjs/nodejs";

// Send a password reset email using the EmailJS template.
export async function sendEmail({ to, resetLink }) {
  console.log("Function called.");

   
  const response = await emailjs.send(
    // Use environment variables for EmailJS configuration.
    process.env.EMAILJS_SERVICE_ID,
    process.env.EMAILJS_TEMPLATE_ID,
    {
      email: to,
      link: resetLink
    },
    {
      // Use environment variables for EmailJS configuration.
      publicKey: process.env.EMAILJS_PUBLIC_KEY,
      privateKey: process.env.EMAILJS_PRIVATE_KEY
    }
  );

    // Log the response status for debugging purposes.   
  console.log("Password reset email sent:", response.status);

  return response;
}
