import { Outlet } from "react-router";
import { ThemeProvider } from "next-themes";
import { Toaster } from "./sonner";

export function Root() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <Outlet />
      <Toaster />
    </ThemeProvider>
  );
}
