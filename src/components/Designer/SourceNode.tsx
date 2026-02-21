import { Handle, Position } from 'reactflow';

function SourceNode({ data }: { data: any }) {
  return (
    <div style={{ padding: 10, border: '1px solid #4caf50', borderRadius: 5, background: '#e8f5e8' }}>
      <Handle type="target" position={Position.Top} />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export default SourceNode;