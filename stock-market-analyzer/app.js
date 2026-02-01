/**
 * QuantFlow - Stock Market Analysis System
 * Interactive JavaScript Module
 */

document.addEventListener('DOMContentLoaded', () => {
    initializeCharts();
    initializeAnimations();
    initializeInteractions();
    startLiveUpdates();
});

// ============================================
// Chart Initialization
// ============================================

function initializeCharts() {
    drawMainChart();
    drawVolumeChart();
}

function drawMainChart() {
    const canvas = document.getElementById('mainChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();

    // Set canvas size with device pixel ratio for sharp rendering
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 20, right: 60, bottom: 30, left: 20 };

    // Generate sample candlestick data
    const data = generateCandlestickData(50);

    // Calculate price range
    const prices = data.flatMap(d => [d.high, d.low]);
    const minPrice = Math.min(...prices) * 0.995;
    const maxPrice = Math.max(...prices) * 1.005;

    // Calculate dimensions
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const candleWidth = chartWidth / data.length * 0.7;
    const candleGap = chartWidth / data.length * 0.3;

    // Helper function to convert price to Y coordinate
    const priceToY = (price) => {
        return padding.top + chartHeight * (1 - (price - minPrice) / (maxPrice - minPrice));
    };

    // Draw price grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    const priceSteps = 5;
    for (let i = 0; i <= priceSteps; i++) {
        const y = padding.top + (chartHeight / priceSteps) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();

        // Price labels
        const price = maxPrice - ((maxPrice - minPrice) / priceSteps) * i;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(price.toFixed(2), width - padding.right + 8, y + 4);
    }

    // Draw candlesticks with animation
    data.forEach((candle, index) => {
        setTimeout(() => {
            const x = padding.left + index * (candleWidth + candleGap) + candleGap / 2;
            const isUp = candle.close >= candle.open;

            // Colors with gradient effect
            const upColor = '#00f5d4';
            const downColor = '#f72585';
            const color = isUp ? upColor : downColor;

            // Draw wick (high-low line)
            ctx.strokeStyle = color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + candleWidth / 2, priceToY(candle.high));
            ctx.lineTo(x + candleWidth / 2, priceToY(candle.low));
            ctx.stroke();

            // Draw body
            const bodyTop = priceToY(Math.max(candle.open, candle.close));
            const bodyBottom = priceToY(Math.min(candle.open, candle.close));
            const bodyHeight = Math.max(bodyBottom - bodyTop, 1);

            if (isUp) {
                // Hollow candle for up
                ctx.strokeStyle = color;
                ctx.lineWidth = 1.5;
                ctx.strokeRect(x, bodyTop, candleWidth, bodyHeight);
            } else {
                // Filled candle for down
                ctx.fillStyle = color;
                ctx.fillRect(x, bodyTop, candleWidth, bodyHeight);
            }

            // Add glow effect to recent candles
            if (index >= data.length - 3) {
                ctx.shadowColor = color;
                ctx.shadowBlur = 10;
                ctx.fillStyle = color;
                ctx.fillRect(x, bodyTop, candleWidth, bodyHeight);
                ctx.shadowBlur = 0;
            }
        }, index * 20);
    });

    // Draw MA lines
    setTimeout(() => {
        drawMovingAverage(ctx, data, 5, '#00bbf9', padding, chartWidth, chartHeight, candleWidth, candleGap, minPrice, maxPrice);
        drawMovingAverage(ctx, data, 10, '#7b2cbf', padding, chartWidth, chartHeight, candleWidth, candleGap, minPrice, maxPrice);
        drawMovingAverage(ctx, data, 20, '#fbbf24', padding, chartWidth, chartHeight, candleWidth, candleGap, minPrice, maxPrice);
    }, data.length * 20 + 200);
}

