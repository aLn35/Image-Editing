import { useState, useRef, useCallback } from 'react';
import { ImageState, ToolType, StyleType } from '@/types/editor';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { Upload, Undo2, Redo2, RotateCcw, Download, Loader2, Trash2 } from 'lucide-react';
import {
  removeBackground,
  applyGaussianBlur,
  applyContrast,
  applyBrightness,
  applySaturation,
  applyGrayscale,
  applySepia,
  applyHue,
  applySobelEdge,
  applyPrewittEdge,
  applyLaplacianEdge,
  applyMedianFilter,
  applyMaxFilter,
  applyMinFilter,
  applySharpen,
  applyErosion,
  applyDilation,
  applyOpening,
  applyClosing,
  applyGammaCorrection,
  applyThreshold,
  applyInvert,
  rotateImage,
  flipImage,
  resizeImage,
  cropImage,
  applyHistogramEqualization,
  applyContrastStretching,
  applyFFTFilter,
} from '@/utils/imageProcessing';
import { ToolPanel } from './ToolPanel';
import { ImageCanvas } from './ImageCanvas';
import { DrawingCanvas } from './DrawingCanvas';

export const ImageEditor = () => {
  const [images, setImages] = useState<ImageState[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<ToolType>('geometric');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showDrawing, setShowDrawing] = useState(false);
  const [toolParams, setToolParams] = useState({
    blur: 5,
    contrast: 1.2,
    brightness: 1.2,
    saturation: 1.2,
    hue: 0,
    gamma: 1.0,
    threshold: 128,
    rotationAngle: 45,
    resizeWidth: 0,
    resizeHeight: 0,
    cropX: 0,
    cropY: 0,
    cropWidth: 100,
    cropHeight: 100,
    kernelSize: 5,
    iterations: 1,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedImage = images.find((img) => img.id === selectedImageId);

  const addToHistory = useCallback((image: ImageState, newUrl: string) => {
    const newHistory = image.history.slice(0, image.historyIndex + 1);
    newHistory.push(newUrl);
    return {
      ...image,
      currentUrl: newUrl,
      history: newHistory,
      historyIndex: newHistory.length - 1,
    };
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newImages: ImageState[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();

      await new Promise<void>((resolve) => {
        reader.onload = (event) => {
          const url = event.target?.result as string;
          const img = new Image();
          img.onload = () => {
            const imageState: ImageState = {
              id: `${Date.now()}-${i}`,
              originalUrl: url,
              currentUrl: url,
              history: [url],
              historyIndex: 0,
              fileName: file.name,
              width: img.width,
              height: img.height,
            };
            newImages.push(imageState);
            resolve();
          };
          img.src = url;
        };
        reader.readAsDataURL(file);
      });
    }

    setImages((prev) => [...prev, ...newImages]);
    if (!selectedImageId && newImages.length > 0) {
      setSelectedImageId(newImages[0].id);
    }
    toast.success(`${newImages.length} images successfully uploaded`);
  };

  const undo = useCallback(() => {
    if (!selectedImage || selectedImage.historyIndex <= 0) return;

    setImages((prev) =>
      prev.map((img) =>
        img.id === selectedImageId
          ? {
              ...img,
              historyIndex: img.historyIndex - 1,
              currentUrl: img.history[img.historyIndex - 1],
            }
          : img
      )
    );
    toast.success('Undo successful');
  }, [selectedImage, selectedImageId]);

  const redo = useCallback(() => {
    if (!selectedImage || selectedImage.historyIndex >= selectedImage.history.length - 1) return;

    setImages((prev) =>
      prev.map((img) =>
        img.id === selectedImageId
          ? {
              ...img,
              historyIndex: img.historyIndex + 1,
              currentUrl: img.history[img.historyIndex + 1],
            }
          : img
      )
    );
    toast.success('Redo successful');
  }, [selectedImage, selectedImageId]);

  const reset = useCallback(() => {
    if (!selectedImage) return;

    setImages((prev) =>
      prev.map((img) =>
        img.id === selectedImageId
          ? {
              ...img,
              currentUrl: img.originalUrl,
              history: [img.originalUrl],
              historyIndex: 0,
            }
          : img
      )
    );
    toast.success('Image reset to original');
  }, [selectedImage, selectedImageId]);

  const deleteImage = useCallback(() => {
    if (!selectedImageId) return;

    const imageIndex = images.findIndex((img) => img.id === selectedImageId);
    const newImages = images.filter((img) => img.id !== selectedImageId);
    
    setImages(newImages);
    
    if (newImages.length > 0) {
      const newIndex = Math.min(imageIndex, newImages.length - 1);
      setSelectedImageId(newImages[newIndex].id);
    } else {
      setSelectedImageId(null);
    }
    
    toast.success('Image successfully deleted');
  }, [selectedImageId, images]);

  const applyEdit = async (operation: () => Promise<string>) => {
    if (!selectedImage) {
      toast.error('Please select an image first');
      return;
    }

    setIsProcessing(true);
    try {
      const newUrl = await operation();
      setImages((prev) =>
        prev.map((img) => (img.id === selectedImageId ? addToHistory(img, newUrl) : img))
      );
      toast.success('Edit successfully applied');
    } catch (error) {
      console.error('Error applying edit:', error);
      toast.error('Failed to apply edit');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleObjectRemoval = async () => {
    if (!selectedImage) return;
    
    setIsProcessing(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/object-removal`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            imageData: selectedImage.currentUrl,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to remove object');
      }

      const data = await response.json();
      const newUrl = data.imageData;

      setImages((prev) =>
        prev.map((img) => (img.id === selectedImageId ? addToHistory(img, newUrl) : img))
      );
      toast.success('Object removal successful');
    } catch (error) {
      console.error('Error removing object:', error);
      toast.error('Failed to remove object');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStyleTransfer = async (style: StyleType) => {
    if (!selectedImage) return;
    
    setIsProcessing(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/style-transfer`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            imageData: selectedImage.currentUrl,
            style,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to apply style transfer');
      }

      const data = await response.json();
      const newUrl = data.imageData;

      setImages((prev) =>
        prev.map((img) => (img.id === selectedImageId ? addToHistory(img, newUrl) : img))
      );
      toast.success('Style transfer successfully applied');
    } catch (error) {
      console.error('Error applying style transfer:', error);
      toast.error('Failed to apply style transfer');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrawingSave = (dataUrl: string) => {
    if (!selectedImage) return;
    
    setImages((prev) =>
      prev.map((img) => (img.id === selectedImageId ? addToHistory(img, dataUrl) : img))
    );
    setShowDrawing(false);
    toast.success('Drawing successfully saved');
  };

  const handleToolAction = useCallback(
    async (action: string, params?: any) => {
      if (!selectedImage) {
        toast.error('Please select an image first');
        return;
      }

      switch (action) {
        // Geometric
        case 'rotate':
          applyEdit(() => rotateImage(selectedImage.currentUrl, params.angle));
          break;
        case 'flip':
          applyEdit(() => flipImage(selectedImage.currentUrl, params.direction));
          break;
        case 'resize':
          if (params.width && params.height) {
            applyEdit(() => resizeImage(selectedImage.currentUrl, params.width, params.height));
          }
          break;
        case 'crop':
          if (params.x !== undefined && params.y !== undefined && params.width && params.height) {
            applyEdit(() => cropImage(selectedImage.currentUrl, params.x, params.y, params.width, params.height));
          }
          break;

        // Color
        case 'brightness':
          applyEdit(() => applyBrightness(selectedImage.currentUrl, toolParams.brightness));
          break;
        case 'contrast':
          applyEdit(() => applyContrast(selectedImage.currentUrl, toolParams.contrast));
          break;
        case 'saturation':
          applyEdit(() => applySaturation(selectedImage.currentUrl, toolParams.saturation));
          break;
        case 'hue':
          applyEdit(() => applyHue(selectedImage.currentUrl, toolParams.hue));
          break;

        // Filters
        case 'blur':
          applyEdit(() => applyGaussianBlur(selectedImage.currentUrl, toolParams.blur));
          break;
        case 'sharpen':
          applyEdit(() => applySharpen(selectedImage.currentUrl));
          break;
        case 'median':
          applyEdit(() => applyMedianFilter(selectedImage.currentUrl, toolParams.kernelSize || 3));
          break;
        case 'maxFilter':
          applyEdit(() => applyMaxFilter(selectedImage.currentUrl, toolParams.kernelSize || 3));
          break;
        case 'minFilter':
          applyEdit(() => applyMinFilter(selectedImage.currentUrl, toolParams.kernelSize || 3));
          break;
        case 'sobel':
          applyEdit(() => applySobelEdge(selectedImage.currentUrl));
          break;
        case 'prewitt':
          applyEdit(() => applyPrewittEdge(selectedImage.currentUrl));
          break;
        case 'laplacian':
          applyEdit(() => applyLaplacianEdge(selectedImage.currentUrl));
          break;
        case 'grayscale':
          applyEdit(() => applyGrayscale(selectedImage.currentUrl));
          break;
        case 'sepia':
          applyEdit(() => applySepia(selectedImage.currentUrl));
          break;
        case 'invert':
          applyEdit(() => applyInvert(selectedImage.currentUrl));
          break;

        // Morphology
        case 'erosion':
          applyEdit(() => 
            applyErosion(
              selectedImage.currentUrl, 
              params?.kernelSize || toolParams.kernelSize || 5,
              params?.iterations || toolParams.iterations || 1
            )
          );
          break;
        case 'dilation':
          applyEdit(() => 
            applyDilation(
              selectedImage.currentUrl, 
              params?.kernelSize || toolParams.kernelSize || 5,
              params?.iterations || toolParams.iterations || 1
            )
          );
          break;
        case 'opening':
          applyEdit(() =>
            applyOpening(
              selectedImage.currentUrl,
              params?.kernelSize || toolParams.kernelSize || 5,
              params?.iterations || toolParams.iterations || 1
            )
          );
          break;
        case 'closing':
          applyEdit(() =>
            applyClosing(
              selectedImage.currentUrl,
              params?.kernelSize || toolParams.kernelSize || 5,
              params?.iterations || toolParams.iterations || 1
            )
          );
          break;

        // Enhancement
        case 'gamma':
          applyEdit(() => applyGammaCorrection(selectedImage.currentUrl, toolParams.gamma));
          break;
        case 'threshold':
          applyEdit(() => applyThreshold(selectedImage.currentUrl, toolParams.threshold));
          break;
        case 'histogramEqualization':
          applyEdit(() => applyHistogramEqualization(selectedImage.currentUrl));
          break;
        case 'contrastStretching':
          applyEdit(() => applyContrastStretching(selectedImage.currentUrl));
          break;

        // AI
        case 'bgRemoval':
          applyEdit(() => removeBackground(selectedImage.currentUrl));
          break;
        case 'autoColorCorrect':
          // Simple auto correction: brightness + contrast + saturation
          applyEdit(async () => {
            let result = selectedImage.currentUrl;
            result = await applyBrightness(result, 1.1);
            result = await applyContrast(result, 1.15);
            result = await applySaturation(result, 1.1);
            return result;
          });
          break;
        case 'objectRemoval':
          await handleObjectRemoval();
          break;

        // Frequency Domain
        case 'fft':
          applyEdit(() => applyFFTFilter(selectedImage.currentUrl, params.filterType));
          break;

        // Drawing
        case 'openDrawing':
          setShowDrawing(true);
          break;

        // Style Transfer
        case 'styleTransfer':
          await handleStyleTransfer(params.style);
          break;
      }
    },
    [selectedImage, toolParams, applyEdit]
  );

  const downloadImage = () => {
    if (!selectedImage) return;

    const link = document.createElement('a');
    link.href = selectedImage.currentUrl;
    link.download = `edited_${selectedImage.fileName}`;
    link.click();
    toast.success('Image successfully downloaded');
  };

  const downloadAllImages = () => {
    images.forEach((img) => {
      const link = document.createElement('a');
      link.href = img.currentUrl;
      link.download = `edited_${img.fileName}`;
      link.click();
    });
    toast.success(`${images.length} images successfully downloaded`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                PIX-CRAFT
              </h1>
              <p className="text-sm text-muted-foreground">
               Image Editor With AI
              </p>
            </div>

            <div className="flex gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="default"
                className="gap-2"
              >
                <Upload className="w-4 h-4" />
                Upload Images
              </Button>
              {images.length > 0 && (
                <Button onClick={downloadAllImages} variant="secondary" className="gap-2">
                  <Download className="w-4 h-4" />
                  Download All
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {images.length === 0 ? (
        <div className="container mx-auto px-4 py-20">
          <Card className="p-20 text-center border-dashed border-2">
            <div className="space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                <Upload className="w-10 h-10 text-primary" />
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-2">Upload images to start editing</h3>
                <p className="text-muted-foreground">
                  Supports multiple uploads and comprehensive image processing
                </p>
              </div>
                <Button onClick={() => fileInputRef.current?.click()} size="lg" className="gap-2">
                  <Upload className="w-5 h-5" />
                  Select Images
                </Button>
            </div>
          </Card>
        </div>
      ) : (
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-12 gap-4 h-[calc(100vh-180px)]">
            {/* Image List Sidebar */}
            <div className="col-span-2">
              <Card className="p-3 h-full overflow-y-auto">
                <h3 className="font-semibold text-sm mb-3">Images ({images.length})</h3>
                <div className="space-y-2">
                  {images.map((img) => (
                    <button
                      key={img.id}
                      onClick={() => setSelectedImageId(img.id)}
                      className={`w-full p-2 rounded-lg border-2 transition-all relative group ${
                        selectedImageId === img.id
                          ? 'border-primary bg-primary/10'
                          : 'border-transparent hover:border-border'
                      }`}
                    >
                      <img
                        src={img.currentUrl}
                        alt={img.fileName}
                        className="w-full h-20 object-cover rounded"
                      />
                      <p className="text-xs mt-1 truncate">{img.fileName}</p>
                    </button>
                  ))}
                </div>
              </Card>
            </div>

            {/* Tool Panel */}
            <div className="col-span-3">
              <ToolPanel
                activeTool={activeTool}
                onToolChange={setActiveTool}
                onAction={handleToolAction}
                isProcessing={isProcessing}
                toolParams={toolParams}
                onParamChange={setToolParams}
              />
            </div>

            {/* Main Canvas Area */}
            <div className="col-span-7 space-y-4">
              {/* Controls */}
              <Card className="p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <Button
                      onClick={undo}
                      disabled={!selectedImage || selectedImage.historyIndex <= 0}
                      variant="secondary"
                      size="sm"
                      className="gap-2"
                    >
                      <Undo2 className="w-4 h-4" />
                      Undo
                    </Button>
                    <Button
                      onClick={redo}
                      disabled={
                        !selectedImage ||
                        selectedImage.historyIndex >= selectedImage.history.length - 1
                      }
                      variant="secondary"
                      size="sm"
                      className="gap-2"
                    >
                      <Redo2 className="w-4 h-4" />
                      Redo
                    </Button>
                    <Button onClick={reset} variant="secondary" size="sm" className="gap-2">
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </Button>
                    <Button
                      onClick={deleteImage}
                      variant="destructive"
                      size="sm"
                      className="gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </Button>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    Step: {selectedImage?.historyIndex ?? 0} /{' '}
                    {(selectedImage?.history.length ?? 1) - 1}
                  </div>

                  <Button onClick={downloadImage} variant="default" size="sm" className="gap-2">
                    <Download className="w-4 h-4" />
                    Download
                  </Button>
                </div>
              </Card>

              {/* Canvas */}
              {selectedImage && (
                <ImageCanvas imageUrl={selectedImage.currentUrl} isProcessing={isProcessing} />
              )}
            </div>
          </div>
        </div>
      )}

      {isProcessing && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="p-8 space-y-4 text-center">
            <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
            <p className="text-lg font-medium">Processing image...</p>
            <p className="text-sm text-muted-foreground">Please wait</p>
          </Card>
        </div>
      )}

      {/* Drawing Canvas Modal */}
      {showDrawing && selectedImage && (
        <DrawingCanvas
          imageUrl={selectedImage.currentUrl}
          onSave={handleDrawingSave}
          onCancel={() => setShowDrawing(false)}
        />
      )}
    </div>
  );
};