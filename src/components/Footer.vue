<template>
  <el-footer class="footer">
    <div class="footer-content">
      <p>&copy; 2025 AI小说创作平台. 保留所有权利.</p>
      <div class="footer-links">
        <a href="#" @click.prevent="showAbout">关于我们</a>
        <a href="#" @click.prevent="showTerms">服务条款</a>
        <a href="#" @click.prevent="showPrivacy">隐私政策</a>
      </div>
    </div>
  </el-footer>
</template>

<script setup>
import { ElMessage } from 'element-plus'

const showAbout = () => {
  ElMessage.info('AI小说创作平台 - 让创意无限延伸')
}

const showTerms = () => {
  ElMessage.info('请遵守服务条款，文明创作')
}

const showPrivacy = () => {
  ElMessage.info('我们重视您的隐私安全')
}
</script>

<style scoped>
.footer {
  background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-tertiary) 100%);
  padding: var(--spacing-xl) var(--spacing-lg);
  text-align: center;
  margin-top: auto;
  border-top: 1px solid var(--border-color);
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
}

.footer-content p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 14px;
}

.footer-links {
  margin-top: var(--spacing-md);
  display: flex;
  justify-content: center;
  gap: var(--spacing-lg);
  flex-wrap: wrap;
}

.footer-links a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
  position: relative;
}

.footer-links a::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 2px;
  background: var(--primary-color);
  transition: all var(--transition-base);
  transform: translateX(-50%);
}

.footer-links a:hover {
  color: var(--primary-color);
  background-color: var(--bg-secondary);
}

.footer-links a:hover::before {
  width: 80%;
}
</style>