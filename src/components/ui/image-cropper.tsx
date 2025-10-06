import * as React from 'react';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import 'react-image-crop/dist/ReactCrop.css';

interface ImageCropperProps {
  open: boolean;
  onClose: () => void;
  onCropComplete: (croppedImageUrl: string) => void;
  imageFile: File | null;
}

export const ImageCropper: React.FC<ImageCropperProps> = ({
  open,
  onClose,
  onCropComplete,
  imageFile,
}) => {
  const [crop, setCrop] = React.useState<Crop>({
    unit: '%',
    width: 80,
    height: 80,
    x: 10,
    y: 10,
  });
  const [completedCrop, setCompletedCrop] = React.useState<PixelCrop>();
  const [imageSrc, setImageSrc] = React.useState<string>('');
  const imgRef = React.useRef<HTMLImageElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  // Carregar imagem quando o arquivo mudar
  React.useEffect(() => {
    if (imageFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageSrc(e.target?.result as string);
      };
      reader.readAsDataURL(imageFile);
    }
  }, [imageFile]);

  const onImageLoad = React.useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    
    // Calcular crop inicial baseado na menor dimensão para manter a proporção
    const minDimension = Math.min(width, height);
    const cropSizePixels = minDimension * 0.7; // 70% da menor dimensão
    
    // Converter para porcentagem baseado na largura da imagem
    const cropWidthPercent = (cropSizePixels / width) * 100;
    const cropHeightPercent = (cropSizePixels / height) * 100;
    
    setCrop({
      unit: '%',
      width: cropWidthPercent,
      height: cropHeightPercent,
      x: (100 - cropWidthPercent) / 2,
      y: (100 - cropHeightPercent) / 2,
    });
  }, []);

  const getCroppedImg = React.useCallback(async () => {
    if (!completedCrop || !imgRef.current || !canvasRef.current) {
      toast.error('Erro ao processar a imagem');
      return;
    }

    const image = imgRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      toast.error('Erro ao processar a imagem');
      return;
    }

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    // Tamanho do canvas para resultado final (foto de perfil)
    const targetSize = 200;
    canvas.width = targetSize;
    canvas.height = targetSize;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Desenhar a imagem cortada no canvas
    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      targetSize,
      targetSize
    );

    // Converter para blob e criar URL
    canvas.toBlob((blob) => {
      if (blob) {
        const croppedImageUrl = URL.createObjectURL(blob);
        onCropComplete(croppedImageUrl);
        toast.success('Foto de perfil atualizada com sucesso!');
      }
    }, 'image/jpeg', 0.9);
  }, [completedCrop, onCropComplete]);

  const handleSave = () => {
    getCroppedImg();
    onClose();
  };

  const handleCancel = () => {
    setImageSrc('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Ajustar Foto de Perfil</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {imageSrc && (
            <div className="flex flex-col items-center space-y-4">
              <div className="w-full max-w-2xl border rounded-lg overflow-hidden bg-gray-50 flex justify-center items-center p-4">
                <ReactCrop
                  crop={crop}
                  onChange={(_, percentCrop) => setCrop(percentCrop)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={1}
                  circularCrop
                  minWidth={50}
                  minHeight={50}
                  className="max-w-full"
                >
                  <img
                    ref={imgRef}
                    alt="Imagem para corte"
                    src={imageSrc}
                    onLoad={onImageLoad}
                    style={{ 
                      maxWidth: '100%', 
                      maxHeight: '500px',
                      width: 'auto',
                      height: 'auto',
                      display: 'block',
                      objectFit: 'contain'
                    }}
                  />
                </ReactCrop>
              </div>
              
              <div className="text-sm text-muted-foreground text-center max-w-md">
                <p>Ajuste a área de corte arrastando os cantos do círculo</p>
                <p>A imagem será redimensionada automaticamente para o tamanho ideal</p>
              </div>
            </div>
          )}
          
          {/* Canvas oculto para processar o corte */}
          <canvas
            ref={canvasRef}
            className="hidden"
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!completedCrop}>
            Salvar Foto
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};