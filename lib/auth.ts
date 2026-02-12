import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcrypt";
import { userDb } from "./user-db";
import { NextResponse } from "next/server";
import { generateVerificationToken, sendPasswordResetEmail } from "./email";

/**
 * Redirects to sign in page with an error message
 */
export const redirectSignInError = (errorMessage: string) => {
  return NextResponse.redirect(
    `${process.env.NEXT_PUBLIC_APP_URL}/auth/login?error=${encodeURIComponent(errorMessage)}`
  );
};

/**
 * Checks if an email exists in the database and sends a password reset link if it does
 * @param email The email to check and send a reset link to
 * @returns An object indicating success/failure and appropriate message
 */
export const checkEmailAndSendResetLink = async (email: string) => {
  try {
    // Check if user exists
    const user = await userDb.user.findUnique({
      where: { email }
    });
    
    // If no user is found, return an appropriate message
    if (!user) {
      return {
        success: false,
        message: "No account found with that email address.",
        emailSent: false
      };
    }
    
    // Generate a verification token
    const verificationToken = await generateVerificationToken(email, {
      type: "password-reset"
    });
    
    // Send the password reset email with user's name
    await sendPasswordResetEmail(
      email, 
      verificationToken, 
      user.name || undefined  // Pass actual user name from database
    );
    
    return {
      success: true,
      message: "Password reset link sent successfully.",
      emailSent: true
    };
  } catch (error: any) {
    console.error("Error in password reset process:", error);
    return {
      success: false,
      message: "An error occurred while processing your request.",
      emailSent: false,
      error: error.message
    };
  }
};

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/error", 
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await userDb.user.findUnique({
          where: {
            email: credentials.email,
          },
        });

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await compare(credentials.password, user.password);

        if (!isPasswordValid) {
          return null;
        }
        
        // Check if email is verified (unless skipping verification)
        const skipVerification = process.env.SKIP_EMAIL_VERIFICATION === 'true';
        if (!skipVerification && !user.emailVerified) {
          throw new Error("email_not_verified");
        }

        return {
          id: user.id,
          email: user.email || "",
          name: user.name || "",
          role: user.role || "user",
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
}; 