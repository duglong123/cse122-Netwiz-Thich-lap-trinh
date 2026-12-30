import { useEffect, useState } from 'react';
import { Input, Select } from '../../../../components/ui/FormControls/FormControls';
import { DEVICE_CATALOG } from '../../../../domain/topologyValidator';
import { DataTable, EmptyState, LoadingState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { deviceService } from '../../../../services/api/deviceService';
import './DeviceConfiguration.layout.css';

const deviceTypes = Object.keys(DEVICE_CATALOG).filter((type) => type !== 'Server');

const columns = [
  { key: 'name', header: 'Tên mẫu', render: (device) => device.name },
  { key: 'type', header: 'Loại', render: (device) => device.type },
  { key: 'ip', header: 'IPv4 mặc định', render: (device) => device.ip || '—' },
];

export function DeviceConfiguration() {
  const [devices, setDevices] = useState([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    deviceService.getDevices()
      .then((records) => {
        if (active) setDevices(records);
      })
      .catch(() => {
        if (active) setLoadError('Không thể tải danh mục thiết bị.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const query = search.trim().toLocaleLowerCase('vi');
  const visibleDevices = devices.filter((device) =>
    (!typeFilter || device.type === typeFilter) &&
    device.name.toLocaleLowerCase('vi').includes(query)
  );

  return (
    <section className="device-configuration">
      <h1 className="display-font">Cấu hình thiết bị mẫu</h1>
      <div className="device-configuration-filters">
        <Input label="Tìm tên mẫu" type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
        <Select label="Loại thiết bị" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
          <option value="">Tất cả loại</option>
          {deviceTypes.map((type) => <option key={type} value={type}>{type}</option>)}
        </Select>
      </div>
      {isLoading && <div role="status"><LoadingState label="Đang tải thiết bị…" /></div>}
      {loadError && <p role="alert">{loadError}</p>}
      {!isLoading && !loadError && (
        <DataTable
          columns={columns}
          data={visibleDevices}
          keyExtractor={(device) => device.id}
          emptyState={<EmptyState title={devices.length ? 'Không tìm thấy thiết bị phù hợp' : 'Chưa có thiết bị mẫu'} />}
        />
      )}
    </section>
  );
}