function drawMovingAverage(ctx, data, period, color, padding, chartWidth, chartHeight, candleWidth, candleGap, minPrice, maxPrice) {
    const priceToY = (price) => {
        return padding.top + chartHeight * (1 - (price - minPrice) / (maxPrice - minPrice));
    };

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([]);
    ctx.beginPath();

    let started = false;
    for (let i = period - 1; i < data.length; i++) {
        let sum = 0;
        for (let j = i - period + 1; j <= i; j++) {
            sum += data[j].close;
        }
        const ma = sum / period;
        const x = padding.left + i * (candleWidth + candleGap) + candleWidth / 2 + candleGap / 2;
        const y = priceToY(ma);

        if (!started) {
            ctx.moveTo(x, y);
            started = true;
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.stroke();
}

function drawVolumeChart() {
    const canvas = document.getElementById('volumeChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();

    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 10, right: 60, bottom: 10, left: 20 };

    // Generate volume data
    const data = generateVolumeData(50);
    const maxVolume = Math.max(...data.map(d => d.volume));

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const barWidth = chartWidth / data.length * 0.7;
    const barGap = chartWidth / data.length * 0.3;

    // Draw volume bars with animation
    data.forEach((bar, index) => {
        setTimeout(() => {
            const x = padding.left + index * (barWidth + barGap) + barGap / 2;
            const barHeight = (bar.volume / maxVolume) * chartHeight;
            const y = height - padding.bottom - barHeight;

            const color = bar.isUp ? 'rgba(0, 245, 212, 0.6)' : 'rgba(247, 37, 133, 0.6)';

            // Create gradient
            const gradient = ctx.createLinearGradient(0, y, 0, height - padding.bottom);
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, 'transparent');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);
        }, index * 15);
    });
}

function generateCandlestickData(count) {
    const data = [];
    let price = 1800 + Math.random() * 100;

    for (let i = 0; i < count; i++) {
        const volatility = 0.02;
        const change = (Math.random() - 0.48) * price * volatility;
        const open = price;
        const close = price + change;
        const high = Math.max(open, close) + Math.random() * price * volatility * 0.5;
        const low = Math.min(open, close) - Math.random() * price * volatility * 0.5;

        data.push({ open, high, low, close });
        price = close;
    }

    return data;
}

function generateVolumeData(count) {
    const data = [];
    for (let i = 0; i < count; i++) {
        data.push({
            volume: 10000 + Math.random() * 50000,
            isUp: Math.random() > 0.45
        });
    }
    return data;
}

// ============================================
// Animations
// ============================================

function initializeAnimations() {
    // Animate numbers
    animateCounters();

    // Animate progress bars
    animateProgressBars();

    // Stagger panel animations
    staggerPanelAnimations();
}

function animateCounters() {
    const counters = document.querySelectorAll('.stat-value, .score-value');

    counters.forEach(counter => {
        const target = parseFloat(counter.textContent.replace(/,/g, ''));
        if (isNaN(target)) return;

        let current = 0;
        const duration = 1500;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function
            const eased = 1 - Math.pow(1 - progress, 3);
            current = target * eased;

            if (target >= 1000) {
                counter.textContent = Math.floor(current).toLocaleString();
            } else {
                counter.textContent = Math.floor(current);
            }

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                counter.textContent = counter.dataset.originalValue || target.toLocaleString();
            }
        };

        counter.dataset.originalValue = counter.textContent;
        requestAnimationFrame(animate);
    });
}

function animateProgressBars() {
    const bars = document.querySelectorAll('.metric-fill, .bar-fill, .breadth-up, .breadth-down');

    bars.forEach(bar => {
        const targetWidth = bar.style.width;
        bar.style.width = '0%';

        setTimeout(() => {
            bar.style.transition = 'width 1s cubic-bezier(0.4, 0, 0.2, 1)';
            bar.style.width = targetWidth;
        }, 500);
    });
}

function staggerPanelAnimations() {
    const panels = document.querySelectorAll('.panel');
    panels.forEach((panel, index) => {
        panel.style.animationDelay = `${0.1 + index * 0.08}s`;
    });
}

// ============================================
// Interactions
// ============================================

function initializeInteractions() {
    // Tab switching
    initTabSwitching();

    // Watchlist item selection
    initWatchlistSelection();

    // Time tab switching
    initTimeTabSwitching();

    // Hover effects
    initHoverEffects();

    // Tooltip for charts
    initChartTooltip();
}

function initTabSwitching() {
    const tabGroups = document.querySelectorAll('.panel-tabs, .news-filter');

    tabGroups.forEach(group => {
        const buttons = group.querySelectorAll('.tab-btn, .filter-btn');

        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Add click ripple effect
                createRipple(btn);
            });
        });
    });
}

function initWatchlistSelection() {
    const items = document.querySelectorAll('.watchlist-item');

    items.forEach(item => {
        item.addEventListener('click', () => {
            items.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // Update main chart with selected stock
            const stockName = item.querySelector('.stock-name').textContent;
            updateMainChartStock(stockName);
        });
    });
}

function initTimeTabSwitching() {
    const timeTabs = document.querySelectorAll('.time-tab');

    timeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            timeTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Redraw chart with new timeframe
            drawMainChart();
            drawVolumeChart();
        });
    });
}

function initHoverEffects() {
    // Add subtle scale effect on card hover
    const cards = document.querySelectorAll('.stat-card, .sector-item, .news-item');

    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-2px)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

