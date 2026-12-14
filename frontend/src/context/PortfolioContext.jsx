import { createContext, useContext } from "react";
import portfolio from "../portfolio.json";

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  return (
    <PortfolioContext.Provider value={portfolio}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) throw new Error("usePortfolio must be used inside PortfolioProvider");
  return context;
}
