import MesGantt from './components/GanttChart';

export default function App() {
  return (
    <div style={{ height: '100vh', width: '100%', padding: '15px' }}>
      <h2>MES 甘特圖（小時 + 15 分鐘）</h2>
      <div style={{ height: 'calc(100% - 48px)' }}>
        <MesGantt />
      </div>
    </div>
  );
}
