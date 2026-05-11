<template>
  <div class="showroom-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>展厅车辆管理</span>
          <el-button type="primary" @click="handleAddToShowroom">上架展厅</el-button>
        </div>
      </template>

      <el-table :data="showroomVehicles" style="width: 100%">
        <el-table-column prop="vin" label="车架号" width="180" />
        <el-table-column prop="brand_name" label="品牌" width="100" />
        <el-table-column prop="series_name" label="车系" width="120" />
        <el-table-column prop="model_name" label="车型" width="150" />
        <el-table-column prop="color" label="颜色" width="80" />
        <el-table-column prop="showroom_location" label="展厅位置" width="120" />
        <el-table-column prop="display_date" label="上架日期" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'on_display' ? 'success' : 'info'">
              {{ row.status === 'on_display' ? '展示中' : '已下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button v-if="row.status === 'on_display'" size="small" type="warning" @click="handleRemoveFromShowroom(row)">
              下架回库
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="上架展厅" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="选择车辆" prop="vehicle_id">
          <el-select v-model="form.vehicle_id" placeholder="请选择车辆" filterable style="width: 100%">
            <el-option v-for="v in availableVehicles" :key="v.id" :label="`${v.vin} - ${v.model_name}`" :value="v.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="展厅位置" prop="showroom_location">
          <el-input v-model="form.showroom_location" placeholder="如: A区1号展位" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">确认上架</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const showroomVehicles = ref([])
const availableVehicles = ref([])
const dialogVisible = ref(false)
const formRef = ref()

const form = reactive({
  vehicle_id: null,
  showroom_location: ''
})

const rules = {
  vehicle_id: [{ required: true, message: '请选择车辆', trigger: 'change' }],
  showroom_location: [{ required: true, message: '请输入展厅位置', trigger: 'blur' }]
}

const loadShowroomVehicles = async () => {
  try {
    showroomVehicles.value = await api.get('/vehicles/showroom/list')
  } catch (error) {
    console.error(error)
  }
}

const loadAvailableVehicles = async () => {
  try {
    const res = await api.get('/vehicles', { params: { status: 'in_stock', pageSize: 1000 } })
    availableVehicles.value = res.list
  } catch (error) {
    console.error(error)
  }
}

const handleAddToShowroom = () => {
  Object.assign(form, { vehicle_id: null, showroom_location: '' })
  dialogVisible.value = true
}

const handleSave = async () => {
  await formRef.value.validate()
  try {
    await api.post('/vehicles/showroom/add', form)
    ElMessage.success('上架成功')
    dialogVisible.value = false
    loadShowroomVehicles()
    loadAvailableVehicles()
  } catch (error) {
    console.error(error)
  }
}

const handleRemoveFromShowroom = async (row) => {
  await ElMessageBox.confirm('确定要将该车辆下架回库吗？', '提示', { type: 'warning' })
  try {
    await api.post(`/vehicles/showroom/remove/${row.vehicle_id}`)
    ElMessage.success('下架成功')
    loadShowroomVehicles()
    loadAvailableVehicles()
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadShowroomVehicles()
  loadAvailableVehicles()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
