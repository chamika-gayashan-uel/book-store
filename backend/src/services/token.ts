import { UserRole } from "../models/userModel";
import jwt from "jsonwebtoken";

// Generate a JWT token with user ID and role
export const generateToke = (payload: { userId: string; role: UserRole }) => {
    // Sign the token using secret key and set expiration (7 days)
    const token = jwt.sign(
        payload,
        String(process.env.JWT_SECRET ?? "BOOKSTOREAPP"),
        { expiresIn: 60 * 60 * 24 * 7 }
    );

    return token;
};

// Verify and decode a JWT token
export const verifyToken = (token: string) => {
    // Validate token using the same secret key
    const payload = jwt.verify(
        token,
        String(process.env.JWT_SECRET ?? "BOOKSTOREAPP")
    );

    // Return decoded payload with expected type
    return payload as { userId: string; role: UserRole };
};
