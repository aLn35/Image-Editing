import { Card } from '@/components/ui/card';

interface ImageCanvasProps {
  imageUrl: string;
  isProcessing: boolean;
}

export const ImageCanvas = ({ imageUrl, isProcessing }: ImageCanvasProps) => {
  return (
    <Card className="p-4 bg-secondary/50">
      <div className="flex items-center justify-center min-h-[500px] relative">
        <img
          src={imageUrl}
          alt="Edited"
          className={`max-w-full max-h-[600px] object-contain rounded-lg shadow-2xl transition-all duration-300 ${
            isProcessing ? 'opacity-50' : 'opacity-100'
          }`}
          style={{ filter: isProcessing ? 'blur(2px)' : 'none' }}
        />
      </div>
    </Card>
  );
};
