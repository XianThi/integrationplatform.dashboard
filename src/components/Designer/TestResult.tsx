import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
} from '@mui/icons-material';

interface TestResultProps {
  result: any;
}

const TestResult: React.FC<TestResultProps> = ({ result }) => {
  if (!result) return null;

  const isSuccess = result.isSuccess;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        {isSuccess ? (
          <SuccessIcon color="success" />
        ) : (
          <ErrorIcon color="error" />
        )}
        <Typography variant="h6">
          {isSuccess ? 'Test Başarılı' : 'Test Başarısız'}
        </Typography>
        <Chip
          label={`${result.responseTime || 0}ms`}
          size="small"
          icon={<InfoIcon />}
        />
      </Box>

      {result.message && (
        <Alert severity={isSuccess ? 'success' : 'error'} sx={{ mb: 2 }}>
          {result.message}
        </Alert>
      )}

      {result.sampleData && (
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Örnek Veri</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Paper variant="outlined" sx={{ p: 1, bgcolor: '#f5f5f5', maxHeight: 300, overflow: 'auto' }}>
              <pre style={{ margin: 0, fontSize: 12 }}>
                {JSON.stringify(result.sampleData, null, 2)}
              </pre>
            </Paper>
          </AccordionDetails>
        </Accordion>
      )}

      {result.detectedSchema && result.detectedSchema.fields && (
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Algılanan Şema</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Alan Adı</TableCell>
                    <TableCell>Tip</TableCell>
                    <TableCell>Nullable</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {result.detectedSchema.fields.map((field: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell>{field.name}</TableCell>
                      <TableCell>
                        <Chip label={field.type} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>{field.isNullable ? 'Evet' : 'Hayır'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </AccordionDetails>
        </Accordion>
      )}

      {result.metadata && (
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Metadata</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Paper variant="outlined" sx={{ p: 1, bgcolor: '#f5f5f5' }}>
              <pre style={{ margin: 0, fontSize: 12 }}>
                {JSON.stringify(result.metadata, null, 2)}
              </pre>
            </Paper>
          </AccordionDetails>
        </Accordion>
      )}

      {result.errors && result.errors.length > 0 && (
        <Alert severity="error" sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Hatalar:
          </Typography>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {result.errors.map((error: string, index: number) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </Alert>
      )}
    </Box>
  );
};

export default TestResult;