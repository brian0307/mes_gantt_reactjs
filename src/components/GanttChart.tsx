// src/components/MesGantt.tsx
import { useEffect, useRef } from 'react';
import gantt from 'dhtmlx-gantt';
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css';

type Task = {
  id: number | string;
  text: string; // 任務名稱，例如：工單A-流程10
  start_date: string; // "YYYY-MM-DD HH:mm"
  duration?: number; // 以 "scale_unit" 為基準的持續長度（預設天），我們會改成 minutes
  end_date?: string; // 可選，或用 duration
  progress?: number; // 0~1
  parent?: number | string;
  machine?: string; // 自訂欄位：機台代號 MA-001 / MA-002 ...
  color?: string; // 紅、黃、綠
  open?: boolean;
  quantity?: number;
};

type Link = {
  id: number | string;
  source: number | string;
  target: number | string;
  type: string; // "0"→FS, "1"→SS, "2"→FF, "3"→SF
};

type GanttData = {
  data: Task[];
  links?: Link[];
};

function formatDate(d: Date) {
  // dhtmlxgantt 預設解析 "YYYY-MM-DD HH:mm"
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function MesGantt() {
  const ganttContainer = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ganttContainer.current) return;

    // ====== 中文語系設定 ======
    gantt.locale.labels.section_description = '說明';
    gantt.locale.labels.section_duration = '持續時間';
    gantt.locale.labels.section_time = '時間';
    gantt.locale.labels.section_type = '任務類型';
    gantt.locale.labels.new_task = '新增任務';
    gantt.locale.labels.icon_save = '儲存';
    gantt.locale.labels.icon_cancel = '取消';
    gantt.locale.labels.icon_delete = '刪除';
    gantt.locale.labels.confirm_deleting = '確定要刪除這個任務嗎？';
    gantt.locale.labels.link = '連線';
    gantt.locale.labels.confirm_link_deleting = '確定要刪除此連線嗎？';
    gantt.locale.labels.tooltip_text = '任務詳細資訊';

    // ====== 自訂任務表單 ======
    gantt.config.lightbox.sections = [
      {
        name: 'text',
        height: 38,
        map_to: 'text',
        type: 'textarea',
        focus: true,
        label: '工單名稱',
      },
      { name: 'machine', height: 38, map_to: 'machine', type: 'textarea', label: '機台代號' },
      { name: 'time', type: 'duration', map_to: 'auto', label: '時間' },
      { name: 'description', height: 50, map_to: 'description', type: 'textarea', label: '說明' },
    ];

    gantt.locale.labels.icon_edit = '編輯';
    gantt.locale.labels.icon_add = '新增子任務';
    gantt.locale.labels.section_progress = '進度';

    // === 基本設定（時間軸：小時 + 5 分鐘）===
    gantt.config.xml_date = '%Y-%m-%d %H:%i';
    // 將 duration 解讀單位改成 "minute"（預設是 day）
    gantt.config.duration_unit = 'minute';

    // 時間刻度：上層用小時，下層子刻度用每 5 分鐘
    gantt.config.scale_unit = 'hour';
    gantt.config.step = 1;
    gantt.config.date_scale = '%H:%i';
    gantt.config.subscales = [{ unit: 'minute', step: 15, date: '%H:%i' }];
    gantt.config.min_column_width = 40; // 避免太擠
    gantt.config.grid_width = 360; // 左側 Grid 寬度
    gantt.config.row_height = 28;
    gantt.config.scale_height = 60;

    // 顯示今天標記
    gantt.plugins({ marker: true });
    const today = new Date();
    gantt.addMarker({
      start_date: today,
      css: 'today',
      text: 'Today',
      title: `Today: ${formatDate(today)}`,
    });

    // 自訂欄位：顯示機台代號（machine）
    gantt.config.columns = [
      { name: 'text', label: '流程單', width: 160, tree: true },
      {
        name: 'machine',
        label: '機台',
        width: 80,
        align: 'center',
        template: (t: Task) => t.machine ?? '-',
      },
      { name: 'start_date', label: '開始', width: 90, align: 'center' },
      { name: 'duration', label: '時長(分)', width: 80, align: 'center' },
      { name: 'add', label: '', width: 40 },
    ];

    // 初始化
    gantt.init(ganttContainer.current);

    // === 假資料（工單 → 多流程單 → 分配不同機台）===
    const base = new Date();
    base.setMinutes(0, 0, 0);

    const data: GanttData = {
      data: [
        // 工單 A（父節點）
        {
          id: 100,
          text: '工單A',
          start_date: formatDate(base),
          duration: 60, // 60 分鐘（父節點只是容器，可讓子任務決定實際時間範圍）
          open: true,
        },
        // A 的流程單（不同機台）
        {
          id: 101,
          text: '工單A-流程10',
          start_date: formatDate(new Date(base.getTime() + 0 * 60 * 1000)),
          duration: 30, // 30 分鐘
          parent: 100,
          machine: 'MA-001',
          progress: 0.3,
          color: 'red',
        },
        {
          id: 102,
          text: '工單A-流程20',
          start_date: formatDate(new Date(base.getTime() + 30 * 60 * 1000)),
          duration: 45,
          parent: 100,
          machine: 'MA-002',
          progress: 0.1,
          color: 'yellow',
        },

        // 工單 B（父節點）
        {
          id: 200,
          text: '工單B',
          start_date: formatDate(new Date(base.getTime() + 60 * 60 * 1000)),
          duration: 120,
          open: true,
        },
        {
          id: 201,
          text: '工單B-流程5',
          start_date: formatDate(new Date(base.getTime() + 60 * 60 * 1000)),
          duration: 20,
          parent: 200,
          machine: 'MA-003',
          progress: 0.7,
        },
        {
          id: 202,
          text: '工單B-流程15',
          start_date: formatDate(new Date(base.getTime() + 80 * 60 * 1000)),
          duration: 40,
          parent: 200,
          machine: 'MA-001',
          progress: 0.5,
        },
      ],
      links: [
        // A-流程10 完成 → A-流程20 開始（FS）
        { id: 1, source: 101, target: 102, type: '0' },
        // B-流程5 完成 → B-流程15 開始（FS）
        { id: 2, source: 201, target: 202, type: '0' },
      ],
    };

    gantt.parse(data);

    // 卸載時清理
    return () => {
      gantt.clearAll();
      // dhtmlxGantt 沒有專門的 destroy，但清空與移除事件通常足夠
    };
  }, []);

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <div ref={ganttContainer} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
