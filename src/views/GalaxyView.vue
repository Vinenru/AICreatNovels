<template>
  <div class="galaxy-view">
    <GalaxyBackground />
    <div class="galaxy-content">
      <div class="logo-container">
        <img src="@/assets/logo2.png" alt="未来笔触" class="logo" />
        <h1 class="title">未来笔触</h1>
      </div>
      <p class="subtitle">探索无限的创作可能</p>
      <el-button type="primary" size="large" @click="goToHome">
        进入首页
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import GalaxyBackground from '@/components/GalaxyBackground.vue'

const router = useRouter()

const goToHome = () => {
  router.push('/home')
}
</script>

<style scoped>
.galaxy-view {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.galaxy-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  text-align: center;
  z-index: 1;
  padding: var(--spacing-lg);
}

.logo-container {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.logo {
  height: 60px;
  width: auto;
  filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.5));
}

.title {
  font-size: 3rem;
  font-weight: 700;
  background: linear-gradient(135deg, #ffffff, #c7d2fe);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  text-shadow: 0 0 30px rgba(99, 102, 241, 0.5);
}

.subtitle {
  font-size: 1.25rem;
  margin-bottom: var(--spacing-xl);
  opacity: 0.9;
}

.el-button {
  padding: 12px 32px;
  font-size: 1.1rem;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, var(--primary-color), var(--primary-hover));
  border: none;
  box-shadow: 0 4px 20px rgba(99, 102, 241, 0.4);
  transition: all var(--transition-base);
}

.el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 25px rgba(99, 102, 241, 0.6);
}

@media (max-width: 768px) {
  .title {
    font-size: 2rem;
  }
  
  .subtitle {
    font-size: 1rem;
  }
  
  .logo {
    height: 50px;
  }
}
</style>