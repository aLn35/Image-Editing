# TODO: Add Crop, Histogram Equalization, Contrast Stretching, Fix Morphological Operations, and Add Edge Detection & Non-linear Filters

## Tasks

- [x] Add crop parameters (cropX, cropY, cropWidth, cropHeight) to toolParams in ImageEditor.tsx
- [x] Import cropImage in ImageEditor.tsx
- [x] Add 'crop' case to handleToolAction in ImageEditor.tsx
- [x] Add crop input fields and apply button to ToolPanel.tsx in Geometric Transformations section
- [x] Implement applyHistogramEqualization function in imageProcessing.ts
- [x] Implement applyContrastStretching function in imageProcessing.ts
- [x] Import new functions in ImageEditor.tsx
- [x] Add 'histogramEqualization' and 'contrastStretching' cases to handleToolAction
- [x] Add buttons for histogram equalization and contrast stretching in ToolPanel.tsx (Enhancement section)
- [x] Update toolParams if needed for these new features
- [x] Fix Morphological Operations (Erosion, Dilation, Opening, Closing) to support kernelSize and iterations parameters
- [x] Update applyErosion and applyDilation to accept kernelSize and iterations
- [x] Implement applyOpening and applyClosing functions
- [x] Import applyOpening and applyClosing in ImageEditor.tsx
- [x] Update opening and closing cases in handleToolAction
- [x] Implement applyPrewittEdge function in imageProcessing.ts
- [x] Implement applyLaplacianEdge function in imageProcessing.ts
- [x] Implement applyMaxFilter function in imageProcessing.ts
- [x] Implement applyMinFilter function in imageProcessing.ts
- [x] Import new edge detection and non-linear filter functions in ImageEditor.tsx
- [x] Add 'prewitt', 'laplacian', 'maxFilter', 'minFilter' cases to handleToolAction
- [x] Add buttons for Prewitt, Laplacian, Max Filter, Min Filter in ToolPanel.tsx (Filters section)
- [ ] Test all new features after implementation

## Progress

- [x] Plan approved by user
- [x] Implementation started
- [x] Crop feature implemented
- [x] Histogram equalization implemented
- [x] Contrast stretching implemented
- [x] Morphological operations fixed
