<script setup lang="ts">
import {getByType} from "@/api/dao";
import type {Dishes, DishesSearchParam, Ingredients, Cart, OrderItem, OrderForm} from "@/types";
import {ref, watch} from "vue";
import {getDishesList} from "@/api/dishes";
import {getCartList,saveOrUpdate,deleteCart} from "@/api/cart";
import {ElMessage} from "element-plus";
import {createOrder} from "@/api/order";
//查村出三种食材列表
const base_url = import.meta.env.VITE_APP_BASE_API
const mainList = ref<Ingredients[]>([]);
const minorList = ref<Ingredients[]>([]);
const seasoningList = ref<Ingredients[]>([]);
const getIngredientsLists = async () => {
  mainList.value = await getByType('1')
  minorList.value = await getByType('2')
  seasoningList.value = await getByType('3')
  console.log(mainList.value)
  console.log(minorList.value)
  console.log(seasoningList.value)
}
getIngredientsLists();

const queryFormRef = ref();
const pageNum = ref(1);
const pageSize = ref(5);
const total = ref(0);
const dishesList= ref<Dishes[]> ([]);
const queryFormData = ref<DishesSearchParam>({
  main: '',
  minor: '',
  seasoning: '',
});

const listDishes=(page=1) =>{
  getDishesList(page,pageSize.value,queryFormData.value).then(res => {
    dishesList.value = res.rows
    total.value = res.total
    console.log(dishesList.value)
  }).catch( e =>{
    console.log(e);
  })
}
const cartList = ref<Cart[]>([])
const listCart =  () => {
  getCartList().then(res => {
    cartList.value = res
  })
}
const cartNumChange = async (row: Cart) => {
  try {
    await saveOrUpdate(row)
    ElMessage.success('修改成功')
  }catch {
    listCart()
  }
}

const addToCart = async (dishes: Dishes) => {
  let cart = cartList.value.find(item => item.dishesId == dishes.id)
  if(cart) {
    cart.count++
  } else {
    cart = {
      dishesId: dishes.id,
      dishesName: dishes.name,
      count: 1
    }
  }
  await saveOrUpdate(cart)
  ElMessage.success('添加成功')
  listCart()
}

const deleteDishes = async (id: number) => {
  try {
    await deleteCart([id])
    cartList.value = cartList.value.filter(item => item.dishesId != id)
    ElMessage.success('删除成功')
  } catch (e) {
    listCart()
  }
}

const prepareTime = ref('')
const disableDate = (time:Date) => {
  return time < new Date()
}
const selectedCartList = ref<Cart[]>( [])

const handleSelectedDishes = (cartList: Cart[]) => {
  selectedCartList.value = cartList
}
const confirm = async () => {
  let orderItems = selectedCartList.value.map(item => {
    let orderItem:OrderItem = {
      dishesId: item.dishesId,
      dishesNum: item.count
    }
    return orderItem
  })
  let orderForm:OrderForm = {
    prepareTime: prepareTime.value,
    itemList: orderItems
  }

  await createOrder(orderForm)

  let  dishesIds = selectedCartList.value.map(item => item.dishesId as  number)
  await deleteCart(dishesIds)

  cartList.value = cartList.value.filter(item => !dishesIds.includes(item.dishesId as  number))

  ElMessage.success('下单成功')
}

listCart()
listDishes()
watch(queryFormData, (v1,v2) => {
  listDishes()
})
// 重置表单
const reset =() =>{
  queryFormRef.value.resetFields();
}


</script>
<template>
  <el-card >
    <el-table
      :data="cartList"
      stripe
      @selection-change="handleSelectedDishes"
      style="width: 100%;margin-bottom: 15px">
      <el-table-column type="selection" align="center"/>
      <el-table-column label="菜品Id" prop="dishesId" align="center"/>
      <el-table-column label="菜品名称" prop="dishesName" align="center"/>
      <el-table-column label="数量" align="center">
        <template #default="{row}" >
          <el-input-number
              v-model="row.count"
              :step="1"
              :min="1"
              :max="10"
              @change="cartNumChange(row)"/>
        </template>
      </el-table-column>
      <el-table-column label="删除" align="center">
        <template #default="{row}" >
          <el-button plain type="danger" circle icon="Delete" @click="deleteDishes(row.dishesId)"/>
        </template>
      </el-table-column>
    </el-table>
    <div style="display: flex;justify-content: flex-end;align-items: center">
      <el-date-picker
        type="date"
        value-format="YYYY-MM-DD"
        v-model="prepareTime"
        placeholder="请选择预约时间"
        :disabled-date="disableDate"
        />
      <el-divider direction="vertical"/>
      <el-button type="primary" icon="Plus" @click="confirm" :disabled="!prepareTime || selectedCartList.length == 0">预制</el-button>
    </div>
    <el-form inline ref="queryFormRef" :model="queryFormData" label-width="80px" size="small">
      <!--        选择主料-->
      <el-form-item label="主料" label-width="80px" size="large" style="width: 200px">
        <el-select v-model="queryFormData.main" placeholder="请选择主料">
          <el-option v-for="item in mainList" :key="item.id" :label="item.name" :value="item.id"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="配料" size="large" style="width: 200px">
        <el-select v-model="queryFormData.minor" placeholder="请选择配料料" size="large" style="width: 200px">
          <el-option v-for="item in minorList" :key="item.id" :label="item.name" :value="item.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="调料"  size="large" style="width: 200px">
        <el-select v-model="queryFormData.seasoning" placeholder="请选择调料" size="large" style="width: 80px">
          <el-option v-for="item in seasoningList" :key="item.id" :label="item.name" :value="item.id"></el-option>
        </el-select>
      </el-form-item>
      <!--        操作-->
      <el-form-item>
        <el-button plain type="primary" size="large" @click="listDishes">查询</el-button>
        <el-button plain @click="reset"  size="large">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row :gutter="15">
      <el-col
          :span="6"
          v-for="dishes in dishesList"
          :key="dishes.id">
        <el-card :body-style="{ padding: '0px' }" style="margin-bottom: 15px">
          <el-image :src="base_url + dishes.url"
                    :preview-src-list="[base_url + dishes.url]"
                    preview-teleported
                    style="width: 100%;display: block; height: 218px"
          />
          <div style="padding: 14px;">
            <div class="dishes">
              <span>{{dishes.name }}</span>
              <el-button type="text" @click="addToCart(dishes)">加入预制订单</el-button>
            </div>
            <div class="ingredients">
              <span>{{ dishes.mainName }}</span>
            </div>
            <div class="ingredients">
              <span>{{ dishes.minorName }}</span>
            </div>
            <div class="ingredients">
              <span>{{ dishes.seasoningName }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-pagination
        background
        layout= "total, sizes, prev, pager, next, jumper"
        :total="total"
        v-model:current-page="pageNum"
        :page-sizes="[1, 5, 10]"
        v-model:page-size= "pageSize"
        @current-change= "listDishes"
        @size-change="() => listDishes(1)"
    />

  </el-card >
</template>
<style scoped>
.dishes {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 13px;
  color: #1B1B1B;
  line-height: 1.4;
  height: 20px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  font-weight: bold;
  white-space: nowrap;
}

.ingredients {
  margin-top: 5px;
  font-size: 12px;
  color: #999;
}
</style>