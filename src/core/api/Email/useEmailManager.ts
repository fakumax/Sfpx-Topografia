import { useReducer, useCallback } from "react";
import EmailManager, { IEmailParams } from "./EmailManager";

const LOAD = "LOAD";
const SUCCESS = "SUCCESS";
const ERROR = "ERROR";

export interface IEmailState {
  isLoading: boolean;
  isSuccess: boolean;
  error: {
    hasError: boolean;
    message: string | null;
  };
}

type EmailAction =
  | { type: typeof LOAD }
  | { type: typeof SUCCESS }
  | { type: typeof ERROR; payload: string };

const initialState: IEmailState = {
  isLoading: false,
  isSuccess: false,
  error: { hasError: false, message: null },
};

function emailReducer(state: IEmailState, action: EmailAction): IEmailState {
  switch (action.type) {
    case LOAD:
      return {
        ...state,
        isLoading: true,
        isSuccess: false,
        error: { hasError: false, message: null },
      };
    case SUCCESS:
      return {
        ...state,
        isLoading: false,
        isSuccess: true,
        error: { hasError: false, message: null },
      };
    case ERROR:
      return {
        ...state,
        isLoading: false,
        isSuccess: false,
        error: { hasError: true, message: action.payload },
      };
    default:
      return state;
  }
}

export type UseEmailManagerReturn = [
  IEmailState,
  (params: IEmailParams) => Promise<void>
];

export default function useEmailManager(): UseEmailManagerReturn {
  const [state, dispatch] = useReducer(emailReducer, initialState);

  const sendEmail = useCallback(async (params: IEmailParams): Promise<void> => {
    dispatch({ type: LOAD });

    try {
      const emailManager = new EmailManager();
      await emailManager.sendEmail(params);
      dispatch({ type: SUCCESS });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error desconocido al enviar email";
      dispatch({ type: ERROR, payload: errorMessage });
      throw error;
    }
  }, []);

  return [state, sendEmail];
}
