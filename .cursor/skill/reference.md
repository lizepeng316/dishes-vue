# 项目快照

## 核心入口

- 应用启动入口：`src/main.ts`
- 路由表：`src/router/index.ts`
- 路由守卫：`src/router/permission.ts`
- 状态仓库：`src/stores/useUserInfoStore.ts`

## API 与请求

- 请求封装：`src/utils/request.ts`
- API 模块：`src/api/dao.ts`
- 基础业务路径示例：`/testUser/`
- 已使用请求方法：`get`、`post`、`put`、`delete`

## 页面模块

- 登录注册：`src/views/login`、`src/views/register`
- 布局壳层：`src/views/layout`
- 增删改查：`src/views/table`
- 数据可视化：`src/views/echarts`、`src/views/dashboard`、`src/views/*chart*`
- 功能练习：`src/views/grid`、`src/views/cascade`、`src/views/myupload`

## 类型定义

- 全局业务接口位于 `src/types/*.d.ts`
- 代表性接口：`RegUser`、`LoginUser`、`SearchUser`、`UpdateUser`、`PaginationUser`

## 可复用模式

- `FormInstance` + `FormRules` with `validate/resetFields`
- `ref` / `reactive` / `toRefs` 管理页面状态
- `defineAsyncComponent` 拆分布局与图表子模块
- `ElMessage` 与 `ElMessageBox` 统一用户反馈
