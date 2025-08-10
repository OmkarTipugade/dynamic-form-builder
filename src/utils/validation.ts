import { ValidationRule, FormField, FormData, ValidationError } from '../types/form.types';

export const validateField = (
  field: FormField,
  value: any,
  allData?: FormData
): ValidationError | null => {
  if (!field.validationRules || field.validationRules.length === 0) {
    return null;
  }

  for (const rule of field.validationRules) {
    const error = applyValidationRule(field, value, rule, allData);
    if (error) {
      return error;
    }
  }

  return null;
};

const applyValidationRule = (
  field: FormField,
  value: any,
  rule: ValidationRule,
  allData?: FormData
): ValidationError | null => {
  switch (rule.type) {
    case 'required':
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        return { fieldId: field.id, message: rule.message };
      }
      break;

    case 'minLength':
      if (value && typeof value === 'string' && value.length < (rule.value as number)) {
        return { fieldId: field.id, message: rule.message };
      }
      break;

    case 'maxLength':
      if (value && typeof value === 'string' && value.length > (rule.value as number)) {
        return { fieldId: field.id, message: rule.message };
      }
      break;

    case 'email':
      if (value && typeof value === 'string') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          return { fieldId: field.id, message: rule.message };
        }
      }
      break;

    case 'password':
      if (value && typeof value === 'string') {
        if (value.length < 8 || !/\d/.test(value)) {
          return { fieldId: field.id, message: rule.message };
        }
      }
      break;

    case 'custom':
      // Custom validation logic can be implemented here
      break;
  }

  return null;
};

export const validateForm = (fields: FormField[], data: FormData): ValidationError[] => {
  const errors: ValidationError[] = [];

  fields.forEach(field => {
    if (!field.isDerived) {
      const error = validateField(field, data[field.id], data);
      if (error) {
        errors.push(error);
      }
    }
  });

  return errors;
};