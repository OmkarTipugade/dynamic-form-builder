import { FormField, FormData, DerivedField } from '../types/form.types';
import dayjs from 'dayjs';

export const computeDerivedValue = (
  field: FormField,
  data: FormData,
  allFields: FormField[]
): any => {
  if (!field.isDerived || !field.derivedConfig) {
    return data[field.id] || field.defaultValue || '';
  }

  const { parentFields, logic } = field.derivedConfig;
  const parentValues = parentFields.map(parentId => data[parentId]).filter(val => val != null);

  if (parentValues.length === 0) {
    return '';
  }

  switch (logic) {
    case 'sum':
      return parentValues.reduce((sum, val) => sum + (Number(val) || 0), 0);

    case 'concat':
      return parentValues.join(' ');

    case 'age':
      if (parentValues[0]) {
        const birthDate = dayjs(parentValues[0]);
        const now = dayjs();
        return now.diff(birthDate, 'year');
      }
      return '';

    case 'custom':
      // Custom logic implementation
      try {
        const formula = field.derivedConfig.formula;
        let result = formula;
        
        parentFields.forEach((parentId, index) => {
          const parentValue = data[parentId] || 0;
          result = result.replace(new RegExp(`\\{${parentId}\\}`, 'g'), String(parentValue));
        });

        // Basic formula evaluation (for safety, only allow basic math)
        if (/^[\d\s+\-*/().]+$/.test(result)) {
          return Function(`"use strict"; return (${result})`)();
        }
        return result;
      } catch {
        return '';
      }

    default:
      return '';
  }
};

export const updateDerivedFields = (
  fields: FormField[],
  data: FormData
): FormData => {
  const updatedData = { ...data };

  fields
    .filter(field => field.isDerived)
    .sort((a, b) => a.order - b.order)
    .forEach(field => {
      updatedData[field.id] = computeDerivedValue(field, updatedData, fields);
    });

  return updatedData;
};