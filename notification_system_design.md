# Notification System Architecture

## System Overview
The Notification System is designed to allow users to view, filter, and manage alerts and system messages. It uses a modern React frontend connected to a mocked backend API. All frontend activity is centrally monitored via a custom logging middleware that reports directly to the AffordMed evaluation service.

## Frontend Architecture
The frontend is built using **React (Vite) + TypeScript** for strong typing and fast development.
- **Styling**: Pure CSS with CSS Variables, implementing a premium "glassmorphism" dark mode theme. No external UI frameworks (like Tailwind) were used.
- **State Management**: React Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`) handle all local state, including filtering and notification CRUD operations.
- **Data Fetching**: Custom API wrappers (`apiFetch`) using the native `fetch` API.

### Component Breakdown
1. **App**: The main container handling layout and global state hook initialization.
2. **AppHeader**: Displays the title and a notification bell with an unread badge. Contains global actions like "Mark all read" and "Refresh".
3. **FilterBar**: Allows filtering notifications by status (Unread, Read, Archived) and severity (Info, Warning, Error, Success).
4. **NotificationList**: Renders the grid/feed of `NotificationCard`s, handles empty states, and loading skeletons.
5. **NotificationCard**: Displays a single notification with expanding details, severity indicators, and actions (archive, delete).
6. **CreateNotificationForm**: A modal for composing new notifications with validation.

## Logging Middleware Design
The application includes a strict, centralized logging middleware (`logging_middleware/index.ts`) that intercepts all critical user actions, API requests, and component lifecycle events.

- **Location**: Situated outside the frontend source `logging_middleware/` to be shared or maintained independently.
- **Structure**: Every log conforms to the required `LogPayload` interface (`stack`, `level`, `package`, `message`).
- **Integration**: The frontend imports this logger and wraps key events. It uses `import.meta.env` to resolve the `access_token` securely at runtime.
- **Error Handling**: The logger includes a `try/catch` block to ensure that if the AffordMed logging server is down, it never crashes the main frontend application.

## API Integration Details
The API layer (`src/api/notificationApi.ts`) centralizes all outgoing HTTP requests.
- All requests and responses automatically trigger the logging middleware.
- In the absence of a live backend during initial setup, the frontend relies on `useNotifications.ts` to provide a fallback to mock data, ensuring the UI remains testable and fully functional.
