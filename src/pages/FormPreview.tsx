import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Alert,
  Snackbar,
  CircularProgress,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { ValidationError } from '../types/form.types';
import { FieldRenderer } from '../components/FieldRenderer';
import { useForm } from '../contexts/FormContext';

export const FormPreview: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    updateFieldValue,
    initializeFormData,
    validateCurrentForm,
    submitForm,
    clearError,
  } = useForm();

  const [snackbar, setSnackbar] = useState({ 
    open: false, 
    message: '', 
    severity: 'success' as 'success' | 'error' 
  });

  useEffect(() => {
    if (state.fields.length === 0) {
      navigate('/create');
      return;
    }
    
    // Initialize form data with default values
    initializeFormData();
  }, [state.fields.length, navigate, initializeFormData]);

  useEffect(() => {
    if (state.error) {
      showSnackbar(state.error, 'error');
      clearError();
    }
  }, [state.error, clearError]);

  const orderedFields = useMemo(() => {
    return state.fields.sort((a, b) => a.order - b.order);
  }, [state.fields]);

  const handleFieldChange = (fieldId: string, value: any) => {
    updateFieldValue(fieldId, value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const isValid = validateCurrentForm();
    if (!isValid) {
      showSnackbar('Please fix the validation errors before submitting', 'error');
      return;
    }
    
    const success = await submitForm();
    if (success) {
      showSnackbar('Form submitted successfully!');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const getFieldError = (fieldId: string): ValidationError | undefined => {
    return state.validationErrors.find(error => error.fieldId === fieldId);
  };

  if (state.fields.length === 0) {
    return (
      <Container maxWidth="md">
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/create')}
            sx={{ mr: 2 }}
          >
            Back to Builder
          </Button>
          
          <Typography variant="h4" component="h1" fontWeight="bold">
            Preview: {state.formName || 'Untitled Form'}
          </Typography>
        </Box>

        <Paper sx={{ p: 4 }}>
          <Alert severity="info" sx={{ mb: 3 }}>
            This is how your form will appear to end users. All validations and derived fields are active.
          </Alert>
          
          <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {orderedFields.map(field => (
                <FieldRenderer
                  key={field.id}
                  field={field}
                  value={state.formData[field.id]}
                  onChange={(value) => handleFieldChange(field.id, value)}
                  error={getFieldError(field.id)}
                  disabled={field.isDerived || state.isLoading}
                />
              ))}
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4 }}>
                <Typography variant="body2" color="text.secondary">
                  {state.fields.length} fields • {state.fields.filter(f => f.required).length} required
                </Typography>
                
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={state.isLoading}
                  startIcon={state.isLoading ? <CircularProgress size={20} color="inherit" /> : <CheckCircleIcon />}
                  sx={{ minWidth: 150 }}
                >
                  {state.isLoading ? 'Submitting...' : 'Submit Form'}
                </Button>
              </Box>
            </Box>
          </form>
        </Paper>

        {/* Debug Panel (Development Only) */}
        {process.env.NODE_ENV === 'development' && (
          <Paper sx={{ p: 2, mt: 3, bgcolor: 'grey.50' }}>
            <Typography variant="subtitle2" gutterBottom>
              Debug Information
            </Typography>
            <Box sx={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>
              <Typography variant="caption" component="div">
                Form Data: {JSON.stringify(state.formData, null, 2)}
              </Typography>
              <Typography variant="caption" component="div" color="error">
                Errors: {JSON.stringify(state.validationErrors, null, 2)}
              </Typography>
            </Box>
          </Paper>
        )}

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        >
          <Alert severity={snackbar.severity} onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Container>
  );
};