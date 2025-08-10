import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Box,
  Typography,
  IconButton,
  Paper,
  Chip,
  Autocomplete,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { FormField, ValidationRule, SelectOption, FieldType, DerivedField } from '../types/form.types';

interface FieldConfigurationProps {
  open: boolean;
  field: FormField | null;
  allFields: FormField[];
  onSave: (field: FormField) => void;
  onClose: () => void;
}

const fieldTypeOptions: { value: FieldType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'textarea', label: 'Textarea' },
  { value: 'select', label: 'Select' },
  { value: 'radio', label: 'Radio' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'date', label: 'Date' },
];

const validationTypes = [
  { value: 'required', label: 'Required' },
  { value: 'minLength', label: 'Minimum Length' },
  { value: 'maxLength', label: 'Maximum Length' },
  { value: 'email', label: 'Email Format' },
  { value: 'password', label: 'Password (min 8 chars, 1 number)' },
];

const derivedLogicOptions = [
  { value: 'sum', label: 'Sum of values' },
  { value: 'concat', label: 'Concatenate values' },
  { value: 'age', label: 'Age from birthdate' },
  { value: 'custom', label: 'Custom formula' },
];

export const FieldConfiguration: React.FC<FieldConfigurationProps> = ({
  open,
  field,
  allFields,
  onSave,
  onClose,
}) => {
  const [formData, setFormData] = useState<FormField>({
    id: `field_${Date.now()}`,
    type: 'text',
    label: '',
    required: false,
    defaultValue: '',
    validationRules: [],
    options: [],
    isDerived: false,
    derivedConfig: {
      parentFields: [],
      formula: '',
      logic: 'sum',
    },
    order: 0,
  });

  // Update form data when field prop changes
  React.useEffect(() => {
    if (field) {
      setFormData({
        id: field.id,
        type: field.type,
        label: field.label,
        required: field.required,
        defaultValue: field.defaultValue || '',
        validationRules: field.validationRules || [],
        options: field.options || [],
        isDerived: field.isDerived || false,
        derivedConfig: field.derivedConfig || {
          parentFields: [],
          formula: '',
          logic: 'sum',
        },
        order: field.order,
      });
    } else {
      // Reset for new field
      setFormData({
        id: `field_${Date.now()}`,
        type: 'text',
        label: '',
        required: false,
        defaultValue: '',
        validationRules: [],
        options: [],
        isDerived: false,
        derivedConfig: {
          parentFields: [],
          formula: '',
          logic: 'sum',
        },
        order: 0,
      });
    }
  }, [field, open]);
  const [newOption, setNewOption] = useState({ label: '', value: '' });
  const [newValidation, setNewValidation] = useState<Partial<ValidationRule>>({
    type: 'required',
    message: '',
  });

  const handleSave = () => {
    if (!formData.label.trim()) return;
    
    onSave(formData);
  };

  const addValidationRule = () => {
    if (!newValidation.message?.trim()) return;
    
    const rule: ValidationRule = {
      type: newValidation.type as ValidationRule['type'],
      value: newValidation.value,
      message: newValidation.message,
    };
    
    setFormData(prev => ({
      ...prev,
      validationRules: [...prev.validationRules, rule],
    }));
    
    setNewValidation({ type: 'required', message: '' });
  };

  const removeValidationRule = (index: number) => {
    setFormData(prev => ({
      ...prev,
      validationRules: prev.validationRules.filter((_, i) => i !== index),
    }));
  };

  const addOption = () => {
    if (!newOption.label.trim() || !newOption.value.trim()) return;
    
    setFormData(prev => ({
      ...prev,
      options: [...(prev.options || []), newOption],
    }));
    
    setNewOption({ label: '', value: '' });
  };

  const removeOption = (index: number) => {
    setFormData(prev => ({
      ...prev,
      options: prev.options?.filter((_, i) => i !== index) || [],
    }));
  };

  const availableParentFields = allFields.filter(f => 
    f.id !== formData.id && !f.isDerived
  );

  const needsOptions = ['select', 'radio'].includes(formData.type);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {field ? 'Edit Field' : 'Add New Field'}
      </DialogTitle>
      
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Basic Configuration */}
          <Box>
            <Typography variant="h6" gutterBottom>
              Basic Configuration
            </Typography>
            
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Field Type</InputLabel>
                <Select
                  value={formData.type}
                  label="Field Type"
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    type: e.target.value as FieldType,
                  }))}
                >
                  {fieldTypeOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <TextField
                fullWidth
                label="Field Label"
                value={formData.label}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  label: e.target.value,
                }))}
                required
              />
            </Box>
            
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                fullWidth
                label="Default Value"
                value={formData.defaultValue}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  defaultValue: e.target.value,
                }))}
              />
              
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.required}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      required: e.target.checked,
                    }))}
                  />
                }
                label="Required Field"
              />
            </Box>
          </Box>

          {/* Derived Field Configuration */}
          <Box>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isDerived}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    isDerived: e.target.checked,
                    derivedConfig: e.target.checked ? prev.derivedConfig : undefined,
                  }))}
                />
              }
              label="Derived Field"
            />
            
            {formData.isDerived && (
              <Paper sx={{ p: 2, mt: 2, bgcolor: 'grey.50' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Derived Field Configuration
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Autocomplete
                    multiple
                    options={availableParentFields}
                    getOptionLabel={(option) => option.label}
                    value={availableParentFields.filter(f => 
                      formData.derivedConfig?.parentFields.includes(f.id)
                    )}
                    onChange={(_, newValue) => setFormData(prev => ({
                      ...prev,
                      derivedConfig: {
                        ...prev.derivedConfig!,
                        parentFields: newValue.map(f => f.id),
                      },
                    }))}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Parent Fields"
                        placeholder="Select parent fields"
                      />
                    )}
                  />
                </Box>
                
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Logic Type</InputLabel>
                  <Select
                    value={formData.derivedConfig?.logic || 'sum'}
                    label="Logic Type"
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      derivedConfig: {
                        ...prev.derivedConfig!,
                        logic: e.target.value as any,
                      },
                    }))}
                  >
                    {derivedLogicOptions.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                {formData.derivedConfig?.logic === 'custom' && (
                  <TextField
                    fullWidth
                    label="Custom Formula"
                    placeholder="e.g., {field1} + {field2} * 2"
                    value={formData.derivedConfig?.formula || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      derivedConfig: {
                        ...prev.derivedConfig!,
                        formula: e.target.value,
                      },
                    }))}
                    helperText="Use {fieldId} to reference parent fields"
                  />
                )}
              </Paper>
            )}
          </Box>

          {/* Options Configuration */}
          {needsOptions && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Field Options
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField
                  label="Option Label"
                  value={newOption.label}
                  onChange={(e) => setNewOption(prev => ({
                    ...prev,
                    label: e.target.value,
                  }))}
                />
                <TextField
                  label="Option Value"
                  value={newOption.value}
                  onChange={(e) => setNewOption(prev => ({
                    ...prev,
                    value: e.target.value,
                  }))}
                />
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={addOption}
                >
                  Add
                </Button>
              </Box>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {formData.options?.map((option, index) => (
                  <Chip
                    key={index}
                    label={`${option.label} (${option.value})`}
                    onDelete={() => removeOption(index)}
                    deleteIcon={<DeleteIcon />}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Validation Rules */}
          {!formData.isDerived && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Validation Rules
              </Typography>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 2, mb: 2, alignItems: 'end' }}>
                <FormControl>
                  <InputLabel>Validation Type</InputLabel>
                  <Select
                    value={newValidation.type}
                    label="Validation Type"
                    onChange={(e) => setNewValidation(prev => ({
                      ...prev,
                      type: e.target.value as ValidationRule['type'],
                    }))}
                  >
                    {validationTypes.map(type => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                {['minLength', 'maxLength'].includes(newValidation.type || '') && (
                  <TextField
                    type="number"
                    label="Value"
                    value={newValidation.value || ''}
                    onChange={(e) => setNewValidation(prev => ({
                      ...prev,
                      value: parseInt(e.target.value) || 0,
                    }))}
                  />
                )}
                
                <TextField
                  label="Error Message"
                  value={newValidation.message}
                  onChange={(e) => setNewValidation(prev => ({
                    ...prev,
                    message: e.target.value,
                  }))}
                />
                
                <IconButton
                  color="primary"
                  onClick={addValidationRule}
                  disabled={!newValidation.message?.trim()}
                >
                  <AddIcon />
                </IconButton>
              </Box>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {formData.validationRules.map((rule, index) => (
                  <Paper key={index} sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        {validationTypes.find(t => t.value === rule.type)?.label}
                        {rule.value && ` (${rule.value})`}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {rule.message}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removeValidationRule(index)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Paper>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={!formData.label.trim()}
        >
          {field ? 'Update' : 'Add'} Field
        </Button>
      </DialogActions>
    </Dialog>
  );
};