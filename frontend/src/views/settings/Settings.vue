<template>
  <div class="settings">
    <el-card>
      <template #header>
        <span>系统设置</span>
      </template>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="操作日志" name="logs">
          <el-form :inline="true" :model="logSearchForm" class="search-form">
            <el-form-item label="时间范围">
              <el-date-picker v-model="logSearchForm.dateRange" type="daterange" start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadLogs">搜索</el-button>
            </el-form-item>
          </el-form>
          <el-table :data="logs" style="width: 100%">
            <el-table-column prop="username" label="用户" width="100" />
            <el-table-column prop="module" label="模块" width="100" />
            <el-table-column prop="action" label="操作" width="100" />
            <el-table-column prop="detail" label="详情" />
            <el-table-column prop="ip" label="IP" width="130" />
            <el-table-column prop="created_at" label="时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.created_at) }}
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            v-model:current-page="logPagination.page"
            v-model:page-size="logPagination.pageSize"
            :total="logPagination.total"
            :page-sizes="[20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="loadLogs"
            @current-change="loadLogs"
            style="margin-top: 20px; justify-content: flex-end"
          />
        </el-tab-pane>
        <el-tab-pane label="基础配置" name="config">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="系统名称">4S店车辆信息管理系统</el-descriptions-item>
            <el-descriptions-item label="版本号">v1.0.0</el-descriptions-item>
            <el-descriptions-item label="技术栈">Vue3 + Element Plus + Node.js + SQLite</el-descriptions-item>
            <el-descriptions-item label="开发时间">2024年</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '@/api'

const activeTab = ref('logs')
const logs = ref([])

const logSearchForm = reactive({ dateRange: [] })
const logPagination = reactive({ page: 1, pageSize: 20, total: 0 })

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString()
}

const loadLogs = async () => {
  const params = { ...logPagination }
  if (logSearchForm.dateRange && logSearchForm.dateRange.length === 2) {
    params.start_date = logSearchForm.dateRange[0].toISOString().split('T')[0]
    params.end_date = logSearchForm.dateRange[1].toISOString().split('T')[0]
  }
  try {
    const res = await api.get('/settings/operation-logs', { params })
    logs.value = res.list
    logPagination.total = res.total
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  loadLogs()
})
</script>

<style scoped>
.search-form {
  margin-bottom: 20px;
}
</style>
