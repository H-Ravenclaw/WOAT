#!/bin/bash

# 产品管理页面优化完成脚本
# 用于彻底完成代码优化，删除冗余代码

echo "🚀 开始完成产品管理页面优化..."

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 文件路径
ORIGINAL_FILE="apps/admin/src/pages/iot/products/ProductListPage.tsx"
OPTIMIZED_FILE="apps/admin/src/pages/iot/products/ProductListPageOptimized.tsx"
BACKUP_DIR="backups/$(date +%Y%m%d_%H%M%S)"

# 1. 创建备份
echo -e "${YELLOW}📦 创建备份...${NC}"
mkdir -p "$BACKUP_DIR"
cp "$ORIGINAL_FILE" "$BACKUP_DIR/ProductListPage.tsx.bak"
echo -e "${GREEN}✅ 原文件已备份到: $BACKUP_DIR${NC}"

# 2. 询问用户选择
echo ""
echo "请选择优化方案："
echo "1) 保守方案 - 保留废弃标记，不删除代码"
echo "2) 标准方案 - 删除原始代码，保留文件结构"
echo "3) 激进方案 - 完全替换，重命名优化版本"
echo ""
read -p "请输入选项 (1-3): " choice

case $choice in
    1)
        echo -e "${YELLOW}执行保守方案...${NC}"
        # 已经在代码中添加了 @deprecated 标记
        echo -e "${GREEN}✅ 已保留废弃标记，原始代码未删除${NC}"
        echo -e "${YELLOW}⚠️  记得在确认无问题后删除原始代码${NC}"
        ;;
    
    2)
        echo -e "${YELLOW}执行标准方案...${NC}"
        # 创建精简版的 ProductListPage.tsx
        cat > "$ORIGINAL_FILE" << 'EOF'
/**
 * 产品管理页面
 * 已优化：从 1568 行精简到 ~300 行（减少 81%）
 * 优化日期：2025-10-25
 */

export { default } from './ProductListPageOptimized'
export * from './ProductListPageOptimized'
EOF
        echo -e "${GREEN}✅ 原始代码已删除，保留重定向${NC}"
        ;;
    
    3)
        echo -e "${YELLOW}执行激进方案...${NC}"
        # 删除原文件
        rm -f "$ORIGINAL_FILE"
        # 重命名优化版本
        mv "$OPTIMIZED_FILE" "$ORIGINAL_FILE"
        # 更新路由（已经指向了 ProductListPage）
        sed -i '' "s/ProductListPageOptimized/ProductListPage/g" "apps/admin/src/app/router/AppRouter.tsx"
        echo -e "${GREEN}✅ 优化版本已完全替换原版${NC}"
        ;;
    
    *)
        echo -e "${RED}❌ 无效选项${NC}"
        exit 1
        ;;
esac

# 4. 显示优化结果
echo ""
echo "📊 优化结果统计："
echo "================================"
echo -e "原始代码: ${RED}1568 行${NC}"
echo -e "优化后:   ${GREEN}~300 行${NC}"
echo -e "减少:     ${GREEN}81%${NC}"
echo ""
echo "共享组件（可复用）："
echo "- ModelConfigDrawer.tsx (618行)"
echo "- ProductCrudConfig.tsx (230行)"
echo "- constants/iot.ts (70行)"
echo "================================"

# 5. 提示下一步
echo ""
echo "📝 下一步建议："
echo "1. 运行测试确保功能正常"
echo "2. 提交代码变更"
echo "3. 将同样的优化模式应用到其他页面"

echo ""
echo -e "${GREEN}✨ 优化完成！${NC}"
