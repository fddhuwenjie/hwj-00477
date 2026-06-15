import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, AlertTriangle, Wrench, Info } from 'lucide-react';
import { api } from '../lib/api.js';
import { CATEGORY_LABELS, STATUS_LABELS, STATUS_COLORS, formatDate, formatDateTime, toast } from '../lib/utils.js';
import type { Equipment, UsageLog, MaintenanceRecord } from '../../shared/types.js';

export default function EquipmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [logs, setLogs] = useState<UsageLog[]>([]);
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [lifecycle, setLifecycle] = useState<any>(null);
  const [tab, setTab] = useState('info');

  useEffect(() => {
    if (id) loadData(Number(id));
  }, [id]);

  const loadData = async (eqId: number) => {
    try {
      const [eq, lg, rc, lc] = await Promise.all([
        api.equipment.get(eqId),
        api.usage.logs().then(l => l.filter(x => x.equipment_id === eqId)),
        api.maintenance.records(eqId),
        api.maintenance.lifecycle(eqId),
      ]);
      setEquipment(eq);
      setLogs(lg);
      setRecords(rc);
      setLifecycle(lc);
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  if (!equipment) return <div className="text-center py-20 text-slate-500">加载中...</div>;

  return (
    <div className="space-y-6">
      <button className="btn-secondary" onClick={() => navigate('/equipment')}>
        <ArrowLeft size={16} className="mr-1" />返回列表
      </button>

      <div className="card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
          <div className="lg:col-span-1 h-64 lg:h-auto bg-slate-100">
            {equipment.photo_url ? (
              <img src={equipment.photo_url} alt={equipment.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">暂无图片</div>
            )}
          </div>
          <div className="lg:col-span-2 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-xl font-bold text-slate-800">{equipment.name}</h1>
                <p className="text-slate-500 mt-1">{equipment.model}</p>
              </div>
              <span className={`badge ${STATUS_COLORS[equipment.status]}`}>{STATUS_LABELS[equipment.status]}</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-slate-500">设备分类</p><p className="font-medium">{CATEGORY_LABELS[equipment.category]}</p></div>
              <div><p className="text-slate-500">所属实验室</p><p className="font-medium">{equipment.lab_name}</p></div>
              <div><p className="text-slate-500">负责人</p><p className="font-medium">{equipment.manager_name}</p></div>
              <div><p className="text-slate-500">采购编号</p><p className="font-medium">{equipment.purchase_no || '-'}</p></div>
              <div><p className="text-slate-500">单价</p><p className="font-medium">{equipment.unit_price ? `¥${Number(equipment.unit_price).toLocaleString()}` : '-'}</p></div>
              <div><p className="text-slate-500">购买日期</p><p className="font-medium">{equipment.purchase_date ? formatDate(equipment.purchase_date) : '-'}</p></div>
            </div>
          </div>
        </div>
      </div>

      {lifecycle && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card p-5"><p className="text-sm text-slate-500">累计使用时长</p><p className="text-xl font-bold mt-2">{lifecycle.totalUsageTime?.hours || 0}小时{lifecycle.totalUsageTime?.minutes || 0}分</p></div>
          <div className="card p-5"><p className="text-sm text-slate-500">使用次数</p><p className="text-xl font-bold mt-2">{lifecycle.usageCount || 0}次</p></div>
          <div className="card p-5"><p className="text-sm text-slate-500">累计维护成本</p><p className="text-xl font-bold mt-2 text-emerald-600">¥{Number(lifecycle.totalMaintenanceCost || 0).toLocaleString()}</p></div>
          <div className="card p-5"><p className="text-sm text-slate-500">故障次数</p><p className="text-xl font-bold mt-2 text-red-600">{lifecycle.faultCount || 0}次</p></div>
        </div>
      )}

      <div className="card">
        <div className="flex border-b border-slate-200 px-4">
          {[
            { k: 'info', label: '注意事项', icon: Info },
            { k: 'usage', label: '使用记录', icon: Calendar },
            { k: 'maint', label: '维护记录', icon: Wrench },
          ].map(t => {
            const Icon = t.icon;
            return (
              <button key={t.k} className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === t.k ? 'border-sky-600 text-sky-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`} onClick={() => setTab(t.k)}>
                <Icon size={16} />{t.label}
              </button>
            );
          })}
        </div>
        <div className="p-5">
          {tab === 'info' && (
            <div className="whitespace-pre-wrap text-slate-600 leading-relaxed">
              {equipment.precautions || '暂无注意事项'}
            </div>
          )}
          {tab === 'usage' && (
            logs.length === 0 ? <p className="text-slate-400 text-sm py-8 text-center">暂无使用记录</p> : (
              <table className="table">
                <thead><tr><th>使用人</th><th>签到时间</th><th>签退时间</th><th>实验内容</th><th>样品数</th><th>状态</th></tr></thead>
                <tbody>
                  {logs.map(l => (
                    <tr key={l.id}>
                      <td>{l.user_name}</td>
                      <td>{formatDateTime(l.checkin_time)}</td>
                      <td>{l.checkout_time ? formatDateTime(l.checkout_time) : '-'}</td>
                      <td className="max-w-xs truncate">{l.experiment_content || '-'}</td>
                      <td>{l.sample_count || 0}</td>
                      <td>{l.has_anomaly ? <span className="badge bg-red-100 text-red-700">有异常</span> : <span className="badge bg-emerald-100 text-emerald-700">正常</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
          {tab === 'maint' && (
            records.length === 0 ? <p className="text-slate-400 text-sm py-8 text-center">暂无维护记录</p> : (
              <table className="table">
                <thead><tr><th>维护日期</th><th>维护人</th><th>维护内容</th><th>更换配件</th><th>费用</th></tr></thead>
                <tbody>
                  {records.map(r => (
                    <tr key={r.id}>
                      <td>{formatDate(r.maintenance_date)}</td>
                      <td>{r.maintainer_name || '-'}</td>
                      <td className="max-w-xs truncate">{r.content}</td>
                      <td>{r.replaced_parts || '-'}</td>
                      <td className="font-medium">¥{Number(r.cost || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
      </div>
    </div>
  );
}
