<script setup lang="ts">
import {nextTick, onMounted, reactive, ref} from 'vue'
import {getIngredientsList, getDictList, addIngredients, updateIngredients, deleteIngredients} from '@/api/dao'
import type { IngredientsSearchParam, Ingredients, Dict } from '@/types'
import {ElMessage, ElMessageBox, type FormRules, type UploadProps, type UploadUserFile} from "element-plus";
import {userTokenStore} from "@/stores/userTokenStore";

const base_url = import.meta.env.VITE_APP_BASE_API

//查询字典列表
const dictList = ref<Dict[]>([])
const listDict = () => {
  getDictList('ingredients').then(resp => {
    dictList.value = resp
  }).catch(e=> {
    console.log(e)
  })
}

const queryFormRef = ref()
const queryForm = reactive<IngredientsSearchParam>({
  name: '',
  type: ''
})
const pageNum = ref(1)
const pageSize = ref(10)

const total = ref(0)
const ingredientsList = ref<Ingredients[]>([])

const listIngredients = (pager = 1) => {
  pageNum.value = pager
  getIngredientsList(queryForm,pageNum.value, pageSize.value).then(resp => {
    total.value = resp.total
    ingredientsList.value = resp.rows
  }).catch(e=> {
    console.log(e)
  })
}

// 重置查询表单
const reset = () => {
  queryFormRef.value.resetFields()
  listIngredients()
}
const title = ref('添加食材')
const dialogFormVisible=ref(false)
const ingredientsFormRef=ref()
const ingredientsForm=ref<Ingredients>({
  name:'',
  type:'',
  url:'',
  remark:''
})
const ingredientsFormRules=ref<FormRules<Ingredients>>({
  name:[{required:true,message:'请输入名称'}],
  type:[{required:true,message:'请输入类型'}],
  url:[{required:true,message:'请输入图片地址'}],
  remark:[{required:true,message:'请输入备注'}]
})
const handleAdd=()=>{
  title.value='添加食材'
  dialogFormVisible.value=true
  nextTick(()=>{
    ingredientsForm.value = {
      name:'',
      type:'',
      url:'',
      remark:''
    }
    fileList.value = []
    ingredientsFormRef.value.resetFeilds()
  })
}
let limit = ref(1)
const fileList = ref<UploadUserFile[]>([])

const handleRemove: UploadProps['onRemove'] = (file, uploadFiles) => {
  ingredientsForm.value.url = ''
  fileList.value = []
}
const handleExceed: UploadProps['onExceed'] = (files, uploadFiles) => {
  ElMessage.warning(
      `最多上传${limit.value}张食材图片`)
}
const handleSuccess: UploadProps['onSuccess'] = (
    response,
    uploadFile
) => {
  ingredientsForm.value.url = response.data
  ingredientsFormRef.value.validateField('url')
}

const beforeUpload: UploadProps['beforeUpload'] = (rawFile) => {
  let isPNG = rawFile.type === 'image/jpeg'
  let isJPG = rawFile.type === 'image/jpeg'
  let is2MB = rawFile.size / 1024 / 1024 > 2
  if (!isPNG && !isJPG) {
    ElMessage.error('食材图片仅允许 JPG 或者 PNG')
    return false
  }
  if (is2MB) {
    ElMessage.error('食材图片不允许超过 2MB!')
    return false
  }
  return true
}

const addOrUpdate = () => {
  ingredientsFormRef.value.validate(async (valid:boolean)=>{
    if (valid) {
      if (ingredientsForm.value.id) {
        // 修改
        await updateIngredients(ingredientsForm.value)
        ElMessage.success('修改食材成功')
      } else {
        // 添加
        await addIngredients(ingredientsForm.value)
        ElMessage.success('添加食材成功')
      }
      setTimeout(()=>{listIngredients()},600)

      dialogFormVisible.value = false
    }
  })
}
const handleUpdate = (row:Ingredients) => {
  ingredientsForm.value = {...row}
  title.value = '修改食材'
  dialogFormVisible.value = true
  fileList.value = [{name: row.url, url: base_url+row.url}]
}

