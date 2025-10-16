#!/usr/bin/env node
/**
 * 简单的环境变量设置脚本
 * 用于将可见的环境变量配置文件转换为标准的 .env 文件
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '..');
const ENV_DIR = path.join(PROJECT_ROOT, 'env');

// 环境变量文件映射
const ENV_FILES = {
  'env.base': '.env',
  'env.development': '.env.development', 
  'env.production': '.env.production'
};

/**
 * 复制环境变量文件
 */
function setupEnvFiles() {
  console.log('🔧 生成环境变量文件...\n');
  
  Object.entries(ENV_FILES).forEach(([source, target]) => {
    const sourcePath = path.join(ENV_DIR, source);
    const targetPath = path.join(ENV_DIR, target);

    if (fs.existsSync(sourcePath)) {
      const content = fs.readFileSync(sourcePath, 'utf8');
      fs.writeFileSync(targetPath, content);
      console.log(`✅ ${source} -> ${target}`);
    } else {
      console.warn(`⚠️  源文件不存在: ${source}`);
    }
  });

  console.log('\n🎉 完成！现在可以启动开发服务器了');
}

setupEnvFiles();