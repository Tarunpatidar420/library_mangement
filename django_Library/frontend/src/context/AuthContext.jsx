
import {
    createContext,
    useContext,
    useState
} from "react";

import API from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem("user") || "null"
            );
        } catch {
            localStorage.removeItem("user");
            return null;
        }
    });

    // Save authenticated user
    const saveUser = (data) => {

        const userData = {
            id: data.id || data.user?.id,
            username:
                data.username || data.user?.username,

            is_staff: Boolean(
                data.is_staff ?? data.user?.is_staff
            ),

            is_superuser: Boolean(
                data.is_superuser ?? data.user?.is_superuser
            ),
        };

        if (!data.token) {
            throw new Error("Authentication token missing.");
        }

        localStorage.setItem("token", data.token);

        localStorage.setItem(
            "user",
            JSON.stringify(userData)
        );

        setUser(userData);

        return userData;
    };

    // Login
    const login = async (username, password) => {

        const response = await API.post("login/", {
            username,
            password,
        });

        const userData = saveUser(response.data);

        return userData;
    };

    // Register
    const register = async (formData) => {

        const response = await API.post(
            "register/",
            formData
        );

        const userData = saveUser(response.data);

        return userData;
    };

    // Logout
    const logout = async () => {

        try {
            await API.post("logout/");
        } catch (error) {
            console.log("Logout API:", error.response?.data);
        } finally {

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            setUser(null);
        }
    };

    const isAuthenticated = Boolean(
        user && localStorage.getItem("token")
    );

    const isAdmin = Boolean(
        isAuthenticated && user.is_staff === true
    );

    const isStudent = Boolean(
        isAuthenticated && user.is_staff === false
    );

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                register,
                logout,
                isAuthenticated,
                isAdmin,
                isStudent,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};
