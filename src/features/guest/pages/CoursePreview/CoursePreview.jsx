import { useState } from 'react';
import { ArrowLeft, BookOpen, ChevronDown, ChevronUp, Play, Swords } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Eyebrow, Panel, PanelContent } from '../../../../components/ui/Panel/Panel';
import './CoursePreview.layout.css';

export const CoursePreview = () => {
  const { state, navigate, loginAs } = useApp();
  const course = state.courses.find((c) => c.id === state.activeCourseId) ?? state.courses[0];
  const lecturers = state.lecturers.filter((l) => course.collaboratorIds.includes(l.id));
  const [expandedId, setExpandedId] = useState(course.chapters[0]?.id ?? '');

  return (
    <div className="preview-page">
      <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="preview-icon-sm" />} onClick={() => navigate('discovery')}>
        Quay lại danh mục
      </Button>

      <Panel accent="var(--yellow)">
        <PanelContent className="preview-hero">
          <div className="preview-hero-info">
            <Eyebrow>{course.code} · {course.category}</Eyebrow>
            <h1 className="display-font preview-title">{course.title}</h1>
            <p className="preview-subtitle">{course.subtitle}</p>
            <div className="preview-badges">
              <Badge tone="green">{course.level}</Badge>
              {lecturers.map((l) => (
                <Badge key={l.id} tone="muted">{l.name}</Badge>
              ))}
            </div>
          </div>
          {state.role === 'student' ? (
            <Button
              size="lg"
              leftIcon={<Play className="preview-icon-sm" />}
              onClick={() => navigate('learning', { courseId: course.id, chapterId: course.chapters[0]?.id, lessonId: course.chapters[0]?.lessons[0]?.id })}
            >
              Vào học ngay
            </Button>
          ) : (
            <Button size="lg" leftIcon={<Play className="preview-icon-sm" />} onClick={() => loginAs('student', state.demoStudent.id)}>
              Học thử (Sinh viên)
            </Button>
          )}
        </PanelContent>
      </Panel>

      <div className="preview-chapters">
        {course.chapters.map((ch) => {
          const open = expandedId === ch.id;
          return (
            <Panel key={ch.id}>
              <button
                type="button"
                onClick={() => setExpandedId(open ? '' : ch.id)}
                className="preview-chapter-btn"
              >
                <div>
                  <div className="mono preview-chapter-order">CHƯƠNG {ch.order}</div>
                  <div className="display-font preview-chapter-title">{ch.title}</div>
                  <div className="preview-chapter-summary">{ch.summary}</div>
                </div>
                {open ? <ChevronUp className="preview-chevron" /> : <ChevronDown className="preview-chevron" />}
              </button>
              {open && (
                <div className="preview-chapter-body">
                  {ch.lessons.map((l, idx) => (
                    <div key={l.id} className="preview-lesson-row">
                      <span className="preview-lesson-title">
                        <BookOpen className="preview-icon-lesson" /> {ch.order}.{idx + 1} {l.title}
                      </span>
                      <span className="mono preview-lesson-duration">{l.durationMinutes}m</span>
                    </div>
                  ))}
                  <div className="preview-boss-row">
                    <img src={ch.boss.avatar} alt={ch.boss.name} className="preview-boss-avatar" />
                    <div>
                      <div className="preview-boss-name">
                        <Swords className="preview-icon-xs" /> Boss: {ch.boss.name}
                      </div>
                      <div className="preview-boss-trait">{ch.boss.trait}</div>
                    </div>
                  </div>
                </div>
              )}
            </Panel>
          );
        })}
      </div>
    </div>
  );
};
