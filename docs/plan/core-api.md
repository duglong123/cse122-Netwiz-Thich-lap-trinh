# Bàn giao nền tảng MPA

Mốc SPA là `f3291b0`. Tra 28 đường dẫn, quyền và query tại [routes.js](../../src/mpa/routes.js) và mục 5 của [kế hoạch](README.md).

- Entry gọi `bootPage({routeId,createLogic,mountUI})` từ `src/mpa/bootPage.js`. Logic nhận `{store,query,navigateTo}`, trả `{actions,subscribe}` và có thể thêm `destroy`. Subscribe gọi ngay listener với VM đầu tiên và trả hàm hủy. UI nhận `(root,actions)`, trả `{update}` và có thể thêm `destroy`.
- Dùng `navigateTo(id,query)` thay hash. Dùng `store.setActiveSelection({courseId,chapterId,lessonId})` nếu cần lưu lựa chọn. Guard chỉ mô phỏng quyền ở client.
- [appStore](../../src/store/appStore.js) giữ các action nghiệp vụ của AppContext. Gọi qua đối tượng để giữ this. Đọc state, currentUser, theme, calmMode, apiStatus, apiError, toasts. `subscribeEvent('change:state',fn)` trả hàm hủy, các topic khác là role, display, api, toasts. API chỉ khởi tạo phiên mới nếu state chưa thay đổi trong khi tải. Xem [cơ chế lưu dữ liệu](../technical-knowledge/mock-api.md).
- [Dữ liệu demo](../../src/data/mockData.js) bắt đầu ở guest. Dùng logout(), loginAs('student'), loginAs('admin') hoặc loginAs('lecturer','lec-01') đến lec-03.
- [reorderItems(items,fromIndex,toIndex,strategy)](../../src/domain/listReorder.js) hỗ trợ insert và swap. [processIncomingFiles({currentItems,rawFiles,accept,multiple,maxSize,maxFiles})](../../src/domain/fileIntake.js) trả items, rejections, stats.
- [topologyGraph](../../src/domain/topologyGraph.js) nhận graph {nodes,links} và payload theo mục 1.2 Part 1. removeLink, removeNode nhận ID trực tiếp. Truyền các hàm tọa độ cho board qua props.
- [packetFlow](../../src/domain/packetFlow.js) cung cấp getStepAt(steps,index), stepForward(steps,index,{loop}), stepBackward(steps,index) và extractLayerInspectData(step,selectedLayerId). Hai hàm chuyển bước trả chỉ số.

Chạy `node --test tests/core.test.js` và `npm run build` tại gốc dự án.
