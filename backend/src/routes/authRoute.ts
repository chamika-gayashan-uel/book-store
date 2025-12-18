import { NextFunction, Request, Response, Router } from "express";
import { generateToke } from "../services/token";
import { Member } from "../models/memberModel";
import { User } from "../models/userModel";
import { Admin } from "../models/adminModel";
import { Author } from "../models/authorModel";
import { authHandler } from "../middleware/authHandler";

const router = Router()

router.post("/register", async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Extract required fields from request body
        const { email, password, firstName, lastName, role } = req.body;

        // Validate required fields
        if (!email || !password || !firstName || !lastName || !role) {
            return next(Error("Required fields not found"));
        }

        // Check if a user with the same email already exists
        const _user = await Member.findOne({ email: email });
        if (_user) {
            return next(Error("User already exist"));
        }

        // Common user data for all roles
        const newUser = {
            email,
            password,
            firstName,
            lastName
        };

        let user;

        // Create user based on role
        if (role === "admin") {
            user = await Admin.create(newUser);
        } else if (role === "author") {
            user = await Author.create(newUser);
        } else {
            user = await Member.create(newUser);
        }

        // Send success response
        res.status(201).json({
            success: true,
            user: user
        });

    } catch (error) {
        // Handle unexpected errors
        console.log(error);
        next(error);
    }
});


router.post("/login", async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Extract login credentials from request body
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return next(Error("Invalid Email Address"));
        }

        // Compare provided password with stored hashed password
        const isValid = await user.comparePassword(password);
        if (!isValid) {
            return next(Error("Invalid Password"));
        }

        // Generate JWT token with user ID and role
        const token = generateToke({ userId: user.id, role: user.role });

        // Send success response with token
        return res.status(200).json({
            success: true,
            token
        });

    } catch (error) {
        // Handle unexpected errors
        console.log(error);
        next(error);
    }
});


router.get("/get-user", authHandler, async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Extract authenticated user data (set by auth middleware)
        const { userId, role } = req.body;

        // Find user by ID
        const user = await User.findById(userId);
        if (!user) {
            return next(Error("User not found"));
        }

        // Send user data in response
        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        // Forward any unexpected errors
        next(error);
    }
});


router.post("/update-user", authHandler, async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Extract updatable fields and authenticated user info
        const { firstName, lastName, email, address, phone, userId, role } = req.body;

        // Prepare updated user data
        const newUserData = { firstName, lastName, email, address, phone };

        // Update user and return the updated document
        const newUser = await User.findByIdAndUpdate(
            userId,
            newUserData,
            { new: true }
        );

        // Handle user not found
        if (!newUser) {
            return next(Error("User not found"));
        }

        // Send updated user data
        res.status(200).json({
            success: true,
            user: newUser
        });

    } catch (error) {
        // Forward unexpected errors
        next(error);
    }
});


export default router;