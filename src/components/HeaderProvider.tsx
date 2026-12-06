"use client";

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

/**
 * Shared state for the site header.
 *
 * The hamburger used to be a fixed button rendered by MobileSidebar at
 * `top-4 left-4`, while the Navbar reserved space for it with `pl-11`. The two
 * were separate layers, so they never lined up: the button was 44 px tall in a
 * 64 px bar on phones and 8 px off-centre in the 80 px tablet bar. Owning the
 * state here lets the trigger live inside the header row, where flexbox
 * centres it with the logo, and lets the drawer keep working.
 */
const HeaderContext = createContext<{
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
} | null>(null);

export function HeaderProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <HeaderContext.Provider value={{ open, setOpen }}>
      {children}
    </HeaderContext.Provider>
  );
}

export function useHeader() {
  const ctx = useContext(HeaderContext);
  if (!ctx) throw new Error("useHeader must be used inside HeaderProvider");
  return ctx;
}
