import React, { createContext, useContext } from "react";
import MainStore from "./MainStore";

// IMPORTANT:
// Create ONE instance of the store globally to avoid re-initialization
const store = new MainStore();

const StoreContext = createContext(store);

// Provider (optional if you wrap App.js once)
export const StoreProvider = ({ children }) => {
  return (
    <StoreContext.Provider value={store}>
      {children}
    </StoreContext.Provider>
  );
};

// Hook to access the store
export const useStore = () => {
  return useContext(StoreContext);
};

export default StoreContext;