import { createContext, useContext } from 'react';

/** App-level actions shared by sections, the shell and overlays. */
export const ActionsContext = createContext(null);
export const useActions = () => useContext(ActionsContext);
