
"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChange, signInWithGoogle as firebaseSignIn, signOut as firebaseSignOut, signUpWithEmail as firebaseSignUp, signInWithEmail as firebaseSignInWithEmail, getGoogleRedirectResult, isMobileDevice, GoogleAuthProvider } from '@/lib/firebase/auth';
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => void;
  signOut: () => void;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChange((user) => {
      setUser(user);
      setLoading(false);
    });

    // Handle redirect result on mobile
    if (isMobileDevice()) {
        getGoogleRedirectResult().then((result) => {
            if (result) {
                // This gives you a Google Access Token. You can use it to access the Google API.
                const credential = GoogleAuthProvider.credentialFromResult(result);
                // The signed-in user info.
                const user = result.user;
                setUser(user);
            }
        }).catch((error) => {
            console.error("Error getting redirect result: ", error);
             toast({
                variant: "destructive",
                title: "Sign-in Failed",
                description: "Could not complete sign-in with Google. Please try again.",
            });
        }).finally(() => {
            setLoading(false);
        });
    }

    return () => unsubscribe();
  }, [toast]);

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      await firebaseSignIn();
      // For popup, auth state change will handle it. Redirect will navigate away.
    } catch (error) {
      console.error("Error signing in with Google: ", error);
      toast({
        variant: "destructive",
        title: "Sign-in Failed",
        description: "Could not sign you in with Google. Please try again.",
      });
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut();
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });
    } catch (error) {
      console.error("Error signing out: ", error);
      toast({
        variant: "destructive",
        title: "Sign-out Failed",
        description: "Could not sign you out. Please try again.",
      });
    }
  };

  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    try {
      await firebaseSignUp(email, password, displayName);
      toast({
        title: "Registration Successful",
        description: "Your account has been created. Welcome!",
      });
    } catch (error: any) {
      console.error("Error signing up: ", error);
      let description = "Could not create your account. Please try again.";
      if (error.code === 'auth/email-already-in-use') {
        description = "This email is already registered. Please sign in or use a different email.";
      }
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: description,
      });
    }
  }

  const signInWithEmail = async (email: string, password: string) => {
    try {
      await firebaseSignInWithEmail(email, password);
       toast({
        title: "Sign-in Successful",
        description: "Welcome back!",
      });
    } catch (error: any) {
      console.error("Error signing in: ", error);
      let description = "An unexpected error occurred. Please try again.";
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
          description = "Invalid email or password. Please check your credentials and try again.";
      }
      toast({
        variant: "destructive",
        title: "Sign-in Failed",
        description: description,
      });
    }
  }


  const value = { user, loading, signInWithGoogle, signOut, signUpWithEmail, signInWithEmail };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
