<template>
  <div class="demo">
    <header class="header"><h2>PDF Layer Management</h2><p>Manage optional content groups, visibility, properties, annotations, and export.</p></header>
    <main class="layout">
      <aside class="sidebar">
        <section class="card"><h3>Document Layers</h3>
          <div class="layer-list">
            <div v-for="(item, index) in layers" :key="index" class="layer-row" :class="{ active: selectedIndex === index }" @click="selectLayer(index)">
              <input v-if="isLayer(item)" type="checkbox" :checked="item.isVisible" :disabled="item.isLocked" aria-label="Toggle layer visibility" @click.stop @change="toggleVisibility(item, $event)" />
              <span v-else>📁</span><span class="layer-name">{{ item.name }}</span><span class="badge">{{ isLayer(item) ? 'Layer' : 'Group' }}</span>
            </div>
            <p v-if="!layers.length" class="hint">No layers found. Load a PDF containing optional content groups.</p>
          </div>
          <button class="full" @click="refreshLayers">Refresh Layers</button>
        </section>
        <section class="card"><h3>Create Layers</h3>
          <div class="field"><label for="newName">New layer or group name</label><input id="newName" v-model="newName" placeholder="Enter a name" /></div>
          <div class="buttons"><button class="primary" @click="addLayer">+ Add Layer</button><button @click="addGroup">+ Add Group</button></div>
          <p class="hint">Select a parent layer or group before adding an item.</p>
        </section>
        <section class="card"><h3>Selected Layer Properties</h3>
          <div class="field"><label for="editName">Name</label><input id="editName" v-model="editName" :disabled="!selectedNode" /></div>
          <label class="check"><input v-model="editVisible" type="checkbox" :disabled="!selectedLayer" /> Visible</label>
          <label class="check"><input v-model="editLocked" type="checkbox" :disabled="!selectedLayer" /> Locked</label>
          <div class="field"><label for="printState">Print behavior</label><select id="printState" v-model="editPrintState" :disabled="!selectedLayer"><option value="AlwaysPrint">Always Print</option><option value="NeverPrint">Never Print</option><option value="PrintWhenVisible">Print When Visible</option></select></div>
          <button class="primary full" :disabled="!selectedNode" @click="applyProperties">Apply Properties</button>
        </section>
        <section class="card"><h3>Layer Operations</h3><div class="buttons">
          <button :disabled="!selectedLayer" @click="moveToTop">Move to Top</button>
          <button :disabled="!selectedNode" @click="removeSelected(false)">Remove Layer</button>
          <button class="danger" :disabled="!selectedNode" @click="removeSelected(true)">Remove + Content</button>
          <button class="danger" :disabled="!layers.length" @click="clearLayers">Clear All</button>
        </div></section>
        <section class="card"><h3>Annotation &amp; Export</h3><button class="primary full" :disabled="!selectedLayer" @click="addFreeText">Add FreeText to Selected Layer</button><button class="full" @click="downloadPdf">Download PDF</button></section>
        <section class="card"><h3>Layer Events</h3><div class="events" aria-live="polite"><div v-for="(event, index) in events" :key="index" class="event">{{ event }}</div><p v-if="!events.length" class="hint">Waiting for layer events...</p></div><button class="full" @click="events = []">Clear Event Log</button><p class="status" role="status">{{ status }}</p></section>
      </aside>
      <section class="viewer-card"><div class="viewer-heading"><strong>PDF Viewer</strong><span>Standalone Mode · Layer Support Enabled</span></div>
        <ejs-pdfviewer id="pdfViewer" ref="pdfviewer" :documentPath="documentPath" :resourceUrl="resourceUrl" :enableLayerView="true" :documentLoad="onDocumentLoad" :layerAdded="onLayerAdded" :layerRemoved="onLayerRemoved" :layerMoved="onLayerMoved" :layerVisibilityChanging="onLayerVisibilityChanging" :layerVisibilityChanged="onLayerVisibilityChanged" :layerPropertyChanged="onLayerPropertyChanged" :style="{ display: 'block', height: '780px' }" />
      </section>
    </main>
  </div>
</template>

<script setup>
import { provide, ref, nextTick } from 'vue';
import { PdfViewerComponent as EjsPdfviewer, LayerView, Toolbar, Magnification, Navigation, Annotation, LinkAnnotation, ThumbnailView, BookmarkView, TextSelection, TextSearch, Print } from '@syncfusion/ej2-vue-pdfviewer';

