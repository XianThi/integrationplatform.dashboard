import { Handle, Position } from 'reactflow';

function DestinationNode({ data }: { data: any }) {
  return (
    <div style={{ padding: 10, border: '1px solid #000000', borderRadius: 5, background: '#d30700' }}>
      <Handle type="target" position={Position.Top} />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export default DestinationNode;