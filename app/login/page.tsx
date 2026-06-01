"use client"

import { supabase } from "../../lib/supabase"

export default function Login() {

  async function loginWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: "http://localhost:3000"
      }
    })

    if (error) {
      alert("Erro no login 😭")
      console.error(error)
    }
  }

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-6">
        Login
      </h1>

      <button
        onClick={loginWithGoogle}
        className="bg-white text-black px-6 py-3 rounded-xl font-semibold"
      >
        Entrar com Google
      </button>
    </main>
  )
}