import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, Gift, RotateCcw, Sparkles } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { Panel, PanelContent } from '../../../../components/ui/Panel/Panel';
import styles from './MissionPanel.module.css';

export const MissionPanel = ({ mission, onGoToBoss }) => {
  const { state, completeMission, addToast } = useApp();
  const isCompleted = state.completedMissionIds.includes(mission.id);
  const rewardItem = state.inventoryCatalog.find((i) => i.id === mission.rewardItemId);

  const [selectedLeftId, setSelectedLeftId] = useState(null);
  const [matchSelections, setMatchSelections] = useState({});
  const [orderList, setOrderList] = useState(() => {
    const items = mission.orderItems ?? [];
    return items.length <= 1 ? items : [...items].sort((a, b) => a.id.localeCompare(b.id)).reverse();
  });
  const [scenarioAnswers, setScenarioAnswers] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [rewardOpen, setRewardOpen] = useState(false);

  useEffect(() => {
    setSelectedLeftId(null);
    setMatchSelections({});
    setScenarioAnswers({});
    setFeedback(null);
    const items = mission.orderItems ?? [];
    setOrderList(items.length <= 1 ? items : [...items].sort((a, b) => a.id.localeCompare(b.id)).reverse());
  }, [mission.id, mission.orderItems]);

  const shuffledRights = useMemo(
    () => [...(mission.matchPairs ?? [])].sort((a, b) => a.right.localeCompare(b.right)),
    [mission.matchPairs],
  );

  const moveOrder = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= orderList.length) return;
    const next = [...orderList];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setOrderList(next);
  };

  const verify = () => {
    if (mission.type === 'match') {
      const pairs = mission.matchPairs ?? [];
      if (Object.keys(matchSelections).length < pairs.length) {
        setFeedback({ ok: false, text: 'Hãy ghép đủ tất cả các cặp trước khi kiểm tra.' });
        return;
      }
      if (!pairs.every((p) => matchSelections[p.id] === p.right)) {
        setFeedback({ ok: false, text: 'Có cặp ghép chưa chính xác. Hãy kiểm tra lại.' });
        return;
      }
    } else if (mission.type === 'order') {
      if (!orderList.every((item, idx) => item.correctPosition === idx + 1)) {
        setFeedback({ ok: false, text: 'Thứ tự các tầng/bước chưa chính xác.' });
        return;
      }
    } else if (mission.type === 'scenario') {
      const scenarios = mission.scenarioItems ?? [];
      if (Object.keys(scenarioAnswers).length < scenarios.length) {
        setFeedback({ ok: false, text: 'Vui lòng chọn đáp án cho tất cả tình huống.' });
        return;
      }
      const wrong = scenarios.find((sc) => scenarioAnswers[sc.id] !== sc.correctOption);
      if (wrong) {
        setFeedback({ ok: false, text: `Chưa đúng. Gợi ý: ${wrong.explanation}` });
        return;
      }
    }

    setFeedback({ ok: true, text: 'Hoàn tất nhiệm vụ! Vật phẩm đã được chuyển vào Inventory.' });
    completeMission(mission.id, mission.rewardItemId, mission.title);
    setRewardOpen(true);
    addToast({ type: 'success', title: 'Nhiệm vụ hoàn thành!', message: rewardItem?.name });
  };

  return (
    <Panel accent="var(--yellow)">
      <PanelContent className={styles.content}>
        <div className={styles.header}>
          <div className={styles.headerMeta}>
            <div className={styles.badges}>
              <Badge tone="yellow" icon={<Sparkles className={styles.badgeIcon} />}>Nhiệm vụ giữa chương</Badge>
              {isCompleted && <Badge tone="green" icon={<CheckCircle2 className={styles.badgeIcon} />}>Đã xong</Badge>}
            </div>
            <h2 className={`display-font ${styles.title}`}>{mission.title}</h2>
            <p className={styles.description}>{mission.description}</p>
          </div>
          {rewardItem && (
            <div className={styles.rewardPill}>
              <Gift className={styles.rewardIcon} /> Thưởng: {rewardItem.name}
            </div>
          )}
        </div>

        {mission.type === 'match' && mission.matchPairs && (
          <div className={styles.matchGrid}>
            <div className={styles.stackSm}>
              {mission.matchPairs.map((pair) => {
                const isSelected = selectedLeftId === pair.id;
                const isMatched = Boolean(matchSelections[pair.id]);
                const btnClass = [
                  styles.matchLeftBtn,
                  isSelected ? styles.matchLeftBtnSelected : isMatched ? styles.matchLeftBtnMatched : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => setSelectedLeftId(pair.id)}
                    className={btnClass}
                  >
                    <div className={styles.matchLeftTitle}>{pair.left}</div>
                    <div className={styles.matchLeftSub}>
                      {matchSelections[pair.id] ? `→ ${matchSelections[pair.id]}` : 'Chọn để ghép'}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className={styles.stackSm}>
              {shuffledRights.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!selectedLeftId}
                  onClick={() => {
                    if (!selectedLeftId) return;
                    setMatchSelections((p) => ({ ...p, [selectedLeftId]: item.right }));
                    setSelectedLeftId(null);
                  }}
                  className={`${styles.matchRightBtn} ${selectedLeftId ? styles.matchRightBtnActive : ''}`.trim()}
                >
                  {item.right}
                </button>
              ))}
            </div>
          </div>
        )}

        {mission.type === 'order' && (
          <div className={styles.stackSm}>
            {orderList.map((item, idx) => (
              <div key={item.id} className={styles.orderRow}>
                <div className={styles.orderInfo}>
                  <span className={`mono ${styles.orderIndex}`}>#{idx + 1}</span>
                  <div className={styles.orderTextWrap}>
                    <div className={styles.orderLabel}>{item.label}</div>
                    <div className={styles.orderDetail}>{item.detail}</div>
                  </div>
                </div>
                <div className={styles.orderActions}>
                  <Button size="sm" variant="secondary" disabled={idx === 0} onClick={() => moveOrder(idx, -1)} aria-label="Lên">
                    <ArrowUp className={styles.iconSm} />
                  </Button>
                  <Button size="sm" variant="secondary" disabled={idx === orderList.length - 1} onClick={() => moveOrder(idx, 1)} aria-label="Xuống">
                    <ArrowDown className={styles.iconSm} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {mission.type === 'scenario' && mission.scenarioItems && (
          <div className={styles.stackMd}>
            {mission.scenarioItems.map((sc, idx) => (
              <div key={sc.id} className={styles.scenarioCard}>
                <div className={styles.scenarioPrompt}>Tình huống {idx + 1}: {sc.prompt}</div>
                <div className={styles.scenarioOptions}>
                  {sc.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setScenarioAnswers((p) => ({ ...p, [sc.id]: opt }))}
                      className={`${styles.scenarioOption} ${scenarioAnswers[sc.id] === opt ? styles.scenarioOptionSelected : ''}`.trim()}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {feedback && (
          <div className={`${styles.feedback} ${feedback.ok ? styles.feedbackOk : styles.feedbackErr}`}>
            {feedback.text}
          </div>
        )}

        <div className={styles.footer}>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw className={styles.iconSm} />}
            onClick={() => {
              setMatchSelections({});
              setScenarioAnswers({});
              setFeedback(null);
            }}
          >
            Làm lại
          </Button>
          <div className={styles.footerActions}>
            <Button onClick={verify}>Kiểm tra & Nhận vật phẩm</Button>
            {isCompleted && <Button variant="danger" onClick={onGoToBoss}>Đánh Boss chương →</Button>}
          </div>
        </div>
      </PanelContent>

      <Modal
        open={rewardOpen}
        onClose={() => setRewardOpen(false)}
        title="Mở khóa vật phẩm mới!"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRewardOpen(false)}>Đóng</Button>
            <Button variant="danger" onClick={() => { setRewardOpen(false); onGoToBoss(); }}>Vào Boss Arena</Button>
          </>
        }
      >
        {rewardItem && (
          <div className={styles.modalBody}>
            <div className={styles.modalIconWrap}>
              <Gift className={styles.modalIcon} />
            </div>
            <div className={`display-font ${styles.modalTitle}`}>{rewardItem.name}</div>
            <p className={styles.modalDesc}>{rewardItem.description}</p>
          </div>
        )}
      </Modal>
    </Panel>
  );
};
