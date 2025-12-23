import { useState } from 'react';
import { IDatosContratista } from '../types/form.types';



export interface IFormErrors {
  contratista: Partial<Record<keyof IDatosContratista, string>>;
}

export const useFormValidation = () => {
  const [errors, setErrors] = useState<IFormErrors>({ contratista: {} });

  const validateContratista = (data: IDatosContratista): boolean => {
    const newErrors: Partial<Record<keyof IDatosContratista, string>> = {};
    if (!data.FechaDeCampoContratista) {
      newErrors.FechaDeCampoContratista = 'Este es un campo obligatorio.';
    }
    if (!data.FechaDeEntregaContratista) {
      newErrors.FechaDeEntregaContratista = 'Este es un campo obligatorio.';
    }
    if (!data.ComentariosContratista || data.ComentariosContratista.trim().length === 0) {
      newErrors.ComentariosContratista = 'Este es un campo obligatorio.';
    }
    setErrors(prev => ({ ...prev, contratista: newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const validateAll = (data: IDatosContratista): boolean => {
    return validateContratista(data);
  };

  const clearErrors = () => {
    setErrors({ contratista: {} });
  };

  const clearFieldError = (field: keyof IDatosContratista) => {
    setErrors(prev => {
      const sectionErrors = { ...prev.contratista };
      delete sectionErrors[field];
      return { ...prev, contratista: sectionErrors };
    });
  };

  return {
    errors,
    validateAll,
    clearErrors,
    clearFieldError,
  };
};
