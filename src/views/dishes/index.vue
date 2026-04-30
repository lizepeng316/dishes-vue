<script setup lang="ts">
import {ref , reactive ,nextTick} from "vue";
import {getDishesList,addDishes,updateDishes,deleteDishes} from "@/api/dishes";
import type {DishesSearchParam,Dishes,Ingredients} from "@/types";
import {getByType} from "@/api/dao";
import {ElMessage, type UploadProps, type UploadUserFile} from "element-plus";
import {userTokenStore} from "@/stores/userTokenStore";

const base_url = import.meta.env.VITE_APP_BASE_API

const queryFormRef = ref()
const queryForm = reactive<DishesSearchParam>({
  name: '',
})

const pageNum = ref(1)
const pageSize = ref(1)
const total = ref(0)
const dishesList = ref<Dishes[]>([])

const listDishes = (pager = 1) => {
  pageNum.value = pager
  getDishesList(pageNum.value, pageSize.value,queryForm).then(resp => {
    total.value = resp.total
    dishesList.value = resp.rows
  }).catch(e=> {
    console.log(e)
  })
}

const reset = () => {
  queryFormRef.value.resetFields()
  listDishes()
}

const mainList = ref<Ingredients[]>([])
const minorList = ref<Ingredients[]>([])
const seasoningList = ref<Ingredients[]>([])

const listIngredients = async () => {
  mainList.value = await getByType('1')
  minorList.value = await getByType('2')
  seasoningList.value = await getByType('3')
}

const title = ref('添加菜品')
const dialogFormVisible = ref(false)
const dishesFormRef = ref()
const dishesForm = ref<Dishes>({
  name:'',
  url: '',
  main: '',
  mainNum: 100,
  minor: '',
  minorNum: 50,
  seasoning: '',
  seasoningNum: 10,
  remark: ''
})
const dishesFormRules = {
  name: [
    { required: true, message: '请输入菜品名称', trigger: 'blur' }
  ],
  url: [
    { required: true, message: '请上传菜品图片', trigger: 'blur' }
  ],
  main: [
    { required: true, message: '请选择主要食材', trigger: 'change' }
  ],
  mainNum: [
    { required: true, message: '请输入主要食材份量', trigger: 'blur' }
  ],
  minor: [
    { required: true, message: '请选择辅助食材', trigger: 'change' }
  ],
  minorNum: [
    { required: true, message: '请输入辅助食材份量', trigger: 'blur' }
  ],
  seasoning: [
    { required: true, message: '请选择配料食材', trigger: 'change' }
  ],
  seasoningNum: [
    { required: true, message: '请输入配料食材份量', trigger: 'blur' }
  ],
  remark: [
    { required: true, message: '请输入备注信息', trigger: 'blur' }
  ]
}

const fileList = ref<UploadUserFile[]>([])
const limit = ref(1)
/* 上传成功 */
const onSuccess : UploadProps['onSuccess'] = (res,file,fileList) => {
  dishesForm.value.url = res.data
  dishesFormRef.value.validateField('url')
}
/* 移除文件 */
const onRemove : UploadProps['onRemove'] = (file,files) => {
  dishesForm.value.url = ''
  fileList.value = []
  dishesFormRef.value.validateField('url')
}
/* 文件超出限制 */
const onExceed: UploadProps['onExceed'] = (file,files) => {
  ElMessage.warning(`只能上传${limit.value}张图片`)
}
/* 上传之前 */
const beforeUpload: UploadProps['beforeUpload'] = (rawFile) => {
  let isPNG = rawFile.type === 'image/jpeg'
  let isJPG = rawFile.type === 'image/jpeg'
  let is1MB = rawFile.size / 1024 / 1024 > 1
  if (!isPNG && !isJPG) {
    ElMessage.error('食材图片仅允许 JPG 或者 PNG')
    return false
  }
  if (is1MB) {
    ElMessage.error('食材图片不允许超过 1MB!')
    return false
  }
  return true
}

const handleAdd = () => {
  title.value='添加菜品'
  dialogFormVisible.value=true
  nextTick(()=>{
    dishesForm.value = {
      name:'',
      url: '',
      main: '',
      mainNum: 100,
      minor: '',
      minorNum: 50,
      seasoning: '',
      seasoningNum: 10,
      remark: ''
    }
  })
  fileList.value = []
  dishesFormRef.value.resetFeilds()
}

const confirm =  () => {
  dishesFormRef.value.validate(async(valid:boolean)=>{
    if (valid) {
      if (!dishesForm.value.id) {
        await addDishes(dishesForm.value)
        pageNum.value = 1
      } else {
        await updateDishes(dishesForm.value)
      }
      ElMessage.success('操作成功')
      dialogFormVisible.value = false
      setTimeout(()=>{listDishes(pageNum.value)},600)
    }
  })
}

