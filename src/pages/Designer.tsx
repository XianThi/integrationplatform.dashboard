import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  Snackbar,
  Drawer,
  IconButton,
  Divider,
  FormControlLabel,
  Switch,
  Tooltip,
} from '@mui/material';
import {
  Save as SaveIcon,
  PlayArrow as PlayIcon,
  Cancel as CancelIcon,
  Menu as MenuIcon,
  Timeline as TimelineIcon,
  Code as CodeIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  Connection,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';

import AdapterPalette from '../components/Designer/AdapterPalette';
import StepConfig from '../components/Designer/StepConfig';
import TestResult from '../components/Designer/TestResult';
import { workflowApi } from '../services/api';
import { WorkflowDefinition, WorkflowStep, AdapterType, AdapterDirection, WorkflowStatus } from '../types';
import SourceNode from '../components/Designer/SourceNode';
import DestinationNode from '../components/Designer/DestinationNode';
import TransformNode from '../components/Designer/TransformNode';

// Node tiplerini tanımla
const nodeTypes = {
  source: SourceNode,
  destination: DestinationNode,
  transform: TransformNode,
  // default: DefaultNode, // İsterseniz varsayılanı da ekleyin
}; // Boş bağımlılık dizisi, sadece bir kere oluşturulur

const DesignerContent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // State'ler
  const [workflow, setWorkflow] = useState<Partial<WorkflowDefinition>>({
    name: '',
    description: '',
    isActive: false,
    steps: [],
  });
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [testResult, setTestResult] = useState<any>(null);

  // Mevcut workflow'u yükle
  useEffect(() => {
    if (id) {
      loadWorkflow(id);
    }
  }, [id]);

  const loadWorkflow = async (workflowId: string) => {
    try {
      setLoading(true);
      const response = await workflowApi.getById(workflowId);
      const data = response.data;
      setWorkflow(data);

      // Node'ları oluştur
      if (data.steps) {
        const flowNodes = data.steps.map((step, index) => ({
          id: step.id || step.tempId || crypto.randomUUID(), // Backend'den tempId gelmezse geçici ID kullan
          type: getNodeType(step.adapterType),
          position: { x: 250 * index, y: 100 }, // Geçici pozisyon
          data: { label: step.name, ...step },
        }));
        setNodes(flowNodes);

        // Edge'leri oluştur
        const flowEdges: Edge[] = [];
        data.steps.forEach((step, index) => {
          step.dependsOn?.forEach(depId => {
            flowEdges.push({
              id: `${depId}-${step.tempId || `${data.steps?.findIndex(s => s.id === step.id)}`}`,
              source: depId,
              target: step.tempId || step.id || `step_${index}`,
              type: 'smoothstep',
            });
          });
        });
        setEdges(flowEdges);
      }
    } catch (error) {
      console.error('Workflow yüklenirken hata:', error);
      setSnackbar({
        open: true,
        message: 'Workflow yüklenirken hata oluştu',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const getNodeType = (adapterType: AdapterType): string => {

    // From ile başlayanlar -> source
    if (AdapterType[adapterType]?.startsWith('From')) {
      return 'source';
    }

    // To ile başlayanlar -> destination
    if (AdapterType[adapterType]?.startsWith('To')) {
      return 'destination';
    }

    // Transform
    return 'transform';
  };
  // Edge ekleme
  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge({ ...params, type: 'smoothstep' }, eds));
    },
    [setEdges]
  );

  // Node seçildiğinde
  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setDrawerOpen(true);
  }, []);

  // AdapterPalette'den node ekleme
  const onAddNode = (type: string, adapterType: AdapterType) => {
    const newNode: Node = {
      id: `node_${Date.now()}`,
      type: getNodeType(adapterType),
      position: { x: 100, y: 100 },
      data: {
        label: type,  // Burada artık doğru isim geliyor!
        name: type,
        adapterType,
        adapterDirection: getNodeType(adapterType) === 'source'
          ? AdapterDirection.Source
          : getNodeType(adapterType) === 'destination'
            ? AdapterDirection.Destination
            : AdapterDirection.Transform, configuration: {},
        dependsOn: [],
        outputMapping: {},
        inputMapping: {},
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  // Workflow'u kaydet
  const handleSave = async () => {
    try {
      setSaving(true);
      // Step'leri oluştur - tempId'leri KORU!
      const steps :WorkflowStep[] = nodes.map((node, index) => {
        // dependsOn'ları topla
        const dependsOn = edges
          .filter(edge => edge.target === node.id)
          .map(edge => {
            const sourceNode = nodes.find(n => n.id === edge.source);
            return sourceNode?.data.tempId || sourceNode?.id || edge.source;
          });

        return {
          id: node.id,                    // node_xxxx veya gerçek Guid
          tempId: node.data.tempId,       // tempId varsa koru!
          name: node.data.label || node.data.name,
          adapterType: node.data.adapterType,
          order: index + 1,
          configuration: node.data.configuration || {},
          dependsOn: dependsOn,            // tempId'ler veya Guid'ler
          outputMapping: node.data.outputMapping || {},
          inputMapping: node.data.inputMapping || {},
          enableTesting: true,
        };
      });
      const workflowData : WorkflowDefinition = {
        id:undefined, // ID'yi API'ye gönderme
        name: workflow.name || 'İsimsiz Workflow',
        description: workflow.description || '',
        steps,
        isActive: workflow.isActive || false,
        status: workflow.status || WorkflowStatus.Idle,
        createdAt: workflow.createdAt || new Date().toISOString(),
        globalVariables: workflow.globalVariables || {},
      };

      let response;
      if (id) {
        response = await workflowApi.update(id, workflowData);
      } else {
        response = await workflowApi.create(workflowData);
      }

      setSnackbar({
        open: true,
        message: 'Workflow başarıyla kaydedildi',
        severity: 'success',
      });

      // Yeni oluşturulduysa detay sayfasına yönlendir
      if (!id && response.data.id) {
        navigate(`/designer/${response.data.id}`);
      }
    } catch (error) {
      console.error('Kaydetme hatası:', error);
      setSnackbar({
        open: true,
        message: 'Kaydetme sırasında hata oluştu',
        severity: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  // Workflow'u çalıştır
  const handleRun = async () => {
    if (!id) {
      setSnackbar({
        open: true,
        message: 'Önce workflow\'u kaydedin',
        severity: 'warning',
      });
      return;
    }

    try {
      await workflowApi.start(id);
      setSnackbar({
        open: true,
        message: 'Workflow başlatıldı',
        severity: 'success',
      });
    } catch (error) {
      console.error('Başlatma hatası:', error);
      setSnackbar({
        open: true,
        message: 'Başlatma sırasında hata oluştu',
        severity: 'error',
      });
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column' }}>
      {/* Toolbar */}
      <Paper sx={{ p: 2, mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <TimelineIcon color="primary" />
          <TextField
            size="small"
            label="Workflow Adı"
            value={workflow.name}
            onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })}
            sx={{ width: 300 }}
          />
          <TextField
            size="small"
            label="Açıklama"
            value={workflow.description}
            onChange={(e) => setWorkflow({ ...workflow, description: e.target.value })}
            sx={{ width: 400 }}
          />
          <FormControlLabel
            control={
              <Switch
                checked={workflow.isActive}
                onChange={(e) => setWorkflow({ ...workflow, isActive: e.target.checked })}
              />
            }
            label="Aktif"
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<PlayIcon />}
            onClick={handleRun}
            disabled={!id}
          >
            Çalıştır
          </Button>
          <Button
            variant="outlined"
            startIcon={<CancelIcon />}
            onClick={() => navigate('/workflows')}
          >
            İptal
          </Button>
        </Box>
      </Paper>

      {/* Designer Alanı */}
      <Box sx={{ display: 'flex', flex: 1, gap: 2, minHeight: 0 }}>
        {/* Adapter Palette */}
        <Paper sx={{ width: 250, overflow: 'auto' }}>
          <AdapterPalette onAddNode={onAddNode} />
        </Paper>

        {/* React Flow Alanı */}
        <Paper sx={{ flex: 1, position: 'relative' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            fitView
          >
            <Background />
            <Controls />
            <MiniMap />
            <Panel position="top-right">
              <Tooltip title="JSON Olarak Görüntüle">
                <IconButton size="small" onClick={() => console.log(workflow)}>
                  <CodeIcon />
                </IconButton>
              </Tooltip>
            </Panel>
          </ReactFlow>
        </Paper>
      </Box>

      {/* Step Konfigürasyon Drawer'ı */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 500 } }}
      >
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Step Konfigürasyonu</Typography>
            <IconButton onClick={() => setDrawerOpen(false)}>
              <CancelIcon />
            </IconButton>
          </Box>
          <Divider sx={{ mb: 2 }} />

          {selectedNode && (
            <StepConfig
              node={selectedNode}
              onUpdate={(updatedData) => {
                setNodes((nds) =>
                  nds.map((n) =>
                    n.id === selectedNode.id
                      ? { ...n, data: { ...n.data, ...updatedData } }
                      : n
                  )
                );
              }}
              onTest={setTestResult}
            />
          )}

          {testResult && (
            <>
              <Divider sx={{ my: 2 }} />
              <TestResult result={testResult} />
            </>
          )}
        </Box>
      </Drawer>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity as any} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

const Designer: React.FC = () => {
  return (
    <ReactFlowProvider>
      <DesignerContent />
    </ReactFlowProvider>
  );
};

export default Designer;