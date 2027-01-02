# Bàn giao component MPA

Dùng [403.html](../../pages/shared/403.html) làm mẫu cho trang ở độ sâu hai thư mục. Với index.html dùng data-root="." và đổi tiền tố đường dẫn. Giữ script theme trước stylesheet, các class trên body, header, footer và bốn ID. [bootPage](../../src/mpa/bootPage.js) tự nối khung, icon và toast. Xem [hợp đồng nền tảng](core-api.md).

## CSS dùng trực tiếp

Nạp [index.css](../../src/styles/index.css) để có [components.css](../../src/styles/components.css). Dùng lớp gốc cùng các biến thể dưới đây. Khoảng cách giữa các khối do cha đặt bằng gap.

- `.nw-btn` cùng `.nw-btn-{primary,secondary,outline,ghost,danger,success}`, `.nw-btn-{sm,md,lg}`, `.is-loading`. Đặt disabled khi cần khóa nút.
- `.nw-badge` cùng `.nw-badge-{muted,yellow,blue,green,red,purple}`.
- `.nw-panel`, `.nw-panel-header`, `.nw-panel-title`, `.nw-panel-content`, `.nw-eyebrow`.
- `.nw-progress` chứa `.nw-progress-track` và `.nw-progress-fill`. Gán `--progress-pct: 65%` cho fill. Có thể thêm `.nw-hero-hp` hoặc `.nw-boss-hp`.
- `.nw-field`, `.nw-label`, `.nw-input`, `.nw-select`, `.nw-textarea`, `.is-invalid`, `.nw-field-error`.
- `.nw-link`, `.nw-link-external`.

## Phản hồi

Trong `src/components/ui/icons.ui.js`, gọi `createIcon('Network',{size:20})` hoặc đặt `data-icon="Network"`. Trong `DataFeedback/DataFeedback.ui.js`, gọi `renderFeedbackState({status,title,message,actionLabel,onAction})`. Các trạng thái gồm loading, empty, success, error, disabled, pending, rejected, completed và archived. Logic gọi `store.addToast({type,title,message})` với info, success, warning hoặc error.

## Widget

Import named export theo bảng. Mỗi factory nhận `(containerEl,initialProps,guiEvents)`. Gọi `update(nextProps)` với bộ props đầy đủ và `destroy()` khi tháo trang. Các callback nhận một giá trị hoặc object như ghi bên dưới. Trang tự cập nhật trạng thái sau sự kiện.

| File tính từ src và factory | Props | Sự kiện |
| --- | --- | --- |
| components/ui/Tabs/Tabs.ui.js · createTabs | items [{id,label,disabled}], activeId | onTabSelect(id) |
| components/ui/Dropdown/Dropdown.ui.js · createDropdown | label, items như Tabs, align left hoặc right | onSelect(id) |
| components/ui/Modal/Modal.ui.js · createModal, createConfirmDialog | isOpen, title, content (Node hoặc text) hoặc message, size, footer, confirmLabel, cancelLabel, disabled | onClose(), onConfirm(). Trang đặt lại isOpen |
| components/ui/ImageFigure/ImageFigure.ui.js · createImageFigure | src, alt, caption | Phóng to, đóng và thử lại xử lý nội bộ |
| components/ui/SortableList/SortableList.ui.js · createSortableList | items, layout vertical/horizontal/grid, columns, strategy, showIndex, showFallbackControls, disabled, renderItemContent(item,index) do UI cung cấp | onRequestMove({fromIndex,toIndex,shiftKey}) |
| components/ui/FileDropzone/FileDropzone.ui.js · createFileDropzone | allowFolders, multiple, disabled, items, rejections, stats từ processIncomingFiles | onFilesDropped(File[]), onRemove(id) |
| components/ui/TopologyBoard/TopologyBoard.ui.js · createTopologyBoard | nodes, links, devices [{type,label}], geometry, nodeId, linkId, issues [{message}] | onRequestAddNode({type,x,y}), onRequestMoveNode({nodeId,x,y}), onRequestConnect({fromId,toId}), onSelectEntity({nodeId,linkId}), onRequestPatchNode({nodeId,patch}), onRequestDelete({nodeId,linkId}), onRequestValidate(), onRequestReset() |
| features/student/components/NetworkInspector/NetworkInspector.ui.js · createNetworkInspector | title, stations [{label,active}], layers [{id,label,active}], inspect từ extractLayerInspectData, isPlaying, intervalMs, atStart, atEnd | onPrevious(), onNext(), onTogglePlay(), onTickNext(), onSelectLayer(id) |
| features/student/components/MissionPanel/MissionPanel.ui.js · createMissionPanel | missions [{id,title,description,reward,completed,disabled}] | onSelectMission(id) |

Với TopologyBoard, entry import `* as geometry` từ `src/domain/topologyGraph.js`, truyền vào UI qua closure để VM chỉ chứa dữ liệu. UI ghép `{...vm.board,geometry}` khi tạo và cập nhật board. Logic cấp ID khi thêm thiết bị hoặc dây, chuẩn bị devices từ Object.values(DEVICE_CATALOG) và xử lý các yêu cầu thay đổi đồ thị.

## Kiểm thử

Chạy `node --test tests/core.test.js` và `npm run build`. Để chạy [kiểm thử Chrome](../../tests/mpa.chrome.cjs), mở Vite bằng `npm run dev -- --host 127.0.0.1 --strictPort` trên cổng 5173. Cần Chrome và playwright-core (đã thử bản 1.57). Có thể cài playwright-core ở thư mục tạm rồi đặt NODE_PATH trỏ tới node_modules ở đó. Chạy `node tests/mpa.chrome.cjs` trong terminal khác. Script dùng phiên tạm riêng và thử khôi phục dữ liệu demo.

Các trang của bốn vai trò đã tích hợp. Tra [danh sách URL và quyền](../screen-list.md) để kiểm tra điều hướng trực tiếp.
