<template>
  <div class="parts-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>配件库存管理</span>
          <el-button type="primary" @click="handleAdd">新增配件</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="配件编号/名称" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="全部" clearable>
            <el-option v-for="item in categories" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button type="warning" @click="showLowStock">库存预警</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="parts" style="width: 100%">
        <el-table-column prop="part_no" label="配件编号" width="120" />
        <el-table-column prop="name" label="配件名称" width="150" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="stock" label="库存" width="80">
          <template #default="{ row }">
            <span :style="{ color: row.stock <= row.min_stock ? 'red' : 'inherit' }">{{ row.stock }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sale_price" label="售价" width="100">
          <template #default="{ row }">
            {{ row.sale_price ? '¥' + row.sale_price : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="location" label="存放位置" width="100" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleStockIn(row)">入库</el-button>
            <el-button size="small" @click="handleStockOut(row)">出库</el-button>
            <el-button size="small" @click="handleEdit(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadParts"
        @current-change="loadParts"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑配件' : '新增配件'" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="配件编号" prop="part_no">
              <el-input v-model="form.part_no" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配件名称" prop="name">
              <el-input v-model="form.name" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="分类">
              <el-select v-model="form.category" style="width: 100%">
                <el-option v-for="item in categories" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌">
              <el-input v-model="form.brand" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="规格">
              <el-input v-model="form.specification" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位">
              <el-input v-model="form.unit" />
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
            <el-form-item label="库存">
              <el-input v-model="form.stock" type="number" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最低库存">
              <el-input v-model="form.min_stock" type="number" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="存放位置">
          <el-input v-model="form.location" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="stockDialogVisible" :title="stockType === 'in' ? '配件入库' : '配件出库'" width="400px">
      <el-form :model="stockForm" ref="stockFormRef" label-width="80px">
        <el-form-item label="配件">
          <el-input :value="currentPart?.name" disabled />
        </el-form-item>
        <el-form-item label="当前库存">
          <el-input :value="currentPart?.stock" disabled />
        </el-form-item>
        <el-form-item label="数量" prop="quantity">
          <el-input v-model="stockForm.quantity" type="number" />
        </el-form-item>
        <el-form-item v-if="stockType === 'out'" label="备注">
          <el-input v-model="stockForm.remark" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveStock">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="lowStockDialogVisible" title="库存预警" width="600px">
      <el-table :data="lowStockParts" style="width: 100%">
        <el-table-column prop="part_no" label="配件编号" width="120" />
        <el-table-column prop="name" label="配件名称" />
        <el-table-column prop="stock" label="当前库存" width="100">
          <template #default="{ row }">
            <span style="color: red">{{ row.stock }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="min_stock" label="最低库存" width="100" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import api from '@/api'

const parts = ref([])
const categories = ref([])
const lowStockParts = ref([])
const currentPart = ref(null)

const dialogVisible = ref(false)
const stockDialogVisible = ref(false)
const lowStockDialogVisible = ref(false)
const stockType = ref('in')

const formRef = ref()
const stockFormRef = ref()

const searchForm = reactive({ keyword: '', category: '' })
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const form = reactive({
  id: null, part_no: '', name: '', category: '', brand: '', specification: '',
  unit: '个', purchase_price: null, sale_price: null, stock: 0, min_stock: 5, location: ''
})

const stockForm = reactive({ quantity: null, remark: '' })

const rules = {
  part_no: [{ required: true, message: '请输入配件编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入配件名称', trigger: 'blur' }]
}

const loadCategories = async () => {
  categories.value = await api.get('/settings/part-categories')
}

const loadParts = async () => {
  try {
    const res = await api.get('/parts', { params: { ...searchForm, ...pagination } })
    parts.value = res.list
    pagination.total = res.total
  } catch (error) {
    console.error(error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadParts()
}

const handleAdd = () => {
  Object.assign(form, {
    id: null, part_no: '', name: '', category: '', brand: '', specification: '',
    unit: '个', purchase_price: null, sale_price: null, stock: 0, min_stock: 5, location: ''
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSave = async () => {
  await formRef.value.validate()
  try {
    if (form.id) {
      await api.put(`/parts/${form.id}`, form)
    } else {
      await api.post('/parts', form)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadParts()
  } catch (error) {
    console.error(error)
  }
}

const handleStockIn = (row) => {
  currentPart.value = row
  stockType.value = 'in'
  Object.assign(stockForm, { quantity: null, remark: '' })
  stockDialogVisible.value = true
}

const handleStockOut = (row) => {
  currentPart.value = row
  stockType.value = 'out'
  Object.assign(stockForm, { quantity: null, remark: '' })
  stockDialogVisible.value = true
}

const handleSaveStock = async () => {
  if (!stockForm.quantity || stockForm.quantity <= 0) {
    return ElMessage.warning('请输入有效数量')
  }
  try {
    if (stockType.value === 'in') {
      await api.post('/parts/stock-in', { part_id: currentPart.value.id, quantity: stockForm.quantity })
    } else {
      await api.post('/parts/stock-out', { part_id: currentPart.value.id, quantity: stockForm.quantity, remark: stockForm.remark })
    }
    ElMessage.success('操作成功')
    stockDialogVisible.value = false
    loadParts()
  } catch (error) {
    console.error(error)
  }
}

const showLowStock = async () => {
  lowStockParts.value = await api.get('/parts/low-stock/list')
  lowStockDialogVisible.value = true
}

onMounted(() => {
  loadCategories()
  loadParts()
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
