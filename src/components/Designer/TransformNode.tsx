import { Handle, Position } from 'reactflow';

function TransformNode({ data }: { data: any }) {
  return (
    <div style={{ padding: 10, border: '1px solid #221fda', borderRadius: 5, background: '#5c9ec4' }}>
      <Handle type="target" position={Position.Top} />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export default TransformNode;