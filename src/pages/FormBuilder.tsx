import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  Chip,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Preview as PreviewIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { FormField } from '../types/form.types';
import { FieldConfiguration } from '../components/FieldConfiguration';
import { useForm } from '../contexts/FormContext';

export const FormBuilder: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    setFormName,
    addField,
    updateField,
    deleteField,
    saveForm,
    clearError,
  } = useForm();

  const [selectedField, setSelectedField] = useState<FormField | null>(null);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ 
    open: false, 
    message: '', 
    severity: 'success' as 'success' | 'error' 
  });

  useEffect(() => {
    if (state.error) {
      showSnackbar(state.error, 'error');
      clearError();
    }
  }, [state.error, clearError]);

  const handleAddField = () => {
    setSelectedField(null);
    setConfigDialogOpen(true);
  };

  const handleEditField = (field: FormField) => {
    setSelectedField(field);
    setConfigDialogOpen(true);
  };

  const handleDeleteField = (fieldId: string) => {
    deleteField(fieldId);
    showSnackbar('Field deleted successfully');
  };

  const handleSaveField = (field: FormField) => {
    if (selectedField) {
      updateField(field);
      showSnackbar('Field updated successfully');
    } else {
      addField(field);
      showSnackbar('Field added successfully');
    }
    setConfigDialogOpen(false);
  };

  const handlePreview = () => {
    if (state.fields.length === 0) {
      showSnackbar('Please add at least one field before previewing', 'error');
      return;
    }
    navigate('/preview');
  };

  const handleSave = () => {
    if (state.fields.length === 0) {
      showSnackbar('Please add at least one field before saving', 'error');
      return;
    }
    setSaveDialogOpen(true);
  };

  const handleConfirmSave = async () => {
    if (!state.formName.trim()) {
      showSnackbar('Please enter a form name', 'error');
      return;
    }
    
    const success = await saveForm();
    if (success) {
      showSnackbar('Form saved successfully');
      setSaveDialogOpen(false);
      navigate('/myforms');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const getFieldTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      text: 'primary',
      number: 'secondary',
      textarea: 'info',
      select: 'warning',
      radio: 'success',
      checkbox: 'error',
      date: 'default',
    };
    return colors[type] || 'default';
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" component="h1" fontWeight="bold">
            Form Builder
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<PreviewIcon />}
              onClick={handlePreview}
              disabled={state.fields.length === 0}
            >
              Preview
            </Button>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSave}
              disabled={state.fields.length === 0 || state.isLoading}
            >
              Save Form
            </Button>
          </Box>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 300px' }, gap: 4 }}>
          {/* Main Form Builder Area */}
          <Paper sx={{ p: 3, minHeight: 500 }}>
            <Typography variant="h6" gutterBottom>
              Form Fields
            </Typography>
            
            {state.fields.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 300,
                  color: 'text.secondary',
                }}
              >
                <Typography variant="h6" gutterBottom>
                  No fields added yet
                </Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  Click the + button to add your first field
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleAddField}
                >
                  Add First Field
                </Button>
              </Box>
            ) : (
              <List>
                {state.fields.map((field) => (
                  <ListItem
                    key={field.id}
                    sx={{
                      border: 1,
                      borderColor: 'divider',
                      borderRadius: 1,
                      mb: 1,
                      bgcolor: 'background.paper',
                    }}
                  >
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="subtitle1" fontWeight="medium">
                            {field.label}
                          </Typography>
                          <Chip
                            label={field.type}
                            size="small"
                            color={getFieldTypeColor(field.type) as any}
                            variant="outlined"
                          />
                          {field.required && (
                            <Chip label="Required" size="small" color="error" variant="outlined" />
                          )}
                          {field.isDerived && (
                            <Chip label="Derived" size="small" color="info" variant="outlined" />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          {field.validationRules.length > 0 && (
                            <Typography variant="caption" color="text.secondary">
                              {field.validationRules.length} validation rule(s)
                            </Typography>
                          )}
                          {field.isDerived && field.derivedConfig && (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              Derived from: {field.derivedConfig.parentFields.join(', ')}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                    
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => handleEditField(field)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteField(field.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>

          {/* Sidebar */}
          <Box>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Form Information
              </Typography>
              
              <TextField
                fullWidth
                label="Form Name"
                value={state.formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Enter form name"
                sx={{ mb: 2 }}
              />
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Total Fields: {state.fields.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Required Fields: {state.fields.filter(f => f.required).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Derived Fields: {state.fields.filter(f => f.isDerived).length}
                </Typography>
              </Box>
            </Paper>
            
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Available Field Types
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {['Text', 'Number', 'Textarea', 'Select', 'Radio', 'Checkbox', 'Date'].map((type) => (
                  <Chip
                    key={type}
                    label={type}
                    variant="outlined"
                    size="small"
                    sx={{ justifyContent: 'flex-start' }}
                  />
                ))}
              </Box>
            </Paper>
          </Box>
        </Box>

        {/* Floating Action Button */}
        <Fab
          color="primary"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={handleAddField}
        >
          <AddIcon />
        </Fab>

        {/* Field Configuration Dialog */}
        <FieldConfiguration
          open={configDialogOpen}
          field={selectedField}
          allFields={state.fields}
          onSave={handleSaveField}
          onClose={() => setConfigDialogOpen(false)}
        />

        {/* Save Dialog */}
        <Dialog open={saveDialogOpen} onClose={() => setSaveDialogOpen(false)}>
          <DialogTitle>Save Form</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              fullWidth
              label="Form Name"
              value={state.formName}
              onChange={(e) => setFormName(e.target.value)}
              margin="normal"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
            <Button 
              variant="contained" 
              onClick={handleConfirmSave}
              disabled={state.isLoading}
            >
              {state.isLoading ? 'Saving...' : 'Save'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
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