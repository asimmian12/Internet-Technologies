import emailjs from "@emailjs/nodejs";

// Send a password reset email using the EmailJS template.
export async function sendEmail({ to, resetLink }) {
  const response = await emailjs.send(
    // Use the service ID and template ID from environment variables to identify the EmailJS service and template.
    process.env.EMAILJS_SERVICE_ID,
    process.env.EMAILJS_TEMPLATE_ID,
    {
        // Pass the recipient's email and the reset link to the EmailJS template.
      email: to,
      link: resetLink
    },
    {
        // Use the public and private keys from environment variables for authentication.
      publicKey: process.env.EMAILJS_PUBLIC_KEY,
      privateKey: process.env.EMAILJS_PRIVATE_KEY
    }
  );

  return response;
}
