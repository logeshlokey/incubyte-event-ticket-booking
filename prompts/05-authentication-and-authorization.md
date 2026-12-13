# Authentication and Authorization Prompts

## Prompt 1 – JWT Authentication

Implement JWT-based authentication in the backend using Express and TypeScript.

Include user registration, password hashing with bcrypt, login, token generation, and authentication middleware.

## Prompt 2 – Role-Based Authorization

Implement two user roles:
- USER
- ADMIN

Only administrators should be able to create, update, delete, and manage events.

Normal users should be able to browse events and manage their own bookings.

## Prompt 3 – Frontend Authentication Context

Create an AuthContext in React and TypeScript.

Manage:
- User information
- Authentication state
- Login
- Registration
- Logout
- JWT token storage
- User role

Integrate the context with the backend APIs.

## Prompt 4 – Protected Routes

Create a reusable ProtectedRoute component.

Prevent unauthenticated users from accessing protected pages and restrict administrator pages to users with the ADMIN role.