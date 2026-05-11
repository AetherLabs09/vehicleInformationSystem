<template>
  <div class="order-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>销售订单管理</span>
          <el-button type="primary" @click="handleAdd">新增订单</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="订单号/客户姓名" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option v-for="item in orderStatuses" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="orders" style="width: 100%">
        <el-table-column prop="order_no" label="订单号" width="180" />
        <el-table-column prop="customer_name" label="客户" width="100" />
        <el-table-column prop="customer_phone" label="电话" width="120" />
        <el-table-column prop="vin" label="车架号" width="180" />
        <el-table-column prop="model_name" label="车型" width="150" />
        <el-table-column prop="final_price" label="成交价" width="120">
          <template #default="{ row }">
            {{ row.final_price ? '¥' + row.final_price.toLocaleString() : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="payment_type" label="付款方式" width="100">
          <template #default="{ row }">
            {{ row.payment_type === 'full' ? '全款' : '分期' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sales_name" label="销售顾问" width="100" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleEdit(row)">详情</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadOrders"
        @current-change="loadOrders"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '订单详情' : '新增订单'" width="700px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="客户" prop="customer_id">
              <el-select v-model="form.customer_id" placeholder="请选择客户" filterable style="width: 100%">
                <el-option v-for="c in customers" :key="c.id" :label="`${c.name} - ${c.phone}`" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车辆" prop="vehicle_id">
              <el-select v-model="form.vehicle_id" placeholder="请选择车辆" filterable style="width: 100%">
                <el-option v-for="v in availableVehicles" :key="v.id" :label="`${v.vin} - ${v.model_name}`" :value="v.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="售价" prop="sale_price">
              <el-input v-model="form.sale_price" type="number" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优惠">
              <el-input v-model="form.discount" type="number" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="成交价">
              <el-input v-model="form.final_price" type="number" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="付款方式">
              <el-select v-model="form.payment_type" style="width: 100%">
                <el-option label="全款" value="full" />
                <el-option label="分期" value="loan" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-if="form.payment_type === 'loan'">
          <el-col :span="8">
            <el-form-item label="首付">
              <el-input v-model="form.down_payment" type="number" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="贷款金额">
              <el-input v-model="form.loan_amount" type="number" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="分期期数">
              <el-input v-model="form.loan_period" type="number" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option v-for="item in orderStatuses" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const orders = ref([])
const customers = ref([])
const availableVehicles = ref([])
const orderStatuses = ref([])

const dialogVisible = ref(false)
const formRef = ref()

const searchForm = reactive({ keyword: '', status: '' })
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const form = reactive({
  id: null, customer_id: null, vehicle_id: null, sale_price: null, discount: 0,
  final_price: null, payment_type: 'full', down_payment: null, loan_amount: null,
  loan_period: null, status: 'pending', remark: ''
})

const rules = {
  customer_id: [{ required: true, message: '请选择客户', trigger: 'change' }],
  vehicle_id: [{ required: true, message: '请选择车辆', trigger: 'change' }],
  sale_price: [{ required: true, message: '请输入售价', trigger: 'blur' }]
}

const getStatusLabel = (status) => {
  const item = orderStatuses.value.find(s => s.value === status)
  return item ? item.label : status
}

const getStatusColor = (status) => {
  const map = { 'pending': 'info', 'confirmed': 'warning', 'completed': 'success', 'cancelled': 'danger' }
  return map[status] || 'info'
}

const loadOrderStatuses = async () => {
  orderStatuses.value = await api.get('/settings/order-statuses')
}

const loadOrders = async () => {
  try {
    const res = await api.get('/orders', { params: { ...searchForm, ...pagination } })
    orders.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error(error)
  }
}

const loadCustomers = async () => {
  try {
    const res = await api.get('/customers', { params: { pageSize: 1000 } })
    customers.value = res.list
  } catch (error) {
    console.error(error)
  }
}

const loadAvailableVehicles = async () => {
  try {
    const res = await api.get('/vehicles', { params: { pageSize: 1000 } })
    availableVehicles.value = res.list.filter(v => v.status !== 'sold')
  } catch (error) {
    console.error(error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadOrders()
}

const handleReset = () => {
  Object.assign(searchForm, { keyword: '', status: '' })
  handleSearch()
}

const handleAdd = () => {
  Object.assign(form, {
    id: null, customer_id: null, vehicle_id: null, sale_price: null, discount: 0,
    final_price: null, payment_type: 'full', down_payment: null, loan_amount: null,
    loan_period: null, status: 'pending', remark: ''
  })
  dialogVisible.value = true
}

const handleEdit = async (row) => {
  const detail = await api.get(`/orders/${row.id}`)
  Object.assign(form, detail)
  dialogVisible.value = true
}

const handleSave = async () => {
  await formRef.value.validate()
  try {
    if (form.id) {
      await api.put(`/orders/${form.id}`, form)
    } else {
      await api.post('/orders', form)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadOrders()
    loadAvailableVehicles()
  } catch (error) {
    console.error(error)
  }
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm('确定要删除该订单吗？', '提示', { type: 'warning' })
  try {
    await api.delete(`/orders/${row.id}`)
    ElMessage.success('删除成功')
    loadOrders()
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadOrderStatuses()
  loadOrders()
  loadCustomers()
  loadAvailableVehicles()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}
</style>
