<template>
  <div class="home-container">
    <div class="main-content">
      <!-- 首页横幅模块 -->
      <div class="hero-section">
        <canvas id="particleCanvas"></canvas>
        <h1>AI小说创作平台</h1>
        <p>让创作更智能，让故事更精彩</p>
        <div class="hero-actions">
          <router-link to="/novels" v-if="userStore.isAuthenticated">
            <el-button type="primary" class="scw" size="large">开始创作</el-button>
          </router-link>
          <router-link to="/login" v-else>
            <el-button type="primary" size="large">立即开始</el-button>
          </router-link>
          <router-link to="/ai-assistant" v-if="userStore.isAuthenticated">
            <el-button size="large">AI助手</el-button>
          </router-link>
        </div>
      </div>

      <!-- 平台特色模块 -->
      <div class="features-section">
        <div class="cards-container">
          <div class="feature-card" style="--i: -1">
            <div class="feature-icon">📝</div>
            <h3>智能创作</h3>
            <p>利用AI技术辅助创作，激发无限灵感</p>
          </div>
          <div class="feature-card" style="--i: 0">
            <div class="feature-icon">🤖</div>
            <h3>AI助手</h3>
            <p>集成多种AI功能，助力创作全流程</p>
          </div>
          <div class="feature-card" style="--i: 1">
            <div class="feature-icon">📚</div>
            <h3>丰富素材</h3>
            <p>海量小说资源，为创作提供灵感</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 最近创作模块 -->
    <div class="recent-novels-section" v-if="userStore.isAuthenticated">
      <h2>最近创作</h2>
      <el-card v-if="recentNovels.length === 0">
        <p>
          暂无创作记录，<router-link to="/novels/create"
            >开始创建您的第一本小说</router-link
          >
        </p>
      </el-card>
      <div class="recent-novels-container" v-else>
        <div class="novel-scroll">
          <!-- 小说卡片 -->
          <div
            class="novel-card"
            v-for="novel in novelsWithChapterCount"
            :key="novel.id"
            @click="$router.push(`/novels/${novel.novelId || novel.id}`)"
          >
            <div class="novel-content">
              <el-image
                :src="getNovelCoverUrl(novel)"
                fit="cover"
                class="novel-cover"
                :error="handleImageError"
              />
              <h3 class="novel-title">{{ novel.title }}</h3>
              <p class="novel-meta">章节数: {{ novel.chapterCount || 0 }}</p>
              <p class="novel-meta">状态: {{ getStatusText(novel.status) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useUserStore } from "@/stores/user";
import { useNovelsStore } from "@/stores/novels";
import { useChaptersStore } from "@/stores/chapters";
import { getNovelCover, handleImageError as handleImageErrorUtil } from '@/utils/placeholder';

const userStore = useUserStore();
const novelsStore = useNovelsStore();
const chaptersStore = useChaptersStore();

const recentNovels = ref([]);
const novelsWithChapterCount = ref([]);

const getStatusText = (status) => {
  const statusMap = {
    draft: "草稿",
    published: "已发布",
    completed: "已完成",
    "on-hold": "暂停"
  };
  return statusMap[status] || status || "未知";
};

const getNovelCoverUrl = (novel) => {
  return getNovelCover(novel.coverImage, novel.cover, 200, 267);
};

const handleImageError = (event) => {
  handleImageErrorUtil(event, 200, 267);
};

const initParticles = () => {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  let particles = [];
  const particleCount = 100;
  
  const resizeCanvas = () => {
    const heroSection = document.querySelector('.hero-section');
    if (heroSection) {
      canvas.width = heroSection.offsetWidth;
      canvas.height = heroSection.offsetHeight;
    }
  };
  
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  
  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 1;
      this.speedX = Math.random() * 0.5 - 0.25;
      this.speedY = Math.random() * 0.5 - 0.25;
    }
    
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      
      if (this.x < 0) this.x = canvas.width;
      if (this.x > canvas.width) this.x = 0;
      if (this.y < 0) this.y = canvas.height;
      if (this.y > canvas.height) this.y = 0;
    }
    
    draw() {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
  
  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    
    // 添加粒子间连接线
    const maxDistance = 120; // 最大连接距离
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < maxDistance) {
          // 计算透明度，距离越近越不透明
          const opacity = 1 - (distance / maxDistance);
          
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.3})`; // 白色连接线，最大透明度0.3
          ctx.lineWidth = 0.5; // 线宽
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    
    requestAnimationFrame(animate);
  };
  
  animate();
};

onMounted(async () => {
  initParticles();
  
  if (userStore.isAuthenticated) {
    const result = await novelsStore.fetchNovels({
      limit: 4,
      author: userStore.user?.userId
    });
    if (result.success) {
      recentNovels.value = novelsStore.novels || [];
      
      const novelsWithCount = await Promise.all(
        recentNovels.value.map(async (novel) => {
          try {
            const novelId = novel.novelId || novel.id;
            await chaptersStore.fetchChaptersByNovelId(novelId, { limit: 100 });
            return {
              ...novel,
              chapterCount: chaptersStore.chapters.filter(chapter => chapter.novelId === novelId).length
            };
          } catch (error) {
            console.error('Error fetching chapter count for novel', novelId, error);
            return {
              ...novel,
              chapterCount: 0
            };
          }
        })
      );
      novelsWithChapterCount.value = novelsWithCount;
    }
  }
});
</script>

<style scoped>

.home-container {
  padding: var(--spacing-xl) 0;
  max-width: 1200px;
  margin: 0 auto;
}

/* 主内容容器 - 放置首页横幅和平台特色模块 */
.main-content {
  position: relative;
  margin-top: var(--spacing-2xl);
}

/* 首页横幅模块 - 作为完整背景 */
.hero-section {
  width: 100%;
  text-align: left;
  padding: var(--spacing-2xl) var(--spacing-lg);
  background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
  color: white;
  border-radius: var(--radius-xl);
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-xl);
}

/* 平台特色模块 - 绝对定位在右上角 */
.features-section {
  position: absolute;
  top: -20%;
  right: 20px;
  width: 40%;
  max-width: 500px;
  margin: 0;
  z-index: 10;
  margin-bottom: 0;
  text-align: center;
  padding: var(--spacing-2xl) var(--spacing-lg);
  border-radius: var(--radius-xl);
  background: transparent;
  box-shadow: none;
}

#particleCanvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.hero-section::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0.3;
  z-index: -1;
}



.hero-section h1 {
  font-size: 3em;
  margin-bottom: var(--spacing-md);
  font-weight: 700;
  color: white;
  position: relative;
  z-index: 1;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}



.hero-section p {
  font-size: 1.3em;
  margin-bottom: var(--spacing-xl);
  opacity: 0.95;
  color: white;
  position: relative;
  z-index: 1;
  font-weight: 300;
}

.hero-actions {
  display: flex;
  justify-content: flex-start;
  gap: var(--spacing-md);
  flex-wrap: wrap;
  position: relative;
  z-index: 1;
}

.features-section h2 {
  font-size: 2em;
  margin-bottom: 40px;
  color: var(--text-primary);
  font-weight: 700;
  position: relative;
  display: inline-block;
}
.hero-actions .scw,
.hero-actions .scw * {
  color: white !important;
}

.features-section h2::after {
  content: "";
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 4px;
  background: linear-gradient(
    90deg,
    var(--primary-color),
    var(--primary-light)
  );
  border-radius: 2px;
}

.cards-container {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
  margin: 0 auto;
  perspective: 1000px;
}

.feature-card {
  position: absolute;
  width: 220px;
  padding: var(--spacing-lg) var(--spacing-md);
  text-align: center;
  border-radius: var(--radius-lg);
  background: var(--bg-primary);
  border: 2px solid var(--border-color);
  transition: all 0.5s ease;
  transform-origin: center bottom;
  color: var(--text-primary);
  box-shadow: var(--shadow-md);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* 初始状态布局 - 符合图中的效果 */
.feature-card {
  transform: translateX(calc(var(--i) * 60px)) translateY(calc(var(--i) * 10px));
}

.feature-card:nth-child(2) {
  z-index: 3;
  border-color: var(--primary-color);
  box-shadow: var(--shadow-xl);
}

.feature-card:nth-child(1),
.feature-card:nth-child(3) {
  z-index: 2;
  opacity: 0.8;
}

/* 悬浮抽卡效果 */
.cards-container:hover .feature-card {
  transform: rotate(calc(var(--i) * 8deg)) translate(calc(var(--i) * 80px), -30px);
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.25);
}

.cards-container:hover .feature-card:nth-child(1) {
  transform: rotate(-8deg) translate(-80px, -30px);
}

.cards-container:hover .feature-card:nth-child(2) {
  transform: rotate(0deg) translate(0px, -50px);
  z-index: 10;
}

.cards-container:hover .feature-card:nth-child(3) {
  transform: rotate(8deg) translate(80px, -30px);
}

.feature-icon {
  font-size: 3em;
  margin-bottom: var(--spacing-sm);
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
  transition: all 0.3s ease;
}

.cards-container:hover .feature-card .feature-icon {
  transform: scale(1.2) rotate(5deg);
}

/* 鼠标悬停在容器上但不是当前卡片的效果 */
.cards-container:hover .feature-card:not(:hover) {
  opacity: 0.5;
}

/* 鼠标悬停在具体卡片上的效果 */
.cards-container:hover .feature-card:hover {
  border-color: var(--primary-color);
  box-shadow: var(--shadow-xl);
  opacity: 1 !important;
  z-index: 20;
  transform: rotate(0deg) translate(0, -60px) scale(1.05);
}

/* 确保初始状态的透明度不会影响悬停效果 */
.feature-card:hover {
  opacity: 1 !important;
}

/* 移除轮播指示器样式 */

@media (max-width: 768px) {
  .features-section h2 {
    margin-bottom: 60px;
  }
  
  .cards-container {
    height: 300px;
    padding-top: 30px;
  }
  
  .feature-card {
    width: 250px;
    padding: var(--spacing-lg) var(--spacing-md);
  }
  
  .cards-container:hover .feature-card {
    transform: rotate(calc(var(--i) * 5deg)) translate(calc(var(--i) * 80px), -30px);
  }
  
  .feature-icon {
    font-size: 3em;
  }
}

.recent-novels-section {
  margin-top: var(--spacing-2xl);
  padding: 0 var(--spacing-lg);
}

.recent-novels-section h2 {
  font-size: 2.5em;
  margin-bottom: var(--spacing-lg);
  color: var(--text-primary);
  font-weight: 700;
  position: relative;
  display: inline-block;
}

.recent-novels-section h2::after {
  content: "";
  position: absolute;
  bottom: -10px;
  left: 0;
  width: 60px;
  height: 4px;
  background: linear-gradient(
    90deg,
    var(--primary-color),
    var(--primary-light)
  );
  border-radius: 2px;
}

.recent-novels-container {
  overflow: hidden;
  padding: var(--spacing-md) 0 var(--spacing-lg);
}

.novel-scroll {
  display: flex;
  gap: var(--spacing-lg);
  overflow-x: auto;
  padding-bottom: var(--spacing-lg);
  scrollbar-width: thin;
  scrollbar-color: var(--primary-light) var(--bg-secondary);
  align-items: flex-start;
}

.novel-scroll::-webkit-scrollbar {
  height: 6px;
}

.novel-scroll::-webkit-scrollbar-track {
  background: var(--bg-secondary);
  border-radius: 3px;
}

.novel-scroll::-webkit-scrollbar-thumb {
  background: var(--primary-light);
  border-radius: 3px;
  transition: background var(--transition-base);
}

.novel-scroll::-webkit-scrollbar-thumb:hover {
  background: var(--primary-color);
}

.novel-card {
  cursor: pointer;
  transition: all 0.3s ease;
  width: 220px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--border-color);
  background: var(--bg-primary);
  box-shadow: var(--shadow-md);
  padding: var(--spacing-sm);
  height: 280px;
}

.novel-card.featured-card {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  border: none;
  box-shadow: var(--shadow-xl);
  width: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: var(--spacing-xl);
  flex-shrink: 0;
}

.novel-card.featured-card:hover {
  transform: translateY(-8px) !important;
  box-shadow: 0 20px 40px rgba(30, 60, 114, 0.4) !important;
}

.featured-content .featured-title {
  font-size: 2em;
  font-weight: 700;
  margin-bottom: var(--spacing-sm);
  color: white;
  line-height: 1.2;
}

.featured-content .featured-subtitle {
  font-size: 1.2em;
  opacity: 0.9;
  color: white;
  margin: 0;
}

.novel-card:hover {
  transform: translateY(-8px) !important;
  box-shadow: var(--shadow-xl) !important;
}

.novel-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.novel-cover {
  width: 100%;
  height: 150px;
  object-fit: cover;
  transition: transform var(--transition-base);
  border-radius: var(--radius-md);
}

.novel-card:hover .novel-cover {
  transform: scale(1.05);
}

.novel-title {
  margin: var(--spacing-md) 0 var(--spacing-sm);
  font-size: 1.2em;
  height: 50px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  color: var(--text-primary);
  font-weight: 600;
  line-height: 1.4;
}

.novel-meta {
  margin: var(--spacing-xs) 0;
  color: var(--text-secondary);
  font-size: 0.9em;
}

@media (max-width: 768px) {
  .features-section {
    position: relative;
    top: 0;
    right: 0;
    width: 100%;
    max-width: none;
    margin-top: var(--spacing-2xl);
  }

  .hero-section {
    padding: var(--spacing-xl) var(--spacing-md);
  }

  .hero-section h1 {
    font-size: 2em;
  }

  .hero-section p {
    font-size: 1.1em;
  }

  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .hero-actions .el-button {
    width: 100%;
  }

  .features-section h2,
  .recent-novels-section h2 {
    font-size: 2em;
  }

  .novel-card {
    width: 180px;
    height: 240px;
  }

  .novel-card.featured-card {
    width: 300px;
    height: 240px;
    padding: var(--spacing-lg);
  }

  .featured-content .featured-title {
    font-size: 1.5em;
  }

  .featured-content .featured-subtitle {
    font-size: 1em;
  }

  .novel-cover {
    height: 120px;
  }

  .novel-title {
    font-size: 1.1em;
    height: 40px;
  }

  .novel-meta {
    font-size: 0.8em;
  }
}
</style>
