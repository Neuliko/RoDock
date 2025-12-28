## Packages
framer-motion | Complex animations for page transitions and modal entries
lucide-react | Iconography (already in base stack, but emphasized)
date-fns | Formatting timestamps for trainings and logs
clsx | Utility for conditional class names
tailwind-merge | Utility for merging tailwind classes

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  display: ["var(--font-display)"],
  sans: ["var(--font-sans)"],
}
Authentication uses Roblox OAuth via /api/auth/roblox (backend handles redirect)
Protected routes require checking /api/auth/me
