import React, { useState } from 'react';
import { Copy, Edit3, Plus, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { DataTable, EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { Input, Select } from '../../../../components/ui/FormControls/FormControls';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { Eyebrow, Panel, PanelContent, PanelHeader, PanelTitle } from '../../../../components/ui/Panel/Panel';
import { ProgressBar } from '../../../../components/ui/ProgressBar/ProgressBar';
import './ClassroomManagement.layout.css';

export const ClassroomManagement = () => {
  const { state, createClassroom, updateClassroom, enrollStudentToClass, addToast } = useApp();
  const [selectedClassId, setSelectedClassId] = useState(state.classrooms[0]?.id ?? '');

  const [classModalOpen, setClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [clsName, setClsName] = useState('');
  const [clsCode, setClsCode] = useState('');
  const [clsCourseId, setClsCourseId] = useState(state.courses[0]?.id ?? '');
  const [clsSemester, setClsSemester] = useState('Học kỳ 1 · 2026–2027');

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [stuName, setStuName] = useState('');
  const [stuCode, setStuCode] = useState('');
  const [detailStudent, setDetailStudent] = useState(null);

  const activeClass = state.classrooms.find((c) => c.id === selectedClassId) ?? state.classrooms[0];

  const columns = [
    {
      key: 'student',
      header: 'Sinh viên',
      render: (s) => (
        <div>
          <div className="cm-student-name">{s.name}</div>
          <div className="mono cm-student-meta">
            {s.studentCode} · {s.email}
          </div>
        </div>
      ),
    },
    {
      key: 'progress',
      header: 'Tiến độ',
      render: (s) => (
        <div className="cm-progress-wrap">
          <ProgressBar value={s.progressPercent} size="sm" color={s.progressPercent >= 80 ? 'var(--green)' : 'var(--yellow)'} />
        </div>
      ),
    },
    {
      key: 'boss',
      header: 'Boss',
      render: (s) => <span className="mono">{s.bossesDefeated}/5</span>,
    },
    {
      key: 'acc',
      header: 'Độ chính xác',
      render: (s) => <Badge tone={s.accuracyRate >= 80 ? 'green' : s.accuracyRate >= 65 ? 'yellow' : 'red'}>{s.accuracyRate}%</Badge>,
    },
    {
      key: 'act',
      header: '',
      className: 'cm-text-right',
      render: (s) => (
        <Button size="sm" variant="ghost" onClick={() => setDetailStudent(s)}>
          Chi tiết
        </Button>
      ),
    },
  ];

  return (
    <div className="cm-page">
      <div className="cm-header">
        <div>
          <Eyebrow color="var(--green-fg)">Classroom Ops</Eyebrow>
          <h1 className="display-font cm-title">Quản lý lớp học</h1>
        </div>
        <Button
          leftIcon={<Plus className="cm-icon-sm" />}
          onClick={() => {
            setEditingClass(null);
            setClsName('');
            setClsCode('');
            setClassModalOpen(true);
          }}
        >
          Tạo lớp học
        </Button>
      </div>

      <div className="cm-classes-grid">
        {state.classrooms.map((cls) => (
          <Panel
            key={cls.id}
            accent={activeClass?.id === cls.id ? 'var(--yellow)' : undefined}
            onClick={() => setSelectedClassId(cls.id)}
            className="cm-class-card"
          >
            <PanelContent className="cm-class-card-body">
              <div className="cm-row-between">
                <Badge tone="yellow">{cls.code}</Badge>
                <span className="mono cm-join-code">Mã: {cls.joinCode}</span>
              </div>
              <div className="cm-class-name">{cls.name}</div>
              <div className="cm-class-footer">
                <span>{cls.students.length} sinh viên</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingClass(cls);
                    setClsName(cls.name);
                    setClsCode(cls.code);
                    setClsSemester(cls.semester);
                    setClassModalOpen(true);
                  }}
                  className="cm-inline-action"
                >
                  <Edit3 className="cm-icon-xs" /> Sửa
                </button>
              </div>
            </PanelContent>
          </Panel>
        ))}
      </div>

      {activeClass && (
        <Panel>
          <PanelHeader className="cm-panel-header">
            <div>
              <PanelTitle>{activeClass.name}</PanelTitle>
              <div className="cm-join-row">
                <span>
                  Mã tham gia: <strong className="mono cm-join-code-strong">{activeClass.joinCode}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(activeClass.joinCode).catch(() => {});
                    addToast({ type: 'success', title: `Đã sao chép ${activeClass.joinCode}` });
                  }}
                  className="cm-inline-action"
                >
                  <Copy className="cm-icon-xs" /> Copy
                </button>
              </div>
            </div>
            <Button
              size="sm"
              leftIcon={<UserPlus className="cm-icon-btn" />}
              onClick={() => {
                setJoinCodeInput(activeClass.joinCode);
                setEnrollOpen(true);
              }}
            >
              Thêm SV qua mã
            </Button>
          </PanelHeader>
          <PanelContent className="cm-table-content">
            <DataTable
              columns={columns}
              data={activeClass.students}
              keyExtractor={(s) => s.id}
              onRowClick={(s) => setDetailStudent(s)}
              emptyState={
                <div className="cm-empty-wrap">
                  <EmptyState icon={<Users className="cm-icon-lg" />} title="Chưa có sinh viên" description="Thêm sinh viên bằng mã tham gia." />
                </div>
              }
            />
          </PanelContent>
        </Panel>
      )}

      <Modal open={classModalOpen} onClose={() => setClassModalOpen(false)} title={editingClass ? 'Sửa lớp học' : 'Tạo lớp học mới'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!clsName.trim() || !clsCode.trim()) return;
            if (editingClass) updateClassroom(editingClass.id, { name: clsName.trim(), code: clsCode.trim(), semester: clsSemester.trim() });
            else createClassroom({ name: clsName.trim(), code: clsCode.trim(), courseId: clsCourseId, semester: clsSemester.trim() });
            setClassModalOpen(false);
          }}
          className="cm-form"
        >
          <Input label="Tên lớp" value={clsName} onChange={(e) => setClsName(e.target.value)} required />
          <Input label="Mã lớp" value={clsCode} onChange={(e) => setClsCode(e.target.value)} required />
          {!editingClass && (
            <Select label="Khóa học" value={clsCourseId} onChange={(e) => setClsCourseId(e.target.value)}>
              {state.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} – {c.title}
                </option>
              ))}
            </Select>
          )}
          <Input label="Học kỳ" value={clsSemester} onChange={(e) => setClsSemester(e.target.value)} />
          <div className="cm-form-actions">
            <Button variant="ghost" onClick={() => setClassModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit">Lưu</Button>
          </div>
        </form>
      </Modal>

      <Modal open={enrollOpen} onClose={() => setEnrollOpen(false)} title="Thêm sinh viên qua mã">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!activeClass || !stuName.trim() || !stuCode.trim()) return;
            if (enrollStudentToClass(activeClass.id, joinCodeInput, stuName, stuCode)) {
              setEnrollOpen(false);
              setStuName('');
              setStuCode('');
            }
          }}
          className="cm-form"
        >
          <Input label="Mã tham gia" value={joinCodeInput} onChange={(e) => setJoinCodeInput(e.target.value)} required />
          <Input label="Họ tên sinh viên" value={stuName} onChange={(e) => setStuName(e.target.value)} required />
          <Input label="MSSV" value={stuCode} onChange={(e) => setStuCode(e.target.value)} required />
          <div className="cm-form-actions">
            <Button variant="ghost" onClick={() => setEnrollOpen(false)}>
              Hủy
            </Button>
            <Button type="submit">Thêm</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(detailStudent)} onClose={() => setDetailStudent(null)} title={detailStudent ? `Chi tiết: ${detailStudent.name}` : ''} size="lg">
        {detailStudent && (
          <div className="cm-detail-stack">
            <div className="cm-detail-stats">
              <div className="cm-detail-stat-box">
                <div className="cm-detail-stat-label">Tiến độ</div>
                <div className="display-font cm-detail-stat-value cm-detail-stat-value--yellow">{detailStudent.progressPercent}%</div>
              </div>
              <div className="cm-detail-stat-box">
                <div className="cm-detail-stat-label">Boss</div>
                <div className="display-font cm-detail-stat-value cm-detail-stat-value--green">{detailStudent.bossesDefeated}/5</div>
              </div>
              <div className="cm-detail-stat-box">
                <div className="cm-detail-stat-label">Độ chính xác</div>
                <div className="display-font cm-detail-stat-value cm-detail-stat-value--blue">{detailStudent.accuracyRate}%</div>
              </div>
            </div>
            <div className="cm-history-list">
              {detailStudent.learningHistory.map((h) => (
                <div key={h.id} className="cm-history-item">
                  <div>
                    <strong className="cm-history-action">{h.action}</strong>
                    <div className="cm-history-detail">{h.detail}</div>
                  </div>
                  <span className="mono cm-history-time">{h.timestamp}</span>
                </div>
              ))}
            </div>
            <div className="cm-privacy-notice">
              <ShieldCheck className="cm-icon-sm" /> Ghi chú cá nhân của sinh viên được bảo mật, giảng viên không thể xem.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
