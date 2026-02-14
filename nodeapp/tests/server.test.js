// server.test.js
const bcrypt = require("bcryptjs");
const User = require("../models/userModel");
const AdminQuery = require("../models/adminDashModel");
const { generateToken } = require("../authUtils");
const {
    signup,
    login,
    getProfile,
    updateProfile,
} = require("../controllers/userController");
const {
    getQueries,
    getQueryById,
    addQuery,
    updateQuery,
    deleteQuery,
    getUserQueries,
} = require("../controllers/adminDashController");

// Mock dependencies
jest.mock("bcryptjs");
jest.mock("../models/userModel");
jest.mock("../models/adminDashModel");
jest.mock("../authUtils", () => ({
    generateToken: jest.fn(),
}));
jest.mock("../utils/embeddingUtils", () => ({
    generateEmbedding: jest.fn().mockResolvedValue([0.1, 0.2, 0.3]),
}));
jest.mock("string-similarity", () => ({
    compareTwoStrings: jest.fn().mockReturnValue(0.7),
}));

describe("User_Controller", () => {
    describe("signup", () => {
        test("Backend_signup_should_create_new_user_and_return_201_with_token", async () => {
            const req = {
                body: {
                    username: "john",
                    email: "john@example.com",
                    password: "123456",
                    confirmPassword: "123456",
                },
            };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            User.findOne.mockResolvedValue(null);
            bcrypt.hash.mockResolvedValue("hashed");
            const savedUser = { _id: "1", username: "john", email: "john@example.com", role: "user", save: jest.fn() };
            User.mockImplementation(() => savedUser);
            generateToken.mockReturnValue("mockToken");

            await signup(req, res);

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith({
                user: {
                    id: "1",
                    username: "john",
                    email: "john@example.com",
                    role: "user",
                },
                token: "mockToken",
            });
        });

        test("Backend_signup_should_return_400_if_passwords_do_not_match", async () => {
            const req = { body: { username: "a", email: "a@test.com", password: "123", confirmPassword: "321" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            await signup(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ message: "Passwords do not match" });
        });

        test("Backend_signup_should_return_409_if_email_already_exists", async () => {
            const req = { body: { username: "a", email: "a@test.com", password: "123", confirmPassword: "123" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            User.findOne.mockResolvedValue({ email: "a@test.com" });

            await signup(req, res);

            expect(res.status).toHaveBeenCalledWith(409);
            expect(res.json).toHaveBeenCalledWith({ message: "Email already registered" });
        });
    });

    describe("login", () => {
        test("Backend_login_should_return_token_on_success", async () => {
            const req = { body: { email: "john@example.com", password: "123456", role: "user" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            User.findOne.mockResolvedValue({ _id: "1", email: "john@example.com", password: "hashed", role: "user" });
            bcrypt.compare.mockResolvedValue(true);
            generateToken.mockReturnValue("mockToken");

            await login(req, res);

            expect(res.json).toHaveBeenCalledWith({
                user: { id: "1", username: undefined, email: "john@example.com", role: "user" },
                token: "mockToken",
            });
        });

        test("Backend_login_should_deny_if_wrong_role", async () => {
            const req = { body: { email: "john@example.com", password: "123", role: "admin" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            User.findOne.mockResolvedValue({ email: "john@example.com", password: "hashed", role: "user" });

            await login(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith({ message: "Access denied for role: admin" });
        });

        test("Backend_login_should_return_401_if_invalid_credentials", async () => {
            const req = { body: { email: "x@test.com", password: "wrong", role: "user" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            User.findOne.mockResolvedValue(null);

            await login(req, res);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({ message: "Invalid credentials" });
        });
    });

    describe("getProfile", () => {
        test("Backend_getProfile_should_return_user_profile", async () => {
            const req = { user: { userId: "1" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue({ _id: "1", username: "john" }) });

            await getProfile(req, res);

            expect(res.json).toHaveBeenCalledWith({ user: { _id: "1", username: "john" } });
        });
    });

    describe("updateProfile", () => {
        test("Backend_updateProfile_should_update_username_and_email", async () => {
            const req = { user: { userId: "1" }, body: { username: "new", email: "new@test.com" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            const user = { _id: "1", username: "old", email: "old@test.com", save: jest.fn() };
            User.findById.mockResolvedValue(user);

            await updateProfile(req, res);

            expect(res.json).toHaveBeenCalledWith({ user: { id: "1", username: "new", email: "new@test.com", role: undefined } });
        });

        test("Backend_updateProfile_should_return_400_if_old_password_wrong", async () => {
            const req = { user: { userId: "1" }, body: { oldPassword: "wrong", newPassword: "new123" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            const user = { _id: "1", password: "hashed", save: jest.fn() };
            User.findById.mockResolvedValue(user);
            bcrypt.compare.mockResolvedValue(false);

            await updateProfile(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ message: "Old password is incorrect" });
        });
    });
});

describe("Admin_Controller", () => {
    describe("getQueries", () => {
        test("Backend_getQueries_should_return_all_queries", async () => {
            const req = {};
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            AdminQuery.find.mockReturnValue({ sort: jest.fn().mockResolvedValue([{ q: "a" }]) });

            await getQueries(req, res);

            expect(res.status).toHaveBeenCalledWith(200);
        });
    });

    describe("addQuery", () => {
        test("Backend_addQuery_should_add_new_query", async () => {
            const req = { body: { question: "q?", answer: "a" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            AdminQuery.mockImplementation(() => ({ save: jest.fn() }));

            await addQuery(req, res);

            expect(res.status).toHaveBeenCalledWith(201);
        });

        test("Backend_addQuery_should_return_400_if_fields_missing", async () => {
            const req = { body: {} };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            await addQuery(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });

    describe("updateQuery", () => {
        test("Backend_updateQuery_should_update_if_exists", async () => {
            const req = { params: { id: "1" }, body: { question: "q?", answer: "a" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            AdminQuery.findByIdAndUpdate.mockResolvedValue({ _id: "1" });

            await updateQuery(req, res);

            expect(res.status).toHaveBeenCalledWith(200);
        });

        test("Backend_updateQuery_should_return_404_if_not_found", async () => {
            const req = { params: { id: "1" }, body: {} };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            AdminQuery.findByIdAndUpdate.mockResolvedValue(null);

            await updateQuery(req, res);

            expect(res.status).toHaveBeenCalledWith(404);
        });
    });

    describe("deleteQuery", () => {
        test("Backend_deleteQuery_should_delete_if_found", async () => {
            const req = { params: { id: "1" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            AdminQuery.findByIdAndDelete.mockResolvedValue({ _id: "1" });

            await deleteQuery(req, res);

            expect(res.status).toHaveBeenCalledWith(200);
        });

        test("Backend_deleteQuery_should_return_404_if_not_found", async () => {
            const req = { params: { id: "1" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            AdminQuery.findByIdAndDelete.mockResolvedValue(null);

            await deleteQuery(req, res);

            expect(res.status).toHaveBeenCalledWith(404);
        });
    });

    describe("getUserQueries", () => {
        test("Backend_getUserQueries_should_return_exact_match", async () => {
            const req = { query: { q: "hello" } };
            const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

            AdminQuery.find.mockResolvedValue([{ question: "hello", answer: "hi" }]);
            await getUserQueries(req, res);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith([{ question: "hello", answer: "hi" }]);
        });
    });
});
