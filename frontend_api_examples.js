// Frontend API Integration Examples (Using Fetch API)
// These examples demonstrate how a frontend application (e.g., built with React, Vue, or vanilla JS)
// can interact with the backend APIs we've just created.

const API_BASE_URL = 'http://localhost:5000/api'; // Replace with your actual backend URL

// --- Helper function to get the JWT token from localStorage ---
const getToken = () => localStorage.getItem('jwtToken');

// --- Helper function for making authenticated requests ---
// This function adds the Authorization header with the JWT token to every request.
const authenticatedFetch = async (url, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...options, headers });
  return response;
};

// ==========================================================
// 1. User Login (POST /api/auth/login)
// Purpose: Authenticates a user with their email and password, and receives a JWT token.
// ==========================================================
export const loginUser = async (email, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    // On successful login, store the JWT token in localStorage.
    // This token will be sent with subsequent authenticated requests.
    localStorage.setItem('jwtToken', data.token);
    localStorage.setItem('user', JSON.stringify({
      _id: data._id,
      name: data.name,
      email: data.email,
      role: data.role,
    }));

    console.log('Login successful:', data);
    return data;
  } catch (error) {
    console.error('Error during login:', error.message);
    throw error; // Re-throw to be handled by the UI component
  }
};
/*
Explanation:
- We send a POST request to `/api/auth/login` with the user's email and password in the body.
- The `Content-Type` header tells the server we're sending JSON.
- If the login is successful (response.ok is true), the server sends back a JWT token and user info.
- We save this token and user info in `localStorage` so the user stays logged in and we can use the token for future requests.
- Basic error handling is included.
*/


// ==========================================================
// 2. User Signup / Register (POST /api/users)
// Purpose: Creates a new user account.
// ==========================================================
export const signupUser = async (name, email, password, role = 'student') => {
  try {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password, role }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Signup failed');
    }

    // After signup, you might automatically log the user in by storing the token
    localStorage.setItem('jwtToken', data.token);
    localStorage.setItem('user', JSON.stringify({
      _id: data._id,
      name: data.name,
      email: data.email,
      role: data.role,
    }));

    console.log('Signup successful:', data);
    return data;
  } catch (error) {
    console.error('Error during signup:', error.message);
    throw error;
  }
};
/*
Explanation:
- Similar to login, a POST request is sent to `/api/users` with new user details.
- The backend handles password hashing and user creation.
- If successful, a new user is created, and typically they are automatically logged in, receiving and storing a JWT.
*/


// ==========================================================
// 3. Get Course List (GET /api/courses)
// Purpose: Fetches a list of all courses the logged-in user is associated with.
// ==========================================================
export const getCourses = async () => {
  try {
    // We use our authenticatedFetch helper because this route requires a JWT token.
    const response = await authenticatedFetch(`${API_BASE_URL}/courses`);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch courses');
    }

    console.log('Courses fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('Error fetching courses:', error.message);
    throw error;
  }
};
/*
Explanation:
- This is a GET request to `/api/courses`.
- Because this route is protected, we use `authenticatedFetch` which automatically adds the `Authorization` header with the JWT token from `localStorage`.
- The server responds with an array of course objects.
*/


// ==========================================================
// 4. Submit Assignment (POST /api/assignments/:id/submissions)
// Purpose: Allows a student to submit work for a specific assignment.
// ==========================================================
export const submitAssignment = async (assignmentId, submissionData) => {
  try {
    const response = await authenticatedFetch(`${API_BASE_URL}/assignments/${assignmentId}/submissions`, {
      method: 'POST',
      body: JSON.stringify(submissionData), // submissionData can include submissionText or submissionUrl
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Assignment submission failed');
    }

    console.log('Assignment submitted successfully:', data);
    return data;
  } catch (error) {
    console.error('Error submitting assignment:', error.message);
    throw error;
  }
};
/*
Explanation:
- This is a POST request to a specific assignment's submission endpoint.
- It's also a protected route, so `authenticatedFetch` is used.
- The `submissionData` (e.g., text content or a URL to a file) is sent in the request body.
- The backend creates or updates a `Submission` record for the logged-in student.
*/

// ==========================================================
// 5. Get User Profile (GET /api/auth/user) - Example for protected routes
// Purpose: Fetches the profile of the currently logged-in user.
// ==========================================================
export const getUserProfile = async () => {
  try {
    const response = await authenticatedFetch(`${API_BASE_URL}/auth/user`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch user profile');
    }

    console.log('User profile fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('Error fetching user profile:', error.message);
    throw error;
  }
};
/*
Explanation:
- This is a GET request to a protected endpoint (`/api/auth/user`).
- `authenticatedFetch` ensures the JWT token is sent, allowing the backend to identify the user.
- The server responds with the logged-in user's details (excluding sensitive info like password).
*/

// ==========================================================
// Important Considerations for Frontend Integration:
// ==========================================================
/*
1.  **Error Handling**: Always anticipate API errors (e.g., network issues, server errors, validation failures). Display user-friendly messages.
2.  **Loading States**: Show loading indicators while API calls are in progress to improve user experience.
3.  **UI Updates**: After successful API calls, update your UI to reflect the changes (e.g., redirect after login, show new data, clear form fields).
4.  **Token Management**: Store the JWT token securely (e.g., `localStorage`, `sessionStorage`, or more advanced solutions for larger apps). Ensure it's sent with every authenticated request and cleared on logout.
5.  **Role-Based Access**: The frontend should also check the user's role (obtained during login) to display appropriate UI elements and prevent access to unauthorized sections, even though the backend also enforces it.
6.  **Form Validation**: Implement client-side validation to provide immediate feedback to users before sending data to the server.
7.  **Asynchronous Operations**: All API calls are asynchronous. Use `async/await` for cleaner code.
*/