// ===== src/context/AppContext.js =====
import React, { createContext, useContext, useReducer } from "react";

const AppContext = createContext();

const initialState = {
  userRole: null,
  currentUser: null,
  loading: false,
  error: null,
  pictures: [],
  sounds: [],
  games: [],
};

const appReducer = (state, action) => {
  switch (action.type) {
    case "SET_USER_ROLE":
      return { ...state, userRole: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "SET_PICTURES":
      return { ...state, pictures: action.payload };
    case "SET_SOUNDS":
      return { ...state, sounds: action.payload };
    case "SET_GAMES":
      return { ...state, games: action.payload };
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setUserRole = (role) => {
    dispatch({ type: "SET_USER_ROLE", payload: role });
  };

  const setLoading = (loading) => {
    dispatch({ type: "SET_LOADING", payload: loading });
  };

  const setError = (error) => {
    dispatch({ type: "SET_ERROR", payload: error });
  };

  const value = {
    ...state,
    setUserRole,
    setLoading,
    setError,
    dispatch,
  };

  return (
    <AppContext.Provider value={value}>{children}</AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
};
