import React, { createContext, useContext, useState, useMemo, ReactNode } from "react";
import { WebPartContext } from "@microsoft/sp-webpart-base";
import User from "../entities/User";
import { ISendEmailConfig } from "../entities/ISendEmailConfig";

export type UserContextType = {
  userGroup: string;
  setUserGroup: (group: string) => void;
  user: User;
  setUser: (user: User) => void;
  context: WebPartContext;
  sendEmailConfig: ISendEmailConfig;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{
  initialUserGroup: string;
  initialUser?: User;
  context: WebPartContext;
  sendEmailConfig?: ISendEmailConfig;
  children: ReactNode;
}> = ({ initialUserGroup, initialUser, context, sendEmailConfig, children }) => {
  const [userGroup, setUserGroup] = useState(initialUserGroup);
  const defaultUser = initialUser ?? new User({});
  const [user, setUser] = useState<User>(defaultUser);

  const value = useMemo(
    () => ({
      userGroup,
      setUserGroup,
      user,
      setUser,
      context,
      sendEmailConfig,
    }),
    [userGroup, user, context, sendEmailConfig],
  );
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUserContext debe usarse dentro de UserProvider");
  }
  return context;
};
