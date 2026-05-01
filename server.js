// --- SERVER CODE FOR CHATBASE IDENTITY ---
// Note: You need a Node.js backend to securely sign the JWT token using your secret key.
// This file serves as an example backend setup for generating the Chatbase User Token.

require('dotenv').config();
const jwt = require('jsonwebtoken');

// Ensure you have installed jsonwebtoken: npm install jsonwebtoken dotenv
const secret = process.env.CHATBOT_IDENTITY_SECRET; // Your chatbase secret key

// Example of an API route to provide the token to your client
async function generateChatbaseTokenForUser(req, res) {
    try {
        // Mock function to represent fetching the signed-in user
        // Replace this with your actual authentication logic
        const user = await getSignedInUser(req);

        if (!user) {
            return res.status(401).json({ error: 'User not signed in' });
        }

        const token = jwt.sign(
            {
                user_id: user.id, // Your user's id
                email: user.email, // User's email
                stripe_accounts: user.stripe_accounts, // User's stripe accounts for stripe integration
                // ... other custom attributes
            },
            secret,
            { expiresIn: '1h' } // Token expires in 1 hour
        );

        return res.json({ token });
    } catch (error) {
        console.error("Token generation error:", error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

// Mock auth function (you'll replace this with your actual auth mechanism)
async function getSignedInUser(req) {
    return {
        id: '12345',
        email: 'user@example.com',
        stripe_accounts: []
    };
}

module.exports = { generateChatbaseTokenForUser };