const pdfviewer = ref(null);
const documentPath = ref(`${window.location.origin}/layered-document.pdf`);
const resourceUrl = ref('https://cdn.syncfusion.com/ej2/35.2.17/dist/ej2-pdfviewer-lib');
provide('PdfViewer', [LayerView, Toolbar, Magnification, Navigation, Annotation, LinkAnnotation, ThumbnailView, BookmarkView, TextSelection, TextSearch, Print]);
const getViewer = () => pdfviewer.value?.ej2Instances;
const getLayerModule = () => getViewer()?.layerViewModule;
const layers = ref([]);
const selectedIndex = ref(-1);
const selectedNode = ref(null);
const selectedLayer = ref(null);
const newName = ref('Demo Notes');
const editName = ref('');
const editVisible = ref(true);
const editLocked = ref(false);
const LayerPrintState = { AlwaysPrint: 'AlwaysPrint', NeverPrint: 'NeverPrint', PrintWhenVisible: 'PrintWhenVisible' };
const editPrintState = ref(LayerPrintState.AlwaysPrint);
const events = ref([]);
const status = ref('Load a layered PDF to begin.');
const isLayer = node => !!node && 'isVisible' in node;
const log = message => { events.value.unshift(`${new Date().toLocaleTimeString()} · ${message}`); events.value = events.value.slice(0, 50); };
const fail = (message, error) => { status.value = message; if (error) console.error(message, error); log(message); };
const run = async (method, ...args) => {
  const module = getLayerModule();
  if (!module || typeof module[method] !== 'function') { fail(`Layer API "${method}" is unavailable in this installed version.`); return false; }
  try { await module[method](...args); await nextTick(); refreshLayers(); return true; }
  catch (error) { fail(`${method} failed: ${error?.message || error}`, error); return false; }
};
const refreshLayers = () => {
  const collection = getLayerModule()?.layerCollection;
  layers.value = Array.isArray(collection) ? [...collection] : [];
  if (selectedIndex.value >= layers.value.length) selectedIndex.value = -1;
  if (selectedIndex.value >= 0) selectLayer(selectedIndex.value);
  else { selectedNode.value = null; selectedLayer.value = null; }
  status.value = `${layers.value.length} top-level layer nodes available.`;
};
const onDocumentLoad = () => { setTimeout(refreshLayers, 0); log('Document loaded'); };
const selectLayer = index => {
  selectedIndex.value = index;
  selectedNode.value = layers.value[index] || null;
  selectedLayer.value = isLayer(selectedNode.value) ? selectedNode.value : null;
  editName.value = selectedNode.value?.name || '';
  editVisible.value = selectedLayer.value?.isVisible ?? true;
  editLocked.value = selectedLayer.value?.isLocked ?? false;
  editPrintState.value = selectedLayer.value?.printState ?? 'AlwaysPrint';
};
const requireParent = () => {
  if (!selectedNode.value || !newName.value.trim()) { fail('Select a parent and enter a valid name.'); return false; }
  return true;
};
const addLayer = async () => { if (requireParent() && await run('addLayer', selectedNode.value, newName.value.trim(), true)) log('Layer added'); };
const addGroup = async () => { if (requireParent() && await run('addGroup', selectedNode.value, newName.value.trim())) log('Group added'); };
const toggleVisibility = async (item, event) => {
  const checked = event.target.checked;
  if (!(await editNode(item, { isVisible: checked }))) event.target.checked = !checked;
};
const editNode = async (node, changes) => {
  Object.assign(node, changes);
  return run('edit', node);
};
const applyProperties = async () => {
  if (!selectedNode.value) return;
  const node = selectedNode.value;
  const properties = { name: editName.value.trim() || node.name };
  if (selectedLayer.value) Object.assign(properties, { isVisible: editVisible.value, isLocked: editLocked.value, printState: editPrintState.value });
  if (await editNode(node, properties)) log('Properties updated');
};
const moveToTop = async () => { if (selectedLayer.value && await run('move', selectedLayer.value, 0)) log('Layer moved'); };
const removeSelected = async withContent => {
  if (!selectedNode.value) return;
  if (!window.confirm(`Remove "${selectedNode.value.name}"${withContent ? ' and its content' : ''}?`)) return;
  if (await run('remove', selectedNode.value, withContent)) { selectedIndex.value = -1; refreshLayers(); log('Layer removed'); }
};
const clearLayers = async () => {
  if (!window.confirm('Remove all layers?')) return;
  if (await run('clear')) { selectedIndex.value = -1; refreshLayers(); log('All layers cleared'); }
};
const addFreeText = async () => {
  if (!selectedLayer.value) return;
  const viewer = getViewer();
  if (typeof viewer?.annotation?.addAnnotation !== 'function') { fail('Annotation add API unavailable.'); return; }
  try {
    viewer.annotation.addAnnotation('FreeText', { offset: { x: 100, y: 100 }, width: 230, height: 60, pageNumber: 0, defaultText: 'Layer-based FreeText annotation', layer: selectedLayer.value });
    log('FreeText added to ' + selectedLayer.value.name);
  } catch (error) { fail(`Annotation failed: ${error.message}`, error); }
};
const downloadPdf = async () => {
  const viewer = getViewer();
  if (typeof viewer?.download !== 'function') { fail('Download API unavailable.'); return; }
  try { await viewer.download(); log('PDF download requested'); } catch (error) { fail(`Download failed: ${error.message}`, error); }
};
const onLayerAdded = () => { log('layerAdded'); refreshLayers(); };
const onLayerRemoved = () => { log('layerRemoved'); refreshLayers(); };
const onLayerMoved = () => { log('layerMoved'); refreshLayers(); };
const onLayerVisibilityChanging = () => log('layerVisibilityChanging');
const onLayerVisibilityChanged = () => { log('layerVisibilityChanged'); refreshLayers(); };
const onLayerPropertyChanged = () => { log('layerPropertyChanged'); refreshLayers(); };
</script>

