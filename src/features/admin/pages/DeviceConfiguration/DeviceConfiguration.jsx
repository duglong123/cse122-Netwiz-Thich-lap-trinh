import { useEffect, useRef, useState } from 'react';
import { CourseForm } from './CourseForm';
import { useApp } from '../../../../store/AppContext';
import { Button } from '../../../../components/ui/Button/Button';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { Input, Select } from '../../../../components/ui/FormControls/FormControls';
import { DEVICE_CATALOG, isValidIpv4 } from '../../../../domain/topologyValidator';
import { DataTable, EmptyState, LoadingState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { deviceService } from '../../../../services/api/deviceService';
import './DeviceConfiguration.layout.css';

const deviceTypes = Object.keys(DEVICE_CATALOG).filter((type) => type !== 'Server');

const columns = [
  { key: 'name', header: 'Tên mẫu', render: (device) => device.name },
  { key: 'type', header: 'Loại', render: (device) => device.type },
  { key: 'ip', header: 'IPv4 mặc định', render: (device) => device.ip || '—' },
];

const curriculumColumns = [
  { key: 'code', header: 'Mã khóa học', render: (course) => course.code },
  { key: 'title', header: 'Tên khóa học', render: (course) => course.title },
  { key: 'level', header: 'Cấp độ', render: (course) => course.level || '—' },
  { key: 'chapters', header: 'Số chương', render: (course) => course.chapters?.length ?? 0 },
];

export function DeviceConfiguration() {
  const { state: { courses } } = useApp();
  const [courseDraft, setCourseDraft] = useState(null);
  const [devices, setDevices] = useState([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [draft, setDraft] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveFailed, setSaveFailed] = useState(false);
  const formRef = useRef(null);
  const triggerRef = useRef(null);
  const isFormOpen = Boolean(draft);

  useEffect(() => {
    if (!isFormOpen) return;

    const dialog = formRef.current?.closest('[role="dialog"]');
    if (!dialog) return;
    const trigger = triggerRef.current;
    formRef.current.querySelector('input')?.focus();

    function keepFocusInDialog(event) {
      if (event.key !== 'Tab') return;

      const focusable = [...dialog.querySelectorAll('button, input, select')]
        .filter((control) => !control.disabled);
      const first = focusable[0];
      const last = focusable.at(-1);

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }

    dialog.addEventListener('keydown', keepFocusInDialog);
    return () => {
      dialog.removeEventListener('keydown', keepFocusInDialog);
      trigger?.focus();
    };
  }, [isFormOpen]);

  function openCreateForm(event) {
    triggerRef.current = event.currentTarget;
    setSaveError('');
    setSaveFailed(false);
    setDraft({ name: '', type: 'PC', ip: '' });
  }

  function openEditForm(device, event) {
    triggerRef.current = event.currentTarget;
    setSaveError('');
    setSaveFailed(false);
    setDraft({ ...device, ip: device.ip ?? '' });
  }

  function closeForm() {
    if (!isSaving) setDraft(null);
  }

  function changeDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function saveDevice(event) {
    event.preventDefault();
    if (!draft || isSaving) return;

    const payload = { name: draft.name.trim(), type: draft.type, ip: draft.ip.trim() || null };
    setSaveError('');
    setSaveFailed(false);
    if (!payload.name) {
      setSaveError('Nhập tên mẫu thiết bị.');
      return;
    }
    if (!deviceTypes.includes(payload.type)) {
      setSaveError('Chọn loại thiết bị hợp lệ.');
      return;
    }
    if (payload.ip && !isValidIpv4(payload.ip)) {
      setSaveError('Nhập địa chỉ IPv4 hợp lệ, ví dụ 192.168.1.10.');
      return;
    }
    setIsSaving(true);
    try {
      if (draft.id) {
        const saved = await deviceService.updateDevice(draft.id, payload);
        setDevices((current) => current.map((device) => device.id === saved.id ? saved : device));
      } else {
        const saved = await deviceService.createDevice(payload);
        setDevices((current) => [...current, saved]);
      }
      setSearch('');
      setTypeFilter('');
      setDraft(null);
    } catch {
      setSaveFailed(true);
      setSaveError('Không thể lưu mẫu thiết bị. Dữ liệu bạn nhập vẫn còn.');
    } finally {
      setIsSaving(false);
    }
  }

  function retryLoad() {
    setLoadError('');
    setIsLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  }

  useEffect(() => {
    let active = true;
    deviceService.getDevices()
      .then((records) => {
        if (!Array.isArray(records)) throw new Error('Invalid device list');
        if (active) setDevices(records);
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.status === 404
          ? 'Mock API chưa có danh mục /devices. Kiểm tra tệp dữ liệu Mock API đang dùng.'
          : 'Không thể tải danh mục thiết bị. Kiểm tra Mock API rồi thử lại.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const query = search.trim().toLocaleLowerCase('vi');
  const visibleDevices = devices.filter((device) =>
    (!typeFilter || device.type === typeFilter) &&
    device.name.toLocaleLowerCase('vi').includes(query)
  );

  return (
    <section className="device-configuration">
      <div className="device-configuration-header">
        <h1 className="display-font">Cấu hình thiết bị mẫu</h1>
        <Button onClick={openCreateForm} disabled={isLoading || Boolean(loadError)}>Thêm thiết bị</Button>
      </div>
      <div className="device-configuration-filters">
        <Input label="Tìm tên mẫu" type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
        <Select label="Loại thiết bị" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
          <option value="">Tất cả loại</option>
          {deviceTypes.map((type) => <option key={type} value={type}>{type}</option>)}
        </Select>
      </div>
      {isLoading && <div role="status"><LoadingState label="Đang tải thiết bị…" /></div>}
      {loadError && (
        <div className="device-configuration-load-error">
          <p role="alert">{loadError}</p>
          <Button variant="outline" onClick={retryLoad}>Thử lại</Button>
        </div>
      )}
      {!isLoading && !loadError && (
        <DataTable
          columns={[
            ...columns,
            {
              key: 'actions',
              header: 'Thao tác',
              render: (device) => (
                <Button size="sm" variant="secondary" onClick={(event) => openEditForm(device, event)}>
                  Sửa
                </Button>
              ),
            },
          ]}
          data={visibleDevices}
          keyExtractor={(device) => device.id}
          emptyState={<EmptyState title={devices.length ? 'Không tìm thấy thiết bị phù hợp' : 'Chưa có thiết bị mẫu'} />}
        />
      )}
      <section className="device-configuration-curriculum" aria-labelledby="device-curriculum-heading">
        <div className="device-configuration-header">
          <h2 id="device-curriculum-heading">Danh mục chương trình học</h2>
          <Button onClick={() => setCourseDraft({})}>Tạo khóa học</Button>
        </div>
        {courseDraft && <CourseForm course={courseDraft} onClose={() => setCourseDraft(null)} />}
        <DataTable
          columns={[...curriculumColumns, {
            key: 'actions',
            header: 'Thao tác',
            render: (course) => (
              <Button size="sm" variant="secondary" onClick={() => setCourseDraft(course)}>Sửa khóa học</Button>
            ),
          }]}
          data={courses}
          keyExtractor={(course) => course.id}
          emptyState={<EmptyState title="Chưa có khóa học trong danh mục" />}
        />
      </section>
      <Modal
        open={isFormOpen}
        title={draft?.id ? 'Sửa thiết bị' : 'Thêm thiết bị'}
        onClose={closeForm}
      >
        {draft && (
          <form ref={formRef} className="device-configuration-form" onSubmit={saveDevice} noValidate>
            <Input label="Tên mẫu" value={draft.name} onChange={(event) => changeDraft('name', event.target.value)} disabled={isSaving} required />
            <Select label="Loại mẫu" value={draft.type} onChange={(event) => changeDraft('type', event.target.value)} disabled={isSaving}>
              {deviceTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </Select>
            <Input label="IPv4 mặc định" value={draft.ip} onChange={(event) => changeDraft('ip', event.target.value)} disabled={isSaving} />
            {saveError && <p role="alert">{saveError}</p>}
            <div className="device-configuration-form-actions">
              <Button variant="ghost" onClick={closeForm} disabled={isSaving}>Hủy</Button>
              <Button type="submit" loading={isSaving}>{saveFailed ? 'Thử lưu lại' : 'Lưu'}</Button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
}
