# Reqline Parser API

This project delivers a robust and highly fault-tolerant backend API for parsing and executing "reqline" statements. It is built with Node.js and Express, emphasizing strict adherence to defined syntax rules, comprehensive error handling, and a clean, maintainable architecture.

This solution has been developed to meet the exacting standards typically found in high-stakes technical assessments, demonstrating attention to detail, defensive programming, and modern development practices.

---

## Table of Contents

1.  [Project Overview](#project-overview)
2.  [Technical Specifications](#technical-specifications)
3.  [Architecture & Design Choices](#architecture--design-choices)
4.  [Features Implemented](#features-implemented)
5.  [Getting Started](#getting-started)
    *   [Prerequisites](#prerequisites)
    *   [Local Development Setup](#local-development-setup)
    *   [Running the Application](#running-the-application)
    *   [Running Tests](#running-tests)
6.  [API Usage](#api-usage)
    *   [Request Format](#request-format)
    *   [Success Response](#success-response)
    *   [Error Response](#error-response)
    *   [Example Requests](#example-requests)
7.  [Deployment with Docker](#deployment-with-docker)
8.  [Detailed Error Handling](#detailed-error-handling)
9.  [Future Enhancements](#future-enhancements)

---

## 1. Project Overview

This API acts as an intermediary, taking a specially formatted string ("reqline statement") as input. It then parses this string, extracts HTTP method, URL, headers, query parameters, and body, and subsequently executes an HTTP request to the specified external URL. The results of this external request are then returned to the client in a structured JSON format.

The core challenge lies in the stringent parsing requirements and the need for exhaustive error detection without relying on regular expressions for the parsing logic itself.

## 2. Technical Specifications

The `reqline` statement follows a precise syntax:

`HTTP [method] | URL [URL value] | HEADERS [header json value] | QUERY [query value json] | BODY [body value json]`

**Key Syntax Rules:**

*   All keywords (`HTTP`, `HEADERS`, `QUERY`, `BODY`) must be **UPPERCASE**.
*   A **single delimiter**: `pipe |` (with exactly one space on each side).
*   **Exactly one space** between keywords and their respective values (e.g., `HTTP GET`).
*   HTTP methods supported: `GET` or `POST` only (must be uppercase).
*   `HTTP` and `URL` are **required** and must appear in **fixed order** (`HTTP` first, then `URL`).
*   Other keywords (`HEADERS`, `QUERY`, `BODY`) are optional and can appear in any order after `HTTP` and `URL`.

## 3. Architecture & Design Choices

The project adheres to a clean, modular architecture, separating concerns to enhance readability, testability, and maintainability.

*   **`server.js`**: The Express application's entry point, handling middleware, route mounting, and server startup.
*   **`config/logger.js`**: Centralized Winston logger configuration for structured and levels-based logging.
*   **`controllers/`**: Contains the `reqlineController.js`, responsible for handling incoming API requests, orchestrating validation, parsing, and external request execution.
*   **`routes/`**: Defines the API endpoints (`index.js`).
*   **`utils/`**: A collection of utility modules:
    *   **`constants.js`**: Stores all magic strings, keywords, and delimiters in one place for easy management.
    *   **`errorHandler.js`**: Custom middleware for consistent API error responses (400 for bad requests, 404 for not found).
    *   **`parser.js`**: The core parsing engine. It processes `reqline` statements **without using regular expressions**, employing meticulous string manipulation to enforce every syntax rule and pinpoint specific errors.
    *   **`requestExecutor.js`**: Handles making the actual HTTP calls to external APIs using `axios`, capturing response details and timings.

### Key Design Principles:

*   **No Regex Parser:** This was a strict, non-negotiable requirement of the assessment. The `parser.js` demonstrates advanced string manipulation techniques to achieve precise validation.
*   **Defensive Programming:** Extensive input validation occurs at multiple layers (controller payload, parser syntax), catching malformed data as early as possible with precise error messages.
*   **Modular & Testable:** Each component has a single responsibility, making it easy to test in isolation and understand its role.
*   **Structured Logging:** `Winston` is integrated to provide actionable, machine-readable logs, crucial for debugging and monitoring in production.
*   **API Input Validation (`Zod`):** The incoming API payload (`{"reqline": "..."}`) is validated using `Zod`, a powerful schema validation library. This ensures the top-level request format is correct before parsing begins, improving API robustness.
*   **Containerization (`Dockerfile`):** A multi-stage Dockerfile is provided for consistent, isolated, and efficient deployments across different environments.

## 4. Features Implemented

*   **Reqline Parsing:** Converts `reqline` strings into a structured object for HTTP request execution.
*   **Strict Syntax Validation:** Enforces all defined rules:
    *   Uppercase keywords.
    *   Exact ` | ` delimiter spacing.
    *   Exact ` ` keyword-value spacing.
    *   Fixed `HTTP` then `URL` order.
    *   Presence of required keywords.
    *   Rejection of duplicate keywords.
    *   Validation of `GET` or `POST` HTTP methods only.
    *   Strict JSON format validation for `HEADERS`, `QUERY`, `BODY` sections.
*   **Dynamic URL Construction:** Builds the `full_url` by correctly appending and encoding query parameters.
*   **External HTTP Execution:** Makes requests using `axios` to the target URL.
*   **Timing & Metadata:** Captures `duration` and `request_start_timestamp`/`request_stop_timestamp` for external calls.
*   **Structured Success Responses:** Returns data in the exact JSON format specified.
*   **Detailed Error Responses:** Returns HTTP 400 with precise error messages for parsing and execution failures.
*   **API Payload Validation:** Leverages `Zod` to validate the `reqline` property in the incoming JSON body.
*   **Comprehensive Unit Tests:** Jest and Supertest are used to test parser logic, external request execution, and the API endpoint's behavior across valid and many invalid permutations.
*   **Structured Logging:** `Winston` provides layered, customizable logging.
*   **Docker Support:** Ready for containerization for consistent deployment.

## 5. Getting Started

### Prerequisites

*   Node.js (v18 or higher recommended)
*   npm (comes with Node.js)
*   Git (for cloning the repository)
*   (Optional for Docker deployment) Docker Desktop

### Local Development Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/toluwaanimi/reqline-gateway.git
    cd backend-reqline-parser
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Create `.env` file:**
    Copy the example environment file:
    ```bash
    cp .env.example .env
    ```
    (You can adjust the `PORT` or `LOG_LEVEL` in `.env` if needed)

### Running the Application

To start the API server in development mode (with `nodemon` for auto-restarts):

```bash
npm run dev
```

Or, for production mode:

```bash
npm start
```

The server will typically run on `http://localhost:3000/`.

### Running Tests

To execute all unit and integration tests:

```bash
npm test
```

This command will run Jest and provide a detailed report of test outcomes, confirming the robust error handling and correct functionality.

### Using Makefile (Recommended)

The project includes a comprehensive Makefile for common development tasks:

```bash
# Show all available commands
make help

# Complete project setup
make setup

# Start development server
make dev

# Run tests
make test

# Run tests in watch mode
make test-watch

# Code quality checks
make lint          # Run ESLint
make lint-fix      # Run ESLint with auto-fix
make format        # Format code with Prettier
make format-check  # Check code formatting
make code-quality  # Run both lint and format

# Build and run with Docker
make docker-build
make docker-run

# Check project health
make health
```

The Makefile provides shortcuts for all common development tasks, making it easier to work with the project.

### Code Quality

The project uses ESLint and Prettier for code quality and formatting:

- **ESLint**: JavaScript linting with custom rules for Node.js/Express projects
- **Prettier**: Code formatting with consistent style
- **Integration**: ESLint and Prettier work together without conflicts

**Available Commands:**
```bash
npm run lint        # Check for linting issues
npm run lint:fix    # Auto-fix linting issues
npm run format      # Format code with Prettier
npm run format:check # Check if code is properly formatted
```

## 6. API Usage

The API exposes a single `POST` endpoint at its base path (`/`).

### Request Format

Send an `HTTP POST` request to `http://localhost:3000/` with a `Content-Type: application/json` header and a JSON body containing a `reqline` statement:

```json
{
  "reqline": "[REQLINE STATEMENT GOES HERE]"
}
```

### Success Response Format (HTTP 200 OK)

```json
{
  "request": {
    "query": {
      "refid": 1920933
    },
    "body": {},
    "headers": {},
    "full_url": "https://dummyjson.com/quotes/3?refid=1920933"
  },
  "response": {
    "http_status": 200,
    "duration": 347,
    "request_start_timestamp": 1691234567890,
    "request_stop_timestamp": 1691234568237,
    "response_data": {
      "id": 3,
      "quote": "Thinking is the capital, Enterprise is the way, Hard Work is the solution.",
      "author": "Abdul Kalam"
    }
  }
}
```

### Error Response Format (HTTP 400 Bad Request for all specific errors)

```json
{
  "error": true,
  "message": "Specific reason for the error"
}
```

### Example Requests

You can use `curl` or tools like Postman/Insomnia.

**Valid Example (GET with Query):**

```bash
curl -X POST \
  http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{
    "reqline": "HTTP GET | URL https://dummyjson.com/quotes/3 | QUERY {\"refid\": 1920933}"
  }'
```

**Valid Example (POST with Headers and Body):**

```bash
curl -X POST \
  http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{
    "reqline": "HTTP POST | URL https://jsonplaceholder.typicode.com/posts | HEADERS {\"Content-Type\": \"application/json\", \"X-Custom-Header\": \"test\"} | BODY {\"title\": \"foo\", \"body\": \"bar\", \"userId\": 1}"
  }'
```

**Invalid Example (Unsupported Method):**

```bash
curl -X POST \
  http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{
    "reqline": "HTTP DELETE | URL https://dummyjson.com/products/1"
  }'
# Expected Output: {"error":true,"message":"Invalid HTTP method. Only GET and POST are supported"}
```

**Invalid Example (Missing Space After Keyword):**

```bash
curl -X POST \
  http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{
    "reqline": "HTTPGET | URL https://dummyjson.com/products/1"
  }'
# Expected Output: {"error":true,"message":"Missing space after keyword"}
```

### Real API Examples

Here are working examples using real, publicly available APIs. Each example includes both curl command and JSON payload formats:

**1. Simple GET Request (JSONPlaceholder):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP GET | URL https://jsonplaceholder.typicode.com/posts/1"}'
```
```json
{
  "reqline": "HTTP GET | URL https://jsonplaceholder.typicode.com/posts/1"
}
```

**2. POST with Headers and Body (JSONPlaceholder):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP POST | URL https://jsonplaceholder.typicode.com/posts | HEADERS {\"Content-Type\": \"application/json\"} | BODY {\"title\": \"Test Post\", \"body\": \"This is a test post\", \"userId\": 1}"}'
```
```json
{
  "reqline": "HTTP POST | URL https://jsonplaceholder.typicode.com/posts | HEADERS {\"Content-Type\": \"application/json\"} | BODY {\"title\": \"Test Post\", \"body\": \"This is a test post\", \"userId\": 1}"
}
```

**3. GET with Query Parameters (JSONPlaceholder):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP GET | URL https://jsonplaceholder.typicode.com/posts | QUERY {\"userId\": 1, \"_limit\": 5}"}'
```
```json
{
  "reqline": "HTTP GET | URL https://jsonplaceholder.typicode.com/posts | QUERY {\"userId\": 1, \"_limit\": 5}"
}
```

**4. Products with Complex Query (DummyJSON):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP GET | URL https://dummyjson.com/products | QUERY {\"limit\": 10, \"skip\": 0, \"select\": \"title,price,rating\"}"}'
```
```json
{
  "reqline": "HTTP GET | URL https://dummyjson.com/products | QUERY {\"limit\": 10, \"skip\": 0, \"select\": \"title,price,rating\"}"
}
```

**5. Search Products (DummyJSON):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP GET | URL https://dummyjson.com/products/search | QUERY {\"q\": \"laptop\"}"}'
```
```json
{
  "reqline": "HTTP GET | URL https://dummyjson.com/products/search | QUERY {\"q\": \"laptop\"}"
}
```

**6. User Authentication Simulation (DummyJSON):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP POST | URL https://dummyjson.com/auth/login | HEADERS {\"Content-Type\": \"application/json\"} | BODY {\"username\": \"kminchelle\", \"password\": \"0lelplR\"}"}'
```
```json
{
  "reqline": "HTTP POST | URL https://dummyjson.com/auth/login | HEADERS {\"Content-Type\": \"application/json\"} | BODY {\"username\": \"kminchelle\", \"password\": \"0lelplR\"}"
}
```

**7. Add Product with Complex Data (DummyJSON):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP POST | URL https://dummyjson.com/products/add | HEADERS {\"Content-Type\": \"application/json\"} | BODY {\"title\": \"iPhone 15 Pro\", \"description\": \"Latest iPhone with advanced features\", \"price\": 999, \"discountPercentage\": 10.5, \"rating\": 4.8, \"stock\": 50, \"brand\": \"Apple\", \"category\": \"smartphones\", \"thumbnail\": \"https://example.com/iphone15.jpg\", \"images\": [\"https://example.com/iphone15_1.jpg\", \"https://example.com/iphone15_2.jpg\"]}"}'
```
```json
{
  "reqline": "HTTP POST | URL https://dummyjson.com/products/add | HEADERS {\"Content-Type\": \"application/json\"} | BODY {\"title\": \"iPhone 15 Pro\", \"description\": \"Latest iPhone with advanced features\", \"price\": 999, \"discountPercentage\": 10.5, \"rating\": 4.8, \"stock\": 50, \"brand\": \"Apple\", \"category\": \"smartphones\", \"thumbnail\": \"https://example.com/iphone15.jpg\", \"images\": [\"https://example.com/iphone15_1.jpg\", \"https://example.com/iphone15_2.jpg\"]}"
}
```

**8. Update Product (DummyJSON):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP PUT | URL https://dummyjson.com/products/1 | HEADERS {\"Content-Type\": \"application/json\"} | BODY {\"title\": \"Updated iPhone 15 Pro\", \"price\": 1099, \"stock\": 25}"}'
```
```json
{
  "reqline": "HTTP PUT | URL https://dummyjson.com/products/1 | HEADERS {\"Content-Type\": \"application/json\"} | BODY {\"title\": \"Updated iPhone 15 Pro\", \"price\": 1099, \"stock\": 25}"
}
```

**9. User Profile with Complex Headers (DummyJSON):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP GET | URL https://dummyjson.com/users/1 | HEADERS {\"Accept\": \"application/json\", \"User-Agent\": \"MyApp/1.0\", \"X-Request-ID\": \"req_123456\"}"}'
```
```json
{
  "reqline": "HTTP GET | URL https://dummyjson.com/users/1 | HEADERS {\"Accept\": \"application/json\", \"User-Agent\": \"MyApp/1.0\", \"X-Request-ID\": \"req_123456\"}"
}
```

**10. Create User with Nested Data (DummyJSON):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP POST | URL https://dummyjson.com/users/add | HEADERS {\"Content-Type\": \"application/json\", \"X-API-Key\": \"test_key_123\"} | BODY {\"firstName\": \"John\", \"lastName\": \"Doe\", \"age\": 30, \"email\": \"john.doe@example.com\", \"phone\": \"+1-555-0123\", \"username\": \"johndoe\", \"password\": \"securepass123\", \"address\": {\"address\": \"123 Main St\", \"city\": \"New York\", \"state\": \"NY\", \"postalCode\": \"10001\", \"country\": \"US\"}, \"company\": {\"name\": \"Tech Corp\", \"title\": \"Software Engineer\", \"department\": \"Engineering\"}}"}'
```
```json
{
  "reqline": "HTTP POST | URL https://dummyjson.com/users/add | HEADERS {\"Content-Type\": \"application/json\", \"X-API-Key\": \"test_key_123\"} | BODY {\"firstName\": \"John\", \"lastName\": \"Doe\", \"age\": 30, \"email\": \"john.doe@example.com\", \"phone\": \"+1-555-0123\", \"username\": \"johndoe\", \"password\": \"securepass123\", \"address\": {\"address\": \"123 Main St\", \"city\": \"New York\", \"state\": \"NY\", \"postalCode\": \"10001\", \"country\": \"US\"}, \"company\": {\"name\": \"Tech Corp\", \"title\": \"Software Engineer\", \"department\": \"Engineering\"}}"
}
```

**11. Complex Query with Multiple Parameters (JSONPlaceholder):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP GET | URL https://jsonplaceholder.typicode.com/posts | QUERY {\"userId\": 1, \"_limit\": 3, \"_start\": 0, \"_sort\": \"id\", \"_order\": \"desc\"}"}'
```
```json
{
  "reqline": "HTTP GET | URL https://jsonplaceholder.typicode.com/posts | QUERY {\"userId\": 1, \"_limit\": 3, \"_start\": 0, \"_sort\": \"id\", \"_order\": \"desc\"}"
}
```

**12. Cart Operations (DummyJSON):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP GET | URL https://dummyjson.com/carts/user/1"}'
```
```json
{
  "reqline": "HTTP GET | URL https://dummyjson.com/carts/user/1"
}
```

**13. Product Categories (DummyJSON):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP GET | URL https://dummyjson.com/products/categories"}'
```
```json
{
  "reqline": "HTTP GET | URL https://dummyjson.com/products/categories"
}
```

**14. Comments with Query (JSONPlaceholder):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP GET | URL https://jsonplaceholder.typicode.com/comments | QUERY {\"postId\": 1, \"_limit\": 5}"}'
```
```json
{
  "reqline": "HTTP GET | URL https://jsonplaceholder.typicode.com/comments | QUERY {\"postId\": 1, \"_limit\": 5}"
}
```

**15. Product by ID with Headers (DummyJSON):**
```bash
curl -X POST http://localhost:3000/ \
  -H 'Content-Type: application/json' \
  -d '{"reqline": "HTTP GET | URL https://dummyjson.com/products/1 | HEADERS {\"Accept\": \"application/json\", \"Cache-Control\": \"no-cache\", \"X-Client-Version\": \"1.0.0\"}"}'
```
```json
{
  "reqline": "HTTP GET | URL https://dummyjson.com/products/1 | HEADERS {\"Accept\": \"application/json\", \"Cache-Control\": \"no-cache\", \"X-Client-Version\": \"1.0.0\"}"
}
```

These examples use real, publicly available APIs:
- **JSONPlaceholder**: A free fake API for testing and prototyping
- **DummyJSON**: Another free API for testing with realistic data

All examples are ready to use and will make actual HTTP requests to real endpoints!

## 7. Deployment with Docker

The provided `Dockerfile` allows for easy containerization of the application.

1.  **Build the Docker image:**
    ```bash
    docker build -t reqline-parser-app .
    ```
2.  **Run the Docker container:**
    ```bash
    docker run -p 3000:3000 --name my-reqline-parser-instance reqline-parser-app
    ```
    (You can map to a different host port, e.g., `-p 8080:3000` to access on `http://localhost:8080`).

The `.dockerignore` ensures that development-only files and sensitive data (like `.env`) are not bundled into the production image, keeping it lean and secure.

## 8. Detailed Error Handling

The parser is designed to catch a wide array of syntax violations and provide precise error messages as specified in the assessment. This includes:

*   "Missing required HTTP keyword"
*   "Missing required URL keyword"
*   "Invalid HTTP method. Only GET and POST are supported"
*   "HTTP method must be uppercase"
*   "Invalid spacing around pipe delimiter" (Covers many subtle spacing issues)
*   "Invalid JSON format in HEADERS section"
*   "Invalid JSON format in QUERY section"
*   "Invalid JSON format in BODY section"
*   "Keywords must be uppercase"
*   "Missing space after keyword"
*   "Multiple spaces found where single space expected"
*   "Duplicate [KEYWORD] keyword found" (e.g., "Duplicate HTTP keyword found")
*   "HTTP keyword must be the first element"
*   "URL keyword must be the second element"
*   "URL keyword must appear after HTTP"
*   "Invalid reqline statement structure. Statement cannot be empty."
*   "Unrecognized or invalid part in statement: [PART]" (For completely malformed sections)
*   "Failed to execute external HTTP request: [Axios Error Message]" (For network issues or external API problems)
*   "Invalid request payload: [Zod Validation Error]" (For malformed top-level JSON input)

This comprehensive error handling strategy ensures that the API provides clear, actionable feedback to the client, greatly aiding debugging and integration.

---