<style scoped>
.demo{font-family:Inter,Segoe UI,Arial,sans-serif;color:#243047;background:#f5f7fb;min-height:100vh;padding:20px;box-sizing:border-box}.header{margin-bottom:18px}.header h2{margin:0 0 6px;font-size:24px}.header p{margin:0;color:#64748b}.layout{display:grid;grid-template-columns:340px minmax(0,1fr);gap:18px;align-items:start}.sidebar{display:grid;gap:14px}.card,.viewer-card{background:white;border:1px solid #e2e8f0;border-radius:12px;padding:16px;box-shadow:0 2px 8px #10243a08}.card h3{margin:0 0 14px;font-size:16px}.layer-list{max-height:260px;overflow:auto;margin-bottom:10px}.layer-row{display:flex;align-items:center;gap:9px;padding:9px 7px;cursor:pointer;border-radius:6px}.layer-row:hover,.layer-row.active{background:#eaf2ff}.layer-name{flex:1;overflow-wrap:anywhere}.badge{font-size:11px;background:#e2e8f0;border-radius:10px;padding:3px 7px}.field{display:grid;gap:6px;margin-bottom:12px}.field label{font-size:13px;font-weight:600}.field input,.field select{border:1px solid #cbd5e1;border-radius:6px;padding:9px;width:100%;box-sizing:border-box}.check{display:flex;align-items:center;gap:8px;margin:10px 0;font-size:14px}.buttons{display:grid;grid-template-columns:1fr 1fr;gap:8px}button{padding:10px;border:1px solid #cbd5e1;border-radius:6px;background:white;color:#243047;cursor:pointer;font-weight:600}button.primary{background:#2563eb;border-color:#2563eb;color:white}button.danger{color:#b91c1c;border-color:#fecaca}button:disabled{opacity:.45;cursor:not-allowed}.full{width:100%;margin-top:9px}.hint{font-size:12px;color:#64748b}.events{max-height:150px;overflow:auto;font-size:12px}.event{padding:6px 0;border-bottom:1px solid #e2e8f0}.status{font-size:12px;color:#1d4ed8;overflow-wrap:anywhere}.viewer-heading{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}.viewer-heading span{color:#64748b;font-size:12px}@media(max-width:900px){.layout{grid-template-columns:1fr}.sidebar{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}}@media(max-width:380px){.demo{padding:10px}.buttons{grid-template-columns:1fr}}
</style>
