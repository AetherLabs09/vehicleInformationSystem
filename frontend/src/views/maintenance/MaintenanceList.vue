<template>
  <div class="maintenance-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>售后维修保养管理</span>
          <el-button type="primary" @click="handleAdd">新增工单</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="车架号/客户姓名" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="searchForm.type" placeholder="全部" clearable>
            <el-option v-for="item in maintenanceTypes" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="records" style="width: 100%">
        <el-table-column prop="vin" label="车架号" width="180" />
        <el-table-column prop="model_name" label="车型" width="150" />
        <el-table-column prop="customer_name" label="客户" width="100" />
        <el-table-column prop="type" label="类型" width="80">
          <template #default="{ row }">
            <el-tag :type="row.type === 'maintenance' ? 'success' : row.type === 'repair' ? 'danger' : 'info'">
              {{ row.type === 'maintenance' ? '保养' : row.type === 'repair' ? '维修' : '检测' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="items" label="项目" />
        <el-table-column prop="cost" label="费用" width="100">
          <template #default="{ row }">
            {{ row.cost ? '¥' + row.cost.toLocaleString() : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'completed' ? 'success' : 'warning'">
              {{ row.status === 'completed' ? '已完成' : '进行中' }}
            </el-tag>
          </template>
        </el-table-column>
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
        @size-change="loadRecords"
        @current-change="loadRecords"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '工单详情' : '新增工单'" width="700px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="车辆" prop="vehicle_id">
              <el-select v-model="form.vehicle_id" placeholder="请选择车辆" filterable style="width: 100%">
                <el-option v-for="v in vehicles" :key="v.id" :label="`${v.vin} - ${v.model_name}`" :value="v.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户">
              <el-select v-model="form.customer_id" placeholder="请选择客户" filterable clearable style="width: 100%">
                <el-option v-for="c in customers" :key="c.id" :label="`${c.name} - ${c.phone}`" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="类型" prop="type">
              <el-select v-model="form.type" style="width: 100%">
                <el-option v-for="item in maintenanceTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="费用">
              <el-input v-model="form.cost" type="number" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="维修项目">
          <el-input v-model="form.items" placeholder="多个项目用逗号分隔" />
        </el-form-item>
        <el-form-item label="故障描述">
          <el-input v-model="form.fault_description" type="textarea" :rows="3" />
        </el-form-item>
        <el-row>
          <el-col :span="12">
            <el-form-item label="进厂日期">
              <el-date-picker v-model="form.start_date" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%">
                <el-option label="进行中" value="in_progress" />
                <el-option label="已完成" value="completed" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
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

const records = ref([])
const vehicles = ref([])
const customers = ref([])
const maintenanceTypes = ref([])

const dialogVisible = ref(false)
const formRef = ref()

const searchForm = reactive({ keyword: '', type: '' })
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const form = reactive({
  id: null, vehicle_id: null, customer_id: null, type: 'maintenance',
  items: '', fault_description: '', cost: null, start_date: '',
  status: 'in_progress', remark: ''
})

const rules = {
  vehicle_id: [{ required: true, message: '请选择车辆', trigger: 'change' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }]
}

const loadMaintenanceTypes = async () => {
  maintenanceTypes.value = await api.get('/settings/maintenance-types')
}

const loadRecords = async () => {
  try {
    const res = await api.get('/maintenance', { params: { ...searchForm, ...pagination } })
    records.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error(error)
  }
}

const loadVehicles = async () => {
  try {
    const res = await api.get('/vehicles', { params: { pageSize: 1000 } })
    vehicles.value = res.list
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

const handleSearch = () => {
  pagination.page = 1
  loadRecords()
}

const handleReset = () => {
  Object.assign(searchForm, { keyword: '', type: '' })
  handleSearch()
}

const handleAdd = () => {
  Object.assign(form, {
    id: null, vehicle_id: null, customer_id: null, type: 'maintenance',
    items: '', fault_description: '', cost: null, start_date: '',
    status: 'in_progress', remark: ''
  })
  dialogVisible.value = true
}

const handleEdit = async (row) => {
  const detail = await api.get(`/maintenance/${row.id}`)
  Object.assign(form, detail)
  dialogVisible.value = true
}

const handleSave = async () => {
  await formRef.value.validate()
  try {
    if (form.id) {
      await api.put(`/maintenance/${form.id}`, form)
    } else {
      await api.post('/maintenance', form)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadRecords()
  } catch (error) {
    console.error(error)
  }
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm('确定要删除该工单吗？', '提示', { type: 'warning' })
  try {
    await api.delete(`/maintenance/${row.id}`)
    ElMessage.success('删除成功')
    loadRecords()
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadMaintenanceTypes()
  loadRecords()
  loadVehicles()
  loadCustomers()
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
