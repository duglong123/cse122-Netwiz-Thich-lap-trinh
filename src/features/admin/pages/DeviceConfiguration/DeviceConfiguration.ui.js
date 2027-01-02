import { button } from '../../../../components/ui/widget.ui.js';
import { openEditor } from '../editor.ui.js';
import { deleteDisabledDevice, setDeviceDisabled } from './DeviceStatus.js';
import { openDeviceForm } from './DeviceForm.ui.js';
import { types } from './DeviceConfiguration.logic.js';
import { mountCatalog, selectField, searchField } from '../catalog.ui.js';

import { transports, saveProtocol, deleteProtocol } from './ProtocolForm.logic.js';
import { saveTopology, deleteTopology } from './TopologyForm.logic.js';
import { h } from '../../../../utils/dom.js';

function deviceActions(device, actions) {
  const label = device.disabled ? 'Kích hoạt lại' : 'Vô hiệu hóa';
  return h('div', { className: 'catalog-actions' }, [
    button('Sửa', () => openDeviceForm(actions, device)),
    device.disabled === true && button('Xóa vĩnh viễn', () => openEditor({
      title: 'Xóa vĩnh viễn thiết bị',
      description: 'Xóa mẫu ' + device.name + ' khỏi danh mục. Thao tác này không thể hoàn tác.',
      fields: [{ name: 'confirmation', label: 'Nhập đúng tên thiết bị để xác nhận' }],
      confirm: 'Xóa vĩnh viễn',
      submit: ({ confirmation }) => deleteDisabledDevice(device, confirmation, actions),
    }), 'btn nw-btn-danger nw-btn-sm'),
    button(label, () => openEditor({
      title: label + ' thiết bị',
      description: label + ' mẫu ' + device.name + '?',
      fields: [],
      confirm: 'Xác nhận',
      submit: () => setDeviceDisabled(device, !device.disabled, actions),
    })),
  ]);
}

function openProtocolForm(actions, row) {
  openEditor({
    title: row ? 'Sửa giao thức' : 'Thêm giao thức',
    fields: [
      { name: 'name', label: 'Tên giao thức', value: row?.name },
      { name: 'port', type: 'number', label: 'Cổng mặc định', hint: 'Từ 1 đến 65535', value: row?.port },
      { name: 'protocol', label: 'Giao thức vận chuyển', options: transports, value: row?.protocol ?? 'TCP' },
    ],
    submit: data => saveProtocol(data, row, actions),
  });
}

function protocolActions(row, actions) {
  return h('div', { className: 'catalog-actions' }, [
    button('Sửa', () => openProtocolForm(actions, row)),
    button('Xóa', () => openEditor({
      title: 'Xóa giao thức',
      description: 'Xóa vĩnh viễn ' + row.name + '? Thao tác này không thể hoàn tác.',
      fields: [{ name: 'confirmation', label: 'Nhập đúng tên giao thức để xác nhận' }],
      confirm: 'Xóa vĩnh viễn',
      submit: ({ confirmation }) => deleteProtocol(row, confirmation, actions),
    }), 'btn nw-btn-danger nw-btn-sm'),
  ]);
}

function openTopologyForm(actions, row) {
  openEditor({
    title: row ? 'Sửa sơ đồ mạng' : 'Thêm sơ đồ mạng',
    fields: [
      { name: 'name', label: 'Tên sơ đồ', value: row?.name },
      { name: 'nodes', label: 'Các nút', value: row?.nodes.join(', '), hint: 'Ví dụ: 1, 2, 3' },
      { name: 'links', label: 'Liên kết', value: row?.links.map(pair => pair.join('-')).join(', '), hint: 'Ví dụ: 1-2, 2-3. Để trống nếu chưa có liên kết.' },
    ],
    submit: data => saveTopology(data, actions, row),
  });
}

