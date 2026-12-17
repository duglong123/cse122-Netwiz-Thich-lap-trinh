import { useMemo, useState } from 'react';
import { BookOpen, Layers, Search, Users } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { Input, Select } from '../../../../components/ui/FormControls/FormControls';
import { Eyebrow, Panel, PanelContent } from '../../../../components/ui/Panel/Panel';
import './CourseDiscovery.layout.css';

export const CourseDiscovery = () => {
  const { state, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');

  const publicCourses = useMemo(() => state.courses.filter((c) => c.isPublic), [state.courses]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publicCourses.filter((c) => {
      const mQ = !q || c.title.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q);
      const mL = levelFilter === 'all' || c.level === levelFilter;
      return mQ && mL;
    });
  }, [publicCourses, query, levelFilter]);

  return (
    <div className="discovery-page">
      <div>
        <Eyebrow>Public Catalog</Eyebrow>
        <h1 className="display-font discovery-title">Khám phá khóa học</h1>
      </div>

      <Panel>
        <PanelContent className="discovery-filters">
          <div className="discovery-search-wrap">
            <Input
              placeholder="Tìm tên khóa học, mã môn (CN-101, OSI, Security)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="discovery-search-input"
            />
            <Search className="discovery-search-icon" />
          </div>
          <div>
            <Select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
              <option value="all">Mọi cấp độ</option>
              <option value="Cơ bản">Cơ bản</option>
              <option value="Trung cấp">Trung cấp</option>
              <option value="Nâng cao">Nâng cao</option>
            </Select>
          </div>
        </PanelContent>
      </Panel>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="discovery-empty-icon" />}
          title="Không tìm thấy khóa học"
          description="Thử từ khóa khác hoặc xóa bộ lọc."
          action={<Button variant="outline" onClick={() => { setQuery(''); setLevelFilter('all'); }}>Xóa bộ lọc</Button>}
        />
      ) : (
        <div className="discovery-grid">
          {filtered.map((course) => {
            const totalLessons = course.chapters.reduce((s, ch) => s + ch.lessons.length, 0);
            const lecturers = state.lecturers.filter((l) => course.collaboratorIds.includes(l.id));
            return (
              <Panel key={course.id} className="discovery-card">
                <PanelContent className="discovery-card-body">
                  <div className="discovery-card-top">
                    <Badge tone="yellow">{course.code}</Badge>
                    <Badge tone={course.level === 'Cơ bản' ? 'green' : course.level === 'Trung cấp' ? 'blue' : 'red'}>
                      {course.level}
                    </Badge>
                  </div>
                  <h2 className="display-font discovery-card-title">{course.title}</h2>
                  <p className="discovery-card-sub">{course.subtitle}</p>
                  <div className="discovery-card-meta">
                    <span className="discovery-meta-item"><Layers className="discovery-icon-chapters" /> {course.chapters.length} ch · {totalLessons} bài</span>
                    <span className="discovery-meta-item"><Users className="discovery-icon-users" /> {course.enrolledCount} SV</span>
                  </div>
                  <div className="discovery-lecturers">GV: {lecturers.map((l) => l.name).join(', ')}</div>
                  <Button size="sm" className="discovery-card-btn" onClick={() => navigate('course-preview', { courseId: course.id })}>
                    Xem chi tiết
                  </Button>
                </PanelContent>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
};
