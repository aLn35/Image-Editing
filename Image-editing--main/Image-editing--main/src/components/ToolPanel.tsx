import { ToolType } from '@/types/editor';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Move,
  Palette,
  Sparkles,
  Layers,
  Zap,
  Wand2,
  Brain,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Crop,
  Sun,
  Contrast,
  Droplets,
  ImageIcon,
  Eraser,
  Scissors,
  Settings,
} from 'lucide-react';

interface ToolPanelProps {
  activeTool: ToolType;
  onToolChange: (tool: ToolType) => void;
  onAction: (action: string, params?: any) => void;
  isProcessing: boolean;
  toolParams: any;
  onParamChange: (params: any) => void;
}

export const ToolPanel = ({
  activeTool,
  onToolChange,
  onAction,
  isProcessing,
  toolParams,
  onParamChange,
}: ToolPanelProps) => {
  const toolCategories = [
    { id: 'geometric' as ToolType, icon: Move, label: 'Geometric' },
    { id: 'color' as ToolType, icon: Palette, label: 'Color' },
    { id: 'filters' as ToolType, icon: Sparkles, label: 'Filters' },
    { id: 'morphology' as ToolType, icon: Layers, label: 'Morphology' },
    { id: 'enhancement' as ToolType, icon: Zap, label: 'Enhancement' },
    { id: 'frequency' as ToolType, icon: Settings, label: 'Frequency' },
    { id: 'drawing' as ToolType, icon: Wand2, label: 'Drawing' },
    { id: 'style' as ToolType, icon: ImageIcon, label: 'Style Transfer' },
    { id: 'ai' as ToolType, icon: Brain, label: 'AI Tools' },
  ];

  return (
    <Card className="p-4 h-full overflow-y-auto">
      <Tabs value={activeTool} onValueChange={(v) => onToolChange(v as ToolType)}>
        <TabsList className="grid grid-cols-3 gap-2 h-auto mb-4">
          {toolCategories.map((tool) => {
            const Icon = tool.icon;
            return (
              <TabsTrigger
                key={tool.id}
                value={tool.id}
                className="flex flex-col gap-1 py-1"
              >
                <Icon className="w-3 h-3" />
                <span className="text-[10px]">{tool.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {/* Geometric Transformations */}
        <TabsContent value="geometric" className="space-y-3">
          <h3 className="font-semibold text-sm mb-3">Geometric Transformations</h3>
          
          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={() => onAction('rotate', { angle: 90 })}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
              className="gap-2"
            >
              <RotateCw className="w-4 h-4" />
              Rotate 90°
            </Button>
            <Button
              onClick={() => onAction('rotate', { angle: -90 })}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
              className="gap-2"
            >
              <RotateCw className="w-4 h-4 scale-x-[-1]" />
              Rotate -90°
            </Button>
            <Button
              onClick={() => onAction('flip', { direction: 'horizontal' })}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
              className="gap-2"
            >
              <FlipHorizontal className="w-4 h-4" />
              Flip H
            </Button>
            <Button
              onClick={() => onAction('flip', { direction: 'vertical' })}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
              className="gap-2"
            >
              <FlipVertical className="w-4 h-4" />
              Flip V
            </Button>
          </div>

          <div className="space-y-2 pt-2 border-t">
            <Label className="text-xs">Custom Rotation (degrees)</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                value={toolParams.rotationAngle || 45}
                onChange={(e) =>
                  onParamChange({ ...toolParams, rotationAngle: Number(e.target.value) })
                }
                className="flex-1"
              />
              <Button
                onClick={() => onAction('rotate', { angle: toolParams.rotationAngle || 45 })}
                disabled={isProcessing}
                size="sm"
              >
                Apply
              </Button>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t">
            <Label className="text-xs">Resize</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                placeholder="Width"
                value={toolParams.resizeWidth || ''}
                onChange={(e) =>
                  onParamChange({ ...toolParams, resizeWidth: Number(e.target.value) })
                }
              />
              <Input
                type="number"
                placeholder="Height"
                value={toolParams.resizeHeight || ''}
                onChange={(e) =>
                  onParamChange({ ...toolParams, resizeHeight: Number(e.target.value) })
                }
              />
            </div>
            <Button
              onClick={() =>
                onAction('resize', {
                  width: toolParams.resizeWidth,
                  height: toolParams.resizeHeight,
                })
              }
              disabled={isProcessing || !toolParams.resizeWidth || !toolParams.resizeHeight}
              size="sm"
              className="w-full"
            >
              Apply Resize
            </Button>
          </div>

          <div className="space-y-2 pt-2 border-t">
            <Label className="text-xs">Crop</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                placeholder="X"
                value={toolParams.cropX || ''}
                onChange={(e) =>
                  onParamChange({ ...toolParams, cropX: Number(e.target.value) })
                }
              />
              <Input
                type="number"
                placeholder="Y"
                value={toolParams.cropY || ''}
                onChange={(e) =>
                  onParamChange({ ...toolParams, cropY: Number(e.target.value) })
                }
              />
              <Input
                type="number"
                placeholder="Width"
                value={toolParams.cropWidth || ''}
                onChange={(e) =>
                  onParamChange({ ...toolParams, cropWidth: Number(e.target.value) })
                }
              />
              <Input
                type="number"
                placeholder="Height"
                value={toolParams.cropHeight || ''}
                onChange={(e) =>
                  onParamChange({ ...toolParams, cropHeight: Number(e.target.value) })
                }
              />
            </div>
            <Button
              onClick={() =>
                onAction('crop', {
                  x: toolParams.cropX,
                  y: toolParams.cropY,
                  width: toolParams.cropWidth,
                  height: toolParams.cropHeight,
                })
              }
              disabled={isProcessing || !toolParams.cropWidth || !toolParams.cropHeight}
              size="sm"
              className="w-full gap-2"
            >
              <Crop className="w-4 h-4" />
              Apply Crop
            </Button>
          </div>
        </TabsContent>

        {/* Color Adjustments */}
        <TabsContent value="color" className="space-y-4">
          <h3 className="font-semibold text-sm mb-3">Color Adjustments</h3>

          <div className="space-y-2">
            <Label className="text-xs">Brightness: {toolParams.brightness?.toFixed(2) || 1.0}x</Label>
            <Slider
              value={[toolParams.brightness * 100 || 100]}
              onValueChange={([value]) =>
                onParamChange({ ...toolParams, brightness: value / 100 })
              }
              min={50}
              max={200}
              step={5}
            />
            <Button
              onClick={() => onAction('brightness')}
              disabled={isProcessing}
              size="sm"
              className="w-full gap-2"
            >
              <Sun className="w-4 h-4" />
              Apply
            </Button>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Contrast: {toolParams.contrast?.toFixed(2) || 1.0}x</Label>
            <Slider
              value={[toolParams.contrast * 100 || 100]}
              onValueChange={([value]) =>
                onParamChange({ ...toolParams, contrast: value / 100 })
              }
              min={50}
              max={200}
              step={5}
            />
            <Button
              onClick={() => onAction('contrast')}
              disabled={isProcessing}
              size="sm"
              className="w-full gap-2"
            >
              <Contrast className="w-4 h-4" />
              Apply
            </Button>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Saturation: {toolParams.saturation?.toFixed(2) || 1.0}x</Label>
            <Slider
              value={[toolParams.saturation * 100 || 100]}
              onValueChange={([value]) =>
                onParamChange({ ...toolParams, saturation: value / 100 })
              }
              min={0}
              max={200}
              step={5}
            />
            <Button
              onClick={() => onAction('saturation')}
              disabled={isProcessing}
              size="sm"
              className="w-full gap-2"
            >
              <Droplets className="w-4 h-4" />
              Apply
            </Button>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Hue Rotate: {toolParams.hue || 0}°</Label>
            <Slider
              value={[toolParams.hue || 0]}
              onValueChange={([value]) => onParamChange({ ...toolParams, hue: value })}
              min={0}
              max={360}
              step={1}
            />
            <Button
              onClick={() => onAction('hue')}
              disabled={isProcessing}
              size="sm"
              className="w-full"
            >
              Apply Hue
            </Button>
          </div>
        </TabsContent>

        {/* Filters */}
        <TabsContent value="filters" className="space-y-3">
          <h3 className="font-semibold text-sm mb-3">Filters & Edge Detection</h3>

          <div className="space-y-2">
            <Label className="text-xs">Gaussian Blur: {toolParams.blur || 5}px</Label>
            <Slider
              value={[toolParams.blur || 5]}
              onValueChange={([value]) => onParamChange({ ...toolParams, blur: value })}
              min={1}
              max={20}
              step={1}
            />
            <Button
              onClick={() => onAction('blur')}
              disabled={isProcessing}
              size="sm"
              className="w-full"
            >
              Apply Blur
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t">
            <Button
              onClick={() => onAction('sharpen')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Sharpen
            </Button>
            <Button
              onClick={() => onAction('median')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Median Filter
            </Button>
            <Button
              onClick={() => onAction('maxFilter')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Max Filter
            </Button>
            <Button
              onClick={() => onAction('minFilter')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Min Filter
            </Button>
            <Button
              onClick={() => onAction('prewitt')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Prewitt Edge
            </Button>
            <Button
              onClick={() => onAction('laplacian')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Laplacian Edge
            </Button>
            <Button
              onClick={() => onAction('sobel')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Sobel Edge
            </Button>
            <Button
              onClick={() => onAction('grayscale')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Grayscale
            </Button>
            <Button
              onClick={() => onAction('sepia')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Sepia
            </Button>
            <Button
              onClick={() => onAction('invert')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Invert
            </Button>
          </div>
        </TabsContent>

        {/* Morphological Operations */}
        <TabsContent value="morphology" className="space-y-3">
          <h3 className="font-semibold text-sm mb-3">Morphological Operations</h3>
          
          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={() => onAction('erosion')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Erosion
            </Button>
            <Button
              onClick={() => onAction('dilation')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Dilation
            </Button>
            <Button
              onClick={() => onAction('opening')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Opening
            </Button>
            <Button
              onClick={() => onAction('closing')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Closing
            </Button>
          </div>

          <p className="text-xs text-muted-foreground pt-2">
            Opening: Erosion → Dilation | Closing: Dilation → Erosion
          </p>
        </TabsContent>

        {/* Enhancement */}
        <TabsContent value="enhancement" className="space-y-4">
          <h3 className="font-semibold text-sm mb-3">Image Enhancement</h3>

          <div className="space-y-2">
            <Label className="text-xs">Gamma Correction: {toolParams.gamma?.toFixed(2) || 1.0}</Label>
            <Slider
              value={[toolParams.gamma * 100 || 100]}
              onValueChange={([value]) =>
                onParamChange({ ...toolParams, gamma: value / 100 })
              }
              min={10}
              max={300}
              step={10}
            />
            <Button
              onClick={() => onAction('gamma')}
              disabled={isProcessing}
              size="sm"
              className="w-full"
            >
              Apply Gamma
            </Button>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Threshold: {toolParams.threshold || 128}</Label>
            <Slider
              value={[toolParams.threshold || 128]}
              onValueChange={([value]) =>
                onParamChange({ ...toolParams, threshold: value })
              }
              min={0}
              max={255}
              step={1}
            />
            <Button
              onClick={() => onAction('threshold')}
              disabled={isProcessing}
              size="sm"
              className="w-full"
            >
              Apply Threshold
            </Button>
          </div>

          <div className="space-y-2 pt-2 border-t">
            <Button
              onClick={() => onAction('histogramEqualization')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
              className="w-full"
            >
              Histogram Equalization
            </Button>
            <p className="text-xs text-muted-foreground">
              Enhance contrast by redistributing intensity values
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t">
            <Button
              onClick={() => onAction('contrastStretching')}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
              className="w-full"
            >
              Contrast Stretching
            </Button>
            <p className="text-xs text-muted-foreground">
              Stretch the range of intensity values for better contrast
            </p>
          </div>
        </TabsContent>

        {/* AI Tools */}
        <TabsContent value="ai" className="space-y-3">
          <h3 className="font-semibold text-sm mb-3">AI-Powered Features</h3>

          <div className="space-y-2">
            <Button
              onClick={() => onAction('bgRemoval')}
              disabled={isProcessing}
              variant="default"
              size="sm"
              className="w-full gap-2"
            >
              <Eraser className="w-4 h-4" />
              Remove Background
            </Button>
            <p className="text-xs text-muted-foreground">
              AI-powered background removal using segmentation
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t">
            <Button
              onClick={() => onAction('autoColorCorrect')}
              disabled={isProcessing}
              variant="default"
              size="sm"
              className="w-full gap-2"
            >
              <Wand2 className="w-4 h-4" />
              Auto Color Correction
            </Button>
            <p className="text-xs text-muted-foreground">
              Automatically enhance colors, brightness, and contrast
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t">
            <Button
              onClick={() => onAction('objectRemoval')}
              disabled={isProcessing}
              variant="default"
              size="sm"
              className="w-full gap-2"
            >
              <Scissors className="w-4 h-4" />
              Object Removal
            </Button>
            <p className="text-xs text-muted-foreground">
              AI-powered content-aware fill
            </p>
          </div>
        </TabsContent>

        {/* Frequency Domain */}
        <TabsContent value="frequency" className="space-y-3">
          <h3 className="font-semibold text-sm mb-3">Frequency Domain Operations</h3>
          
          <div className="space-y-2">
            <Button
              onClick={() => onAction('fft', { filterType: 'lowpass' })}
              disabled={isProcessing}
              size="sm"
              className="w-full"
            >
              Low-Pass Filter
            </Button>
            <p className="text-xs text-muted-foreground">
              Smooth image, reduce noise
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t">
            <Button
              onClick={() => onAction('fft', { filterType: 'highpass' })}
              disabled={isProcessing}
              size="sm"
              className="w-full"
            >
              High-Pass Filter
            </Button>
            <p className="text-xs text-muted-foreground">
              Enhance edges and details
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t">
            <Button
              onClick={() => onAction('fft', { filterType: 'bandpass' })}
              disabled={isProcessing}
              size="sm"
              className="w-full"
            >
              Band-Pass Filter
            </Button>
            <p className="text-xs text-muted-foreground">
              Balance between smoothing and sharpening
            </p>
          </div>
        </TabsContent>

        {/* Drawing & Annotation */}
        <TabsContent value="drawing" className="space-y-3">
          <h3 className="font-semibold text-sm mb-3">Drawing & Annotation</h3>
          
          <div className="space-y-2">
            <Button
              onClick={() => onAction('openDrawing')}
              disabled={isProcessing}
              variant="default"
              size="sm"
              className="w-full gap-2"
            >
              <Wand2 className="w-4 h-4" />
              Open Drawing Canvas
            </Button>
            <p className="text-xs text-muted-foreground">
              Draw shapes, add text, freehand drawing, and annotations
            </p>
          </div>
        </TabsContent>

        {/* Style Transfer */}
        <TabsContent value="style" className="space-y-3">
          <h3 className="font-semibold text-sm mb-3">Artistic Style Transfer</h3>
          
          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={() => onAction('styleTransfer', { style: 'impressionist' })}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Impressionist
            </Button>
            <Button
              onClick={() => onAction('styleTransfer', { style: 'watercolor' })}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Watercolor
            </Button>
            <Button
              onClick={() => onAction('styleTransfer', { style: 'oil-painting' })}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Oil Painting
            </Button>
            <Button
              onClick={() => onAction('styleTransfer', { style: 'sketch' })}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Sketch
            </Button>
            <Button
              onClick={() => onAction('styleTransfer', { style: 'pop-art' })}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Pop Art
            </Button>
            <Button
              onClick={() => onAction('styleTransfer', { style: 'abstract' })}
              disabled={isProcessing}
              variant="secondary"
              size="sm"
            >
              Abstract
            </Button>
          </div>
          <p className="text-xs text-muted-foreground pt-2">
            AI-powered artistic style transformation
          </p>
        </TabsContent>
      </Tabs>
    </Card>
  );
};
