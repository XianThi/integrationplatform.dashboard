import React, { useEffect, useState } from 'react';
import { Grid, Paper, Typography, Box } from '@mui/material';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell,
  LineChart, Line 
} from 'recharts';
import { nodeApi, workflowApi } from '../services/api';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalNodes: 0,
    onlineNodes: 0,
    totalWorkflows: 0,
    runningWorkflows: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [nodesRes, workflowsRes] = await Promise.all([
        nodeApi.getAll(),
        workflowApi.getAll(),
      ]);

      const nodes = nodesRes.data;
      const workflows = workflowsRes.data;

      setStats({
        totalNodes: nodes.length,
        onlineNodes: nodes.filter(n => n.status === 1).length,
        totalWorkflows: workflows.length,
        runningWorkflows: workflows.filter(w => w.status === 1).length,
      });
    } catch (error) {
      console.error('Dashboard verisi yüklenirken hata:', error);
    }
  };

  const pieData = [
    { name: 'Online Nodes', value: stats.onlineNodes },
    { name: 'Offline Nodes', value: stats.totalNodes - stats.onlineNodes },
  ];

  const COLORS = ['#4caf50', '#f44336'];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary">
              Total Nodes
            </Typography>
            <Typography variant="h3">{stats.totalNodes}</Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary">
              Online Nodes
            </Typography>
            <Typography variant="h3" color="success.main">
              {stats.onlineNodes}
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary">
              Total Workflows
            </Typography>
            <Typography variant="h3">{stats.totalWorkflows}</Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary">
              Running
            </Typography>
            <Typography variant="h3" color="info.main">
              {stats.runningWorkflows}
            </Typography>
          </Paper>
        </Grid>

        {/* Charts */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Node Status
            </Typography>
            <PieChart width={400} height={300}>
              <Pie
                data={pieData}
                cx={200}
                cy={150}
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            <LineChart width={500} height={300} data={[]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="pv" stroke="#8884d8" />
              <Line type="monotone" dataKey="uv" stroke="#82ca9d" />
            </LineChart>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;