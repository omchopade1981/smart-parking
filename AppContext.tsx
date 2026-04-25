import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { getTranslation, TranslationKey } from "./translations";
import { supabase } from "./supabaseClient";
import type { User as SupabaseUser, Session } from "@supabase/supabase-js";

export type Language = {
  code: string;
  name: string;
  nativeName: string;
  dir: "ltr" | "rtl";
};

export const languages: Language[] = [
  { code: "en", name: "English", nativeName: "English", dir: "ltr" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", dir: "ltr" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", dir: "ltr" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", dir: "ltr" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", dir: "ltr" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", dir: "ltr" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", dir: "ltr" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", dir: "ltr" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", dir: "ltr" },
  { code: "ur", name: "Urdu", nativeName: "اردو", dir: "rtl" },
  { code: "or", name: "Odia", nativeName: "ओडिया", dir: "ltr" },
];

export type AppUser = {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: "DRIVER" | "OPERATOR";
  avatarUrl?: string;
} | null;

export type UserLocation = {
  lat: number;
  lng: number;
  label?: string;
} | null;

type AppContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  user: AppUser;
  setUser: (user: AppUser) => void;
  isAuthenticated: boolean;
  userLocation: UserLocation;
  setUserLocation: (loc: UserLocation) => void;
  signOut: () => Promise<void>;
  authLoading: boolean;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

function mapSupabaseUser(supabaseUser: SupabaseUser | null): AppUser {
  if (!supabaseUser) return null;
  const meta = supabaseUser.user_metadata || {};
  return {
    id: supabaseUser.id,
    email: supabaseUser.email || "",
    fullName: meta.full_name || meta.name || supabaseUser.email?.split("@")[0] || "User",
    phone: meta.phone || "",
    role: meta.role || "DRIVER",
    avatarUrl: meta.avatar_url,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(languages[0]);
  const [user, setUser] = useState<AppUser>(null);
  const [userLocation, setUserLocation] = useState<UserLocation>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const t = useCallback(
    (key: TranslationKey) => getTranslation(language.code, key),
    [language.code]
  );

  // Listen for Supabase auth state changes
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(mapSupabaseUser(session?.user ?? null));
      setAuthLoading(false);
    });

    // Subscribe to auth changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(mapSupabaseUser(session?.user ?? null));
        setAuthLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        user,
        setUser,
        isAuthenticated: !!user,
        userLocation,
        setUserLocation,
        signOut,
        authLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}