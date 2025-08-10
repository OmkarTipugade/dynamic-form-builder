import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Alert,
  Snackbar,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Preview as PreviewIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  DateRange as DateIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { FormSchema } from '../types/form.types';
import { useForm } from '../contexts/FormContext';

export const MyForms: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    createNewForm,
    loadForm,
    deleteForm,
    loadAllForms,
    clearError,
  } = useForm();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [formToDelete, setFormToDelete] = useState<FormSchema | null>(null);
  const [snackbar, setSnackbar] = useState({ 
    open: false, 
    message: '', 
    severity: 'success' as 'success' | 'error' 
  });

  useEffect(() => {
    loadAllForms();
  }, [loadAllForms]);

  useEffect(() => {
    if (state.error) {
      showSnackbar(state.error, 'error');
      clearError();
    }
  }, [state.error, clearError]);

  const handleCreateNew = () => {
    createNewForm();
    navigate('/create');
  };

  const handlePreviewForm = (form: FormSchema) => {
    loadForm(form);
    navigate('/preview');
  };

  const handleEditForm = (form: FormSchema) => {
    loadForm(form);
    navigate('/create');
  };

  const handleDeleteClick = (form: FormSchema) => {
    setFormToDelete(form);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (formToDelete) {
      const success = await deleteForm(formToDelete.id);
      if (success) {
        showSnackbar('Form deleted successfully');
      }
    }
    setDeleteDialogOpen(false);
    setFormToDelete(null);
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getFormStats = (form: FormSchema) => {
    const requiredFields = form.fields.filter(f => f.required).length;
    const derivedFields = form.fields.filter(f => f.isDerived).length;
    const fieldTypes = [...new Set(form.fields.map(f => f.type))];
    
    return {
      totalFields: form.fields.length,
      requiredFields,
      derivedFields,
      fieldTypes,
    };
  };

  if (state.isLoading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <CircularProgress />
          <Typography variant="body1" sx={{ mt: 2 }}>
            Loading forms...
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" component="h1" fontWeight="bold">
            My Forms
          </Typography>
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateNew}
            size="large"
          >
            Create New Form
          </Button>
        </Box>

        {state.savedForms.length === 0 ? (
          <Paper sx={{ p: 8, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom color="text.secondary">
              No forms created yet
            </Typography>
            <Typography variant="body1" sx={{ mb: 3 }} color="text.secondary">
              Create your first dynamic form to get started
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateNew}
              size="large"
            >
              Create Your First Form
            </Button>
          </Paper>
        ) : (
          <>
            <Box sx={{ mb: 3 }}>
              <Typography variant="body1" color="text.secondary">
                {state.savedForms.length} form{state.savedForms.length !== 1 ? 's' : ''} saved
              </Typography>
            </Box>
            
            <Grid container spacing={3}>
              {state.savedForms.map((form) => {
                const stats = getFormStats(form);
                
                return (
                  <Grid item xs={12} sm={6} md={4} key={form.id}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" component="h2" gutterBottom noWrap>
                          {form.name}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, color: 'text.secondary' }}>
                          <DateIcon sx={{ fontSize: '1rem', mr: 0.5 }} />
                          <Typography variant="caption">
                            Created {formatDate(form.createdAt)}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {stats.totalFields} field{stats.totalFields !== 1 ? 's' : ''}
                            {stats.requiredFields > 0 && ` • ${stats.requiredFields} required`}
                            {stats.derivedFields > 0 && ` • ${stats.derivedFields} derived`}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {stats.fieldTypes.slice(0, 3).map((type, index) => (
                            <Chip
                              key={index}
                              label={type}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                          {stats.fieldTypes.length > 3 && (
                            <Chip
                              label={`+${stats.fieldTypes.length - 3}`}
                              size="small"
                              variant="outlined"
                              color="primary"
                            />
                          )}
                        </Box>
                      </CardContent>
                      
                      <CardActions sx={{ justifyContent: 'space-between', p: 2 }}>
                        <Box>
                          <Button
                            size="small"
                            startIcon={<PreviewIcon />}
                            onClick={() => handlePreviewForm(form)}
                          >
                            Preview
                          </Button>
                          <Button
                            size="small"
                            startIcon={<EditIcon />}
                            onClick={() => handleEditForm(form)}
                          >
                            Edit
                          </Button>
                        </Box>
                        
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClick(form)}
                          disabled={state.isLoading}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </CardActions>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          </>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
        >
          <DialogTitle>Delete Form</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete "{formToDelete?.name}"? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button 
              variant="contained" 
              color="error" 
              onClick={handleConfirmDelete}
              disabled={state.isLoading}
            >
              {state.isLoading ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>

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