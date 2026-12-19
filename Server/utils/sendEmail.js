const nodemailer = require("nodemailer");

const sendEmail = async (options) => {
    const user = process.env.EMAIL_USER?.trim();
    const pass = process.env.EMAIL_PASS?.replace(/\s+/g, "");

    if (!user || !pass) {
        throw new Error("EMAIL_USER and EMAIL_PASS must be configured in Server/.env.");
    }

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user,
            pass,
        },
    });

    const mailOptions = {
        from: `Servify Team <${user}>`,
        to: options.email,
        subject: options.subject,
        html: options.message,
    };

    await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
