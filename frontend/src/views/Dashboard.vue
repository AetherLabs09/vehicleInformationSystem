<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409EFF">
              <el-icon size="30"><Van /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.vehicleCount }}</div>
              <div class="stat-label">在库车辆</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67C23A">
              <el-icon size="30"><ShoppingCart /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.orderCount }}</div>
              <div class="stat-label">本月成交</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #E6A23C">
              <el-icon size="30"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.customerCount }}</div>
              <div class="stat-label">意向客户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #F56C6C">
              <el-icon size="30"><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ formatMoney(stats.revenue) }}</div>
              <div class="stat-label">本月营收</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="16">
        <el-card>
          <template #header>
            <span>月度销售趋势</span>
          </template>
          <div ref="salesChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>库存状态分布</span>
          </template>
          <div ref="inventoryChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>热销车型排行</span>
          </template>
          <el-table :data="topModels" style="width: 100%">
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="brand_name" label="品牌" />
            <el-table-column prop="model_name" label="车型" />
            <el-table-column prop="sales_count" label="销量" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>销售顾问业绩</span>
          </template>
          <el-table :data="topConsultants" style="width: 100%">
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="real_name" label="姓名" />
            <el-table-column prop="department" label="部门" />
            <el-table-column prop="sales_count" label="成交数" />
            <el-table-column label="成交额">
              <template #default="{ row }">
                {{ formatMoney(row.total_amount) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import api from '@/api'

const salesChartRef = ref()
const inventoryChartRef = ref()

const stats = ref({
  vehicleCount: 0,
  orderCount: 0,
  customerCount: 0,
  revenue: 0
})

const topModels = ref([])
const topConsultants = ref([])

const formatMoney = (value) => {
  if (!value) return '¥0'
  return '¥' + Number(value).toLocaleString()
}

const initSalesChart = (data) => {
  const chart = echarts.init(salesChartRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: data.map(item => item.month + '月')
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: value => (value / 10000).toFixed(0) + '万'
      }
    },
    series: [
      {
        name: '销售额',
        type: 'line',
        smooth: true,
        data: data.map(item => item.revenue || 0),
        areaStyle: { opacity: 0.3 },
        itemStyle: { color: '#409EFF' }
      }
    ]
  })
}

const initInventoryChart = (data) => {
  const chart = echarts.init(inventoryChartRef.value)
  const statusMap = {
    'in_stock': '在库',
    'on_display': '展厅',
    'reserved': '已预订',
    'sold': '已售出'
  }
  chart.setOption({
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        data: data.map(item => ({
          name: statusMap[item.status] || item.status,
          value: item.count
        })),
        label: {
          show: true,
          formatter: '{b}: {c}'
        }
      }
    ]
  })
}

const loadDashboardData = async () => {
  try {
    const [inventoryRes, salesRes, modelsRes, consultantsRes, monthlyRes] = await Promise.all([
      api.get('/reports/inventory-summary'),
      api.get('/reports/sales-summary'),
      api.get('/reports/sales-by-model?limit=5'),
      api.get('/reports/sales-by-consultant'),
      api.get('/reports/monthly-revenue')
    ])

    const inStock = inventoryRes.summary.find(s => s.status === 'in_stock')
    stats.value.vehicleCount = inStock ? inStock.count : 0
    stats.value.orderCount = salesRes.totalSales.count || 0
    stats.value.revenue = salesRes.totalSales.total_amount || 0

    topModels.value = modelsRes
    topConsultants.value = consultantsRes

    initInventoryChart(inventoryRes.summary)
    initSalesChart(monthlyRes)
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>

<style scoped>
.stat-card {
  cursor: pointer;
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin-top: 5px;
}
</style>
