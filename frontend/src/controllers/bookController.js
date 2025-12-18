// Import configuration, store, axios, and redux actions
import { REACT_BASE_URL } from "../config/evnConfig";
import store from "../redux/store";
import axios from 'axios';
import { setUser, setLoading, setNotification, setToken, setBooks, setEthereumPrice } from "../redux/action";

// Create a new book
export const createBook = async (payload) => {
    try {
        // Set create book loading state
        store.dispatch(setLoading({ ...store.getState().loading, createBook: true }));

        // Send create book request
        const createBookResponse = await axios.post(
            `${REACT_BASE_URL}/book/create`,
            payload,
            {
                headers: {
                    Authorization: `Bearer ${store.getState().token}`,
                },
            }
        );

        // Reset loading state
        store.dispatch(setLoading({ ...store.getState().loading, createBook: false }));

        // Return created book ID
        return createBookResponse.data.book._id;
    } catch (error) {
        // Log error for debugging
        console.log(error);

        // Reset loading state
        store.dispatch(setLoading({ ...store.getState().loading, createBook: false }));

        // Show error notification
        store.dispatch(setNotification({ message: "Field to create book", variant: "error" }));

        return false;
    }
};

// Delete an existing book
export const deleteBook = async (payload) => {
    try {
        // Set delete book loading state
        store.dispatch(setLoading({ ...store.getState().loading, createBook: true }));

        // Send delete book request
        await axios.post(
            `${REACT_BASE_URL}/book/delete`,
            payload,
            {
                headers: {
                    Authorization: `Bearer ${store.getState().token}`,
                },
            }
        );

        // Reset loading state
        store.dispatch(setLoading({ ...store.getState().loading, createBook: false }));
    } catch (error) {
        // Log error for debugging
        console.log(error);

        // Reset loading state
        store.dispatch(setLoading({ ...store.getState().loading, createBook: false }));
    }
};

// Update an existing book
export const updateBook = async (payload, id) => {
    try {
        // Set update book loading state
        store.dispatch(setLoading({ ...store.getState().loading, createBook: true }));

        // Send update book request
        await axios.put(
            `${REACT_BASE_URL}/book/update/${id}`,
            payload,
            {
                headers: {
                    Authorization: `Bearer ${store.getState().token}`,
                },
            }
        );

        // Show success notification
        store.dispatch(setNotification({ message: "Book successfully updated", variant: "success" }));

        // Reset loading state
        store.dispatch(setLoading({ ...store.getState().loading, createBook: false }));

        return true;
    } catch (error) {
        // Log error for debugging
        console.log(error);

        // Reset loading state
        store.dispatch(setLoading({ ...store.getState().loading, createBook: false }));

        // Show error notification
        store.dispatch(setNotification({ message: "Field to update book", variant: "error" }));

        return false;
    }
};

// Fetch all books
export const getBooks = async () => {
    // Send request to get books
    const booksResponse = await axios.get(`${REACT_BASE_URL}/book/`, { timeout: 10000 });

    return booksResponse.data.books;
};

// Fetch a book by ID
export const getBookById = async (id) => {
    // Send request to get book details
    const bookResponse = await axios.get(
        `${REACT_BASE_URL}/book/${id}`,
        {
            timeout: 10000,
            headers: {
                Authorization: `Bearer ${store.getState().token}`,
            }
        }
    );

    return bookResponse.data.book;
};

// Purchase a book
export const purchaseBook = async (payload) => {
    try {
        // Set purchase loading state
        store.dispatch(setLoading({ ...store.getState().loading, buyBook: true }));

        // Send purchase request
        const bookResponse = await axios.post(
            `${REACT_BASE_URL}/book/purchase`,
            payload,
            {
                timeout: 10000,
                headers: {
                    Authorization: `Bearer ${store.getState().token}`,
                }
            }
        );

        // Reset loading state
        store.dispatch(setLoading({ ...store.getState().loading, buyBook: false }));

        return bookResponse.data.purchase;
    } catch (error) {
        // Show error notification
        store.dispatch(setNotification({ message: "Field to purchase book", variant: "error" }));

        // Reset loading state
        store.dispatch(setLoading({ ...store.getState().loading, buyBook: false }));
    }
};

// Remove a book purchase
export const removePurchases = async (payload) => {
    try {
        // Set remove purchase loading state
        store.dispatch(setLoading({ ...store.getState().loading, buyBook: true }));

        // Send delete purchase request
        await axios.post(
            `${REACT_BASE_URL}/book/purchase-delete`,
            payload,
            {
                headers: {
                    Authorization: `Bearer ${store.getState().token}`,
                },
            }
        );

        // Reset loading state
        store.dispatch(setLoading({ ...store.getState().loading, buyBook: false }));
    } catch (error) {
        // Log error for debugging
        console.log(error);

        // Reset loading state
        store.dispatch(setLoading({ ...store.getState().loading, buyBook: false }));
    }
};

// Fetch Ethereum price in USD
export const getEthPriceUsd = async () => {
    // Get ETH price from CoinGecko API
    const response = await axios.get(
        "https://api.coingecko.com/api/v3/simple/price?vs_currencies=usd&ids=ethereum&x_cg_demo_api_key=CG-tQsBFbkVVWZVfZg8QAdDy1gR"
    );

    // Store ETH price in redux
    store.dispatch(setEthereumPrice(response.data.ethereum.usd));
};
