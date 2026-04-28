---
name: vue3-elementplus-framework
description: 按照本仓库既有约定分析和扩展 Vue3 + Element Plus + Pinia + ECharts 前端项目。用于梳理代码结构、定义接口、新增页面或组件、规范请求发送链路，以及保持分层设计一致性。
---

# Vue3 ElementPlus 项目框架规范

## 适用范围

在以下任务中使用本 Skill：
- 解读项目结构与模块职责
- 新增或修改 API 定义
- 按当前项目风格编写组件
- 通过既有 axios 封装实现请求链路
- 保持函数与数据分层一致

## 技术栈基线

- Vue 3 + TypeScript + Vite
- Element Plus UI 组件库
- Pinia 状态管理 + 持久化插件
- Vue Router + 路由守卫
- Axios 封装在 `src/utils/request.ts`
- API 聚合在 `src/api/dao.ts`
- 全局接口声明在 `src/types/*.d.ts`

## 项目约定

### 1) 目录职责

- `src/views`：页面级容器与业务模块
- `src/views/layout/components`：布局壳拆分（aside/header/main/footer）
- `src/api/dao.ts`：集中定义请求方法与 mock 数据方法
- `src/utils/request.ts`：axios 实例与请求/响应拦截器
- `src/stores/useUserInfoStore.ts`：用户与界面状态
- `src/router/index.ts` 与 `src/router/permission.ts`：路由表与鉴权守卫
- `src/types/*.d.ts`：全局业务接口

### 2) 组件编码风格

- 使用 `<script setup lang="ts">`
- 表单/表格状态优先用 `ref` + `reactive` + `toRefs`
- 使用 Element Plus Form，显式声明校验规则与 `FormInstance`
- 大模块优先异步组件加载：
  - `defineAsyncComponent(() => import(...))`
- 复用现有页面容器类，如 `show`、`w200`、`w350`、`mg10`、`flex-space-between`

### 3) 接口定义方式

- API 函数统一从 `src/api/dao.ts` 导出
- DAO 函数命名统一使用“操作 + 实体”的驼峰命名法
  - 推荐：`queryUsers`、`createUser`、`updateUserRole`、`deleteUserById`
  - 避免：`userQuery`、`doUser`、`get_data`
- 当前约定是“一接口一函数”：
  - `login(username, password)`
  - `register(pojo)`
  - `query(page, itemsPerPage, search)`
  - `removeById(id)`
  - `update(newPojo)`
- 查询参数常见写法为 URL 模板字符串；列表筛选也会通过 `params` 传递
- 图表相关接口在 DAO 中存在 Promise mock 数据返回

### 4) 请求发送方式

- HTTP 请求统一经由 `src/utils/request.ts` 中的 `request` 实例
- 拦截器当前以 `data.code === 200 || data.flag` 作为成功判断
- 统一通过 `ElMessage` 做用户反馈
- `timeout` 与 `baseURL` 统一在 `request.ts` 管理，页面组件不直接配置

### 4.1) 后端参数接收为 JSON 时的指导规则

- 当用户提到“后端用 JSON 接收参数”时，必须优先建议前端使用请求体 `data` 传对象，而不是把参数拼接到 URL
- `POST` / `PUT` / `PATCH` 推荐写法：
  - `data: { ...字段 }`
- 不要写成：
  - `url: '/xxx?name=...&age=...'`（这属于 query 方式，不是 JSON body）
- 如需明确声明，可补充请求头：
  - `headers: { 'Content-Type': 'application/json' }`
- 输出给用户时，始终附一个“正确 JSON 发送示例”

示例（应优先推荐）：

```ts
export const loginByJson = (payload: { username: string; password: string }) =>
  request({
    url: '/testUser/login',
    method: 'post',
    data: payload,
    headers: { 'Content-Type': 'application/json' },
  })
```

对比（仅用于解释，不推荐）：

```ts
// 这是 query 参数，不是 JSON body
request({
  url: `/testUser/login?username=${username}&password=${password}`,
  method: 'get',
})
```

### 4.2) TypeScript 严格性补丁与分页接口契约模板

- 当用户给出后端 Java 分页类（如 `Page<T>`）时，必须先生成对应的 TypeScript 接口，再指导其用于 API 返回值类型约束
- 禁止分页结果使用 `any`，统一使用泛型：`PageResult<T>`
- 对于后端 `transient` 字段，前端可保留为可选字段（`?`），避免强依赖
- 建议响应体统一为：
  - `ApiResponse<T> = { code?: number; flag?: boolean; msg?: string; data?: T }`

后端类（示意）：
- `pageNum`
- `pageSize`
- `total`
- `list`
- `pre`（transient）(可省略)
- `next`（transient）(可省略)
- `start`（transient）(可省略)
- `pageCount`（transient）(可省略)

