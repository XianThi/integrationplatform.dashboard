import React from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  ListItemButton,
  Divider,
} from '@mui/material';
import {
  CloudDownload as SourceIcon,
  Cached as TransformIcon,
  CloudUpload as DestinationIcon,
  Api as RestIcon,
  DataObject as JsonIcon,
  Storage as DatabaseIcon,
  Folder as FileIcon,
  TableChart as CsvIcon,
  GridOn as XlsIcon,
  DriveFileMove as FtpIcon,
  Soap as SoapIcon,
} from '@mui/icons-material';
import { AdapterType } from '../../types';

interface AdapterPaletteProps {
  onAddNode: (type: string, adapterType: AdapterType) => void;
}

const AdapterPalette: React.FC<AdapterPaletteProps> = ({ onAddNode }) => {
  const handleDragStart = (event: React.DragEvent<HTMLDivElement>, type: string, adapterType: AdapterType) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify({ type, adapterType }));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <Box sx={{ height: '100%', overflow: 'auto', p: 2 }}>
      <List>
        {/* SOURCE ADAPTERS - Veri Kaynakları */}
        <ListSubheader sx={{ bgcolor: 'transparent', px: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SourceIcon fontSize="small" color="primary" />
            <Typography variant="subtitle2">Veri Kaynakları</Typography>
          </Box>
        </ListSubheader>
        
        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'REST API', AdapterType.FromRest)}
            onClick={() => onAddNode('REST API', AdapterType.FromRest)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <RestIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="REST API" 
              secondary="HTTP isteği ile veri çek"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'SOAP API', AdapterType.FromSoap)}
            onClick={() => onAddNode('SOAP API', AdapterType.FromSoap)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <SoapIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="SOAP API" 
              secondary="SOAP servislerinden veri çek"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'Database', AdapterType.FromDatabase)}
            onClick={() => onAddNode('Database', AdapterType.FromDatabase)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <DatabaseIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="Database" 
              secondary="SQL sorgusu ile veri çek"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'FTP', AdapterType.FromFtp)}
            onClick={() => onAddNode('FTP', AdapterType.FromFtp)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <FtpIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="FTP" 
              secondary="FTP sunucusundan dosya çek"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'JSON Dosyası', AdapterType.FromJson)}
            onClick={() => onAddNode('JSON Dosyası', AdapterType.FromJson)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <JsonIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="JSON Dosyası" 
              secondary="Dosyadan JSON oku"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'CSV Dosyası', AdapterType.FromCsv)}
            onClick={() => onAddNode('CSV Dosyası', AdapterType.FromCsv)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <CsvIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="CSV Dosyası" 
              secondary="Dosyadan CSV oku"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'Excel Dosyası', AdapterType.FromXls)}
            onClick={() => onAddNode('Excel Dosyası', AdapterType.FromXls)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <XlsIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="Excel Dosyası" 
              secondary="Dosyadan Excel oku"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <Divider sx={{ my: 2 }} />

        {/* TRANSFORM ADAPTERS - Dönüştürücüler */}
        <ListSubheader sx={{ bgcolor: 'transparent', px: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TransformIcon fontSize="small" color="secondary" />
            <Typography variant="subtitle2">Dönüştürücüler</Typography>
          </Box>
        </ListSubheader>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'Transform', AdapterType.Transform)}
            onClick={() => onAddNode('Transform', AdapterType.Transform)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <TransformIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="Veri Dönüştürücü" 
              secondary="Map, filter, aggregate, format değiştir"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <Divider sx={{ my: 2 }} />

        {/* DESTINATION ADAPTERS - Veri Hedefleri */}
        <ListSubheader sx={{ bgcolor: 'transparent', px: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DestinationIcon fontSize="small" color="success" />
            <Typography variant="subtitle2">Veri Hedefleri</Typography>
          </Box>
        </ListSubheader>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'Database', AdapterType.ToDatabase)}
            onClick={() => onAddNode('Database', AdapterType.ToDatabase)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <DatabaseIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="Database" 
              secondary="Tabloya veri yaz"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'FTP', AdapterType.ToFtp)}
            onClick={() => onAddNode('FTP', AdapterType.ToFtp)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <FtpIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="FTP" 
              secondary="FTP sunucusuna dosya gönder"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'JSON Dosyası', AdapterType.ToJson)}
            onClick={() => onAddNode('JSON Dosyası', AdapterType.ToJson)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <JsonIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="JSON Dosyası" 
              secondary="Dosyaya JSON yaz"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'CSV Dosyası', AdapterType.ToCsv)}
            onClick={() => onAddNode('CSV Dosyası', AdapterType.ToCsv)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <CsvIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="CSV Dosyası" 
              secondary="Dosyaya CSV yaz"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            draggable
            onDragStart={(e) => handleDragStart(e, 'Excel Dosyası', AdapterType.ToXls)}
            onClick={() => onAddNode('Excel Dosyası', AdapterType.ToXls)}
            sx={{ borderRadius: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <XlsIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="Excel Dosyası" 
              secondary="Dosyaya Excel yaz"
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );
};

export default AdapterPalette;