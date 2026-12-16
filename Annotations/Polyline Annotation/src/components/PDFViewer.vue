<template>
  <div class="pdf-viewer-container">

    <div class="control-section">

      <button type="button" @click="togglePolyLine">
        Toggle PolyLine
      </button>

      <button type="button" @click="addPolyLine">
        Add Annotation
      </button>

      <button type="button" @click="editPolyLine">
        Edit Added Annotation
      </button>

      <button type="button" @click="deleteAnnotation">
        Delete Annotation
      </button>

    </div>

    <ejs-pdfviewer
      id="container"
      ref="pdfviewer"
      :documentPath="documentPath"
      :resourceUrl="resourceUrl"
      :isAnnotationToolbarOpen="true"
      :isCommandPanelOpen="true"
      :style="{ height: '640px', display: 'block' }"
    />

  </div>
</template>

<script setup>
import { provide, ref } from 'vue';

import {
  PdfViewerComponent as EjsPdfviewer,
  Toolbar,
  Magnification,
  Navigation,
  LinkAnnotation,
  BookmarkView,
  ThumbnailView,
  Print,
  TextSelection,
  Annotation,
  TextSearch,
  FormFields,
  FormDesigner,
  PageOrganizer
} from '@syncfusion/ej2-vue-pdfviewer';

const pdfviewer = ref(null);

const documentPath = ref(
  'https://cdn.syncfusion.com/content/pdf/pdf-succinctly.pdf'
);

const resourceUrl = ref(
  'https://cdn.syncfusion.com/ej2/34.2.2/dist/ej2-pdfviewer-lib'
);

provide('PdfViewer', [
  Toolbar,
  Magnification,
  Navigation,
  LinkAnnotation,
  BookmarkView,
  ThumbnailView,
  Print,
  TextSelection,
  Annotation,
  TextSearch,
  FormFields,
  FormDesigner,
  PageOrganizer
]);

const getViewer = () => pdfviewer.value?.ej2Instances;


// Enable Polyline annotation drawing mode
const togglePolyLine = () => {
  const viewer = getViewer();

  if (!viewer) return;

  viewer.annotation.setAnnotationMode('Polyline');
};


// Add Polyline annotation programmatically
const addPolyLine = () => {
  const viewer = getViewer();

  if (!viewer) return;

  viewer.annotation.addAnnotation('Polyline', {
    pageNumber: 1,
    vertexPoints: [
      { x: 100, y: 100 },
      { x: 200, y: 150 },
      { x: 300, y: 100 }
    ],
    strokeColor: '#FF0000',
    thickness: 2,
    opacity: 1,
    author: 'Guest',
    subject: 'Polyline Annotation'
  });
};


// Edit the added Polyline annotation
const editPolyLine = () => {
  const viewer = getViewer();

  if (!viewer) return;

  const polyline = viewer.annotationCollection.find(
    annotation => annotation.subject === 'Polyline Annotation'
  );

  if (polyline) {
    polyline.strokeColor = '#0000FF';
    polyline.thickness = 5;
    polyline.opacity = 0.5;
    polyline.subject = 'Edited Polyline';

    polyline.vertexPoints = [
      { x: 100, y: 100 },
      { x: 250, y: 200 },
      { x: 400, y: 120 }
    ];

    viewer.annotation.editAnnotation(polyline);
  }
};


// Delete the most recently added annotation
const deleteAnnotation = () => {
  const viewer = getViewer();

  if (!viewer) return;

  if (
    viewer.annotationCollection &&
    viewer.annotationCollection.length > 0
  ) {
    viewer.annotation.deleteAnnotationById(
      viewer.annotationCollection[
        viewer.annotationCollection.length - 1
      ].annotationId
    );
  }
};
</script>

<style scoped>
.pdf-viewer-container {
  margin: 50px 90px;
}

.control-section {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.control-section button {
  padding: 6px 12px;
  font-size: 13px;
  color: #1b1b1b;
  background: #ffffff;
  border: 1px solid #bdbdbd;
  border-radius: 4px;
  cursor: pointer;
}

.control-section button:hover {
  background: #f5f5f5;
  border-color: #1976d2;
}

.control-section button:focus-visible {
  outline: 2px solid #1976d2;
  outline-offset: 1px;
}
</style>