前端正确接口模板（推荐直接复用）：

```ts
export interface PageResult<T> {
  pageNum: number
  pageSize: number
  total: number
  list: T[]
}

export interface ApiResponse<T> {
  code?: number
  flag?: boolean
  msg?: string
  data?: T
}
```

DAO 示例（分页查询）：

```ts
export const queryUsers = (pageNum: number, pageSize: number, search: SearchUser) =>
  request<ApiResponse<PageResult<RegUser>>>({
    url: '/testUser/select',
    method: 'get',
    params: { page: pageNum, itemsPerPage: pageSize, ...search },
  })
```

### 5) 分层规则

- 页面层（view）：交互事件、状态绑定、组件编排
- API 层：请求定义与端点封装
- 工具层（utils）：横切逻辑（`md5`、全局图标、request 实例）
- 类型层（types）：共享业务接口与请求/响应契约
- Store 层：跨页面用户/会话/UI 状态及持久化行为

## 标准工作流

实现或分析功能时，按以下顺序执行：

1. 先看 `src/router/index.ts`，定位功能入口路由
2. 再看对应 `src/views/**/index.vue` 页面容器
3. 查看该页面下 `components/` 子组件
4. 对照页面调用的 DAO 方法
5. 通过 `src/utils/request.ts` 确认请求契约与响应处理
6. 在 `src/types/*.d.ts` 确认相关接口定义
7. 涉及权限/状态时，补查 `useUserInfoStore` 与 `router/permission.ts`

## 联调失败排查顺序（Checklist）

遇到“接口不通、数据为空、页面不渲染、提示异常”时，必须按以下顺序排查，不要跳步：

- [ ] 1. 请求方法是否匹配后端定义（`GET/POST/PUT/DELETE/PATCH`）
- [ ] 2. 请求 URL 是否正确（含前缀、路径、斜杠、大小写）
- [ ] 3. 参数位置是否正确（query 参数用 `params`，JSON 参数用 `data`）
- [ ] 4. `Content-Type` 是否符合后端要求（常见 `application/json`）
- [ ] 5. 入参字段名与类型是否一致（如 `pageNum/pageSize`、数字与字符串）
- [ ] 6. 浏览器 Network 中实际发出的请求体是否与预期一致
- [ ] 7. 响应结构是否匹配类型契约（是否存在 `code/flag/msg/data`）
- [ ] 8. 分页字段是否匹配（`total/list` 或后端别名映射）
- [ ] 9. `src/utils/request.ts` 拦截器成功判断是否误拦截正常响应
- [ ] 10. 页面取值路径是否正确（如 `resp.data.data` 与 `resp.data` 区分）
- [ ] 11. 错误提示来源定位（后端返回、拦截器处理、页面自行抛错）
- [ ] 12. 最后回归：相同接口在 Postman/Apifox 是否可用，用于隔离前后端问题

输出排查结论时，按固定格式：

```markdown
## 联调排查结果
- 问题定位：
- 根因说明：
- 修复动作：
- 回归结果：
```

## 架构说明输出模板

用户要求讲解架构时，按以下结构输出：

```markdown
## 项目结构
- ...

## 接口定义方式
- ...

## 请求发送链路
- 页面 -> dao -> request -> interceptor -> UI反馈

## 组件使用风格
- ...

## 函数/分层结构
- 页面层 / API层 / 工具层 / Store层 / 类型层

## 改进建议（可选）
- ...
```

## 实施约束

- 新增 API 方法优先放在 `src/api/dao.ts`，再由页面调用
- 业务接口维护在 `src/types/*.d.ts`，并与 API 载荷对齐
- 页面组件中不直接调用 axios
- 复用现有 Element Plus 表单/表格/弹窗模式
- 优先做最小化、局部化修改，保持当前命名与风格一致
- 尽量补充必要注释，尤其在复杂逻辑、数据转换、边界处理处
- 数据处理函数必须在注释中给出输入/输出数据示例（可用简短 JSON）

数据处理函数注释示例：

```ts
/**
 * 将后端分页数据转换为表格数据
 * 输入示例:
 * {
 *   "pageNum": 1,
 *   "pageSize": 10,
 *   "total": 25,
 *   "list": [{ "id": "u1", "username": "tom" }]
 * }
 * 输出示例:
 * {
 *   "total": 25,
 *   "rows": [{ "id": "u1", "name": "tom" }]
 * }
 */
```

## 当前项目特别说明

- 当前以全局类型声明为主，而非每文件单独导入类型
- 路由守卫会先检查本地持久化用户信息，再放行非登录注册路由
- 部分类型文件存在拼写和定义瑕疵，修复时注意兼容
- 现有代码混用真实接口与图表 mock 接口，需保持边界清晰
