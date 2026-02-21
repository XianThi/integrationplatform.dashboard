import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Grid,
  IconButton,
  Paper,
  Divider,
  Chip,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Switch,
  FormControlLabel,
  SelectChangeEvent,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Science as TestIcon,
} from '@mui/icons-material';
import { Node } from 'reactflow';
import { AdapterType } from '../../types';
import { testApi } from '../../services/api';

interface StepConfigProps {
  node: Node;
  onUpdate: (data: any) => void;
  onTest: (result: any) => void;
}

const StepConfig: React.FC<StepConfigProps> = ({ node, onUpdate, onTest }) => {
  const [config, setConfig] = useState(node.data.configuration || {});
  const [mapping, setMapping] = useState(node.data.outputMapping || {});
  const [testing, setTesting] = useState(false);
  const [newMappingKey, setNewMappingKey] = useState('');
  const [newMappingValue, setNewMappingValue] = useState('');

  // Adapter tipini enum'dan al
  const adapterType = node.data.adapterType as AdapterType;
  const adapterTypeName = AdapterType[adapterType];

  useEffect(() => {
    onUpdate({
      ...node.data,
      configuration: config,
      outputMapping: mapping,
    });
  }, [config, mapping]);

  // Adapter tipine göre konfigürasyon alanlarını render et
  const renderConfigFields = () => {
    switch (adapterType) {
      // ============ SOURCE ADAPTERS ============
      case AdapterType.FromRest:
        return (
          <>
            <TextField
              fullWidth
              label="URL"
              value={config.Url || ''}
              onChange={(e) => setConfig({ ...config, Url: e.target.value })}
              margin="normal"
              size="small"
              placeholder="https://api.example.com/data"
              helperText="API endpoint URL'i"
            />
            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>HTTP Method</InputLabel>
              <Select
                value={config.Method || 'GET'}
                label="HTTP Method"
                onChange={(e) => setConfig({ ...config, Method: e.target.value })}
              >
                <MenuItem value="GET">GET</MenuItem>
                <MenuItem value="POST">POST</MenuItem>
                <MenuItem value="PUT">PUT</MenuItem>
                <MenuItem value="DELETE">DELETE</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Headers"
              value={config.Headers || ''}
              onChange={(e) => setConfig({ ...config, Headers: e.target.value })}
              margin="normal"
              size="small"
              placeholder="Authorization: Bearer xxx"
              multiline
              rows={2}
              helperText="Her satıra bir header: Key: Value"
            />
            <TextField
              fullWidth
              label="API Key"
              type="password"
              value={config.ApiKey || ''}
              onChange={(e) => setConfig({ ...config, ApiKey: e.target.value })}
              margin="normal"
              size="small"
            />
            <TextField
              fullWidth
              label="Timeout (saniye)"
              type="number"
              value={config.Timeout || 30}
              onChange={(e) => setConfig({ ...config, Timeout: parseInt(e.target.value) })}
              margin="normal"
              size="small"
            />
          </>
        );

      case AdapterType.FromDatabase:
        return (
          <>
            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>Veritabanı Türü</InputLabel>
              <Select
                value={config.Provider || 'sqlserver'}
                label="Veritabanı Türü"
                onChange={(e) => setConfig({ ...config, Provider: e.target.value })}
              >
                <MenuItem value="sqlserver">SQL Server</MenuItem>
                <MenuItem value="postgresql">PostgreSQL</MenuItem>
                <MenuItem value="mysql">MySQL</MenuItem>
                <MenuItem value="oracle">Oracle</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Connection String"
              value={config.ConnectionString || ''}
              onChange={(e) => setConfig({ ...config, ConnectionString: e.target.value })}
              margin="normal"
              size="small"
              multiline
              rows={2}
              placeholder="Server=localhost;Database=test;User Id=sa;Password=***;"
            />

            <TextField
              fullWidth
              label="SQL Sorgusu"
              value={config.Query || ''}
              onChange={(e) => setConfig({ ...config, Query: e.target.value })}
              margin="normal"
              size="small"
              multiline
              rows={4}
              placeholder="SELECT * FROM Users WHERE CreatedDate > @startDate"
            />
          </>
        );

      case AdapterType.FromJson:
      case AdapterType.FromCsv:
      case AdapterType.FromXls:
        return (
          <>
            <TextField
              fullWidth
              label="Dosya Yolu"
              value={config.FilePath || ''}
              onChange={(e) => setConfig({ ...config, FilePath: e.target.value })}
              margin="normal"
              size="small"
              placeholder="C:\data\dosya.json veya /home/user/data/dosya.csv"
            />
            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>Encoding</InputLabel>
              <Select
                value={config.Encoding || 'utf-8'}
                label="Encoding"
                onChange={(e) => setConfig({ ...config, Encoding: e.target.value })}
              >
                <MenuItem value="utf-8">UTF-8</MenuItem>
                <MenuItem value="utf-16">UTF-16</MenuItem>
                <MenuItem value="ascii">ASCII</MenuItem>
                <MenuItem value="windows-1254">Windows-1254 (Türkçe)</MenuItem>
              </Select>
            </FormControl>
            {adapterType === AdapterType.FromJson && (
              <TextField
                fullWidth
                label="Data Path"
                value={config.DataPath || ''}
                onChange={(e) => setConfig({ ...config, DataPath: e.target.value })}
                margin="normal"
                size="small"
                placeholder="data.users veya $.store.book[*]"
                helperText="JSON içinde verinin bulunduğu path (opsiyonel)"
              />
            )}
          </>
        );

      case AdapterType.FromFtp:
        return (
          <>
            <TextField
              fullWidth
              label="FTP Sunucusu"
              value={config.Host || ''}
              onChange={(e) => setConfig({ ...config, Host: e.target.value })}
              margin="normal"
              size="small"
              placeholder="ftp.example.com"
            />
            <Grid container spacing={1}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  fullWidth
                  label="Port"
                  type="number"
                  value={config.Port || 21}
                  onChange={(e) => setConfig({ ...config, Port: parseInt(e.target.value) })}
                  margin="normal"
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <FormControl fullWidth margin="normal" size="small">
                  <InputLabel>Protokol</InputLabel>
                  <Select
                    value={config.Protocol || 'ftp'}
                    label="Protokol"
                    onChange={(e) => setConfig({ ...config, Protocol: e.target.value })}
                  >
                    <MenuItem value="ftp">FTP</MenuItem>
                    <MenuItem value="ftps">FTPS</MenuItem>
                    <MenuItem value="sftp">SFTP</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <TextField
              fullWidth
              label="Kullanıcı Adı"
              value={config.Username || ''}
              onChange={(e) => setConfig({ ...config, Username: e.target.value })}
              margin="normal"
              size="small"
            />
            <TextField
              fullWidth
              label="Şifre"
              type="password"
              value={config.Password || ''}
              onChange={(e) => setConfig({ ...config, Password: e.target.value })}
              margin="normal"
              size="small"
            />
            <TextField
              fullWidth
              label="Dosya Yolu"
              value={config.RemotePath || ''}
              onChange={(e) => setConfig({ ...config, RemotePath: e.target.value })}
              margin="normal"
              size="small"
              placeholder="/pub/data/dosya.csv"
            />
          </>
        );

      // ============ TRANSFORM ADAPTERS ============
      case AdapterType.Transform:
        return (
          <>
            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>İşlem</InputLabel>
              <Select
                value={config.Operation || 'map'}
                label="İşlem"
                onChange={(e) => setConfig({ ...config, Operation: e.target.value })}
              >
                <MenuItem value="map">Map (Alan Adı Değiştir)</MenuItem>
                <MenuItem value="filter">Filter (Filtrele)</MenuItem>
                <MenuItem value="aggregate">Aggregate (Grupla)</MenuItem>
                <MenuItem value="convert">Convert (Tip Dönüşümü)</MenuItem>
                <MenuItem value="script">Script (JavaScript)</MenuItem>
              </Select>
            </FormControl>

            {config.Operation === 'filter' && (
              <>
                <TextField
                  fullWidth
                  label="Filtre Alanı"
                  value={config.FilterField || ''}
                  onChange={(e) => setConfig({ ...config, FilterField: e.target.value })}
                  margin="normal"
                  size="small"
                />
                <TextField
                  fullWidth
                  label="Filtre Değeri"
                  value={config.FilterValue || ''}
                  onChange={(e) => setConfig({ ...config, FilterValue: e.target.value })}
                  margin="normal"
                  size="small"
                />
                <FormControl fullWidth margin="normal" size="small">
                  <InputLabel>Operatör</InputLabel>
                  <Select
                    value={config.FilterOperator || 'eq'}
                    label="Operatör"
                    onChange={(e) => setConfig({ ...config, FilterOperator: e.target.value })}
                  >
                    <MenuItem value="eq">Eşit</MenuItem>
                    <MenuItem value="neq">Eşit Değil</MenuItem>
                    <MenuItem value="contains">İçerir</MenuItem>
                    <MenuItem value="startswith">İle Başlar</MenuItem>
                    <MenuItem value="endswith">İle Biter</MenuItem>
                    <MenuItem value="gt">Büyüktür</MenuItem>
                    <MenuItem value="lt">Küçüktür</MenuItem>
                  </Select>
                </FormControl>
              </>
            )}

            {config.Operation === 'aggregate' && (
              <>
                <TextField
                  fullWidth
                  label="Gruplama Alanı"
                  value={config.GroupBy || ''}
                  onChange={(e) => setConfig({ ...config, GroupBy: e.target.value })}
                  margin="normal"
                  size="small"
                />
                <FormControl fullWidth margin="normal" size="small">
                  <InputLabel>Agrega İşlemi</InputLabel>
                  <Select
                    value={config.Aggregate || 'count'}
                    label="Agrega İşlemi"
                    onChange={(e) => setConfig({ ...config, Aggregate: e.target.value })}
                  >
                    <MenuItem value="count">Say (Count)</MenuItem>
                    <MenuItem value="sum">Topla (Sum)</MenuItem>
                    <MenuItem value="avg">Ortalama (Average)</MenuItem>
                    <MenuItem value="min">Minimum</MenuItem>
                    <MenuItem value="max">Maksimum</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  fullWidth
                  label="Agrega Alanı"
                  value={config.AggregateField || ''}
                  onChange={(e) => setConfig({ ...config, AggregateField: e.target.value })}
                  margin="normal"
                  size="small"
                />
              </>
            )}

            {config.Operation === 'script' && (
              <TextField
                fullWidth
                label="JavaScript Kodu"
                value={config.Script || ''}
                onChange={(e) => setConfig({ ...config, Script: e.target.value })}
                margin="normal"
                size="small"
                multiline
                rows={6}
                placeholder="// input: gelen veri&#10;// return: dönüştürülmüş veri&#10;return input.map(item => ({ ...item, newField: item.oldField * 2 }));"
              />
            )}
          </>
        );

      // ============ DESTINATION ADAPTERS ============
      case AdapterType.ToDatabase:
        return (
          <>
            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>Veritabanı Türü</InputLabel>
              <Select
                value={config.Provider || 'sqlserver'}
                label="Veritabanı Türü"
                onChange={(e) => setConfig({ ...config, Provider: e.target.value })}
              >
                <MenuItem value="sqlserver">SQL Server</MenuItem>
                <MenuItem value="postgresql">PostgreSQL</MenuItem>
                <MenuItem value="mysql">MySQL</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Connection String"
              value={config.ConnectionString || ''}
              onChange={(e) => setConfig({ ...config, ConnectionString: e.target.value })}
              margin="normal"
              size="small"
              multiline
              rows={2}
              placeholder="Server=localhost;Database=test;User Id=sa;Password=***;"
            />

            <TextField
              fullWidth
              label="Tablo Adı"
              value={config.TableName || ''}
              onChange={(e) => setConfig({ ...config, TableName: e.target.value })}
              margin="normal"
              size="small"
            />

            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>Yazma Modu</InputLabel>
              <Select
                value={config.WriteMode || 'Append'}
                label="Yazma Modu"
                onChange={(e) => setConfig({ ...config, WriteMode: e.target.value })}
              >
                <MenuItem value="Append">Append (Ekle)</MenuItem>
                <MenuItem value="Overwrite">Overwrite (Üzerine Yaz - Truncate)</MenuItem>
                <MenuItem value="Merge">Merge (Birleştir - Upsert)</MenuItem>
              </Select>
            </FormControl>

            <FormControlLabel
              control={
                <Switch
                  checked={config.CreateIfNotExists !== false}
                  onChange={(e) => setConfig({ ...config, CreateIfNotExists: e.target.checked })}
                />
              }
              label="Tablo Yoksa Oluştur"
            />

            <TextField
              fullWidth
              label="Batch Size"
              type="number"
              value={config.BatchSize || 1000}
              onChange={(e) => setConfig({ ...config, BatchSize: parseInt(e.target.value) })}
              margin="normal"
              size="small"
              helperText="Tek seferde yazılacak kayıt sayısı"
            />
          </>
        );

      case AdapterType.ToJson:
      case AdapterType.ToCsv:
      case AdapterType.ToXls:
        return (
          <>
            <TextField
              fullWidth
              label="Dosya Yolu"
              value={config.FilePath || ''}
              onChange={(e) => setConfig({ ...config, FilePath: e.target.value })}
              margin="normal"
              size="small"
              placeholder="C:\output\data.json"
            />

            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>Yazma Modu</InputLabel>
              <Select
                value={config.WriteMode || 'Overwrite'}
                label="Yazma Modu"
                onChange={(e) => setConfig({ ...config, WriteMode: e.target.value })}
              >
                <MenuItem value="Overwrite">Overwrite (Üzerine Yaz)</MenuItem>
                <MenuItem value="Append">Append (Sonuna Ekle)</MenuItem>
              </Select>
            </FormControl>

            {adapterType === AdapterType.ToJson && (
              <FormControlLabel
                control={
                  <Switch
                    checked={config.PrettyPrint || true}
                    onChange={(e) => setConfig({ ...config, PrettyPrint: e.target.checked })}
                  />
                }
                label="Pretty Print (Güzel Yazdır)"
              />
            )}

            {adapterType === AdapterType.ToCsv && (
              <>
                <TextField
                  fullWidth
                  label="Ayraç"
                  value={config.Delimiter || ','}
                  onChange={(e) => setConfig({ ...config, Delimiter: e.target.value })}
                  margin="normal"
                  size="small"
                  placeholder=","
                  helperText="Sütun ayracı (ör: , ; | tab)"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={config.IncludeHeader || true}
                      onChange={(e) => setConfig({ ...config, IncludeHeader: e.target.checked })}
                    />
                  }
                  label="Başlık Satırı Ekle"
                />
              </>
            )}
          </>
        );

      case AdapterType.ToFtp:
        return (
          <>
            <TextField
              fullWidth
              label="FTP Sunucusu"
              value={config.Host || ''}
              onChange={(e) => setConfig({ ...config, Host: e.target.value })}
              margin="normal"
              size="small"
            />
            <Grid container spacing={1}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  fullWidth
                  label="Port"
                  type="number"
                  value={config.Port || 21}
                  onChange={(e) => setConfig({ ...config, Port: parseInt(e.target.value) })}
                  margin="normal"
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <FormControl fullWidth margin="normal" size="small">
                  <InputLabel>Protokol</InputLabel>
                  <Select
                    value={config.Protocol || 'ftp'}
                    label="Protokol"
                    onChange={(e) => setConfig({ ...config, Protocol: e.target.value })}
                  >
                    <MenuItem value="ftp">FTP</MenuItem>
                    <MenuItem value="ftps">FTPS</MenuItem>
                    <MenuItem value="sftp">SFTP</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <TextField
              fullWidth
              label="Kullanıcı Adı"
              value={config.Username || ''}
              onChange={(e) => setConfig({ ...config, Username: e.target.value })}
              margin="normal"
              size="small"
            />
            <TextField
              fullWidth
              label="Şifre"
              type="password"
              value={config.Password || ''}
              onChange={(e) => setConfig({ ...config, Password: e.target.value })}
              margin="normal"
              size="small"
            />
            <TextField
              fullWidth
              label="Hedef Dosya Yolu"
              value={config.RemotePath || ''}
              onChange={(e) => setConfig({ ...config, RemotePath: e.target.value })}
              margin="normal"
              size="small"
              placeholder="/upload/dosya.csv"
            />
          </>
        );

      default:
        return (
          <Alert severity="info">
            Bu adapter ({adapterTypeName}) için konfigürasyon alanı henüz tanımlanmamış.
          </Alert>
        );
    }
  };

  // ... mapping ve diğer kısımlar aynı kalacak
  // Test işlemi
  const handleTest = async () => {
    setTesting(true);
    try {
      console.log(node.type);
      if(node.type === 'source') {
        const response = await testApi.testSource({
          adapterType: node.data.adapterType,
        });
        onTest(response.data);
      } else if (node.type === 'destination') {
        const response = await testApi.testDestination({
          adapterType: node.data.adapterType,
          configuration: config,
        });
        onTest(response.data);
      }else{
        // node.type === 'transform' için test mantığı burada olabilir
      }
    } catch (error) {
      console.error('Test hatası:', error);
      onTest({
        isSuccess: false,
        message: 'Test sırasında hata oluştu',
      });
    } finally {
      setTesting(false);
    }
  };
  
    // Mapping ekle
  const handleAddMapping = () => {
    if (newMappingKey && newMappingValue) {
      setMapping({
        ...mapping,
        [newMappingKey]: newMappingValue,
      });
      setNewMappingKey('');
      setNewMappingValue('');
    }
  };

  // Mapping sil
  const handleRemoveMapping = (key: string) => {
    const newMapping = { ...mapping };
    delete newMapping[key];
    setMapping(newMapping);
  };

  return (
    <Box>
      {/* Temel Bilgiler */}
      <TextField
        fullWidth
        label="Step Adı"
        value={node.data.name || ''}
        onChange={(e) => onUpdate({ ...node.data, name: e.target.value })}
        margin="normal"
        size="small"
      />

      {/* Adapter Tipi */}
      <TextField
        fullWidth
        label="Adapter Tipi"
        value={adapterTypeName}
        margin="normal"
        size="small"
        disabled
      />

      <Divider sx={{ my: 2 }} />

      {/* Konfigürasyon */}
      <Typography variant="subtitle2" gutterBottom>
        Konfigürasyon
      </Typography>
      {renderConfigFields()}

      {/* Test Butonu */}
      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          startIcon={testing ? <CircularProgress size={20} /> : <TestIcon />}
          onClick={handleTest}
          disabled={testing}
        >
          {testing ? 'Test Ediliyor...' : 'Test Et'}
        </Button>
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Mapping */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle2">Alan Eşleme (Mapping)</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {/* Mevcut Mapping'ler */}
          {Object.entries(mapping).map(([key, value]) => (
            <Paper
              key={key}
              variant="outlined"
              sx={{ p: 1, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <Chip label={key} size="small" />
              <Typography>→</Typography>
              <Chip label={value as string} size="small" color="primary" variant="outlined" />
              <Box sx={{ flex: 1 }} />
              <IconButton size="small" onClick={() => handleRemoveMapping(key)}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Paper>
          ))}

          {/* Yeni Mapping Ekle */}
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid size={{ xs: 5 }}>
              <TextField
                fullWidth
                size="small"
                label="Kaynak Alan"
                value={newMappingKey}
                onChange={(e) => setNewMappingKey(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 5 }}>
              <TextField
                fullWidth
                size="small"
                label="Hedef Alan"
                value={newMappingValue}
                onChange={(e) => setNewMappingValue(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 2 }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={handleAddMapping}
                disabled={!newMappingKey || !newMappingValue}
              >
                <AddIcon />
              </Button>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* JSON Preview */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle2">JSON Görünümü</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Paper variant="outlined" sx={{ p: 1, bgcolor: '#f5f5f5' }}>
            <pre style={{ margin: 0, fontSize: 12 }}>
              {JSON.stringify({ ...node.data, configuration: config }, null, 2)}
            </pre>
          </Paper>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};

export default StepConfig;