function initChartTooltip() {
    const chartContainer = document.querySelector('.chart-container');
    if (!chartContainer) return;

    const tooltip = document.createElement('div');
    tooltip.className = 'chart-tooltip';
    tooltip.style.cssText = `
        position: absolute;
        display: none;
        padding: 10px 14px;
        background: rgba(20, 27, 45, 0.95);
        border: 1px solid rgba(0, 245, 212, 0.3);
        border-radius: 8px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 12px;
        color: #fff;
        pointer-events: none;
        z-index: 100;
        backdrop-filter: blur(10px);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
    `;
    chartContainer.appendChild(tooltip);

    chartContainer.addEventListener('mousemove', (e) => {
        const rect = chartContainer.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Show tooltip with mock data
        tooltip.innerHTML = `
            <div style="color: #00f5d4; margin-bottom: 6px;">2024-01-15</div>
            <div>开: <span style="color: #fff">1,845.00</span></div>
            <div>高: <span style="color: #00f5d4">1,862.50</span></div>
            <div>低: <span style="color: #f72585">1,838.20</span></div>
            <div>收: <span style="color: #00f5d4">1,856.00</span></div>
        `;

        tooltip.style.display = 'block';
        tooltip.style.left = `${x + 15}px`;
        tooltip.style.top = `${y - 10}px`;

        // Keep tooltip within container
        if (x > rect.width - 150) {
            tooltip.style.left = `${x - 130}px`;
        }
    });

    chartContainer.addEventListener('mouseleave', () => {
        tooltip.style.display = 'none';
    });
}

