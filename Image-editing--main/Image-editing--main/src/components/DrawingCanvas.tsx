import { useEffect, useRef, useState, useCallback } from "react";
import { Canvas as FabricCanvas, PencilBrush, Circle, Rect, Triangle, IText, FabricImage } from "fabric";
import { Paintbrush, Square, Eraser, Undo2, Redo2, Type } from "lucide-react";

interface DrawingCanvasProps {
  imageUrl: string;
  onSave: (dataUrl: string) => void;
  onCancel: () => void;
}

export const DrawingCanvas = ({ imageUrl, onSave, onCancel }: DrawingCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<FabricCanvas | null>(null);
  const [brushColor, setBrushColor] = useState("#FF0000");
  const [brushSize, setBrushSize] = useState(5);
  const [activeTool, setActiveTool] = useState<"draw" | "rectangle" | "circle" | "triangle" | "text" | "erase" | "fill">("draw");
  const [history, setHistory] = useState<string[]>([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const [fontFamily, setFontFamily] = useState("Arial");
  const [fontSize, setFontSize] = useState(30);
  const isLoadingRef = useRef(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = new FabricCanvas(canvasRef.current!, {
        width: img.width,
        height: img.height,
        backgroundColor: '#ffffff',
      });

      FabricImage.fromURL(imageUrl).then((fabricImg) => {
        canvas.backgroundImage = fabricImg;
        canvas.renderAll();
        
        setTimeout(() => {
          const initialState = JSON.stringify(canvas.toJSON(['backgroundImage']));
          setHistory([initialState]);
          setHistoryStep(0);
        }, 200);
      });

      const brush = new PencilBrush(canvas);
      brush.color = brushColor;
      brush.width = brushSize;
      canvas.freeDrawingBrush = brush;

      setFabricCanvas(canvas);
    };
    img.src = imageUrl;

    return () => {
      fabricCanvas?.dispose();
    };
  }, [imageUrl]);

  const saveState = useCallback(() => {
    if (!fabricCanvas || isLoadingRef.current) return;
    
    setTimeout(() => {
      const json = JSON.stringify(fabricCanvas.toJSON(['backgroundImage']));
      setHistory(prev => {
        const newHistory = prev.slice(0, historyStep + 1);
        return [...newHistory, json];
      });
      setHistoryStep(prev => prev + 1);
    }, 100);
  }, [fabricCanvas, historyStep]);

  const handleAddShape = useCallback((shape: "rectangle" | "circle" | "triangle" | "text", pointer?: { x: number; y: number }) => {
    if (!fabricCanvas) return;

    const left = pointer ? pointer.x : 100;
    const top = pointer ? pointer.y : 100;

    let object;
    switch (shape) {
      case "rectangle":
        object = new Rect({
          left: left - 50,
          top: top - 50,
          fill: 'transparent',
          width: 100,
          height: 100,
          stroke: brushColor,
          strokeWidth: 2,
        });
        break;
      case "circle":
        object = new Circle({
          left: left - 50,
          top: top - 50,
          fill: 'transparent',
          radius: 50,
          stroke: brushColor,
          strokeWidth: 2,
        });
        break;
      case "triangle":
        object = new Triangle({
          left: left - 50,
          top: top - 50,
          fill: 'transparent',
          width: 100,
          height: 100,
          stroke: brushColor,
          strokeWidth: 2,
        });
        break;
      case "text":
        object = new IText('Text', {
          left: left - 30,
          top: top - 15,
          fill: brushColor,
          fontSize: fontSize,
          fontFamily: fontFamily,
          editable: true,
        });
        setTimeout(() => {
          if (object && fabricCanvas) {
            fabricCanvas.setActiveObject(object);
            (object as IText).enterEditing();
            (object as IText).selectAll();
          }
        }, 50);
        break;
    }
    if (object) {
      object.selectable = true;
      object.evented = true;
      fabricCanvas.add(object);
      fabricCanvas.setActiveObject(object);
      fabricCanvas.renderAll();
    }
  }, [fabricCanvas, brushColor, fontFamily, fontSize]);

  const handleFill = useCallback((pointer: { x: number; y: number }) => {
    if (!fabricCanvas) return;

    const objects = fabricCanvas.getObjects();
    for (const obj of objects) {
      if (obj.containsPoint(pointer as any)) {
        obj.set('fill', brushColor);
        fabricCanvas.renderAll();
        saveState();
        break;
      }
    }
  }, [fabricCanvas, brushColor, saveState]);

  useEffect(() => {
    if (!fabricCanvas) return;

    const handleObjectAdded = () => saveState();
    const handleObjectModified = () => saveState();
    const handleObjectRemoved = () => saveState();
    const handlePathCreated = () => saveState();

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeObject = fabricCanvas.getActiveObject();
      if (!activeObject) return;

      if (activeObject.type === 'i-text' && (activeObject as IText).isEditing) {
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        fabricCanvas.remove(activeObject);
        fabricCanvas.discardActiveObject();
        fabricCanvas.renderAll();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    fabricCanvas.on('object:added', handleObjectAdded);
    fabricCanvas.on('object:modified', handleObjectModified);
    fabricCanvas.on('object:removed', handleObjectRemoved);
    fabricCanvas.on('path:created', handlePathCreated);

    const handleMouseDown = (options: any) => {
      if (activeTool === 'rectangle' || activeTool === 'circle' || activeTool === 'triangle' || activeTool === 'text') {
        if (!options.target) {
          handleAddShape(activeTool, options.pointer);
        }
      } else if (activeTool === 'fill') {
        handleFill(options.pointer);
      }
    };

    const handleMouseDblClick = (options: any) => {
      if (options.target && options.target.type === 'i-text') {
        (options.target as IText).enterEditing();
      }
    };

    fabricCanvas.on('mouse:down', handleMouseDown);
    fabricCanvas.on('mouse:dblclick', handleMouseDblClick);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      fabricCanvas.off('object:added', handleObjectAdded);
      fabricCanvas.off('object:modified', handleObjectModified);
      fabricCanvas.off('object:removed', handleObjectRemoved);
      fabricCanvas.off('path:created', handlePathCreated);
      fabricCanvas.off('mouse:down', handleMouseDown);
      fabricCanvas.off('mouse:dblclick', handleMouseDblClick);
    };
  }, [fabricCanvas, activeTool, saveState, handleAddShape, handleFill]);

  useEffect(() => {
    if (!fabricCanvas) return;

    fabricCanvas.isDrawingMode = activeTool === "draw" || activeTool === "erase";
    fabricCanvas.selection = activeTool !== "draw" && activeTool !== "erase";
    
    const objects = fabricCanvas.getObjects();
    objects.forEach(obj => {
      obj.selectable = activeTool !== "draw" && activeTool !== "erase";
      obj.evented = activeTool !== "draw" && activeTool !== "erase";
    });

    if (fabricCanvas.freeDrawingBrush) {
      fabricCanvas.freeDrawingBrush.color = activeTool === "erase" ? "#FFFFFF" : brushColor;
      fabricCanvas.freeDrawingBrush.width = brushSize;
    }

    fabricCanvas.defaultCursor = activeTool === 'draw' || activeTool === 'erase' || activeTool === 'rectangle' || activeTool === 'circle' || activeTool === 'triangle' || activeTool === 'text' ? 'crosshair' : activeTool === 'fill' ? 'pointer' : 'default';
    
    fabricCanvas.renderAll();
  }, [activeTool, brushColor, brushSize, fabricCanvas]);

  useEffect(() => {
    if (!fabricCanvas) return;
    
    const activeObject = fabricCanvas.getActiveObject();
    if (activeObject && activeObject.type === 'i-text') {
      const textObject = activeObject as IText;
      textObject.set({
        fontFamily: fontFamily,
        fontSize: fontSize,
        fill: brushColor
      });
      fabricCanvas.renderAll();
    }
  }, [fabricCanvas, fontFamily, fontSize, brushColor]);

  const handleUndo = useCallback(() => {
    if (historyStep <= 0 || !fabricCanvas) return;
    
    isLoadingRef.current = true;
    const previousStep = historyStep - 1;
    const previousState = history[previousStep];
    
    if (previousState) {
      fabricCanvas.loadFromJSON(JSON.parse(previousState)).then(() => {
        fabricCanvas.renderAll();
        setHistoryStep(previousStep);
        isLoadingRef.current = false;
      });
    }
  }, [fabricCanvas, history, historyStep]);

  const handleRedo = useCallback(() => {
    if (historyStep >= history.length - 1 || !fabricCanvas) return;
    
    isLoadingRef.current = true;
    const nextStep = historyStep + 1;
    const nextState = history[nextStep];
    
    if (nextState) {
      fabricCanvas.loadFromJSON(JSON.parse(nextState)).then(() => {
        fabricCanvas.renderAll();
        setHistoryStep(nextStep);
        isLoadingRef.current = false;
      });
    }
  }, [fabricCanvas, history, historyStep]);

  const handleSave = () => {
    if (!fabricCanvas) return;
    const dataUrl = fabricCanvas.toDataURL({ format: 'png', multiplier: 1 });
    onSave(dataUrl);
  };

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg p-6 max-w-6xl w-full max-h-[90vh] overflow-auto border border-gray-700">
        <h2 className="text-2xl font-bold mb-4 text-white">Drawing & Annotation</h2>
        
        <div className="flex gap-4 mb-4 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            <button
              className={`px-3 py-2 rounded text-sm font-medium flex items-center gap-2 transition ${activeTool === "draw" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-200 hover:bg-gray-600"}`}
              onClick={() => setActiveTool("draw")}
            >
              <Paintbrush className="w-4 h-4" />
              Draw
            </button>
            <button
              className={`px-3 py-2 rounded text-sm font-medium flex items-center gap-2 transition ${activeTool === "erase" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-200 hover:bg-gray-600"}`}
              onClick={() => setActiveTool("erase")}
            >
              <Eraser className="w-4 h-4" />
              Erase
            </button>
            <button
              className={`px-3 py-2 rounded text-sm font-medium flex items-center gap-2 transition ${activeTool === "fill" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-200 hover:bg-gray-600"}`}
              onClick={() => setActiveTool("fill")}
            >
              <span className="text-lg">🎨</span>
              Fill
            </button>
            <button
              className={`px-3 py-2 rounded text-sm font-medium flex items-center gap-2 transition ${activeTool === "rectangle" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-200 hover:bg-gray-600"}`}
              onClick={() => setActiveTool("rectangle")}
            >
              <Square className="w-4 h-4" />
              Rectangle
            </button>
            <button
              className={`px-3 py-2 rounded text-sm font-medium flex items-center gap-2 transition ${activeTool === "circle" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-200 hover:bg-gray-600"}`}
              onClick={() => setActiveTool("circle")}
            >
              <span className="text-lg">○</span>
              Circle
            </button>
            <button
              className={`px-3 py-2 rounded text-sm font-medium flex items-center gap-2 transition ${activeTool === "triangle" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-200 hover:bg-gray-600"}`}
              onClick={() => setActiveTool("triangle")}
            >
              <span className="text-lg">△</span>
              Triangle
            </button>
            <button
              className={`px-3 py-2 rounded text-sm font-medium flex items-center gap-2 transition ${activeTool === "text" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-200 hover:bg-gray-600"}`}
              onClick={() => setActiveTool("text")}
            >
              <Type className="w-4 h-4" />
              Text
            </button>
          </div>

          <div className="flex gap-2">
            <button
              className="px-3 py-2 rounded text-sm font-medium flex items-center gap-2 bg-gray-700 text-gray-200 hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
              onClick={handleUndo}
              disabled={historyStep <= 0}
            >
              <Undo2 className="w-4 h-4" />
              Undo
            </button>
            <button
              className="px-3 py-2 rounded text-sm font-medium flex items-center gap-2 bg-gray-700 text-gray-200 hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
              onClick={handleRedo}
              disabled={historyStep >= history.length - 1}
            >
              <Redo2 className="w-4 h-4" />
              Redo
            </button>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-200">Color:</label>
              <input
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
                className="w-12 h-8 rounded cursor-pointer border border-gray-600 bg-gray-800"
              />
            </div>

            <div className="flex items-center gap-2 min-w-[200px]">
              <label className="text-sm font-medium text-gray-200 whitespace-nowrap">Size: {brushSize}px</label>
              <input
                type="range"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                min={1}
                max={50}
                step={1}
                className="flex-1"
              />
            </div>
          </div>

          {activeTool === "text" && (
            <div className="flex items-center gap-4 w-full flex-wrap">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-200">Font:</label>
                <select 
                  value={fontFamily} 
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="px-3 py-2 rounded border border-gray-600 text-sm bg-gray-800 text-gray-200"
                >
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Courier New">Courier New</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Verdana">Verdana</option>
                  <option value="Comic Sans MS">Comic Sans MS</option>
                  <option value="Impact">Impact</option>
                  <option value="Trebuchet MS">Trebuchet MS</option>
                  <option value="Lucida Console">Lucida Console</option>
                  <option value="Palatino">Palatino</option>
                </select>
              </div>

              <div className="flex items-center gap-2 min-w-[200px]">
                <label className="text-sm font-medium text-gray-200 whitespace-nowrap">Size: {fontSize}px</label>
                <input
                  type="range"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  min={12}
                  max={120}
                  step={2}
                  className="flex-1"
                />
              </div>
            </div>
          )}
        </div>

        <div className="border-2 border-gray-600 rounded-lg overflow-auto max-h-[60vh] mb-4 bg-gray-800">
          <canvas ref={canvasRef} />
        </div>

        <div className="flex gap-2 justify-end">
          <button 
            className="px-4 py-2 rounded bg-gray-700 text-gray-200 hover:bg-gray-600 font-medium transition"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button 
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium transition"
            onClick={handleSave}
          >
            Save Drawing
          </button>
        </div>
      </div>
    </div>
  );
};