// Simple Asset Management - client-side only (localStorage)
(function(){
  const STORAGE_KEY = 'am_assets_v1';

  function $(id){ return document.getElementById(id); }

  let assets = [];
  let currentDetailIndex = null;

  // Load from localStorage
  function load(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      const data = raw ? JSON.parse(raw) : { assets: [], totalLiquidity: 0 };
      assets = Array.isArray(data) ? data : data.assets; // handle old format
      updateLiquidity(data.totalLiquidity || 0);
    }catch(e){ 
      assets = []; 
      updateLiquidity(0);
    }
  }

  function updateLiquidity(value) {
    localStorage.setItem(STORAGE_KEY + '_liquidity', value.toString());
    $('currentLiquidity').value = value;
    $('totalLiquidity').textContent = formatRupiah(value);
    updateNetValue();
  }

  function updateNetValue() {
    const totalAssets = assets.reduce((sum, a) => sum + calcTotal(a), 0);
    const liquidity = Number(localStorage.getItem(STORAGE_KEY + '_liquidity')) || 0;
    const netValue = liquidity - totalAssets; // Dibalik: Liquiditas - Total Investasi
    
    // Format dengan tanda +/- dan warna sesuai profit/loss
    const netValueEl = $('netValue');
    const profitLossLabel = $('profitLossLabel');
    
    if (liquidity > totalAssets) {
      // Profit: Liquiditas lebih besar dari total investasi
      netValueEl.textContent = '+ ' + formatRupiah(netValue);
      netValueEl.className = 'text-lg font-bold text-green-600';
      profitLossLabel.textContent = '(PROFIT)';
      profitLossLabel.className = 'text-sm font-medium text-green-600';
    } else if (liquidity < totalAssets) {
      // Loss: Liquiditas lebih kecil dari total investasi
      netValueEl.textContent = '- ' + formatRupiah(Math.abs(netValue));
      netValueEl.className = 'text-lg font-bold text-red-600';
      profitLossLabel.textContent = '(LOSS)';
      profitLossLabel.className = 'text-sm font-medium text-red-600';
    } else {
      // Break even: Liquiditas sama dengan total investasi
      netValueEl.textContent = formatRupiah(0);
      netValueEl.className = 'text-lg font-bold text-gray-600';
      profitLossLabel.textContent = '(BREAK EVEN)';
      profitLossLabel.className = 'text-sm font-medium text-gray-600';
    }
    
    return { totalAssets, liquidity, netValue };
  }

  function save(){ 
    const liquidity = Number(localStorage.getItem(STORAGE_KEY + '_liquidity')) || 0;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ 
      assets,
      totalLiquidity: liquidity 
    })); 
  }

  function formatRupiah(number){
    if (!number && number !== 0) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(number));
  }

  function calcTotal(asset){
    // totalInvestment is stored directly
    return Number(asset.totalInvestment || 0) || 0;
  }

  function render(){
    const tbody = $('assetTableBody');
    tbody.innerHTML = '';
    let total = 0;
    assets.forEach((a, i) => {
      const tr = document.createElement('tr');
      const totalAsset = calcTotal(a);
      total += totalAsset;
      tr.innerHTML = `
        <td class="px-3 py-2 border">${i+1}</td>
        <td class="px-3 py-2 border">${escapeHtml(a.name||'')}</td>
        <td class="px-3 py-2 border">${escapeHtml(a.category||'')}</td>
        <td class="px-3 py-2 border">${formatRupiah(totalAsset)}</td>
        <td class="px-3 py-2 border">
          <button data-index="${i}" class="viewBtn bg-blue-500 text-white px-2 py-0.5 rounded text-sm">Lihat</button>
          <button data-index="${i}" class="delBtn bg-red-500 text-white px-2 py-0.5 rounded text-sm ml-1">Hapus</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    $('totalValue').textContent = formatRupiah(total);

    // bind view buttons
    document.querySelectorAll('.viewBtn').forEach(btn => btn.addEventListener('click', (e)=>{
      const idx = Number(e.currentTarget.dataset.index);
      openModal(idx);
    }));
    document.querySelectorAll('.delBtn').forEach(btn => btn.addEventListener('click', (e)=>{
      const idx = Number(e.currentTarget.dataset.index);
      if (confirm('Hapus asset ini?')){
        assets.splice(idx,1); save(); render();
      }
    }));
  }

  function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // Form handling
  function initForm(){
    const form = $('assetForm');
    form.addEventListener('submit', (ev)=>{
      ev.preventDefault();
      const asset = {
        name: $('name').value.trim(),
        category: $('category').value.trim(),
        totalInvestment: Number($('totalInvestment').value) || 0,
        date: $('date').value || '',
        notes: $('notes').value || ''
      };
      if (!asset.name){ alert('Nama asset wajib diisi'); return; }
      assets.push(asset); save(); render(); form.reset();
    });
    $('resetBtn').addEventListener('click', ()=>{ form.reset(); });
  }

  // Modal
  function openModal(index){
    currentDetailIndex = index;
    const modal = $('modal');
    const viewMode = $('viewMode');
    const editMode = $('editMode');
    const a = assets[index];

    // Populate view mode
    viewMode.innerHTML = `
      <div><strong>Nama:</strong> ${escapeHtml(a.name)}</div>
      <div><strong>Kategori:</strong> ${escapeHtml(a.category)}</div>
      <div><strong>Total Investasi:</strong> ${formatRupiah(calcTotal(a))}</div>
      <div><strong>Tanggal:</strong> ${escapeHtml(a.date||'')}</div>
      <div><strong>Catatan:</strong><div class="mt-1 p-2 bg-slate-50 rounded">${escapeHtml(a.notes||'')}</div></div>
    `;

    // Populate edit form
    $('editName').value = a.name || '';
    $('editCategory').value = a.category || '';
    $('editTotalInvestment').value = a.totalInvestment || 0;
    $('editDate').value = a.date || '';
    $('editNotes').value = a.notes || '';

    // Show modal in view mode
    viewMode.classList.remove('hidden');
    editMode.classList.add('hidden');
    $('editAssetBtn').classList.remove('hidden');
    $('saveAssetBtn').classList.add('hidden');
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function toggleEditMode(show) {
    $('viewMode').classList.toggle('hidden', show);
    $('editMode').classList.toggle('hidden', !show);
    $('editAssetBtn').classList.toggle('hidden', show);
    $('saveAssetBtn').classList.toggle('hidden', !show);
  }

  function saveAssetChanges() {
    const index = currentDetailIndex;
    if (index === null) return;

    const updatedAsset = {
      name: $('editName').value.trim(),
      category: $('editCategory').value.trim(),
      totalInvestment: Number($('editTotalInvestment').value) || 0,
      date: $('editDate').value || '',
      notes: $('editNotes').value || ''
    };

    if (!updatedAsset.name) {
      alert('Nama asset wajib diisi');
      return;
    }

    assets[index] = updatedAsset;
    save();
    render();
    
    // Return to view mode
    toggleEditMode(false);
    openModal(index); // Refresh view
  }

  function closeModal(){
    $('modal').classList.add('hidden');
    $('modal').classList.remove('flex');
    currentDetailIndex = null;
  }

  // Excel: export template
  function exportTemplate(){
    // easier: create sheet from JSON with header row
    const sample = [{ name: 'Laptop', category: 'IT', totalInvestment: 24000000, date: '2025-10-01', notes: 'Contoh' }];
  const ws = XLSX.utils.json_to_sheet(sample, {header: ['name','category','totalInvestment','date','notes']});
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'template');
    const wbout = XLSX.write(wb, {bookType:'xlsx', type:'array'});
    downloadBlob(new Blob([wbout],{type:'application/octet-stream'}), 'asset_template.xlsx');
  }

  // Excel: export detail for one asset or all
  function exportAssetDetail(index=null){
    let data = [];
    if (index === null){
      data = assets.map(a => ({ name:a.name, category:a.category, totalInvestment:a.totalInvestment, date:a.date, notes:a.notes }));
    } else {
      const a = assets[index];
      data = [{ name:a.name, category:a.category, totalInvestment:a.totalInvestment, date:a.date, notes:a.notes }];
    }
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'assets');
    const wbout = XLSX.write(wb, {bookType:'xlsx', type:'array'});
    const fname = index===null ? 'assets_all.xlsx' : `asset_${index+1}_${sanitizeFilename(assets[index].name)}.xlsx`;
    downloadBlob(new Blob([wbout],{type:'application/octet-stream'}), fname);
  }

  function sanitizeFilename(s){ return String(s||'asset').replace(/[^a-z0-9\-_.]/ig,'_').slice(0,80); }

  function downloadBlob(blob, filename){
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 5000);
  }

  // Excel import
  function importFromFile(file){
    const reader = new FileReader();
    reader.onload = function(e){
      const data = e.target.result;
      const workbook = XLSX.read(data, {type:'binary'});
      const firstSheetName = workbook.SheetNames[0];
      const ws = workbook.Sheets[firstSheetName];
      const json = XLSX.utils.sheet_to_json(ws, {defval: ''});
      // expected columns: name, category, totalInvestment, date, notes
      const mapped = json.map(row => ({
        name: row.name || row.Nama || row.Name || '',
        category: row.category || row.Kategori || row.Category || '',
        totalInvestment: Number(row.totalInvestment || row.total || row['Total Investasi'] || row['total investasi'] || row.Investasi || 0) || 0,
        date: row.date || row.Tanggal || row.Date || '',
        notes: row.notes || row.Catatan || row.Notes || ''
      }));
      // validate and append
      let added = 0;
      mapped.forEach(r => { if (r.name){ assets.push(r); added++; } });
      save(); render(); alert(`Selesai import: ${added} asset ditambahkan`);
    };
    reader.readAsBinaryString(file);
  }

  function sanitizeNumberInput(e){
    // keep default HTML number behavior
  }

  // wire import buttons
  function initImport(){
    $('importBtn').addEventListener('click', ()=>{
      const f = $('excelFile').files[0]; if (!f){ alert('Pilih file Excel terlebih dahulu'); return; }
      importFromFile(f);
    });
    $('downloadTemplateBtn').addEventListener('click', exportTemplate);
    $('downloadDetailBtn').addEventListener('click', ()=>{
      if (currentDetailIndex === null) exportAssetDetail(null);
      else exportAssetDetail(currentDetailIndex);
    });
    $('closeModal').addEventListener('click', closeModal);
    // click outside modal to close
    $('modal').addEventListener('click', (ev)=>{ if (ev.target.id === 'modal') closeModal(); });
  }

  // helper: sanitize filename characters

  // init app
  // wire up liquidity input
  function initLiquidity() {
    const input = $('currentLiquidity');
    input.addEventListener('change', () => {
      const value = Number(input.value) || 0;
      updateLiquidity(value);
    });
  }

  // Excel export for all assets
  function exportAllAssets() {
    const { totalAssets, liquidity, netValue } = updateNetValue();
    
    // prepare asset rows
    const data = assets.map((a, idx) => ({ 
      no: idx + 1,
      name: a.name,
      category: a.category,
      totalInvestment: a.totalInvestment,
      date: a.date,
      notes: a.notes
    }));

    // add summary rows with spacing
    data.push(
      { no: '', name: '', category: '', totalInvestment: '', date: '', notes: '' },
      { no: 'RINGKASAN', name: '', category: '', totalInvestment: '', date: '', notes: '' },
      { no: 'Total Investasi', name: '', category: '', totalInvestment: totalAssets, date: '', notes: '' },
      { no: 'Total Liquiditas', name: '', category: '', totalInvestment: liquidity, date: '', notes: '' },
      { 
        no: liquidity > totalAssets ? 'PROFIT' : liquidity < totalAssets ? 'LOSS' : 'BREAK EVEN', 
        name: '', 
        category: '', 
        totalInvestment: netValue, 
        date: '', 
        notes: liquidity > totalAssets ? '+' : liquidity < totalAssets ? '-' : '' 
      }
    );

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'assets');

    // auto-width columns
    const cols = ['A','B','C','D','E','F'];
    ws['!cols'] = cols.map(() => ({wch: 15}));

    const wbout = XLSX.write(wb, {bookType:'xlsx', type:'array'});
    downloadBlob(new Blob([wbout],{type:'application/octet-stream'}), 'asset_report.xlsx');
  }

  // Chart instances
  let categoryChart = null;
  let assetDistributionChart = null;

  // Predefined colors for better visual consistency
  const chartColors = [
    '#4F46E5', '#2563EB', '#7C3AED', '#9333EA', '#C026D3', 
    '#DB2777', '#E11D48', '#DC2626', '#EA580C', '#D97706',
    '#65A30D', '#16A34A', '#059669', '#0D9488', '#0891B2'
  ];

  function getChartColor(index) {
    return chartColors[index % chartColors.length];
  }

  function updateCharts() {
    // Prepare data for category distribution
    const categoryData = {};
    assets.forEach(asset => {
      const category = asset.category || 'Tidak Dikategorikan';
      categoryData[category] = (categoryData[category] || 0) + calcTotal(asset);
    });

    const categoryLabels = Object.keys(categoryData);
    const categoryValues = Object.values(categoryData);
    const categoryColors = categoryLabels.map((_, i) => getChartColor(i));

    // Calculate total for percentages
    const totalValue = categoryValues.reduce((sum, val) => sum + val, 0);
    
    // Update category pie chart
    if (categoryChart) categoryChart.destroy();
    categoryChart = new Chart($('categoryChart'), {
      type: 'pie',
      data: {
        labels: categoryLabels,
        datasets: [{
          data: categoryValues,
          backgroundColor: categoryColors
        }]
      },
      options: {
        responsive: true,
        plugins: {
          tooltip: {
            callbacks: {
              label: function(context) {
                const value = context.raw;
                const percentage = ((value / totalValue) * 100).toFixed(1);
                return `${context.label}: ${formatRupiah(value)} (${percentage}%)`;
              }
            }
          },
          legend: {
            position: 'right',
            labels: {
              generateLabels: (chart) => {
                const data = chart.data;
                return data.labels.map((label, i) => {
                  const value = data.datasets[0].data[i];
                  const percentage = ((value / totalValue) * 100).toFixed(1);
                  return {
                    text: `${label}: ${percentage}%\n${formatRupiah(value)}`,
                    fillStyle: data.datasets[0].backgroundColor[i],
                    strokeStyle: '#fff',
                    lineWidth: 2,
                    hidden: false,
                    index: i
                  };
                });
              }
            }
          },
          title: {
            display: true,
            text: 'Distribusi Asset per Kategori'
          }
        }
      }
    });

    // Asset Distribution Chart - Top 10 assets by value
    const sortedAssets = [...assets].sort((a, b) => calcTotal(b) - calcTotal(a));
    const top10Assets = sortedAssets.slice(0, 10);
    const otherAssets = sortedAssets.slice(10);
    const otherTotal = otherAssets.reduce((sum, asset) => sum + calcTotal(asset), 0);

    const assetLabels = top10Assets.map(a => a.name);
    const assetValues = top10Assets.map(calcTotal);
    
    if (otherTotal > 0) {
      assetLabels.push('Asset Lainnya');
      assetValues.push(otherTotal);
    }

    const assetColors = assetLabels.map((_, i) => getChartColor(i));
    const assetTotal = assetValues.reduce((sum, val) => sum + val, 0);

    if (assetDistributionChart) assetDistributionChart.destroy();
    assetDistributionChart = new Chart($('assetDistributionChart'), {
      type: 'pie',
      data: {
        labels: assetLabels,
        datasets: [{
          data: assetValues,
          backgroundColor: assetColors
        }]
      },
      options: {
        responsive: true,
        plugins: {
          tooltip: {
            callbacks: {
              label: function(context) {
                const value = context.raw;
                const percentage = ((value / assetTotal) * 100).toFixed(1);
                return `${context.label}: ${formatRupiah(value)} (${percentage}%)`;
              }
            }
          },
          legend: {
            position: 'right',
            labels: {
              generateLabels: (chart) => {
                const data = chart.data;
                return data.labels.map((label, i) => {
                  const value = data.datasets[0].data[i];
                  const percentage = ((value / assetTotal) * 100).toFixed(1);
                  return {
                    text: `${label}: ${percentage}%\n${formatRupiah(value)}`,
                    fillStyle: data.datasets[0].backgroundColor[i],
                    strokeStyle: '#fff',
                    lineWidth: 2,
                    hidden: false,
                    index: i
                  };
                });
              }
            }
          },
          title: {
            display: true,
            text: 'Top 10 Asset berdasarkan Nilai'
          }
        }
      }
    });
  }

  // Override render to update charts
  const originalRender = render;
  render = function() {
    originalRender();
    updateCharts();
  };

  function initEditModal() {
    $('editAssetBtn').addEventListener('click', () => toggleEditMode(true));
    $('saveAssetBtn').addEventListener('click', saveAssetChanges);
    
    // Handle form submission
    $('editForm').addEventListener('submit', (e) => {
      e.preventDefault();
      saveAssetChanges();
    });
  }

  function init(){ 
    load(); 
    initForm(); 
    initImport(); 
    initLiquidity();
    initEditModal();
    $('downloadAllBtn').addEventListener('click', exportAllAssets);
    render(); 
  }
  init();

})();
