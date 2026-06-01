"use client"

import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"
import { v4 as uuidv4 } from "uuid"

type Song = {
  id: string
  title: string
  file_url: string
  created_at: string
  user_name: string
  cover_url: string
}

export default function Home() {
  const [user, setUser] = useState<any>(null)
  const [file, setFile] = useState<File | null>(null)
  const [cover, setCover] = useState<File | null>(null)
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function checkUser() {
      const { data } = await supabase.auth.getSession()
      setUser(data.session?.user ?? null)
    }

    checkUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    fetchSongs()
  }, [])

  async function fetchSongs() {
    const { data, error } = await supabase
      .from("songs")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error(error)
      return
    }

    setSongs(data ?? [])
  }

  async function uploadMusic() {
    if (!user) {
      alert("Você precisa estar logado!")
      return
    }

    if (!file) {
      alert("Selecione uma música!")
      return
    }

    setLoading(true)

    try {
      const fileName = `${uuidv4()}.mp3`
      const coverName = `${uuidv4()}.jpg`

      const { error: uploadError } = await supabase.storage
        .from("songs")
        .upload(fileName, file, {
          contentType: file.type,
        })
      let coverUrl = ""

if (cover) {
  const { error: coverError } = await supabase.storage
    .from("covers")
    .upload(coverName, cover, {
      contentType: cover.type,
    })

  if (!coverError) {
    const { data: coverData } = supabase.storage
      .from("covers")
      .getPublicUrl(coverName)

    coverUrl = coverData.publicUrl
  }
}

      if (uploadError) {
        throw uploadError
      }

      const { data: publicUrlData } = supabase.storage
        .from("songs")
        .getPublicUrl(fileName)

      const { error: dbError } = await supabase
        .from("songs")
        .insert([
          {
            title: file.name,
            file_url: publicUrlData.publicUrl,
            cover_url: coverUrl,
            user_id: user.id,
            user_name:
              user.user_metadata?.full_name ||
              user.user_metadata?.name ||
              user.email,
              
          },
        ])

      if (dbError) {
        throw dbError
      }

      setFile(null)
setCover(null)

await fetchSongs()

      alert("Música enviada 🔥")
    } catch (error) {
      console.error(error)
      alert("Erro ao enviar música 😭")
    }

    setLoading(false)
  }

  async function logout() {
    await supabase.auth.signOut()
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-zinc-950 via-black to-zinc-900 text-white flex flex-col items-center py-10 px-4">
      <div className="w-full max-w-5xl flex justify-between items-center mb-10">
        <h1 className="text-5xl font-black">
          🎵 Underground Music
        </h1>

        {user ? (
          <div className="flex items-center gap-4">
            <p className="text-green-400 text-sm">
              {user.email}
            </p>

            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-xl"
            >
              Sair
            </button>
          </div>
        ) : (
          <a
            href="/login"
            className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-xl"
          >
            Login
          </a>
        )}
      </div>

      <div className="w-full max-w-5xl mb-10">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
          <h2 className="text-2xl font-bold mb-2">
            Bem-vindo ao Underground Music 🎵
          </h2>

          <p className="text-zinc-400">
            Compartilhe suas músicas, descubra artistas e fortaleça a cena independente.
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 mb-12">
        <input
          type="file"
          accept=".mp3,audio/mpeg"  
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="text-white"
        />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setCover(e.target.files?.[0] || null)}
          className="text-white"
/>
        <button
          onClick={uploadMusic}
          disabled={loading}
          className="bg-green-500 hover:bg-green-400 px-8 py-3 rounded-full font-bold transition shadow-lg disabled:opacity-50"
        >
          {loading ? "Enviando..." : "Upload Música"}
        </button>
      </div>

      <div className="w-full max-w-5xl">
        <h2 className="text-3xl font-bold mb-6">
          Feed de Músicas
        </h2>

        {songs.length === 0 ? (
          <p className="text-zinc-400">
            Nenhuma música ainda.
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            {songs.map((song) => (
              <div
                key={song.id}
                className="bg-zinc-900/80 backdrop-blur p-6 rounded-3xl border border-zinc-800 shadow-xl hover:border-green-500 transition"
              >
                <p className="text-sm text-green-400 mb-2 font-semibold">
                  👤 {song.user_name || "Artista desconhecido"}
                </p>

          {song.cover_url && (
          <img
            src={song.cover_url}
            alt={song.title}
            className="w-full h-64 object-cover rounded-2xl mb-4"
  />
)}

                <p className="font-bold text-lg mb-4">
                  {song.title}
                </p>

                <audio
                  controls
                  src={song.file_url}
                  className="w-full"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}