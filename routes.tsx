import { createBrowserRouter } from "react-router";
import { Root } from "./Root";
import { LandingPage } from "./LandingPage";
import { LoginPage } from "./LoginPage";
import { SignupPage } from "./SignupPage";
import { DashboardPage } from "./DashboardPage";
import { BookingPage } from "./BookingPage";
import { SettingsPage } from "./SettingsPage";
import { NotFoundPage } from "./NotFoundPage";
import { ProtectedRoute } from "./ProtectedRoute";
import { OperatorRoute } from "./OperatorRoute";
import { OperatorLoginPage } from "./OperatorLoginPage";
import { OperatorDashboardPage } from "./OperatorDashboardPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: LandingPage },
      { path: "login", Component: LoginPage },
      { path: "signup", Component: SignupPage },
      { path: "operator/login", Component: OperatorLoginPage },
      {
        path: "operator/dashboard",
        element: (
          <OperatorRoute>
            <OperatorDashboardPage />
          </OperatorRoute>
        ),
      },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "book/:lotId",
        element: (
          <ProtectedRoute>
            <BookingPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "settings",
        element: (
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        ),
      },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
