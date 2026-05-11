<template>
  <div class="brand-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>品牌车型管理</span>
          <el-button type="primary" @click="handleAddBrand">新增品牌</el-button>
        </div>
      </template>
      
      <el-table :data="brands" style="width: 100%" row-key="id">
        <el-table-column prop="name" label="品牌名称" width="200" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300">
          <template #default="{ row }">
            <el-button size="small" @click="handleAddSeries(row)">添加车系</el-button>
            <el-button size="small" @click="handleEditBrand(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDeleteBrand(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="brandDialogVisible" :title="brandForm.id ? '编辑品牌' : '新增品牌'" width="500px">
      <el-form :model="brandForm" :rules="brandRules" ref="brandFormRef" label-width="80px">
        <el-form-item label="品牌名称" prop="name">
          <el-input v-model="brandForm.name" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="brandForm.description" type="textarea" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="brandForm.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="brandDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveBrand">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="seriesDialogVisible" title="车系管理" width="900px">
      <div style="margin-bottom: 15px">
        <el-button type="primary" @click="handleAddSeriesItem">添加车系</el-button>
      </div>
      <el-table :data="seriesList" style="width: 100%">
        <el-table-column prop="name" label="车系名称" />
        <el-table-column prop="description" label="描述" />
        <el-table-column label="操作" width="250">
          <template #default="{ row }">
            <el-button size="small" @click="handleAddModel(row)">添加车型</el-button>
            <el-button size="small" @click="handleEditSeries(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDeleteSeries(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="seriesFormDialogVisible" :title="seriesForm.id ? '编辑车系' : '新增车系'" width="500px">
      <el-form :model="seriesForm" :rules="seriesRules" ref="seriesFormRef" label-width="80px">
        <el-form-item label="车系名称" prop="name">
          <el-input v-model="seriesForm.name" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="seriesForm.description" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="seriesFormDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveSeries">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="modelDialogVisible" title="车型管理" width="1000px">
      <div style="margin-bottom: 15px">
        <el-button type="primary" @click="handleAddModelItem">添加车型</el-button>
      </div>
      <el-table :data="modelList" style="width: 100%">
        <el-table-column prop="name" label="车型名称" />
        <el-table-column prop="year" label="年款" width="80" />
        <el-table-column prop="engine_type" label="发动机" width="100" />
        <el-table-column prop="transmission" label="变速箱" width="100" />
        <el-table-column prop="guide_price" label="指导价" width="100">
          <template #default="{ row }">
            {{ row.guide_price ? '¥' + row.guide_price + '万' : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button size="small" @click="handleEditModel(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDeleteModel(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="modelFormDialogVisible" :title="modelForm.id ? '编辑车型' : '新增车型'" width="600px">
      <el-form :model="modelForm" :rules="modelRules" ref="modelFormRef" label-width="80px">
        <el-form-item label="车型名称" prop="name">
          <el-input v-model="modelForm.name" />
        </el-form-item>
        <el-row>
          <el-col :span="12">
            <el-form-item label="年款">
              <el-input v-model="modelForm.year" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="指导价">
              <el-input v-model="modelForm.guide_price" type="number" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="发动机">
              <el-input v-model="modelForm.engine_type" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="变速箱">
              <el-input v-model="modelForm.transmission" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="燃料类型">
              <el-input v-model="modelForm.fuel_type" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="座位数">
              <el-input v-model="modelForm.seat_count" type="number" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="描述">
          <el-input v-model="modelForm.description" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="modelFormDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveModel">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const brands = ref([])
const seriesList = ref([])
const modelList = ref([])

const brandDialogVisible = ref(false)
const seriesDialogVisible = ref(false)
const seriesFormDialogVisible = ref(false)
const modelDialogVisible = ref(false)
const modelFormDialogVisible = ref(false)

const brandFormRef = ref()
const seriesFormRef = ref()
const modelFormRef = ref()

const currentBrand = ref(null)
const currentSeries = ref(null)

const brandForm = reactive({ id: null, name: '', description: '', status: 1 })
const seriesForm = reactive({ id: null, name: '', description: '' })
const modelForm = reactive({
  id: null, name: '', year: '', engine_type: '', transmission: '',
  fuel_type: '', seat_count: null, guide_price: null, description: ''
})

const brandRules = { name: [{ required: true, message: '请输入品牌名称', trigger: 'blur' }] }
const seriesRules = { name: [{ required: true, message: '请输入车系名称', trigger: 'blur' }] }
const modelRules = { name: [{ required: true, message: '请输入车型名称', trigger: 'blur' }] }

const loadBrands = async () => {
  try {
    brands.value = await api.get('/brands')
  } catch (error) {
    console.error(error)
  }
}

const handleAddBrand = () => {
  Object.assign(brandForm, { id: null, name: '', description: '', status: 1 })
  brandDialogVisible.value = true
}

const handleEditBrand = (row) => {
  Object.assign(brandForm, row)
  brandDialogVisible.value = true
}

const handleSaveBrand = async () => {
  await brandFormRef.value.validate()
  try {
    if (brandForm.id) {
      await api.put(`/brands/${brandForm.id}`, brandForm)
    } else {
      await api.post('/brands', brandForm)
    }
    ElMessage.success('保存成功')
    brandDialogVisible.value = false
    loadBrands()
  } catch (error) {
    console.error(error)
  }
}

const handleDeleteBrand = async (row) => {
  await ElMessageBox.confirm('确定要删除该品牌吗？', '提示', { type: 'warning' })
  try {
    await api.delete(`/brands/${row.id}`)
    ElMessage.success('删除成功')
    loadBrands()
  } catch (error) {
    console.error(error)
  }
}

const handleAddSeries = async (row) => {
  currentBrand.value = row
  seriesList.value = await api.get(`/brands/${row.id}/series`)
  seriesDialogVisible.value = true
}

const handleAddSeriesItem = () => {
  Object.assign(seriesForm, { id: null, name: '', description: '' })
  seriesFormDialogVisible.value = true
}

const handleEditSeries = (row) => {
  Object.assign(seriesForm, row)
  seriesFormDialogVisible.value = true
}

const handleSaveSeries = async () => {
  await seriesFormRef.value.validate()
  try {
    if (seriesForm.id) {
      await api.put(`/brands/series/${seriesForm.id}`, seriesForm)
    } else {
      await api.post(`/brands/${currentBrand.value.id}/series`, seriesForm)
    }
    ElMessage.success('保存成功')
    seriesFormDialogVisible.value = false
    seriesList.value = await api.get(`/brands/${currentBrand.value.id}/series`)
  } catch (error) {
    console.error(error)
  }
}

const handleDeleteSeries = async (row) => {
  await ElMessageBox.confirm('确定要删除该车系吗？', '提示', { type: 'warning' })
  try {
    await api.delete(`/brands/series/${row.id}`)
    ElMessage.success('删除成功')
    seriesList.value = await api.get(`/brands/${currentBrand.value.id}/series`)
  } catch (error) {
    console.error(error)
  }
}

const handleAddModel = async (row) => {
  currentSeries.value = row
  modelList.value = await api.get(`/brands/series/${row.id}/models`)
  modelDialogVisible.value = true
}

const handleAddModelItem = () => {
  Object.assign(modelForm, {
    id: null, name: '', year: '', engine_type: '', transmission: '',
    fuel_type: '', seat_count: null, guide_price: null, description: ''
  })
  modelFormDialogVisible.value = true
}

const handleEditModel = (row) => {
  Object.assign(modelForm, row)
  modelFormDialogVisible.value = true
}

const handleSaveModel = async () => {
  await modelFormRef.value.validate()
  try {
    if (modelForm.id) {
      await api.put(`/brands/models/${modelForm.id}`, modelForm)
    } else {
      await api.post(`/brands/series/${currentSeries.value.id}/models`, modelForm)
    }
    ElMessage.success('保存成功')
    modelFormDialogVisible.value = false
    modelList.value = await api.get(`/brands/series/${currentSeries.value.id}/models`)
  } catch (error) {
    console.error(error)
  }
}

const handleDeleteModel = async (row) => {
  await ElMessageBox.confirm('确定要删除该车型吗？', '提示', { type: 'warning' })
  try {
    await api.delete(`/brands/models/${row.id}`)
    ElMessage.success('删除成功')
    modelList.value = await api.get(`/brands/series/${currentSeries.value.id}/models`)
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadBrands()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
