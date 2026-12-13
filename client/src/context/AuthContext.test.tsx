
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "./AuthContext";

const mockedApi = vi.hoisted(() => ({
  post: vi.fn(),
}));

vi.mock("../services/api", () => ({
  default: mockedApi,
}));

function TestComponent() {
  const { user, login, register, logout } = useAuth();

  return (
    <div>
      <p data-testid="user">{user?.name ?? "Not logged in"}</p>

      <button
        onClick={() => login("test@example.com", "password123")}
      >
        Login
      </button>

      <button
        onClick={() =>
          register("Test User", "new@example.com", "password123")
        }
      >
        Register
      </button>

      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe("Authentication Context", () => {
  beforeEach(() => {
    localStorage.clear();
    mockedApi.post.mockReset();
  });

  it("should log in and store the JWT token and user", async () => {
    mockedApi.post.mockResolvedValue({
      data: {
        success: true,
        data: {
          token: "test-jwt-token",
          user: {
            id: "user-1",
            name: "Test User",
            email: "test@example.com",
            role: "USER",
          },
        },
      },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText("Login"));

    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("Test User");
    });

    expect(mockedApi.post).toHaveBeenCalledWith("/auth/login", {
      email: "test@example.com",
      password: "password123",
    });

    expect(localStorage.getItem("token")).toBe("test-jwt-token");
    expect(JSON.parse(localStorage.getItem("user")!)).toMatchObject({
      id: "user-1",
      role: "USER",
    });
  });

  it("should register a new user and authenticate them", async () => {
    mockedApi.post.mockResolvedValue({
      data: {
        success: true,
        data: {
          token: "new-user-token",
          user: {
            id: "user-2",
            name: "Test User",
            email: "new@example.com",
            role: "USER",
          },
        },
      },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText("Register"));

    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("Test User");
    });

    expect(mockedApi.post).toHaveBeenCalledWith("/auth/register", {
      name: "Test User",
      email: "new@example.com",
      password: "password123",
    });

    expect(localStorage.getItem("token")).toBe("new-user-token");
  });

  it("should restore the user session after refresh", () => {
    localStorage.setItem("token", "saved-token");
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: "user-1",
        name: "Saved User",
        email: "saved@example.com",
        role: "USER",
      })
    );

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId("user")).toHaveTextContent("Saved User");
  });

  it("should clear the session on logout", () => {
    localStorage.setItem("token", "saved-token");
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: "user-1",
        name: "Saved User",
        email: "saved@example.com",
        role: "USER",
      })
    );

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText("Logout"));

    expect(screen.getByTestId("user")).toHaveTextContent("Not logged in");
    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });
});
