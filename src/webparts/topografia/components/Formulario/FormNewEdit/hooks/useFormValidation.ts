import { useState } from 'react';
import { IFormErrors, IFormularioCompleto, IDatosCabecera, IDatosSolicitud, IDatosImputacion, ILocacion } from '../types/form.types';
import { FormNewEditSection } from '../../../../../../core/utils/Constants';



export const useFormValidation = () => {
  const [errors, setErrors] = useState<IFormErrors>({
    [FormNewEditSection.Cabecera]: {},
    [FormNewEditSection.Solicitud]: {},
    [FormNewEditSection.Imputacion]: {},
    [FormNewEditSection.Locaciones]: {},
  });

  // Validación de Locaciones (solo para modo nuevo)
  const validateLocaciones = (locaciones: any[], isNewForm: boolean): boolean => {
    const newErrors: Partial<Record<keyof ILocacion, string>> = {};
    if (!isNewForm) {
      setErrors(prev => ({ ...prev, [FormNewEditSection.Locaciones]: {} }));
      return true;
    }
    if (!locaciones || locaciones.length === 0) {
      newErrors.Locacion = 'Este es un campo obligatorio.';
      setErrors(prev => ({ ...prev, [FormNewEditSection.Locaciones]: newErrors }));
      return false;
    } else {
      setErrors(prev => ({ ...prev, [FormNewEditSection.Locaciones]: {} }));
      return true;
    }
  };


  // Validación de Datos de Cabecera
  const validateCabecera = (data: IDatosCabecera): boolean => {
    const newErrors: Partial<Record<keyof IDatosCabecera, string>> = {};

    if (!data.Titulo || data.Titulo.trim().length === 0) {
      newErrors.Titulo = 'Este es un campo obligatorio.';
    }

    if (!data.Distribuir || data.Distribuir.length === 0) {
      newErrors.Distribuir = 'Este es un campo obligatorio.';
    }

    if (!data.Bloque || data.Bloque.trim().length === 0) {
      newErrors.Bloque = 'Este es un campo obligatorio.';
    }

    if (!data.Sector || data.Sector.trim().length === 0) {
      newErrors.Sector = 'Este es un campo obligatorio.';
    }

    setErrors(prev => ({ ...prev, [FormNewEditSection.Cabecera]: newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  // Validación de Datos de Solicitud
  const validateSolicitud = (data: IDatosSolicitud): boolean => {
    const newErrors: Partial<Record<keyof IDatosSolicitud, string>> = {};

    if (!data.DescripcionPedido || data.DescripcionPedido.trim().length === 0) {
      newErrors.DescripcionPedido = 'Este es un campo obligatorio.';
    }

    if (!data.FechaNecesidad) {
      newErrors.FechaNecesidad = 'Este es un campo obligatorio.';
    }

    if (!data.Validadores || data.Validadores.length === 0) {
      newErrors.Validadores = 'Este es un campo obligatorio.';
    }

    if (!data.ServicioSolicitado || data.ServicioSolicitado.length === 0) {
      newErrors.ServicioSolicitado = 'Este es un campo obligatorio.';
    }

    if (!data.TipoServicio || data.TipoServicio.length === 0) {
      newErrors.TipoServicio = 'Este es un campo obligatorio.';
    }

    if (!data.Solicitante || !data.Solicitante.EMail) {
      newErrors.Solicitante = 'Este es un campo obligatorio.';
    }

    setErrors(prev => ({ ...prev, [FormNewEditSection.Solicitud]: newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  // Validación de Datos de Imputación
  const validateImputacion = (data: IDatosImputacion): boolean => {
    const newErrors: Partial<Record<keyof IDatosImputacion, string>> = {};

    if (!data.PepOiCeco || data.PepOiCeco.trim().length === 0) {
      newErrors.PepOiCeco = 'Este es un campo obligatorio.';
    }

    if (!data.Centro || data.Centro.trim().length === 0) {
      newErrors.Centro = 'Este es un campo obligatorio.';
    }

    if (!data.Sociedad || data.Sociedad.trim().length === 0) {
      newErrors.Sociedad = 'Este es un campo obligatorio.';
    }

    if (!data.DescripcionImputacion || data.DescripcionImputacion.trim().length === 0) {
      newErrors.DescripcionImputacion = 'Este es un campo obligatorio.';
    }

    setErrors(prev => ({ ...prev, [FormNewEditSection.Imputacion]: newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  // Validación completa del formulario
  const validateAll = (data: IFormularioCompleto, isNewForm?: boolean): boolean => {
    const isCabeceraValid = validateCabecera(data.cabecera);
    const isSolicitudValid = validateSolicitud(data.solicitud);
    const isImputacionValid = validateImputacion(data.imputacion);
    const isLocacionesValid = validateLocaciones(data.locaciones, isNewForm);
    return isCabeceraValid && isSolicitudValid && isImputacionValid && isLocacionesValid;
  };

  const clearErrors = (section?: FormNewEditSection) => {
    if (section) {
      setErrors(prev => ({ ...prev, [section]: {} }));
    } else {
      setErrors({
        [FormNewEditSection.Cabecera]: {},
        [FormNewEditSection.Solicitud]: {},
        [FormNewEditSection.Imputacion]: {},
        [FormNewEditSection.Locaciones]: {},
      });
    }
  };

  const clearFieldError = (
    section: FormNewEditSection,
    field: string
  ) => {
    setErrors(prev => {
      const sectionErrors = { ...prev[section] };
      delete sectionErrors[field];
      return { ...prev, [section]: sectionErrors };
    });
  };

  return {
    errors,
    validateAll,
    clearErrors,
    clearFieldError,
  };
};
