"use client"

import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { useEffect, useState } from "react"

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  return (
    <button
      onClick={toggleTheme}
      className="nav-glow relative h-8 w-8 rounded-md flex items-center justify-center bg-transparent transition-all duration-200"
      aria-label={mounted ? `Switch to ${theme === "dark" ? "light" : "dark"} theme` : "Toggle theme"}
      title="Theme"
    >
      <div className="relative w-6 h-6 flex items-center justify-center">
        {mounted && theme === "dark" ? (
          <Moon className="h-5 w-5 text-[#326CE5] dark:!text-white hover:text-[#2557c7] dark:hover:text-gray-200 transition-colors" />
        ) : (
          <Sun className="h-5 w-5 text-[#326CE5] dark:!text-white hover:text-[#2557c7] dark:hover:text-gray-200 transition-colors" />
        )}
      </div>
    </button>
  )
}

export default ThemeToggle