const handDel = (id:number)=>{
  ElMessageBox.confirm(
      '您确定要删除这个菜品嘛？',
      'Warning',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
  ).then(() => {
      deleteIngredients( id).then(resp=>{
        ElMessage.success('删除食材成功')
      })
  }).catch(() => {
        ElMessage({
          type: 'info',
          message: '已取消',
        })
      })
}
//进入组件立即执行
listDict()
listIngredients()
</script>

<template>
  <div class="app-container">
    <el-dialog
    :close-on-click-modal = false
      :title="title"
      v-model="dialogFormVisible"
      :rules="ingredientsFormRules"
      >
      <el-form
      ref="ingredientsFormRef"
      :model="ingredientsForm"
      :rules="ingredientsFormRules"
      label-width="80"
      >
        <el-form-item label="食材名称" prop="name">
          <el-input v-model="ingredientsForm.name" placeholder="请输入食材名称"/>
        </el-form-item>
        <el-form-item label="食材图片" prop="url">
          <el-upload
              :headers="{Authorization:userTokenStore().JWT}"
              class="upload-demo"
              :action="base_url+'/dishes-service/upload/image'"
              :limit="limit"
              :on-remove="handleRemove"
              :file-list="fileList"
              :on-exceed="handleExceed"
              :before-upload="beforeUpload"
              :on-success="handleSuccess"
              list-type="picture"
          >
            <el-button size="small" type="primary">点击上传</el-button>
            <template #tip>
              <div class="el-upload__tip">只能上传 jpg/png 文件，且不超过 2MB</div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="食材类型" prop="type">
          <el-radio-group v-model="ingredientsForm.type">
            <el-radio-button
              v-for="item in dictList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-radio-group>
        </el-form-item>
        <el-form-item label="食材备注" prop="remark">
          <el-input v-model="ingredientsForm.remark" placeholder="请输入食材备注" type="textarea"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取 消</el-button>
          <el-button type="primary" @click="addOrUpdate">确 定</el-button>
        </span>
      </template>
    </el-dialog>
    <!--查询表单-->
    <el-form
      ref="queryFormRef"
      :model="queryForm"
      inline>
      <el-form-item label="食材名称" prop="name">
        <el-input v-model="queryForm.name" placeholder="请输入食材名称"/>
      </el-form-item>
      <el-form-item label="食材类型" prop="type">
        <el-select
          style="width: 180px"
          v-model="queryForm.type"
          placeholder="请选择食材类型"
          clearable>
          <el-option
            v-for="item in dictList"
            :key="item.value"
            :label="item.label"
            :value="item.value"/>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button plain type="primary" icon="Search" @click="listIngredients()">搜索</el-button>
        <el-button plain type="info" icon="Refresh" @click="reset">重置</el-button>
        <el-button plain type="success" icon="Plus" @click="handleAdd">添加</el-button>
      </el-form-item>
    </el-form>

    <!--列表数据-->
    <el-table
      :data="ingredientsList"
      stripe
      style="width: 100%">
      <el-table-column label="食材ID" prop="id" align="center" />
      <el-table-column label="食材名称" prop="name" align="center" />
      <el-table-column label="食材类型" align="center">
        <template #default="{row}">
          <el-tag>{{ dictList.find(dict => dict.value === row.type)?.label }}</el-tag>
        </template>
      </el-table-column>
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
      <el-table-column label="操作" align="center">
        <template #default="{row}">
          <el-button type="primary" plain icon="Edit" @click="handleUpdate(row)">修改</el-button>
          <el-button type="danger" plain icon="Delete" @click="handDel(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!---->
    <el-pagination
      style="margin-top: 15px"
      background
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      v-model:current-page="pageNum"
      v-model:page-size="pageSize"
      :page-sizes="[1,5,10,20,30,40,50]"
      @current-change="listIngredients"
      @size-change="listIngredients()"/>
  </div>
</template>

<style scoped>

</style>