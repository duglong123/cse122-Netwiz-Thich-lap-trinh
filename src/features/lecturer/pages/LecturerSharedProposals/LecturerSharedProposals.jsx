import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  GitPullRequest,
  X,
  XCircle,
} from "lucide-react";
import { useApp } from "../../../../src/store/AppContext";
import { Badge } from "../../../../src/components/ui/Badge/Badge";
import { Button } from "../../../../src/components/ui/Button/Button";
import { EmptyState } from "../../../../src/components/ui/DataFeedback/DataFeedback";
import { Input } from "../../../../src/components/ui/FormControls/FormControls";
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from "../../../../src/components/ui/Panel/Panel";
import { Tabs } from "../../../../src/components/ui/Tabs/Tabs";
import "./LecturerSharedProposals.layout.css";

const statusTone = (status) =>
  status === "approved" ? "green" : status === "rejected" ? "red" : "yellow";

function VoteStack({ lecturers, votes }) {
  const [revealed, setRevealed] = useState([]);

  const toggleCard = (id) => {
    setRevealed((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  return (
    <div className="sp-votes-grid" aria-label="Phiếu biểu quyết của giảng viên">
      {lecturers.map((lecturer, index) => {
        const vote = votes[lecturer.id];
        const decision = vote?.decision;
        const moved = revealed.includes(lecturer.id);
        const layer = moved
          ? 10 + revealed.indexOf(lecturer.id)
          : lecturers.length - index;
        const icon =
          decision === "approved" ? (
            <CheckCircle2 className="sp-icon-sm sp-icon-green" />
          ) : decision === "rejected" ? (
            <XCircle className="sp-icon-sm sp-icon-red" />
          ) : (
            <Clock className="sp-icon-sm sp-icon-yellow" />
          );

        return (
          <button
            key={lecturer.id}
            type="button"
            className={`sp-vote-card sp-vote-card--${decision ?? "pending"} ${moved ? "sp-vote-card--moved" : ""}`}
            style={{ zIndex: layer }}
            aria-label={`${moved ? "Đưa lại bên trái" : "Chuyển sang bên phải"}: ${lecturer.name}`}
            onClick={() => toggleCard(lecturer.id)}
          >
            <span className="sp-vote-top">
              <span className="sp-vote-name">{lecturer.name}</span>
              {icon}
            </span>
            <span className="sp-vote-status">
              {decision === "approved"
                ? "Đã đồng ý"
                : decision === "rejected"
                  ? "Từ chối"
                  : "Chưa biểu quyết"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ComparisonDialog({ proposal, onClose }) {
  useEffect(() => {
    if (!proposal) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [proposal, onClose]);

  if (!proposal) return null;

  return (
    <div
      className="sp-diff-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="sp-diff-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sp-diff-title"
      >
        <header className="sp-diff-dialog-head">
          <div>
            <Eyebrow color="var(--green-fg)">ĐỐI CHIẾU NỘI DUNG</Eyebrow>
            <h2 id="sp-diff-title">{proposal.lessonTitle}</h2>
            <p>{proposal.summary}</p>
          </div>
          <button
            type="button"
            className="sp-diff-close"
            aria-label="Đóng đối chiếu"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </header>
        <div className="sp-diff-dialog-grid">
          <article className="sp-diff-box sp-diff-box--before">
            <div className="mono sp-diff-label sp-diff-label--red">
              TRƯỚC KHI SỬA
            </div>
            <div className="sp-diff-dialog-content">
              {proposal.beforeContent}
            </div>
          </article>
          <article className="sp-diff-box sp-diff-box--after">
            <div className="mono sp-diff-label sp-diff-label--green">
              SAU KHI SỬA
            </div>
            <div className="sp-diff-dialog-content">
              {proposal.afterContent}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}

export const LecturerSharedProposals = () => {
  const { state, currentUser, switchActiveLecturer, voteProposal } = useApp();
  const [statusFilter, setStatusFilter] = useState("all");
  const [comments, setComments] = useState({});
  const [openDiff, setOpenDiff] = useState(null);

  const activeLecId = currentUser?.id ?? state.lecturers[0].id;
  const mainCourse = state.courses[0];
  const collaborators = state.lecturers.filter((lecturer) =>
    mainCourse.collaboratorIds.includes(lecturer.id),
  );
  const filtered = useMemo(
    () =>
      state.proposals.filter(
        (proposal) =>
          statusFilter === "all" || proposal.status === statusFilter,
      ),
    [state.proposals, statusFilter],
  );
  const statuses = ["pending", "approved", "rejected"];
  const tabs = [
    { id: "all", label: "Tất cả", badge: state.proposals.length },
    ...statuses.map((status) => ({
      id: status,
      label: status[0].toUpperCase() + status.slice(1),
      badge: state.proposals.filter((proposal) => proposal.status === status)
        .length,
    })),
  ];

  return (
    <div className="sp-page">
      <div className="sp-header">
        <div>
          <Eyebrow color="var(--green-fg)">100% Consensus Rule</Eyebrow>
          <h1 className="display-font sp-title">Đồng thuận khóa học chung</h1>
        </div>
        <div className="sp-lecturer-switcher">
          {collaborators.map((lecturer) => (
            <button
              key={lecturer.id}
              type="button"
              className={`sp-lecturer-btn ${lecturer.id === activeLecId ? "is-active" : ""}`}
              onClick={() => switchActiveLecturer(lecturer.id)}
            >
              {lecturer.name}
            </button>
          ))}
        </div>
      </div>

      <Tabs activeTab={statusFilter} onChange={setStatusFilter} tabs={tabs} />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<GitPullRequest className="sp-icon-lg" />}
          title="Không có đề xuất"
          description="Chưa có đề xuất nào trong trạng thái này."
        />
      ) : (
        <div className="sp-proposals-list">
          {filtered.map((proposal) => {
            const course =
              state.courses.find((item) => item.id === proposal.courseId) ??
              mainCourse;
            const voters = state.lecturers.filter((lecturer) =>
              course.collaboratorIds.includes(lecturer.id),
            );
            const proposer = state.lecturers.find(
              (lecturer) => lecturer.id === proposal.proposerId,
            );
            const myVote = proposal.votes[activeLecId];
            const approvedCount = voters.filter(
              (lecturer) =>
                proposal.votes[lecturer.id]?.decision === "approved",
            ).length;

            return (
              <Panel
                key={proposal.id}
                accent={`var(--${statusTone(proposal.status)})`}
              >
                <PanelHeader>
                  <div className="sp-badges-row">
                    <Badge tone="blue">{course.code}</Badge>
                    <Badge tone={statusTone(proposal.status)}>
                      {proposal.status === "pending"
                        ? `Pending (${approvedCount}/${voters.length})`
                        : proposal.status === "approved"
                          ? "Approved"
                          : "Rejected"}
                    </Badge>
                  </div>
                  <PanelTitle>{proposal.lessonTitle}</PanelTitle>
                  <div className="sp-proposer-meta">
                    Đề xuất bởi <strong>{proposer?.name}</strong> ·{" "}
                    {proposal.summary}
                  </div>
                </PanelHeader>
                <PanelContent className="sp-panel-body">
                  <button
                    type="button"
                    className="sp-open-diff"
                    onClick={() => setOpenDiff(proposal)}
                  >
                    <span className="sp-open-diff-icon">
                      <Eye size={19} />
                    </span>
                    <span className="sp-open-diff-copy">
                      <strong>Xem nội dung thay đổi</strong>
                      <small>
                        Đối chiếu bản hiện tại với nội dung được đề xuất
                      </small>
                    </span>
                    <span className="sp-open-diff-cta">
                      Mở so sánh <span aria-hidden="true">↗</span>
                    </span>
                  </button>

                  <VoteStack lecturers={voters} votes={proposal.votes} />

                  {proposal.status === "pending" && (
                    <div className="sp-vote-form">
                      <div className="sp-vote-input">
                        <Input
                          label={`Góp ý (${currentUser?.name})`}
                          value={comments[proposal.id] ?? ""}
                          onChange={(event) =>
                            setComments((current) => ({
                              ...current,
                              [proposal.id]: event.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="sp-vote-actions">
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={myVote?.decision === "rejected"}
                          onClick={() =>
                            voteProposal(
                              proposal.id,
                              "rejected",
                              comments[proposal.id],
                            )
                          }
                        >
                          Từ chối
                        </Button>
                        <Button
                          variant="success"
                          size="sm"
                          disabled={myVote?.decision === "approved"}
                          onClick={() =>
                            voteProposal(
                              proposal.id,
                              "approved",
                              comments[proposal.id],
                            )
                          }
                        >
                          {myVote?.decision === "approved"
                            ? "Đã đồng ý"
                            : "Đồng ý chỉnh sửa"}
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
      <ComparisonDialog proposal={openDiff} onClose={() => setOpenDiff(null)} />
    </div>
  );
};