function createRipple(element) {
    const ripple = document.createElement('span');
    ripple.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: rgba(0, 245, 212, 0.3);
        transform: scale(0);
        animation: rippleEffect 0.6s ease-out;
        pointer-events: none;
    `;

    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = '50%';
    ripple.style.top = '50%';
    ripple.style.marginLeft = -size / 2 + 'px';
    ripple.style.marginTop = -size / 2 + 'px';

    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);

    ripple.addEventListener('animationend', () => ripple.remove());
}

function updateMainChartStock(stockName) {
    const titleEl = document.querySelector('.panel-title-group .panel-title');
    const codeEl = document.querySelector('.stock-code');
    const priceEl = document.querySelector('.current-price');
    const changeValueEl = document.querySelector('.change-value');
    const changePercentEl = document.querySelector('.change-percent');

    // Stock data mapping
    const stocks = {
        '贵州茅台': { code: '600519.SH', price: '1,856.00', change: '+23.50', percent: '+1.28%', up: true },
        '宁德时代': { code: '300750.SZ', price: '245.60', change: '+5.88', percent: '+2.45%', up: true },
        '比亚迪': { code: '002594.SZ', price: '268.35', change: '-2.41', percent: '-0.89%', up: false },
        '腾讯控股': { code: '00700.HK', price: '378.40', change: '+5.80', percent: '+1.56%', up: true },
        '中国平安': { code: '601318.SH', price: '45.23', change: '-0.56', percent: '-1.23%', up: false }
    };

    const stock = stocks[stockName];
    if (!stock) return;

    // Update UI with animation
    titleEl.style.opacity = 0;
    setTimeout(() => {
        titleEl.textContent = stockName;
        codeEl.textContent = stock.code;
        priceEl.textContent = stock.price;
        priceEl.className = 'current-price ' + (stock.up ? 'up' : 'down');
        changeValueEl.textContent = stock.change;
        changePercentEl.textContent = `(${stock.percent})`;

        const heroChange = document.querySelector('.hero-change');
        heroChange.className = 'hero-change ' + (stock.up ? 'up' : 'down');

        titleEl.style.opacity = 1;
        titleEl.style.transition = 'opacity 0.3s ease';
    }, 150);

    // Redraw charts
    drawMainChart();
    drawVolumeChart();
}

// ============================================
// Live Updates Simulation
// ============================================

function startLiveUpdates() {
    // Update market strip prices
    setInterval(updateMarketStrip, 3000);

    // Update watchlist prices
    setInterval(updateWatchlistPrices, 5000);

    // Add new news items occasionally
    setInterval(addNewsItem, 30000);

    // Update status time
    setInterval(updateStatusTime, 1000);
}

function updateMarketStrip() {
    const stripValues = document.querySelectorAll('.strip-value');
    const stripChanges = document.querySelectorAll('.strip-change');

    stripValues.forEach((value, index) => {
        const current = parseFloat(value.textContent.replace(/,/g, ''));
        const changePercent = (Math.random() - 0.5) * 0.002;
        const newValue = current * (1 + changePercent);

        value.textContent = newValue.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        const isUp = changePercent > 0;
        value.className = 'strip-value ' + (isUp ? 'up' : 'down');

        const change = stripChanges[index];
        const currentChangeStr = change.textContent;
        const currentChange = parseFloat(currentChangeStr);
        const newChange = currentChange + changePercent * 100;
        change.textContent = (newChange >= 0 ? '+' : '') + newChange.toFixed(2) + '%';
        change.className = 'strip-change ' + (newChange >= 0 ? 'up' : 'down');

        // Flash effect
        value.style.transition = 'none';
        value.style.textShadow = isUp ? '0 0 10px #00f5d4' : '0 0 10px #f72585';
        setTimeout(() => {
            value.style.transition = 'text-shadow 0.5s ease';
            value.style.textShadow = 'none';
        }, 100);
    });
}

function updateWatchlistPrices() {
    const watchlistItems = document.querySelectorAll('.watchlist-item');

    watchlistItems.forEach(item => {
        const priceEl = item.querySelector('.stock-price .price');
        const changeEl = item.querySelector('.stock-price .change');
        const miniChart = item.querySelector('.mini-chart');

        const current = parseFloat(priceEl.textContent.replace(/,/g, ''));
        const changePercent = (Math.random() - 0.48) * 0.005;
        const newPrice = current * (1 + changePercent);

        priceEl.textContent = newPrice.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        const currentChangeStr = changeEl.textContent;
        const currentChange = parseFloat(currentChangeStr);
        const newChange = currentChange + changePercent * 100;
        changeEl.textContent = (newChange >= 0 ? '+' : '') + newChange.toFixed(2) + '%';

        const stockPrice = item.querySelector('.stock-price');
        const isUp = newChange >= 0;
        stockPrice.className = 'stock-price ' + (isUp ? 'up' : 'down');
        miniChart.className = 'mini-chart ' + (isUp ? 'up' : 'down');
    });
}

function addNewsItem() {
    const newsFlow = document.querySelector('.news-flow');
    if (!newsFlow) return;

    const newsItems = [
        { time: getCurrentTime(), tag: 'market', tagClass: 'market', title: '市场午后震荡上行，科技股领涨两市' },
        { time: getCurrentTime(), tag: '研报', tagClass: 'research', title: '国泰君安：AI算力产业链有望迎来新一轮增长' },
        { time: getCurrentTime(), tag: '公告', tagClass: 'company', title: '比亚迪：11月新能源汽车销量同比增长67%' }
    ];

    const randomNews = newsItems[Math.floor(Math.random() * newsItems.length)];

    const newsItem = document.createElement('div');
    newsItem.className = 'news-item';
    newsItem.style.opacity = '0';
    newsItem.style.transform = 'translateY(-20px)';
    newsItem.innerHTML = `
        <span class="news-time">${randomNews.time}</span>
        <span class="news-tag ${randomNews.tagClass}">${randomNews.tag}</span>
        <p class="news-title">${randomNews.title}</p>
    `;

    newsFlow.insertBefore(newsItem, newsFlow.firstChild);

    // Animate in
    requestAnimationFrame(() => {
        newsItem.style.transition = 'all 0.4s ease';
        newsItem.style.opacity = '1';
        newsItem.style.transform = 'translateY(0)';
    });

    // Remove old items if too many
    const allItems = newsFlow.querySelectorAll('.news-item');
    if (allItems.length > 8) {
        const lastItem = allItems[allItems.length - 1];
        lastItem.style.opacity = '0';
        setTimeout(() => lastItem.remove(), 300);
    }
}

function updateStatusTime() {
    const timeEl = document.querySelector('.update-time');
    if (timeEl) {
        timeEl.textContent = '更新于 ' + getCurrentTime();
    }
}

function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

// ============================================
// Keyboard Shortcuts
// ============================================

document.addEventListener('keydown', (e) => {
    // Press 'R' to refresh charts
    if (e.key === 'r' || e.key === 'R') {
        if (!e.ctrlKey && !e.metaKey) {
            drawMainChart();
            drawVolumeChart();
        }
    }

    // Press '1-5' to switch watchlist stocks
    if (e.key >= '1' && e.key <= '5') {
        const index = parseInt(e.key) - 1;
        const items = document.querySelectorAll('.watchlist-item');
        if (items[index]) {
            items[index].click();
        }
    }
});

// ============================================
// Resize Handler
// ============================================

let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        drawMainChart();
        drawVolumeChart();
    }, 250);
});

// Add ripple keyframe animation
const style = document.createElement('style');
style.textContent = `
    @keyframes rippleEffect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
