import { createContext, useContext, useEffect, useState, ReactNode } from "react"
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "firebase/auth"
import { auth, googleProvider } from "./config"

interface AuthContextType {
  currentUser: User | null
  loading: boolean
  signup: (email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  getIdToken: () => Promise<string | null>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  async function signup(email: string, password: string) {
    console.log("AuthContext: signup called with email:", email)
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password)
      console.log("AuthContext: signup successful", result.user)
    } catch (error) {
      console.error("AuthContext: signup failed", error)
      throw error
    }
  }

  async function login(email: string, password: string) {
    console.log("AuthContext: login called with email:", email)
    try {
      const result = await signInWithEmailAndPassword(auth, email, password)
      console.log("AuthContext: login successful", result.user)
    } catch (error) {
      console.error("AuthContext: login failed", error)
      throw error
    }
  }

  async function loginWithGoogle() {
    await signInWithPopup(auth, googleProvider)
  }

  async function logout() {
    await firebaseSignOut(auth)
  }

  async function getIdToken(): Promise<string | null> {
    if (!currentUser) return null
    return await currentUser.getIdToken()
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user)
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const value = {
    currentUser,
    loading,
    signup,
    login,
    loginWithGoogle,
    logout,
    getIdToken,
  }

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>
}
