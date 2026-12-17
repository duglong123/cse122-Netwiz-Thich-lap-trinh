import React from 'react';
import { AlertCircle, BarChart3, ShieldCheck, Swords, Users } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Eyebrow, Panel, PanelContent, PanelHeader, PanelTitle } from '../../../../components/ui/Panel/Panel';
import { ProgressBar } from '../../../../components/ui/ProgressBar/ProgressBar';
import './LearningAnalytics.layout.css';

export const LearningAnalytics = () => {
  const { state } = useApp();
  const mainCourse = state.courses[0];
  const allStudents = state.classrooms.flatMap((c) => c.students);
  const avgAccuracy = allStudents.length > 0 ? Math.round(allStudents.reduce((s, st) => s + st.accuracyRate, 0) / allStudents.length) : 0;

  const topicCounts = {};
  for (const st of allStudents) {
    for (const t of st.difficultTopics) topicCounts[t] = (topicCounts[t] || 0) + 1;
  }
  const topDifficult = Object.entries(topicCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="la-page">
      <div className="la-header">
        <div>
          <Eyebrow color="var(--green-fg)">Learning Telemetry</Eyebrow>
          <h1 className="display-font la-title">Thống kê học tập</h1>
        </div>
        <Badge tone="green" icon={<ShieldCheck className="la-icon-badge" />}>
          Ẩn hoàn toàn ghi chú cá nhân SV
        </Badge>
      </div>

      <div className="la-stats-grid">
        <Panel>
          <PanelContent className="la-stat-card">
            <div>
              <div className="la-stat-label">Tỷ lệ đúng TB</div>
              <div className="display-font la-stat-value la-stat-value--green">{avgAccuracy}%</div>
            </div>
            <BarChart3 className="la-icon-lg la-icon-green" />
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent className="la-stat-card">
            <div>
              <div className="la-stat-label">Sinh viên theo dõi</div>
              <div className="display-font la-stat-value">{allStudents.length}</div>
            </div>
            <Users className="la-icon-lg la-icon-blue" />
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent className="la-stat-card">
            <div>
              <div className="la-stat-label">Tổng Boss đã hạ</div>
              <div className="display-font la-stat-value la-stat-value--yellow">
                {allStudents.reduce((s, st) => s + st.bossesDefeated, 0)}
              </div>
            </div>
            <Swords className="la-icon-lg la-icon-red" />
          </PanelContent>
        </Panel>
      </div>

      <div className="la-main-grid">
        <Panel className="la-col-7">
          <PanelHeader>
            <PanelTitle>Hoàn thành chương &amp; Boss Battle</PanelTitle>
          </PanelHeader>
          <PanelContent className="la-chapters-stack">
            {mainCourse.chapters.map((ch) => {
              const completed = allStudents.filter((s) => s.completedChapters >= ch.order).length;
              const bossDone = allStudents.filter((s) => s.bossesDefeated >= ch.order).length;
              const pct = allStudents.length > 0 ? Math.round((completed / allStudents.length) * 100) : 0;
              return (
                <div key={ch.id} className="la-chapter-item">
                  <div className="la-chapter-row">
                    <span className="la-chapter-title">
                      Ch.{ch.order}: {ch.title}
                    </span>
                    <span className="mono la-chapter-boss">
                      Hạ Boss: {bossDone}/{allStudents.length}
                    </span>
                  </div>
                  <ProgressBar value={pct} color={pct >= 70 ? 'var(--green)' : 'var(--yellow)'} />
                </div>
              );
            })}
          </PanelContent>
        </Panel>

        <Panel className="la-col-5">
          <PanelHeader>
            <PanelTitle className="la-panel-title-row">
              <AlertCircle className="la-icon-sm la-icon-red" /> Kiến thức khó
            </PanelTitle>
          </PanelHeader>
          <PanelContent className="la-topics-stack">
            {topDifficult.map(([topic, count]) => (
              <div key={topic} className="la-topic-item">
                <span className="la-topic-name">{topic}</span>
                <Badge tone="red">{count} SV</Badge>
              </div>
            ))}
          </PanelContent>
        </Panel>
      </div>
    </div>
  );
};
