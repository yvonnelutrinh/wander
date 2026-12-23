import { IndexContext } from "./IndexContext";
import { indexStore } from "./IndexStore";

export const IndexProvider = ({ children }) => {
  return (
    <IndexContext.Provider value={indexStore}>{children}</IndexContext.Provider>
  );
};
