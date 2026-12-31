import * as geometry from '../../../../domain/topologyGraph.js';
import { DEVICE_CATALOG, validateTopology } from '../../../../domain/topologyValidator.js';
import { lecturerPage, legacyList, ownCourses } from '../lecturer.logic.js';

const devices = Object.values(DEVICE_CATALOG).map(({ type, label }) => ({ type, label }));
const blank = () => ({ nodes: [], links: [] });
const seed = {
  id: 'tpl-star-lab', name: 'Mạng LAN phòng thực hành', chapter: 'Chương 2 · Mô hình mạng',
  topology: {
    nodes: [
      { id: 'switch', type: 'Switch', label: 'SW-Core', x: 72, y: 120, ip: '' },
      { id: 'pc', type: 'PC', label: 'PC-01', x: 240, y: 120, ip: '192.168.1.10' },
    ],
    links: [{ id: 'lan', from: 'switch', to: 'pc' }],
  },
};

function templates(state) {
  return state.topologyTemplates ?? legacyList('netwiz_lecturer_topologies_v1', [seed]).map((item) => ({
    ...item, courseId: item.courseId ?? 'course-cn-101', title: item.title ?? item.name,
    status: item.status ?? 'draft',
  }));
}

export function createLogic({ store }) {
  let courseId;
  let selectedId;
  let graph = blank();
  let nodeId;
  let linkId;
  let generation = 0;
  const getViewModel = () => {
    const courses = ownCourses(store.state);
    const course = courses.find((item) => item.id === courseId) ?? courses[0];
    const items = templates(store.state).filter((item) => item.courseId === course?.id);
    const selected = items.find((item) => item.id === selectedId);
    const issues = validateTopology(graph).issues;
    return { courses, course, items, generation, selected, board: { ...graph, devices, nodeId, linkId, issues, geometry } };
  };

  function load(item) {
    selectedId = item?.id;
    graph = item?.topology ?? blank();
    nodeId = null;
    linkId = null;
    generation += 1;
    page.refresh();
  }

  const page = lecturerPage(store, getViewModel, {
    selectCourse(id) { courseId = id; load(); },
    open(id) { load(getViewModel().items.find((item) => item.id === id)); },
    save(fields, status) {
      const { course, selected } = getViewModel();
      const title = fields.title.trim();
      if (!title || !course?.chapters.some((chapter) => chapter.id === fields.chapterId)) return 'Nhập tiêu đề và chọn chương.';
      if (!['draft', 'published'].includes(status)) return 'Chọn cách lưu mẫu.';
      if (status === 'published' && (!graph.nodes.length || !validateTopology(graph).valid)) return 'Thêm thiết bị và sửa mọi lỗi cấu hình trước khi xuất bản.';
      const record = {
        id: selected?.id ?? globalThis.crypto.randomUUID(), title, courseId: course.id,
        chapterId: fields.chapterId, status, topology: graph,
        description: fields.description.trim(), hint: fields.hint.trim(), rubric: fields.rubric.trim(),
      };
      selectedId = record.id;
      store.updateState((state) => ({
        ...state, topologyTemplates: [record, ...templates(state).filter((item) => item.id !== record.id)],
      }));
      store.addToast({ type: 'success', title: status === 'published' ? 'Đã xuất bản tô pô mẫu' : 'Đã lưu tô pô nháp' });
    },
    archive() {
      const { selected } = getViewModel();
      if (!selected) return;
      store.updateState((state) => ({
        ...state, topologyTemplates: templates(state).map((item) =>
          item.id === selected.id ? { ...item, status: 'archived' } : item),
      }));
    },
    onRequestAddNode({ type, x, y }) {
      const device = DEVICE_CATALOG[type];
      if (!device) return;
      const id = globalThis.crypto.randomUUID();
      graph = geometry.addNode(graph, { id, type, x, y, label: device.label, ip: '' });
      nodeId = id;
      linkId = null;
      page.refresh();
    },
    onRequestMoveNode(payload) { graph = geometry.moveNode(graph, payload); page.refresh(); },
    onRequestConnect(payload) {
      graph = geometry.addLink(graph, { ...payload, id: globalThis.crypto.randomUUID() });
      page.refresh();
    },
    onSelectEntity(entity) { ({ nodeId, linkId } = entity); page.refresh(); },
    onRequestPatchNode(payload) { graph = geometry.patchNode(graph, payload); page.refresh(); },
    onRequestDelete(entity) {
      if (entity.nodeId != null) graph = geometry.removeNode(graph, entity.nodeId);
      if (entity.linkId != null) graph = geometry.removeLink(graph, entity.linkId);
      nodeId = null;
      linkId = null;
      page.refresh();
    },
    onRequestValidate() {
      const { valid } = validateTopology(graph);
      store.addToast({ type: graph.nodes.length && valid ? 'success' : 'warning',
        title: graph.nodes.length && valid ? 'Không có lỗi cấu hình nghiêm trọng' : 'Sơ đồ chưa đủ điều kiện xuất bản' });
    },
    onRequestReset() { graph = blank(); nodeId = null; linkId = null; page.refresh(); },
  });
  return page;
}
