<template>
  <div class="report-list">
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>销售统计</span>
              <el-date-picker v-model="salesDateRange" type="daterange" start-placeholder="开始日期" end-placeholder="结束日期" @change="loadSalesSummary" />
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="成交数量">{{ salesSummary.count || 0 }} 辆</el-descriptions-item>
            <el-descriptions-item label="成交金额">{{ formatMoney(salesSummary.total_amount) }}</el-descriptions-item>
          </el-descriptions>
          <div ref="salesChartRef" style="height: 300px; margin-top: 20px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>库存统计</span>
          </template>
          <div ref="inventoryChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>热销车型排行 TOP 10</span>
          </template>
          <el-table :data="topModels" style="width: 100%">
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="brand_name" label="品牌" />
            <el-table-column prop="model_name" label="车型" />
            <el-table-column prop="sales_count" label="销量" />
            <el-table-column label="销售额">
              <template #default="{ row }">
                {{ formatMoney(row.total_amount) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>销售顾问业绩排行</span>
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

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>客户来源统计</span>
          </template>
          <div ref="customerSourceChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>售后营收统计</span>
          </template>
          <div ref="maintenanceChartRef" style="height: 300px"></div>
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
const customerSourceChartRef = ref()
const maintenanceChartRef = ref()

const salesDateRange = ref([])
const salesSummary = ref({})
const topModels = ref([])
const topConsultants = ref([])

const formatMoney = (value) => {
  if (!value) return '¥0'
  return '¥' + Number(value).toLocaleString()
}

const loadSalesSummary = async () => {
  const params = {}
  if (salesDateRange.value && salesDateRange.value.length === 2) {
    params.start_date = salesDateRange.value[0].toISOString().split('T')[0]
    params.end_date = salesDateRange.value[1].toISOString().split('T')[0]
  }
  try {
    const res = await api.get('/reports/sales-summary', { params })
    salesSummary.value = res.totalSales
    initSalesChart(res.salesByPaymentType)
  } catch (error) {
    console.error(error)
  }
}

const loadTopModels = async () => {
  try {
    topModels.value = await api.get('/reports/sales-by-model?limit=10')
  } catch (error) {
    console.error(error)
  }
}

const loadTopConsultants = async () => {
  try {
    topConsultants.value = await api.get('/reports/sales-by-consultant')
  } catch (error) {
    console.error(error)
  }
}

const loadInventorySummary = async () => {
  try {
    const res = await api.get('/reports/inventory-summary')
    initInventoryChart(res.summary)
  } catch (error) {
    console.error(error)
  }
}

const loadCustomerStats = async () => {
  try {
    const res = await api.get('/reports/customer-stats')
    initCustomerSourceChart(res.sourceStats)
  } catch (error) {
    console.error(error)
  }
}

const loadMaintenanceRevenue = async () => {
  try {
    const res = await api.get('/reports/maintenance-revenue')
    initMaintenanceChart(res)
  } catch (error) {
    console.error(error)
  }
}

const initSalesChart = (data) => {
  const chart = echarts.init(salesChartRef.value)
  chart.setOption({
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: data.map(item => ({
        name: item.payment_type === 'full' ? '全款' : '分期',
        value: item.count
      })),
      label: { show: true, formatter: '{b}: {c}辆' }
    }]
  })
}

const initInventoryChart = (data) => {
  const chart = echarts.init(inventoryChartRef.value)
  const statusMap = { 'in_stock': '在库', 'on_display': '展厅', 'reserved': '已预订', 'sold': '已售出' }
  chart.setOption({
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: data.map(item => ({
        name: statusMap[item.status] || item.status,
        value: item.count
      })),
      label: { show: true, formatter: '{b}: {c}辆' }
    }]
  })
}

const initCustomerSourceChart = (data) => {
  const chart = echarts.init(customerSourceChartRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: data.map(item => item.source) },
    yAxis: { type: 'value' },
    series: [{
      type: 'bar',
      data: data.map(item => item.count),
      itemStyle: { color: '#409EFF' }
    }]
  })
}

const initMaintenanceChart = (data) => {
  const chart = echarts.init(maintenanceChartRef.value)
  const typeMap = { 'maintenance': '保养', 'repair': '维修', 'inspection': '检测' }
  chart.setOption({
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: data.map(item => ({
        name: typeMap[item.type] || item.type,
        value: item.total_cost
      })),
      label: { show: true, formatter: '{b}: ¥{c}' }
    }]
  })
}

onMounted(() => {
  loadSalesSummary()
  loadTopModels()
  loadTopConsultants()
  loadInventorySummary()
  loadCustomerStats()
  loadMaintenanceRevenue()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
