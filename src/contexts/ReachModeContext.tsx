import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/** 휠체어·어린이·저신장 이용자를 위해 화면을 축소해 하단에 붙이는 모드 */
type ReachModeContextValue = {
  isReachMode: boolean;
  setReachMode: (on: boolean) => void;
  toggleReachMode: () => void;
};

const ReachModeContext = createContext<ReachModeContextValue | null>(null);

export function ReachModeProvider({ children }: { children: ReactNode }) {
  const [isReachMode, setReachMode] = useState(false);
  const toggleReachMode = useCallback(() => {
    setReachMode((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({ isReachMode, setReachMode, toggleReachMode }),
    [isReachMode, toggleReachMode],
  );

  return (
    <ReachModeContext.Provider value={value}>{children}</ReachModeContext.Provider>
  );
}

export function useReachMode() {
  const ctx = useContext(ReachModeContext);
  if (!ctx) {
    throw new Error("useReachMode must be used within ReachModeProvider");
  }
  return ctx;
}
