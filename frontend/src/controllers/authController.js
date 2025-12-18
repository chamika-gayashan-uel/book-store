// Import required configurations, store, and actions
import { REACT_BASE_URL } from "../config/evnConfig";
import store from "../redux/store";
import axios from 'axios';
import { setUser, setLoading, setNotification, setToken } from "../redux/action";

// Login user
export const login = async (payload) => {
    try {
        // Set login loading state
        store.dispatch(setLoading({ ...store.getState().loading, login: true }));

        // Send login request
        const loginResponse = await axios.post(`${REACT_BASE_URL}/auth/login`, payload);

        // Store authentication token
        store.dispatch(setToken(loginResponse.data.token));

        // Fetch logged-in user details
        const userResponse = await axios.get(`${REACT_BASE_URL}/auth/get-user`, {
            headers: {
                Authorization: `Bearer ${store.getState().token}`,
            },
        });

        // Update user data in store
        store.dispatch(setUser(userResponse.data.user));

        // Reset login loading state
        store.dispatch(setLoading({ ...store.getState().loading, login: false }));

    } catch (error) {
        // Log error for debugging
        console.log(error);

        // Reset login loading state
        store.dispatch(setLoading({ ...store.getState().loading, login: false }));

        // Show error notification
        store.dispatch(setNotification({ message: "Invalid user logins credentials", variant: "error" }));
    }
};

// Logout user
export const logout = () => {
    // Clear user data from store
    store.dispatch(setUser(null));
};

// Register new user
export const registration = async (payload) => {
    try {
        // Set registration loading state
        store.dispatch(setLoading({ ...store.getState().loading, register: true }));

        // Send registration request
        await axios.post(`${REACT_BASE_URL}/auth/register`, payload);

        // Show success notification
        store.dispatch(setNotification({ message: "Successfully Registered", variant: "success" }));

        // Reset registration loading state
        store.dispatch(setLoading({ ...store.getState().loading, register: false }));
    } catch (error) {
        // Reset registration loading state
        store.dispatch(setLoading({ ...store.getState().loading, register: false }));

        // Show error notification
        store.dispatch(setNotification({ message: "Registration failed", variant: "error" }));
    }
};

// Update user profile
export const updateUser = async (payload) => {
    try {
        // Set profile update loading state
        store.dispatch(setLoading({ ...store.getState().loading, updateProfile: true }));

        // Send update user request
        const updateResponse = await axios.post(
            `${REACT_BASE_URL}/auth/update-user`,
            payload,
            {
                headers: {
                    Authorization: `Bearer ${store.getState().token}`,
                }
            }
        );

        // Show success notification
        store.dispatch(setNotification({ message: "Successfully updated", variant: "success" }));

        // Update user data in store
        store.dispatch(setUser(updateResponse.data.user));

        // Reset profile update loading state
        store.dispatch(setLoading({ ...store.getState().loading, updateProfile: false }));

    } catch (error) {
        // Log error for debugging
        console.log(error);

        // Reset profile update loading state
        store.dispatch(setLoading({ ...store.getState().loading, updateProfile: false }));

        // Show error notification
        store.dispatch(setNotification({ message: "Failed to update", variant: "error" }));
    }
};