export function mountUI(root, actions) {
  const devices = h('section', { id: 'device-list' });
  const protocols = h('section', { id: 'protocol-list', hidden: true });
  const topologies = h('section', { id: 'topology-list', hidden: true });
  const choices = h('div', { className: 'device-choices', role: 'group', 'aria-label': 'Danh mục' });
  let stopProtocols, stopTopologies;
  for (const [panel, label] of [[devices, 'Thiết bị'], [protocols, 'Giao thức'], [topologies, 'Topologies']]) {
    choices.append(h('button', {
      type: 'button', 'aria-controls': panel.id, 'aria-pressed': !panel.hidden,
      onClick() {
        for (const item of choices.children) {
          item.setAttribute('aria-pressed', item.getAttribute('aria-controls') === panel.id);
        }
        devices.hidden = panel !== devices;
        protocols.hidden = panel !== protocols;
        topologies.hidden = panel !== topologies;
        if (!topologies.hidden && !stopTopologies) {
          stopTopologies = actions.topologies.subscribe(topologyView.update);
        }
        if (!protocols.hidden && !stopProtocols) {
          stopProtocols = actions.protocols.subscribe(protocolView.update);
        }
      },
    }, label));
  }
  root.replaceChildren(choices, devices, protocols, topologies);
  const topologyControls = actions.topologies.actions;
  const topologyView = mountCatalog(topologies, topologyControls, {
    title: 'Sơ đồ mạng mẫu',
    buttons: [button('Thêm sơ đồ', () => openTopologyForm(topologyControls), 'btn nw-btn-primary nw-btn-md')],
    filters: [searchField(topologyControls, 'Tìm theo tên sơ đồ mạng')],
    columns: ['Tên sơ đồ', 'Các nút', 'Liên kết giữa các nút', 'Thao tác'],
    cells: row => [
      row.name,
      row.nodes.join(', ') || 'Chưa có nút',
      row.links.map(([a, b]) => a + ' ↔ ' + b).join(', ') || 'Chưa có liên kết',
      h('div', { className: 'catalog-actions' }, [
        button('Sửa', () => openTopologyForm(topologyControls, row)),
        button('Xóa', () => openEditor({
          title: 'Xóa sơ đồ mạng',
          description: 'Xóa vĩnh viễn ' + row.name + '? Thao tác này không thể hoàn tác.',
          fields: [{ name: 'confirmation', label: 'Nhập đúng tên sơ đồ để xác nhận' }],
          confirm: 'Xóa vĩnh viễn',
          submit: ({ confirmation }) => deleteTopology(row, confirmation, topologyControls),
        }), 'btn nw-btn-danger nw-btn-sm'),
      ]),
    ],
    empty: 'Chưa có sơ đồ mạng mẫu.',
    failure: 'Không tải được sơ đồ mạng. Kiểm tra Mock API /topologies rồi thử lại.',
  });
  const protocolControls = actions.protocols.actions;
  const protocolView = mountCatalog(protocols, protocolControls, {
    buttons: [button('Thêm giao thức', () => openProtocolForm(protocolControls), 'btn nw-btn-primary nw-btn-md')],
    title: 'Danh sách giao thức',
    filters: [searchField(protocolControls, 'Tìm theo tên, cổng hoặc giao thức vận chuyển')],
    columns: ['Tên giao thức', 'Cổng mặc định', 'Giao thức vận chuyển', 'Thao tác'],
    cells: row => [row.name, row.port, row.protocol, protocolActions(row, protocolControls)],
    empty: 'Chưa có giao thức.',
    failure: 'Không tải được danh sách giao thức. Kiểm tra Mock API /protocols rồi thử lại.',
  });
  const deviceView = mountCatalog(devices, actions, {
    title: 'Cấu hình thiết bị mẫu',
    buttons: [button('Thêm thiết bị', () => openDeviceForm(actions), 'btn nw-btn-primary nw-btn-md')],
    empty: 'Chưa có thiết bị mẫu. Hãy thêm thiết bị đầu tiên.',
    failure: 'Không tải được danh mục thiết bị. Kiểm tra Mock API /devices rồi thử lại.',
    filters: [searchField(actions, 'Tìm tên hoặc IPv4'),
      selectField(actions, 'type', 'Loại thiết bị', types),
      selectField(actions, 'status', 'Trạng thái thiết bị', { active: 'Đang hoạt động', disabled: 'Đã vô hiệu hóa' })],
    summarize: rows => Object.keys(types).map(type =>
      type + ' ' + rows.filter(row => row.type === type).length).join(' · '),
    columns: ['Tên mẫu', 'Loại', 'IPv4 mặc định', 'Trạng thái', 'Thao tác'],
    cells: device => [device.name, device.type, device.ip || '—',
      device.disabled ? 'Đã vô hiệu hóa' : 'Đang hoạt động', deviceActions(device, actions)],
  });
  return { update: deviceView.update, destroy() { stopProtocols?.(); stopTopologies?.(); } };
}
