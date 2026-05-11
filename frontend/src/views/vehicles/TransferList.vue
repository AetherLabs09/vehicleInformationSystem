<template>
  <div class="transfer-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>车辆调拨管理</span>
          <el-button type="primary" @click="handleTransfer">发起调拨</el-button>
        </div>
      </template>

      <el-table :data="records" style="width: 100%">
        <el-table-column prop="vin" label="车架号" width="180" />
        <el-table-column prop="from_department" label="调出部门" width="120" />
        <el-table-column prop="to_department" label="调入部门" width="120" />
        <el-table-column prop="transfer_type" label="调拨类型" width="100" />
        <el-table-column prop="operator_name" label="操作人" width="100" />
        <el-table-column prop="remark" label="备注" />
        <el-table-column prop="created_at" label="调拨时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="车辆调拨" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="选择车辆" prop="vehicle_id">
          <el-select v-model="form.vehicle_id" placeholder="请选择车辆" filterable style="width: 100%">
            <el-option v-for="v in availableVehicles" :key="v.id" :label="`${v.vin} - ${v.model_name}`" :value="v.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="调出部门" prop="from_department">
          <el-input v-model="form.from_department" />
        </el-form-item>
        <el-form-item label="调入部门" prop="to_department">
          <el-input v-model="form.to_department" />
        </el-form-item>
        <el-form-item label="调拨类型" prop="transfer_type">
          <el-select v-model="form.transfer_type" style="width: 100%">
            <el-option label="入库" value="入库" />
            <el-option label="调拨" value="调拨" />
            <el-option label="移库" value="移库" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">确认调拨</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import api from '@/api'

const records = ref([])
const availableVehicles = ref([])
const dialogVisible = ref(false)
const formRef = ref()

const form = reactive({
  vehicle_id: null,
  from_department: '',
  to_department: '',
  transfer_type: '调拨',
  remark: ''
})

const rules = {
  vehicle_id: [{ required: true, message: '请选择车辆', trigger: 'change' }],
  from_department: [{ required: true, message: '请输入调出部门', trigger: 'blur' }],
  to_department: [{ required: true, message: '请输入调入部门', trigger: 'blur' }],
  transfer_type: [{ required: true, message: '请选择调拨类型', trigger: 'change' }]
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString()
}

const loadRecords = async () => {
  try {
    records.value = await api.get('/vehicles/transfer/records')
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

const handleTransfer = () => {
  Object.assign(form, { vehicle_id: null, from_department: '', to_department: '', transfer_type: '调拨', remark: '' })
  dialogVisible.value = true
}

const handleSave = async () => {
  await formRef.value.validate()
  try {
    await api.post('/vehicles/transfer', form)
    ElMessage.success('调拨成功')
    dialogVisible.value = false
    loadRecords()
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadRecords()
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
