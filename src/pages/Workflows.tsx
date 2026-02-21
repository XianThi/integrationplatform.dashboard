import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Tooltip,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Pause as PauseIcon,
  History as HistoryIcon,
  Timeline as TimelineIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { workflowApi, nodeApi } from '../services/api';
import { WorkflowDefinition, WorkflowStatus, Node } from '../types';

const Workflows: React.FC = () => {
  const navigate = useNavigate();
  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>([]);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id: string; name: string }>({
    open: false,
    id: '',
    name: '',
  });
  const [startDialog, setStartDialog] = useState<{ open: boolean; id: string; name: string; nodeId?: string }>({
    open: false,
    id: '',
    name: '',
  });

  useEffect(() => {
    loadData();
    
    // Her 10 saniyede bir yenile
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [workflowsRes, nodesRes] = await Promise.all([
        workflowApi.getAll(),
        nodeApi.getAll(),
      ]);
      setWorkflows(workflowsRes.data);
      setNodes(nodesRes.data.filter(n => n.status === 1 || n.status === 3)); // Online veya Busy
      setError(null);
    } catch (err) {
      setError('Veriler yüklenirken bir hata oluştu');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusChip = (status: WorkflowStatus) => {
    const statusMap = {
      [WorkflowStatus.Idle]: { label: 'Beklemede', color: 'default' as const },
      [WorkflowStatus.Running]: { label: 'Çalışıyor', color: 'success' as const },
      [WorkflowStatus.Paused]: { label: 'Duraklatıldı', color: 'warning' as const },
      [WorkflowStatus.Stopped]: { label: 'Durduruldu', color: 'error' as const },
      [WorkflowStatus.Completed]: { label: 'Tamamlandı', color: 'info' as const },
      [WorkflowStatus.Failed]: { label: 'Başarısız', color: 'error' as const },
    };

    const info = statusMap[status] || { label: 'Bilinmiyor', color: 'default' as const };
    
    return <Chip label={info.label} color={info.color} size="small" />;
  };

  const handleDelete = async () => {
    try {
      await workflowApi.delete(deleteDialog.id);
      await loadData();
      setDeleteDialog({ open: false, id: '', name: '' });
    } catch (err) {
      console.error('Silme hatası:', err);
    }
  };

  const handleStart = async () => {
    try {
      await workflowApi.start(startDialog.id, startDialog.nodeId);
      await loadData();
      setStartDialog({ open: false, id: '', name: '', nodeId: undefined });
    } catch (err) {
      console.error('Başlatma hatası:', err);
    }
  };

  const handleStop = async (id: string) => {
    try {
      await workflowApi.stop(id);
      await loadData();
    } catch (err) {
      console.error('Durdurma hatası:', err);
    }
  };

  const handlePause = async (id: string) => {
    try {
      await workflowApi.pause(id);
      await loadData();
    } catch (err) {
      console.error('Duraklatma hatası:', err);
    }
  };

  const handleResume = async (id: string) => {
    try {
      await workflowApi.resume(id);
      await loadData();
    } catch (err) {
      console.error('Devam ettirme hatası:', err);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('tr-TR');
  };

  if (loading && workflows.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Workflow'lar</Typography>
        <Box>
          <IconButton onClick={loadData} disabled={loading} sx={{ mr: 1 }}>
            <RefreshIcon />
          </IconButton>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/designer')}
          >
            Yeni Workflow
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Özet Kartlar */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Toplam
              </Typography>
              <Typography variant="h4">{workflows.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Çalışan
              </Typography>
              <Typography variant="h4" color="success.main">
                {workflows.filter(w => w.status === WorkflowStatus.Running).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Başarısız
              </Typography>
              <Typography variant="h4" color="error.main">
                {workflows.filter(w => w.status === WorkflowStatus.Failed).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Aktif
              </Typography>
              <Typography variant="h4" color="info.main">
                {workflows.filter(w => w.isActive).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Workflow Tablosu */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Durum</TableCell>
              <TableCell>Workflow Adı</TableCell>
              <TableCell>Açıklama</TableCell>
              <TableCell>Node</TableCell>
              <TableCell>Adım Sayısı</TableCell>
              <TableCell>Oluşturulma</TableCell>
              <TableCell>Son Çalışma</TableCell>
              <TableCell>İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {workflows.map((workflow) => (
              <TableRow key={workflow.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {getStatusChip(workflow.status)}
                    {workflow.isActive && (
                      <Chip label="Aktif" size="small" color="primary" variant="outlined" />
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    {workflow.name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Tooltip title={workflow.description || ''}>
                    <span>
                      {workflow.description && workflow.description.length > 50
                        ? workflow.description.substring(0, 50) + '...'
                        : workflow.description || '-'}
                    </span>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  {workflow.assignedNodeId ? (
                    <Chip 
                      label={nodes.find(n => n.id === workflow.assignedNodeId)?.nodeName || 'Bilinmiyor'} 
                      size="small" 
                    />
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell>{workflow.steps?.length || 0}</TableCell>
                <TableCell>{formatDate(workflow.createdAt)}</TableCell>
                <TableCell>-</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="Düzenle">
                      <IconButton 
                        size="small" 
                        onClick={() => navigate(`/designer/${workflow.id}`)}
                        disabled={workflow.status === WorkflowStatus.Running}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    {workflow.status === WorkflowStatus.Running ? (
                      <>
                        <Tooltip title="Duraklat">
                          <IconButton size="small" onClick={() => handlePause(workflow.id)}>
                            <PauseIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Durdur">
                          <IconButton size="small" onClick={() => handleStop(workflow.id)}>
                            <StopIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    ) : workflow.status === WorkflowStatus.Paused ? (
                      <>
                        <Tooltip title="Devam Et">
                          <IconButton size="small" onClick={() => handleResume(workflow.id)}>
                            <PlayIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Durdur">
                          <IconButton size="small" onClick={() => handleStop(workflow.id)}>
                            <StopIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    ) : (
                      <Tooltip title="Başlat">
                        <IconButton 
                          size="small" 
                          onClick={() => setStartDialog({
                            open: true,
                            id: workflow.id,
                            name: workflow.name,
                          })}
                        >
                          <PlayIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}

                    <Tooltip title="Geçmiş">
                      <IconButton size="small">
                        <HistoryIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Sil">
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={() => setDeleteDialog({
                          open: true,
                          id: workflow.id,
                          name: workflow.name,
                        })}
                        disabled={workflow.status === WorkflowStatus.Running}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}

            {workflows.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                  <Typography color="textSecondary">
                    Henüz hiç workflow oluşturulmamış.
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/designer')}
                    sx={{ mt: 2 }}
                  >
                    İlk Workflow'u Oluştur
                  </Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Silme Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: '', name: '' })}>
        <DialogTitle>Workflow'u Sil</DialogTitle>
        <DialogContent>
          <Typography>
            <strong>"{deleteDialog.name}"</strong> workflow'unu silmek istediğinize emin misiniz?
          </Typography>
          <Typography variant="caption" color="error">
            Bu işlem geri alınamaz!
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: '', name: '' })}>
            İptal
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Sil
          </Button>
        </DialogActions>
      </Dialog>

      {/* Başlatma Dialog */}
      <Dialog open={startDialog.open} onClose={() => setStartDialog({ open: false, id: '', name: '' })}>
        <DialogTitle>Workflow'u Başlat</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            <strong>"{startDialog.name}"</strong> workflow'unu başlatmak için bir node seçin.
          </Typography>
          <TextField
            select
            fullWidth
            label="Node"
            value={startDialog.nodeId || ''}
            onChange={(e) => setStartDialog({ ...startDialog, nodeId: e.target.value })}
            sx={{ mt: 2 }}
          >
            <MenuItem value="">Otomatik Seç</MenuItem>
            {nodes.map((node) => (
              <MenuItem key={node.id} value={node.id}>
                {node.nodeName} ({node.status === 1 ? 'Online' : 'Meşgul'})
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStartDialog({ open: false, id: '', name: '' })}>
            İptal
          </Button>
          <Button onClick={handleStart} color="success" variant="contained">
            Başlat
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Workflows;