const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // Create a transporter
    // For Gmail, you might need an App Password if 2FA is on.
    // If using other services (SendGrid, Mailgun), adjust host/port/auth.
    const transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail', // Default to gmail
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const mailOptions = {
        from: process.env.EMAIL_USER, // Sender address
        to: options.email,            // Receiver address
        subject: options.subject,     // Subject line
        text: options.message,        // Plain text body
        // html: options.html         // HTML body (optional)
    };

    await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
