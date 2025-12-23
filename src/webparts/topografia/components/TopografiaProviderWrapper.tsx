import React from "react";
import type { ITopografiaProps } from "./ITopografiaProps";
import { UserProvider } from "../../../core/context/UserContext";
import { MessageProvider } from "../../../core/context/MessageContext";
import Topografia from "./Topografia";
import { MessageBar, MessageBarType } from "@fluentui/react";

const TopografiaProviderWrapper: React.FC<ITopografiaProps> = ({
  userGroup,
  context,
  urlsConfig,
  initialUser,
  sendEmailObj,
  isDemoMode,
}) => {
  return (
    <UserProvider
      initialUserGroup={userGroup}
      initialUser={initialUser}
      context={context}
      sendEmailConfig={sendEmailObj}
    >
      <MessageProvider>
        {isDemoMode && (
          <MessageBar
            messageBarType={MessageBarType.warning}
            isMultiline={false}
            styles={{
              root: {
                marginBottom: 10,
                backgroundColor: '#fff4ce',
              }
            }}
          >
            🎮 <strong>MODO DEMO</strong> - Usando datos de prueba. Los cambios NO se guardan en SharePoint.
          </MessageBar>
        )}
        <Topografia urlsConfig={urlsConfig} />
      </MessageProvider>
    </UserProvider>
  );
};

export default TopografiaProviderWrapper;
