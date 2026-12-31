import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, GitPullRequest, XCircle } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { Input } from '../../../../components/ui/FormControls/FormControls';
import { Eyebrow, Panel, PanelContent, PanelHeader, PanelTitle } from '../../../../components/ui/Panel/Panel';
import { Tabs } from '../../../../components/ui/Tabs/Tabs';
import './SharedProposals.layout.css';

export const SharedProposals = () => {
  const { state, currentUser, switchActiveLecturer, voteProposal } = useApp();
  const [statusFilter, setStatusFilter] = useState('all');
  const [comments, setComments] = useState({});

  const activeLecId = currentUser?.id ?? state.lecturers[0].id;
  const mainCourse = state.courses[0];
  const collaborators = state.lecturers.filter((l) => mainCourse.collaboratorIds.includes(l.id));
  const filtered = useMemo(() => state.proposals.filter((p) => statusFilter === 'all' || p.status === statusFilter), [state.proposals, statusFilter]);

  return (
    <div className="sp-page">
      <div className="sp-header">
        <div>
          <Eyebrow color="var(--green-fg)">100% Consensus Rule</Eyebrow>
          <h1 className="display-font sp-title">Đồng thuận khóa học chung</h1>
        </div>
        <div className="sp-lecturer-switcher">
          {collaborators.map((lec) => (
            <button
              key={lec.id}
              type="button"
              onClick={() => switchActiveLecturer(lec.id)}
              className={`sp-lecturer-btn ${lec.id === activeLecId ? 'is-active' : ''}`}
            >
              {lec.name}
            </button>
          ))}
        </div>
      </div>

      <Tabs
        activeTab={statusFilter}
        onChange={(t) => setStatusFilter(t)}
        tabs={[
          { id: 'all', label: 'Tất cả', badge: state.proposals.length },
          { id: 'pending', label: 'Pending', badge: state.proposals.filter((p) => p.status === 'pending').length },
          { id: 'approved', label: 'Approved', badge: state.proposals.filter((p) => p.status === 'approved').length },
          { id: 'rejected', label: 'Rejected', badge: state.proposals.filter((p) => p.status === 'rejected').length },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState icon={<GitPullRequest className="sp-icon-lg" />} title="Không có đề xuất" description="Chưa có đề xuất nào trong trạng thái này." />
      ) : (
        <div className="sp-proposals-list">
          {filtered.map((prop) => {
            const course = state.courses.find((c) => c.id === prop.courseId) ?? mainCourse;
            const courseCollabs = state.lecturers.filter((l) => course.collaboratorIds.includes(l.id));
            const proposer = state.lecturers.find((l) => l.id === prop.proposerId);
            const myVote = prop.votes[activeLecId];
            const approvedCount = courseCollabs.filter((l) => prop.votes[l.id]?.decision === 'approved').length;

            return (
              <Panel key={prop.id} accent={prop.status === 'approved' ? 'var(--green)' : prop.status === 'rejected' ? 'var(--red)' : 'var(--yellow)'}>
                <PanelHeader>
                  <div className="sp-badges-row">
                    <Badge tone="blue">{course.code}</Badge>
                    <Badge tone={prop.status === 'approved' ? 'green' : prop.status === 'rejected' ? 'red' : 'yellow'}>
                      {prop.status === 'approved' ? 'Approved' : prop.status === 'rejected' ? 'Rejected' : `Pending (${approvedCount}/${courseCollabs.length})`}
                    </Badge>
                  </div>
                  <PanelTitle>{prop.lessonTitle}</PanelTitle>
                  <div className="sp-proposer-meta">
                    Đề xuất bởi <strong>{proposer?.name}</strong> · {prop.summary}
                  </div>
                </PanelHeader>
                <PanelContent className="sp-panel-body">
                  <div className="sp-diff-grid">
                    <div className="sp-diff-box sp-diff-box--before">
                      <div className="mono sp-diff-label sp-diff-label--red">TRƯỚC KHI SỬA</div>
                      <div className="sp-diff-content sp-diff-content--before">{prop.beforeContent}</div>
                    </div>
                    <div className="sp-diff-box sp-diff-box--after">
                      <div className="mono sp-diff-label sp-diff-label--green">SAU KHI SỬA</div>
                      <div className="sp-diff-content sp-diff-content--after">{prop.afterContent}</div>
                    </div>
                  </div>

                  <div className="sp-votes-grid">
                    {courseCollabs.map((lec) => {
                      const v = prop.votes[lec.id];
                      return (
                        <div key={lec.id} className="sp-vote-card">
                          <div className="sp-vote-top">
                            <span className="sp-vote-name">{lec.name}</span>
                            {v?.decision === 'approved' ? (
                              <CheckCircle2 className="sp-icon-sm sp-icon-green" />
                            ) : v?.decision === 'rejected' ? (
                              <XCircle className="sp-icon-sm sp-icon-red" />
                            ) : (
                              <Clock className="sp-icon-sm sp-icon-yellow" />
                            )}
                          </div>
                          <div className="sp-vote-status">{v ? (v.decision === 'approved' ? 'Đã đồng ý' : 'Từ chối') : 'Chưa biểu quyết'}</div>
                        </div>
                      );
                    })}
                  </div>

                  {prop.status === 'pending' && (
                    <div className="sp-vote-form">
                      <div className="sp-vote-input">
                        <Input
                          label={`Góp ý (${currentUser?.name})`}
                          value={comments[prop.id] ?? ''}
                          onChange={(e) => setComments((p) => ({ ...p, [prop.id]: e.target.value }))}
                        />
                      </div>
                      <div className="sp-vote-actions">
                        <Button variant="danger" size="sm" disabled={myVote?.decision === 'rejected'} onClick={() => voteProposal(prop.id, 'rejected', comments[prop.id])}>
                          Từ chối
                        </Button>
                        <Button variant="success" size="sm" disabled={myVote?.decision === 'approved'} onClick={() => voteProposal(prop.id, 'approved', comments[prop.id])}>
                          {myVote?.decision === 'approved' ? 'Đã đồng ý' : 'Đồng ý chỉnh sửa'}
                        </Button>
                      </div>
                    </div>
                  )}
                </PanelContent>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
};