listDishes()
listIngredients()
</script>
<template>
  <div class="app-container">
    <el-dialog
        :close-on-click-modal = false
        :title="title"
        v-model="dialogFormVisible"
        :rules="dishesFormRules"
    >
      <el-form
        ref="dishesFormRef"
        :model="dishesForm"
        :rules="dishesFormRules"
        label-width="80"
      >
        <el-form-item label="菜品名称" prop="name">
          <el-input v-model="dishesForm.name" placeholder="请输入菜品名称"/>
        </el-form-item>
        <el-form-item label="食材图片" prop="url">
            <el-upload
                :headers="{Authorization:userTokenStore().JWT}"
                class="upload-demo"
                :action="base_url+'/dishes-service/upload/image'"
                :limit="limit"
                :on-remove="onRemove"
                :file-list="fileList"
                :on-exceed="onExceed"
                :before-upload="beforeUpload"
                :on-success="onSuccess"
                list-type="picture"
            >
            <el-button plain type="primary">点击上传</el-button>
              <template #tip>
                <div class="el-upload__tip">只能上传 jpg/png 文件，且不超过 2MB</div>
              </template>
          </el-upload>
        </el-form-item>
        <div style="display: flex;justify-content: space-between;align-content: center">
          <el-form-item label="主要食材" prop="main">
            <el-select
                v-model="dishesForm.main"
                placeholder="请选择主要食材"
                clearable
                style="width: 180px;"
            >
              <el-option
                v-for="item in mainList"
                :key="item.id"
                :label="item.name"
                :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="份量" prop="mainNum">
            <el-input-number v-model="dishesForm.mainNum" placeholder="请输入主要食材份量" :max="1000" :step="1"/>
          </el-form-item>
        </div>
        <div style="display: flex;justify-content: space-between;align-content: center">
          <el-form-item label="辅助食材" prop="minor">
            <el-select
                v-model="dishesForm.minor"
                placeholder="请选择辅助食材"
                clearable
                style="width: 180px;"
            >
              <el-option
                v-for="item in minorList"
                :key="item.id"
                :label="item.name"
                :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="份量" prop="minorNum">
            <el-input-number v-model="dishesForm.minorNum" placeholder="请输入辅助食材份量" :max="1000" :step="1"/>
          </el-form-item>
        </div>
        <div style="display: flex;justify-content: space-between;align-content: center">
          <el-form-item label="配料食材" prop="seasoning">
            <el-select
                v-model="dishesForm.seasoning"
                placeholder="请选择配料食材"
                clearable
                style="width: 180px;"
            >
              <el-option
                v-for="item in seasoningList"
                :key="item.id"
                :label="item.name"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="份量" prop="seasoningNum">
            <el-input-number v-model="dishesForm.seasoningNum" placeholder="请输入配料食材份量" :max="1000" :step="1"/>
          </el-form-item>
        </div>
        <el-form-item label="备注" prop="remark">
          <el-input type="textarea" v-model="dishesForm.remark" placeholder="请输入备注信息"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button plain type="primary" @click="dialogFormVisible = false">取消</el-button>
        <el-button plain type="primary" @click="confirm">保存</el-button>
      </template>
    </el-dialog>
    <el-form
      ref="queryFormRef"
      :model="queryForm"
      inline>
      <el-form-item label="菜品名称" prop="name">
        <el-input v-model="queryForm.name" placeholder="请输入菜品名称"/>
      </el-form-item>
      <el-form-item>
        <el-button plain type="primary" icon="Search" @click="listDishes()">搜索</el-button>
        <el-button plain type="info" icon="Refresh" @click="reset">重置</el-button>
        <el-button plain type="success" icon="Plus" @click="handleAdd">添加</el-button>
      </el-form-item>
    </el-form>
    <el-table
      :data="dishesList"
      stripe
      style="width: 100%;margin-bottom: 15px">
      <el-table-column label="菜品ID" prop="id" align="center" />
      <el-table-column label="菜品名称" prop="name" align="center" />
      <el-table-column label="主要食材" prop="mainName" align="center" />
      <el-table-column label="辅助食材" prop="minorName" align="center" />
      <el-table-column label="配料" prop="seasoningName" align="center" />
      <el-table-column label="食材图片" align="center">
        <template #default="{row}">
          <el-image
            style="width: 32px; height: 32px"
            :src="base_url + row.url"
            :preview-src-list="[base_url + row.url]"
            preview-teleported
          />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" align="center" />
      <el-table-column label="操作" align="center" width="200">
        <template #default="{row}" >
          <el-button plain type="primary" icon="Edit" >修改</el-button>
          <el-button plain type="danger" icon="Delete" >删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      :current-page="pageNum"
      :page-sizes="[1,5,10, 20, 50, 100]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @current-change="listDishes"
      @size-change="listDishes()"
    />
  </div>
</template>
<style scoped>

</style>