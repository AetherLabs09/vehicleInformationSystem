<template>
  <div class="customer-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>客户信息管理</span>
          <el-button type="primary" @click="handleAdd">新增客户</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="姓名/电话" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="客户类型">
          <el-select v-model="searchForm.customer_type" placeholder="全部" clearable>
            <el-option v-for="item in customerTypes" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option v-for="item in customerStatuses" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="customers" style="width: 100%">
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="customer_type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getCustomerTypeColor(row.customer_type)">{{ getCustomerTypeLabel(row.customer_type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="intention_model" label="意向车型" width="150" />
        <el-table-column prop="source" label="来源" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sales_name" label="销售顾问" width="100" />
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleFollow(row)">跟进</el-button>
            <el-button size="small" @click="handleEdit(row)">编辑</el-button>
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
        @size-change="loadCustomers"
        @current-change="loadCustomers"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑客户' : '新增客户'" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="电话" prop="phone">
              <el-input v-model="form.phone" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="客户类型">
              <el-select v-model="form.customer_type" style="width: 100%">
                <el-option v-for="item in customerTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%">
                <el-option v-for="item in customerStatuses" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="意向车型">
          <el-input v-model="form.intention_model" />
        </el-form-item>
        <el-row>
          <el-col :span="12">
            <el-form-item label="预算范围">
              <el-input v-model="form.budget_range" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="来源">
              <el-input v-model="form.source" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="销售顾问">
          <el-select v-model="form.sales_id" placeholder="请选择" clearable style="width: 100%">
            <el-option v-for="user in salesUsers" :key="user.id" :label="user.real_name" :value="user.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="form.tags" placeholder="多个标签用逗号分隔" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.address" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="followDialogVisible" title="跟进记录" width="800px">
      <div style="margin-bottom: 15px">
        <el-button type="primary" @click="handleAddFollow">添加跟进</el-button>
      </div>
      <el-timeline>
        <el-timeline-item v-for="record in followRecords" :key="record.id" :timestamp="formatDate(record.created_at)" placement="top">
          <el-card>
            <p><strong>跟进方式:</strong> {{ record.follow_type }}</p>
            <p><strong>跟进内容:</strong> {{ record.content }}</p>
            <p v-if="record.next_follow_date"><strong>下次跟进:</strong> {{ record.next_follow_date }}</p>
            <p v-if="record.result"><strong>跟进结果:</strong> {{ record.result }}</p>
            <p><strong>跟进人:</strong> {{ record.sales_name }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>

    <el-dialog v-model="followFormDialogVisible" title="添加跟进记录" width="500px">
      <el-form :model="followForm" :rules="followRules" ref="followFormRef" label-width="80px">
        <el-form-item label="跟进方式" prop="follow_type">
          <el-select v-model="followForm.follow_type" style="width: 100%">
            <el-option label="电话" value="电话" />
            <el-option label="微信" value="微信" />
            <el-option label="到店" value="到店" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="跟进内容" prop="content">
          <el-input v-model="followForm.content" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="下次跟进">
          <el-date-picker v-model="followForm.next_follow_date" type="date" style="width: 100%" />
        </el-form-item>
        <el-form-item label="跟进结果">
          <el-input v-model="followForm.result" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="followFormDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveFollow">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const customers = ref([])
const salesUsers = ref([])
const followRecords = ref([])
const customerTypes = ref([])
const customerStatuses = ref([])

const dialogVisible = ref(false)
const followDialogVisible = ref(false)
const followFormDialogVisible = ref(false)
const formRef = ref()
const followFormRef = ref()

const currentCustomerId = ref(null)

const searchForm = reactive({ keyword: '', customer_type: '', status: '' })
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const form = reactive({
  id: null, name: '', phone: '', customer_type: 'potential', intention_model: '',
  budget_range: '', source: '', tags: '', status: 'following', sales_id: null, address: ''
})

const followForm = reactive({
  customer_id: null, follow_type: '', content: '', next_follow_date: '', result: ''
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入电话', trigger: 'blur' }]
}

const followRules = {
  follow_type: [{ required: true, message: '请选择跟进方式', trigger: 'change' }],
  content: [{ required: true, message: '请输入跟进内容', trigger: 'blur' }]
}

const getCustomerTypeLabel = (type) => {
  const item = customerTypes.value.find(t => t.value === type)
  return item ? item.label : type
}

const getCustomerTypeColor = (type) => {
  const map = { 'potential': 'info', 'intention': 'warning', 'purchased': 'success' }
  return map[type] || 'info'
}

const getStatusLabel = (status) => {
  const item = customerStatuses.value.find(s => s.value === status)
  return item ? item.label : status
}

const getStatusColor = (status) => {
  const map = { 'following': 'primary', 'negotiating': 'warning', 'purchased': 'success', 'lost': 'danger' }
  return map[status] || 'info'
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString()
}

const loadOptions = async () => {
  customerTypes.value = await api.get('/settings/customer-types')
  customerStatuses.value = await api.get('/settings/customer-statuses')
}

const loadCustomers = async () => {
  try {
    const res = await api.get('/customers', { params: { ...searchForm, ...pagination } })
    customers.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error(error)
  }
}

const loadSalesUsers = async () => {
  try {
    const res = await api.get('/users', { params: { role: 'sales', pageSize: 100 } })
    salesUsers.value = res.list
  } catch (error) {
    console.error(error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadCustomers()
}

const handleReset = () => {
  Object.assign(searchForm, { keyword: '', customer_type: '', status: '' })
  handleSearch()
}

const handleAdd = () => {
  Object.assign(form, {
    id: null, name: '', phone: '', customer_type: 'potential', intention_model: '',
    budget_range: '', source: '', tags: '', status: 'following', sales_id: null, address: ''
  })
  dialogVisible.value = true
}

const handleEdit = async (row) => {
  const detail = await api.get(`/customers/${row.id}`)
  Object.assign(form, detail)
  dialogVisible.value = true
}

const handleSave = async () => {
  await formRef.value.validate()
  try {
    if (form.id) {
      await api.put(`/customers/${form.id}`, form)
    } else {
      await api.post('/customers', form)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadCustomers()
  } catch (error) {
    console.error(error)
  }
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm('确定要删除该客户吗？', '提示', { type: 'warning' })
  try {
    await api.delete(`/customers/${row.id}`)
    ElMessage.success('删除成功')
    loadCustomers()
  } catch (error) {
    console.error(error)
  }
}

const handleFollow = async (row) => {
  currentCustomerId.value = row.id
  followRecords.value = await api.get(`/customers/${row.id}/follow-records`)
  followDialogVisible.value = true
}

const handleAddFollow = () => {
  Object.assign(followForm, { customer_id: currentCustomerId.value, follow_type: '', content: '', next_follow_date: '', result: '' })
  followFormDialogVisible.value = true
}

const handleSaveFollow = async () => {
  await followFormRef.value.validate()
  try {
    await api.post(`/customers/${currentCustomerId.value}/follow-records`, followForm)
    ElMessage.success('添加成功')
    followFormDialogVisible.value = false
    followRecords.value = await api.get(`/customers/${currentCustomerId.value}/follow-records`)
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadOptions()
  loadCustomers()
  loadSalesUsers()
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
