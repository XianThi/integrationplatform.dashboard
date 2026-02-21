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
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Tooltip,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Computer as ComputerIcon,
  CheckCircle as OnlineIcon,
  OfflineBolt as OfflineIcon,
  Warning as BusyIcon,
  Memory as MemoryIcon,
  DeveloperBoard as CpuIcon,
  Storage as StorageIcon,
} from '@mui/icons-material';
import { nodeApi } from '../services/api';
import { Node, NodeStatus } from '../types';

const Nodes: React.FC = () => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNodes = async () => {
    try {
      setLoading(true);
      const response = await nodeApi.getAll();
      setNodes(response.data);
      setError(null);
    } catch (err) {
      setError('Node listesi yüklenirken bir hata oluştu');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNodes();
    
    // Her 30 saniyede bir yenile
    const interval = setInterval(loadNodes, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: NodeStatus) => {
    switch (status) {
      case NodeStatus.Online:
        return <OnlineIcon color="success" />;
      case NodeStatus.Offline:
        return <OfflineIcon color="error" />;
      case NodeStatus.Busy:
        return <BusyIcon color="warning" />;
      default:
        return <ComputerIcon />;
    }
  };

  const getStatusChip = (status: NodeStatus) => {
    const statusMap = {
      [NodeStatus.Online]: { label: 'Online', color: 'success' as const },
      [NodeStatus.Offline]: { label: 'Offline', color: 'error' as const },
      [NodeStatus.Busy]: { label: 'Meşgul', color: 'warning' as const },
      [NodeStatus.Maintenance]: { label: 'Bakım', color: 'default' as const },
    };

    const info = statusMap[status] || { label: 'Bilinmiyor', color: 'default' as const };
    
    return <Chip label={info.label} color={info.color} size="small" />;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('tr-TR');
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const last = new Date(dateString);
    const diffMs = now.getTime() - last.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Şimdi';
    if (diffMins < 60) return `${diffMins} dakika önce`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} saat önce`;
    return `${Math.floor(diffMins / 1440)} gün önce`;
  };

  if (loading && nodes.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Node'lar</Typography>
        <IconButton onClick={loadNodes} disabled={loading}>
          <RefreshIcon />
        </IconButton>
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
                Toplam Node
              </Typography>
              <Typography variant="h4">{nodes.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Online
              </Typography>
              <Typography variant="h4" color="success.main">
                {nodes.filter(n => n.status === NodeStatus.Online).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Meşgul
              </Typography>
              <Typography variant="h4" color="warning.main">
                {nodes.filter(n => n.status === NodeStatus.Busy).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Offline
              </Typography>
              <Typography variant="h4" color="error.main">
                {nodes.filter(n => n.status === NodeStatus.Offline).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Node Tablosu */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Durum</TableCell>
              <TableCell>Node Adı</TableCell>
              <TableCell>IP Adresi</TableCell>
              <TableCell>Makine</TableCell>
              <TableCell>Son Heartbeat</TableCell>
              <TableCell>Kayıt Tarihi</TableCell>
              <TableCell>Metrikler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {nodes.map((node) => (
              <TableRow key={node.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {getStatusIcon(node.status)}
                    {getStatusChip(node.status)}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    {node.nodeName}
                  </Typography>
                </TableCell>
                <TableCell>{node.ipAddress || '-'}</TableCell>
                <TableCell>
                  <Tooltip title={node.machineName}>
                    <span>{node.machineName.length > 20 
                      ? node.machineName.substring(0, 20) + '...' 
                      : node.machineName}</span>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2">
                      {formatDate(node.lastHeartbeat)}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {getTimeAgo(node.lastHeartbeat)}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>{formatDate(node.registeredAt)}</TableCell>
                <TableCell>
                  {node.metrics && (
                    <Box sx={{ minWidth: 120 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CpuIcon fontSize="small" color="action" />
                        <LinearProgress 
                          variant="determinate" 
                          value={node.metrics.cpu_usage || 0} 
                          sx={{ flex: 1, height: 8, borderRadius: 4 }}
                        />
                        <Typography variant="caption">
                          %{node.metrics.cpu_usage || 0}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                        <MemoryIcon fontSize="small" color="action" />
                        <LinearProgress 
                          variant="determinate" 
                          value={node.metrics.memory_usage || 0} 
                          sx={{ flex: 1, height: 8, borderRadius: 4 }}
                        />
                        <Typography variant="caption">
                          %{node.metrics.memory_usage || 0}
                        </Typography>
                      </Box>
                      {node.metrics.workload > 0 && (
                        <Chip 
                          label={`${node.metrics.workload} iş`} 
                          size="small" 
                          color="info" 
                          sx={{ mt: 1 }}
                        />
                      )}
                    </Box>
                  )}
                </TableCell>
              </TableRow>
            ))}

            {nodes.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                  <Typography color="textSecondary">
                    Henüz hiç node kayıtlı değil.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Nodes;