import { addLink, addNode, moveNode, patchNode, removeLink, removeNode } from '../../../../domain/topologyGraph.js';
import { DEVICE_CATALOG, validateTopology } from '../../../../domain/topologyValidator.js';
import { chapterOptions, createPageLogic, fail, teachingCourses } from '../../lecturerData.logic.js';

const emptyGraph = () => ({ nodes: [], links: [] });
const devices = Object.values(DEVICE_CATALOG);

export function createLogic({ store }) {
  let actorId = store.state.currentUserId;
  let graph = emptyGraph();
  let active;
  let selection = {};
  let showIssues = false;
  let dirty = false;

  function getViewModel(state) {
    if (actorId !== state.currentUserId) {
      actorId = state.currentUserId;
      active = undefined;
      graph = emptyGraph();
      selection = {};
      showIssues = dirty = false;
    }
    const courseIds = new Set(teachingCourses(state).map(({ id }) => id));
    return {
      chapters: chapterOptions(state),
      templates: (state.lecturerTopologyTemplates ?? []).filter((item) => courseIds.has(item.courseId)),
      active, dirty,
      board: { ...graph, ...selection, devices, issues: showIssues ? validateTopology(graph).issues : [] },
    };
  }

  return createPageLogic(store, getViewModel, (refresh) => {
    function edit(next) {
      graph = next;
      dirty = true;
      refresh();
    }
    return {
      addNode({ type, x, y }) {
        const device = DEVICE_CATALOG[type];
        if (device) edit(addNode(graph, { id: crypto.randomUUID(), type, label: device.label, x, y, ip: '' }));
      },
      moveNode(payload) {
        edit(moveNode(graph, payload));
      },
      connect(payload) {
        edit(addLink(graph, { ...payload, id: crypto.randomUUID() }));
      },
      patch(payload) {
        edit(patchNode(graph, payload));
      },
      remove({ nodeId, linkId }) {
        selection = {};
        if (nodeId) edit(removeNode(graph, nodeId));
        if (linkId) edit(removeLink(graph, linkId));
      },
      select(entity) {
        selection = entity;
        refresh();
      },
      validate() {
        showIssues = true;
        refresh();
      },
      reset() {
        selection = {};
        showIssues = false;
        edit(emptyGraph());
      },
      open(id) {
        active = getViewModel(store.state).templates.find((item) => item.id === id);
        graph = active?.topology ?? emptyGraph();
        selection = {};
        showIssues = dirty = false;
        refresh();
      },
      save(values, status) {
        const chapter = chapterOptions(store.state).find(({ id }) => id === values.chapter);
        const title = values.title.trim();
        if (!title || !chapter) return fail(store, 'Hãy nhập tên mẫu và chọn chương');
        if (status === 'published' && (!graph.nodes.length || !validateTopology(graph).valid)) {
          showIssues = true;
          refresh();
          return fail(store, 'Sơ đồ cần có thiết bị và không còn lỗi cấu hình');
        }
        const id = active?.id ?? crypto.randomUUID();
        active = {
          id, courseId: chapter.courseId, chapterId: chapter.chapterId, title, status,
          description: values.description.trim(), hint: values.hint.trim(),
          criteria: values.criteria.trim(), topology: graph,
        };
        dirty = false;
        store.updateState((state) => ({
          ...state,
          lecturerTopologyTemplates: [active, ...(state.lecturerTopologyTemplates ?? []).filter((item) => item.id !== id)],
        }));
        store.addToast({ type: 'success', title: status === 'published' ? 'Đã xuất bản mẫu tô pô' : 'Đã lưu bản nháp' });
        return true;
      },
    };
  });
}
