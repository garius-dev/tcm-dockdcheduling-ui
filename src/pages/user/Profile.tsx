import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageCropper } from "@/components/ui/image-cropper";
import { useProfileImage } from "@/hooks/use-profile-image";
import { useToast } from "@/hooks/use-toast";
import { User, Camera, Save } from "lucide-react";
import { useState, useRef, useEffect } from "react";

const Profile = () => {
  const { url: profileImageUrl, firstName, lastName, updateProfileImage, updateProfile, initials, updateTrigger } = useProfileImage('user');
  const [cropperOpen, setCropperOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [tempProfileImage, setTempProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formFirstName, setFormFirstName] = useState(firstName);
  const [formLastName, setFormLastName] = useState(lastName);
  const { toast } = useToast();

  // Sincronizar formulário com dados carregados do localStorage
  useEffect(() => {
    setFormFirstName(firstName);
    setFormLastName(lastName);
  }, [firstName, lastName]);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validar tipo de arquivo
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem.');
        return;
      }
      
      // Validar tamanho (máx 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('A imagem deve ter no máximo 5MB.');
        return;
      }
      
      setSelectedFile(file);
      setCropperOpen(true);
    }
  };

  // TODO: [BACKEND-INTEGRATION] Upload de imagem para Supabase Storage
  // Atualmente a imagem é convertida para base64 e salva no localStorage
  // Futuro:
  // - Upload do arquivo para bucket 'profile-images' usando supabase.storage
  // - Salvar URL pública na tabela 'profiles.avatar_url'
  // - Implementar RLS: usuário só pode fazer upload/atualizar sua própria foto
  // - Manter validações: max 5MB, formatos JPG/PNG
  const handleCropComplete = (croppedImageUrl: string) => {
    setTempProfileImage(croppedImageUrl);
    setCropperOpen(false);
    setSelectedFile(null);
  };

  // TODO: [BACKEND-INTEGRATION] Chamar API para salvar perfil
  // - Se tempProfileImage existe: fazer upload para Storage primeiro
  // - Depois: PATCH /api/profile com firstName, lastName, avatarUrl
  // - Tratar erros de rede/permissão
  const handleSaveChanges = () => {
    if (!formFirstName.trim()) {
      toast({
        title: "Erro",
        description: "O nome é obrigatório",
        variant: "destructive"
      });
      return;
    }

    const finalImageUrl = tempProfileImage || profileImageUrl;
    if (tempProfileImage) {
      updateProfileImage(tempProfileImage);
    }
    updateProfile(formFirstName.trim(), formLastName.trim(), finalImageUrl);
    setTempProfileImage(null);
    
    toast({
      title: "Sucesso",
      description: "Informações do perfil atualizadas com sucesso"
    });
  };

  return (
    <div className="space-y-6 p-2 sm:p-0">
      <div className="flex items-center gap-2">
        <User className="h-6 w-6" />
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Perfil</h1>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground">
          Gerencie suas informações pessoais e foto de perfil
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Image Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Foto de Perfil</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <Avatar key={`profile-avatar-${updateTrigger}-${tempProfileImage}`} className="h-32 w-32">
                  <AvatarImage src={tempProfileImage || profileImageUrl} alt="Foto de perfil" />
                  <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                </Avatar>
                <Button
                  size="sm"
                  variant="outline"
                  className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full"
                  onClick={handleImageClick}
                >
                  <Camera className="h-4 w-4" />
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Clique no ícone da câmera para alterar sua foto
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Formatos aceitos: JPG, PNG (máx. 5MB)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal Information Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Informações Pessoais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Nome</Label>
                <Input
                  id="firstName"
                  value={formFirstName}
                  onChange={(e) => setFormFirstName(e.target.value)}
                  placeholder="Digite seu nome"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="lastName">Sobrenome</Label>
                <Input
                  id="lastName"
                  value={formLastName}
                  onChange={(e) => setFormLastName(e.target.value)}
                  placeholder="Digite seu sobrenome"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                {/* TODO: [BACKEND-INTEGRATION] Email do usuário autenticado
                    Buscar de: supabase.auth.getUser().user.email */}
                <Input
                  id="email"
                  defaultValue="joao.silva@empresa.com"
                  disabled
                  className="bg-muted cursor-not-allowed"
                />
                <p className="text-xs text-muted-foreground">
                  O e-mail não pode ser alterado
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button className="flex items-center gap-2" onClick={handleSaveChanges}>
          <Save className="h-4 w-4" />
          Salvar Alterações
        </Button>
      </div>
      
      <ImageCropper
        open={cropperOpen}
        onClose={() => setCropperOpen(false)}
        onCropComplete={handleCropComplete}
        imageFile={selectedFile}
      />
    </div>
  );
};

export default Profile;