# Vue PDF Layer Management Demo

This sample provides a single-file Vue 3 UI for demonstrating Syncfusion PDF Viewer optional content groups (OCG/layers).

## Files

- `PDFViewer.vue`: replace `src/components/PDFViewer.vue` with this file.
- `public/layered-document.pdf`: supply your own PDF with actual OCG layers. This PDF is **not included**.

## Setup

1. In your existing Vue/Vite application, install the viewer package if needed:

   ```bash
   npm install @syncfusion/ej2-vue-pdfviewer
   ```

2. Copy `PDFViewer.vue` into `src/components/PDFViewer.vue`.
3. Ensure `src/App.vue` renders `<PDFViewer />`, importing it from `./components/PDFViewer.vue`.
4. Keep the Syncfusion PDF Viewer theme CSS imports already configured in your application.
5. Place a layered PDF at `public/layered-document.pdf`.
6. Run `npm run dev`.

## Features in the UI

- List and select top-level OCG nodes.
- Show and toggle visibility.
- Add layers/groups; edit name, visibility, lock, and print behavior.
- Move, remove, and clear layers.
- Request a FreeText annotation and PDF download.
- View layer event notifications and status messages.

## Important API compatibility note

**This is a complete Vue single-file component, not a verified end-to-end layer API implementation.** The component includes all referenced handlers and closes the template/script/style blocks. However, the layer operations use the following method names as **integration placeholders**: `addLayer`, `addGroup`, `setLayerVisibility`, `updateLayerProperties`, `moveLayer`, `removeLayer`, and `clearLayers`. Their existence, signatures, event names, and the `layerCollection` shape have **not been verified** against the installed `@syncfusion/ej2-vue-pdfviewer` version. The FreeText `layerId` association also requires verification. If a method is unavailable, the UI reports the issue instead of silently succeeding.

The `resourceUrl` is configured for `35.2.17`; align the npm package version and runtime assets. Verify that `LayerView` and related imports are exported by your installed package. If the build reports a missing export, consult the installed version's API rather than changing unrelated code.

## Sign-off checklist

- [ ] `npm run dev` compiles without Vue SFC errors.
- [ ] Viewer loads `layered-document.pdf` and displays its pages.
- [ ] Layer collection is populated from the loaded document.
- [ ] Visibility, add, group, property, move, remove, clear operations work with the installed API.
- [ ] FreeText annotation belongs to the intended OCG layer.
- [ ] Downloaded PDF retains expected layers, annotations, and print settings.
- [ ] Layer events fire as expected.

## References

- [Syncfusion Vue PDF Viewer API](https://ej2.syncfusion.com/vue/documentation/api/pdfviewer/index-default)
- [Syncfusion Vue PDF Viewer model](https://ej2.syncfusion.com/vue/documentation/api/pdfviewer/pdfviewermodel)
