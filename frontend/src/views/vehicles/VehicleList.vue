<template>
  <div class="vehicle-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>车辆档案管理</span>
          <el-button type="primary" @click="handleAdd">新增车辆</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="车架号/发动机号" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="vehicles" style="width: 100%">
        <el-table-column prop="vin" label="车架号" width="180" />
        <el-table-column prop="brand_name" label="品牌" width="100" />
        <el-table-column prop="series_name" label="车系" width="120" />
        <el-table-column prop="model_name" label="车型" width="150" />
        <el-table-column prop="color" label="颜色" width="80" />
        <el-table-column prop="purchase_price" label="进价" width="100">
          <template #default="{ row }">
            {{ row.purchase_price ? '¥' + row.purchase_price.toLocaleString() : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="sale_price" label="售价" width="100">
          <template #default="{ row }">
            {{ row.sale_price ? '¥' + row.sale_price.toLocaleString() : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="位置" width="100" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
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
        @size-change="loadVehicles"
        @current-change="loadVehicles"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑车辆' : '新增车辆'" width="700px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="车架号" prop="vin">
              <el-input v-model="form.vin" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发动机号">
              <el-input v-model="form.engine_no" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="车型" prop="model_id">
          <el-cascader
            v-model="form.modelPath"
            :options="modelOptions"
            :props="{ value: 'id', label: 'name', children: 'children' }"
            style="width: 100%"
            @change="handleModelChange"
          />
        </el-form-item>
        <el-row>
          <el-col :span="12">
            <el-form-item label="外观颜色">
              <el-input v-model="form.color" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="内饰颜色">
              <el-input v-model="form.interior_color" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="进价">
              <el-input v-model="form.purchase_price" type="number" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="售价">
              <el-input v-model="form.sale_price" type="number" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="存放位置">
              <el-input v-model="form.location" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入库日期">
              <el-date-picker v-model="form.warehouse_date" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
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

const vehicles = ref([])
const modelOptions = ref([])
const statusOptions = ref([])

const dialogVisible = ref(false)
const formRef = ref()

const searchForm = reactive({ keyword: '', status: '' })
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const form = reactive({
  id: null, vin: '', engine_no: '', model_id: null, modelPath: [],
  color: '', interior_color: '', purchase_price: null, sale_price: null,
  location: '', warehouse_date: ''
})

const rules = {
  vin: [{ required: true, message: '请输入车架号', trigger: 'blur' }],
  model_id: [{ required: true, message: '请选择车型', trigger: 'change' }]
}

const getStatusType = (status) => {
  const map = { 'in_stock': 'success', 'on_display': 'warning', 'reserved': 'info', 'sold': 'danger' }
  return map[status] || 'info'
}

const getStatusLabel = (status) => {
  const map = { 'in_stock': '在库', 'on_display': '展厅', 'reserved': '已预订', 'sold': '已售出' }
  return map[status] || status
}

const loadStatusOptions = async () => {
  statusOptions.value = await api.get('/settings/vehicle-statuses')
}

const loadVehicles = async () => {
  try {
    const res = await api.get('/vehicles', { params: { ...searchForm, ...pagination } })
    vehicles.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error(error)
  }
}

const loadModelOptions = async () => {
  try {
    const brands = await api.get('/brands')
    const options = []
    for (const brand of brands) {
      const series = await api.get(`/brands/${brand.id}/series`)
      const brandNode = { id: brand.id, name: brand.name, children: [] }
      for (const s of series) {
        const models = await api.get(`/brands/series/${s.id}/models`)
        const seriesNode = { id: s.id, name: s.name, children: models.map(m => ({ id: m.id, name: m.name })) }
        brandNode.children.push(seriesNode)
      }
      options.push(brandNode)
    }
    modelOptions.value = options
  } catch (error) {
    console.error(error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadVehicles()
}

const handleReset = () => {
  Object.assign(searchForm, { keyword: '', status: '' })
  handleSearch()
}

const handleModelChange = (val) => {
  form.model_id = val && val.length === 3 ? val[2] : null
}

const handleAdd = () => {
  Object.assign(form, {
    id: null, vin: '', engine_no: '', model_id: null, modelPath: [],
    color: '', interior_color: '', purchase_price: null, sale_price: null,
    location: '', warehouse_date: ''
  })
  dialogVisible.value = true
}

const handleEdit = async (row) => {
  const detail = await api.get(`/vehicles/${row.id}`)
  Object.assign(form, detail)
  dialogVisible.value = true
}

const handleSave = async () => {
  await formRef.value.validate()
  try {
    if (form.id) {
      await api.put(`/vehicles/${form.id}`, form)
    } else {
      await api.post('/vehicles', form)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadVehicles()
  } catch (error) {
    console.error(error)
  }
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm('确定要删除该车辆吗？', '提示', { type: 'warning' })
  try {
    await api.delete(`/vehicles/${row.id}`)
    ElMessage.success('删除成功')
    loadVehicles()
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadStatusOptions()
  loadVehicles()
  loadModelOptions()
})
</script>

<style scoped>
.search-form {
  margin-bottom: 20px;
}
</style>
