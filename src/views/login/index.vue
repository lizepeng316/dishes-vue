<script setup lang="ts">
import {ref, reactive} from "vue"
import type {LoginUser, Code, TokenInfo} from "@/types"
import {getCode, login} from "@/api/login"
import type {FormRules} from "element-plus";
import {useRoute, useRouter} from "vue-router"
import {userTokenStore} from "@/stores/userTokenStore";

const tokenStore = userTokenStore()

const route = useRoute()
const router = useRouter()

/* 登录表单 ref model rules */
const loginFormRef = ref()
const loginForm = reactive<LoginUser>({
  username: '',
  password: '',
  uuid: '',
  code: '',
})
const loginFormRules = reactive<FormRules>({
  username: [{required: true, message: "请输入用户名"}],
  password: [{required: true, message: "请输入密码"}],
  code: [{required: true, message: "请输入验证码"}],
})

/* 验证码接口返回值的 codeUrl */
const codeUrl = ref('')
/* 获取验证码 */
const fetchCode = () => {
  getCode().then(res => {
    codeUrl.value = res.codeUrl
    loginForm.uuid = res.uuid
  }).catch(e => {
    console.log(e)
  })
}

const confirm = () => {
  loginFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try{
        const tokenInfo = await login(loginForm)
        tokenStore.setToken(tokenInfo)
        router.push(router.query.dest ? router.query.dest : '/')
      } catch (e){
        fetchCode()
      }
    }
  })
}

const cancel = () => {
  loginFormRef.value.resetFields()
  fetchCode()
}

fetchCode()
</script>

<template>
  <el-card class="login-card">
    <el-form
      ref="loginFormRef"
      :model="loginForm"
      :rules="loginFormRules"
      label-width="65">
      <el-form-item label="用户名" prop="username">
        <el-input v-model="loginForm.username" placeholder="请输入用户名" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input type="password" v-model="loginForm.password" placeholder="请输入密码" />
      </el-form-item>
      <el-row :gutter="15">
        <el-col :span="16">
          <el-form-item label="验证码" prop="code">
            <el-input v-model="loginForm.code" placeholder="请输入验证码" @keyup.enter="confirm" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-image :src="codeUrl" @click="fetchCode"/>
        </el-col>
      </el-row>
      <el-form-item>
        <el-button plain type="primary" @click="confirm">登录</el-button>
        <el-button plain type="info" @click="cancel">取消</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<style scoped>
.login-card {
  width: 400px;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}
</style>