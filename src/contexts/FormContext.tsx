import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { useCallback } from 'react';
import { FormSchema, FormField, FormData, ValidationError } from '../types/form.types';
import { validateForm } from '../utils/validation';
import { updateDerivedFields } from '../utils/derivedFields';
import { saveForm as saveFormToStorage, getForms, deleteForm as deleteFormFromStorage } from '../utils/localStorage';

// Action types
type FormAction =
  | { type: 'SET_CURRENT_FORM'; payload: FormSchema | null }
  | { type: 'SET_FORM_NAME'; payload: string }
  | { type: 'ADD_FIELD'; payload: FormField }
  | { type: 'UPDATE_FIELD'; payload: FormField }
  | { type: 'DELETE_FIELD'; payload: string }
  | { type: 'SET_FORM_DATA'; payload: FormData }
  | { type: 'UPDATE_FIELD_VALUE'; payload: { fieldId: string; value: any } }
  | { type: 'SET_VALIDATION_ERRORS'; payload: ValidationError[] }
  | { type: 'CLEAR_FORM' }
  | { type: 'LOAD_FORMS'; payload: FormSchema[] }
  | { type: 'SAVE_FORM_SUCCESS'; payload: FormSchema }
  | { type: 'DELETE_FORM_SUCCESS'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

// State interface
interface FormState {
  currentForm: FormSchema | null;
  formName: string;
  fields: FormField[];
  formData: FormData;
  validationErrors: ValidationError[];
  savedForms: FormSchema[];
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: FormState = {
  currentForm: null,
  formName: '',
  fields: [],
  formData: {},
  validationErrors: [],
  savedForms: [],
  isLoading: false,
  error: null,
};

// Reducer
const formReducer = (state: FormState, action: FormAction): FormState => {
  switch (action.type) {
    case 'SET_CURRENT_FORM':
      if (!action.payload) {
        return {
          ...state,
          currentForm: null,
          formName: '',
          fields: [],
          formData: {},
          validationErrors: [],
        };
      }
      return {
        ...state,
        currentForm: action.payload,
        formName: action.payload.name,
        fields: action.payload.fields.sort((a, b) => a.order - b.order),
        formData: {},
        validationErrors: [],
      };

    case 'SET_FORM_NAME':
      return {
        ...state,
        formName: action.payload,
      };

    case 'ADD_FIELD':
      const newField = { ...action.payload, order: state.fields.length };
      return {
        ...state,
        fields: [...state.fields, newField],
      };

    case 'UPDATE_FIELD':
      return {
        ...state,
        fields: state.fields.map(field =>
          field.id === action.payload.id ? action.payload : field
        ),
      };

    case 'DELETE_FIELD':
      const filteredFields = state.fields.filter(field => field.id !== action.payload);
      // Reorder remaining fields
      const reorderedFields = filteredFields.map((field, index) => ({
        ...field,
        order: index,
      }));
      return {
        ...state,
        fields: reorderedFields,
        formData: Object.fromEntries(
          Object.entries(state.formData).filter(([key]) => key !== action.payload)
        ),
      };

    case 'SET_FORM_DATA':
      return {
        ...state,
        formData: action.payload,
      };

    case 'UPDATE_FIELD_VALUE':
      const updatedData = {
        ...state.formData,
        [action.payload.fieldId]: action.payload.value,
      };
      const dataWithDerived = updateDerivedFields(state.fields, updatedData);
      return {
        ...state,
        formData: dataWithDerived,
        validationErrors: state.validationErrors.filter(
          error => error.fieldId !== action.payload.fieldId
        ),
      };

    case 'SET_VALIDATION_ERRORS':
      return {
        ...state,
        validationErrors: action.payload,
      };

    case 'CLEAR_FORM':
      return {
        ...state,
        currentForm: null,
        formName: '',
        fields: [],
        formData: {},
        validationErrors: [],
        error: null,
      };

    case 'LOAD_FORMS':
      return {
        ...state,
        savedForms: action.payload.sort((a, b) => 
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        ),
      };

    case 'SAVE_FORM_SUCCESS':
      return {
        ...state,
        savedForms: [
          action.payload,
          ...state.savedForms.filter(form => form.id !== action.payload.id),
        ].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
        currentForm: action.payload,
      };

    case 'DELETE_FORM_SUCCESS':
      return {
        ...state,
        savedForms: state.savedForms.filter(form => form.id !== action.payload),
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };

    default:
      return state;
  }
};

// Context interface
interface FormContextType {
  state: FormState;
  // Form management
  createNewForm: () => void;
  loadForm: (form: FormSchema) => void;
  saveForm: () => Promise<boolean>;
  deleteForm: (formId: string) => Promise<boolean>;
  loadAllForms: () => void;
  setFormName: (name: string) => void;
  
  // Field management
  addField: (field: FormField) => void;
  updateField: (field: FormField) => void;
  deleteField: (fieldId: string) => void;
  
  // Form data management
  updateFieldValue: (fieldId: string, value: any) => void;
  initializeFormData: () => void;
  validateCurrentForm: () => boolean;
  submitForm: () => Promise<boolean>;
  
  // Utility
  clearError: () => void;
}

// Create context
const FormContext = createContext<FormContextType | undefined>(undefined);

// Provider component
interface FormProviderProps {
  children: ReactNode;
}

export const FormProvider: React.FC<FormProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(formReducer, initialState);

  // Form management functions
  const createNewForm = useCallback(() => {
    dispatch({ type: 'CLEAR_FORM' });
  }, []);

  const loadForm = useCallback((form: FormSchema) => {
    dispatch({ type: 'SET_CURRENT_FORM', payload: form });
  }, []);

  const saveForm = useCallback(async (): Promise<boolean> => {
    if (!state.formName.trim() || state.fields.length === 0) {
      dispatch({ type: 'SET_ERROR', payload: 'Form name and at least one field are required' });
      return false;
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const formSchema: FormSchema = {
        id: state.currentForm?.id || `form_${Date.now()}`,
        name: state.formName.trim(),
        fields: state.fields,
        createdAt: state.currentForm?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      saveFormToStorage(formSchema);
      dispatch({ type: 'SAVE_FORM_SUCCESS', payload: formSchema });
      return true;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to save form' });
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.formName, state.fields, state.currentForm]);

  const deleteForm = useCallback(async (formId: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      deleteFormFromStorage(formId);
      dispatch({ type: 'DELETE_FORM_SUCCESS', payload: formId });
      return true;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to delete form' });
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const loadAllForms = useCallback(() => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const forms = getForms();
      dispatch({ type: 'LOAD_FORMS', payload: forms });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load forms' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const setFormName = useCallback((name: string) => {
    dispatch({ type: 'SET_FORM_NAME', payload: name });
  }, []);

  // Field management functions
  const addField = useCallback((field: FormField) => {
    dispatch({ type: 'ADD_FIELD', payload: field });
  }, []);

  const updateField = useCallback((field: FormField) => {
    dispatch({ type: 'UPDATE_FIELD', payload: field });
  }, []);

  const deleteField = useCallback((fieldId: string) => {
    dispatch({ type: 'DELETE_FIELD', payload: fieldId });
  }, []);

  // Form data management functions
  const updateFieldValue = useCallback((fieldId: string, value: any) => {
    dispatch({ type: 'UPDATE_FIELD_VALUE', payload: { fieldId, value } });
  }, []);

  const initializeFormData = useCallback(() => {
    const initialData: FormData = {};
    state.fields.forEach(field => {
      if (field.defaultValue !== undefined && field.defaultValue !== '') {
        initialData[field.id] = field.defaultValue;
      }
    });
    
    const dataWithDerived = updateDerivedFields(state.fields, initialData);
    dispatch({ type: 'SET_FORM_DATA', payload: dataWithDerived });
  }, [state.fields]);

  const validateCurrentForm = useCallback((): boolean => {
    const errors = validateForm(state.fields, state.formData);
    dispatch({ type: 'SET_VALIDATION_ERRORS', payload: errors });
    return errors.length === 0;
  }, [state.fields, state.formData]);

  const submitForm = useCallback(async (): Promise<boolean> => {
    if (!validateCurrentForm()) {
      return false;
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      // Simulate form submission
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Clear form data after successful submission
      const clearedData: FormData = {};
      state.fields.forEach(field => {
        if (field.defaultValue !== undefined && field.defaultValue !== '') {
          clearedData[field.id] = field.defaultValue;
        }
      });
      
      const dataWithDerived = updateDerivedFields(state.fields, clearedData);
      dispatch({ type: 'SET_FORM_DATA', payload: dataWithDerived });
      dispatch({ type: 'SET_VALIDATION_ERRORS', payload: [] });
      
      return true;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to submit form' });
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [validateCurrentForm, state.fields]);

  // Utility functions
  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  const contextValue: FormContextType = {
    state,
    createNewForm,
    loadForm,
    saveForm,
    deleteForm,
    loadAllForms,
    setFormName,
    addField,
    updateField,
    deleteField,
    updateFieldValue,
    initializeFormData,
    validateCurrentForm,
    submitForm,
    clearError,
  };

  return (
    <FormContext.Provider value={contextValue}>
      {children}
    </FormContext.Provider>
  );
};

// Custom hook to use the form context
export const useForm = (): FormContextType => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useForm must be used within a FormProvider');
  }
  return context;
};