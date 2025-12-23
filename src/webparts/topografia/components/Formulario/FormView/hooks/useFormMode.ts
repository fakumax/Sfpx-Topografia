import { useState } from 'react';
import { FormMode } from '../types/form.types';

interface UseFormModeReturn {
  mode: FormMode;
  setMode: (mode: FormMode) => void;
  isEditMode: boolean;
  isCreateMode: boolean;
}

export const useFormMode = (initialMode: FormMode): UseFormModeReturn => {
  const [mode, setMode] = useState<FormMode>(initialMode);

  return {
    mode,
    setMode,
    isEditMode: mode === 'edit',
    isCreateMode: mode === 'create',
  };
};
