import { createContext, useContext } from 'react'

export const ShellContext = createContext<{ openNav: () => void }>({ openNav: () => {} })
export const useShell = () => useContext(ShellContext)
