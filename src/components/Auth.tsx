import React from "react";
import { auth, googleProvider, signInWithPopup, signOut } from "../firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { LogIn, LogOut, User as UserIcon } from "lucide-react";

export const Auth = () => {
  const [user, loading, error] = useAuthState(auth);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  if (loading) return <div className="p-4 text-gray-500 animate-pulse">Authenticating...</div>;
  if (error) return <div className="p-4 text-red-500">Auth Error: {error.message}</div>;

  return (
    <div className="flex items-center gap-4">
      {user ? (
        <div className="flex items-center gap-3 bg-white/10 p-2 rounded-full pr-4 border border-white/20">
          {user.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || "User"} className="w-8 h-8 rounded-full" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-gray-500" />
            </div>
          )}
          <span className="text-sm font-medium text-white hidden sm:inline">{user.displayName}</span>
          <button
            onClick={handleLogout}
            className="p-1 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <button
          onClick={handleLogin}
          className="flex items-center gap-2 px-6 py-2.5 bg-white text-black font-semibold rounded-full hover:bg-gray-100 transition-all shadow-lg active:scale-95"
        >
          <LogIn className="w-5 h-5" />
          Sign in with Google
        </button>
      )}
    </div>
  );
};
