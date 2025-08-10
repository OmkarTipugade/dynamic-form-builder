import { FormSchema } from '../types/form.types';

const FORMS_STORAGE_KEY = 'dynamicFormBuilder_forms';

export const saveForm = (form: FormSchema): void => {
  try {
    const existingForms = getForms();
    const updatedForms = existingForms.filter(f => f.id !== form.id);
    updatedForms.push(form);
    localStorage.setItem(FORMS_STORAGE_KEY, JSON.stringify(updatedForms));
  } catch (error) {
    console.error('Failed to save form:', error);
    throw new Error('Failed to save form to storage');
  }
};

export const getForms = (): FormSchema[] => {
  try {
    const formsJson = localStorage.getItem(FORMS_STORAGE_KEY);
    return formsJson ? JSON.parse(formsJson) : [];
  } catch (error) {
    console.error('Failed to load forms:', error);
    return [];
  }
};

export const getForm = (id: string): FormSchema | null => {
  try {
    const forms = getForms();
    return forms.find(form => form.id === id) || null;
  } catch (error) {
    console.error('Failed to get form:', error);
    return null;
  }
};

export const deleteForm = (id: string): void => {
  try {
    const forms = getForms();
    const updatedForms = forms.filter(form => form.id !== id);
    localStorage.setItem(FORMS_STORAGE_KEY, JSON.stringify(updatedForms));
  } catch (error) {
    console.error('Failed to delete form:', error);
    throw new Error('Failed to delete form from storage');
  }
};

// Utility functions for form validation and data integrity
export const validateFormSchema = (form: FormSchema): boolean => {
  if (!form.id || !form.name || !Array.isArray(form.fields)) {
    return false;
  }
  
  // Validate each field has required properties
  return form.fields.every(field => 
    field.id && 
    field.type && 
    field.label && 
    typeof field.order === 'number'
  );
};

export const cleanupStorage = (): void => {
  try {
    const forms = getForms();
    const validForms = forms.filter(validateFormSchema);
    
    if (validForms.length !== forms.length) {
      localStorage.setItem(FORMS_STORAGE_KEY, JSON.stringify(validForms));
      console.log(`Cleaned up ${forms.length - validForms.length} invalid forms`);
    }
  } catch (error) {
    console.error('Failed to cleanup storage:', error);
  }
};

// Initialize storage cleanup on module load
cleanupStorage();