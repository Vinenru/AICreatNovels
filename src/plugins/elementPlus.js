// src/plugins/elementPlus.js
// Element Plus 安装和配置
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// 导入中文语言包
import zhCn from 'element-plus/es/locale/lang/zh-cn'

// 修复Element Plus潜在的兼容性问题
function fixElementPlusCompatibility() {
  // 确保在DOM完全加载后初始化
  if (typeof window !== 'undefined') {
    // 给DOM操作添加安全检查
    const originalAppendChild = Element.prototype.appendChild;
    Element.prototype.appendChild = function(child) {
      if (child && this.contains(child)) {
        // 如果节点已存在，先移除再添加
        this.removeChild(child);
      }
      return originalAppendChild.call(this, child);
    };

    // 修复parentNode访问问题
    const originalRemoveChild = Element.prototype.removeChild;
    Element.prototype.removeChild = function(child) {
      if (child && child.parentNode === this) {
        return originalRemoveChild.call(this, child);
      }
      return child;
    };
  }
}

export default {
  install(app) {
    // 应用兼容性修复
    fixElementPlusCompatibility();

    // 注册图标
    for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
      app.component(key, component)
    }

    // 安装Element Plus
    app.use(ElementPlus, {
      locale: zhCn,
    })
  }
}